-- Cursor stage 2, pull request A, part 4, file 8 of 8 — THE SELLER'S RESULT, THE APPEAL, THE ASK FOR A PERSON AND THE PUBLIC REASONS (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part C; docs/governance/stage2-spec.md §Reports and appeals).
--   1. screening_appeal_check(listing) (new, service only): the ONE helper that says whether an appeal may be opened for an ad now — the first
--      refusal in the door's order (notRefused, severeNoAppeal, personDecided, autoOff, appealWindowClosed, alreadyAppealed) or none, with the
--      verdict it would appeal and its last day. appeal_listing and my_listing_result both ask it, so the reader never promises what the door
--      refuses.
--   2. screening_ask_check(appeal, user) (new, service only): the one helper that says whether a person may be asked for a first appeal that the
--      second AI settled; appeal_to_person and my_listing_result both ask it.
--   3. my_listing_result(listing) — signed-in reader, the owner's (notYourListing): the newest verdict with a decision for the ad's present
--      content, returned ONLY when the ad is in the state that decision maps to (a shadow verdict, whose ad still waits in review, is never
--      returned). The decision; `by`; for refuse and reduce each code with its kind and box; for a refusal the appeal, whether one may be
--      opened and its last day, whether a person may be asked. Never a risk, a pass mark, a model, a rules version or an evidence piece.
--   4. appeal_listing(listing, sentence) — owner door, dial appeal: opens the first appeal of the ad's present refusal and writes that one row.
--   5. appeal_to_person(appeal) — owner door, dial appeal: once, for the caller's own first appeal that the second AI upheld.
--   6. screening_reasons() — public reader: every active code of kind rule or fixable, as code and kind, each once; no severe code, no market.
-- Chained after the mark 20261204070600; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070600') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 8: the mark 20261204070600 (file 7 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL OR to_regprocedure('public.screening_fingerprint(text,uuid)') IS NULL
     OR to_regprocedure('public.screening_decision_status(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 8: the close core, the fingerprint and the decision mapping must exist';
  END IF;
  IF to_regprocedure('public.screening_appeal_check(uuid)') IS NOT NULL OR to_regprocedure('public.screening_ask_check(uuid,uuid)') IS NOT NULL
     OR to_regprocedure('public.my_listing_result(uuid)') IS NOT NULL OR to_regprocedure('public.appeal_listing(uuid,text)') IS NOT NULL
     OR to_regprocedure('public.appeal_to_person(uuid)') IS NOT NULL OR to_regprocedure('public.screening_reasons()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 8: a function of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. may an appeal be opened
CREATE FUNCTION public.screening_appeal_check(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_l    public.listings%ROWTYPE;
  v_v    public.screening_verdicts%ROWTYPE;
  v_fp   text;
  v_last timestamptz;
BEGIN
  SELECT * INTO v_l FROM public.listings l WHERE l.id = p_listing;
  IF NOT FOUND THEN RETURN jsonb_build_object('refusal', 'notRefused'); END IF;
  v_fp := public.screening_fingerprint('listing', p_listing);
  SELECT * INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = 'listing' AND v.item_id = p_listing AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  -- the ad is refused, and the newest decision for its present content is the refusal
  IF NOT FOUND OR v_l.status IS DISTINCT FROM 'rejected' OR v_v.decision IS DISTINCT FROM 'refuse' THEN
    RETURN jsonb_build_object('refusal', 'notRefused');
  END IF;
  -- a severe case is never appealed (DEC-447): the ad's mark, or a code of the verdict that the policy lists as severe
  IF coalesce(v_l.screening ->> 'severe', '') = 'true'
     OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_v.codes) e JOIN public.screening_policy p ON p.code = e ->> 'code' WHERE p.kind = 'severe') THEN
    RETURN jsonb_build_object('refusal', 'severeNoAppeal');
  END IF;
  IF v_v.pass = 'person' THEN RETURN jsonb_build_object('refusal', 'personDecided'); END IF;
  IF public.screening_dial('auto_decide.listing', v_l.home_country_code) = 0 THEN RETURN jsonb_build_object('refusal', 'autoOff'); END IF;
  v_last := v_v.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_l.home_country_code)::integer);
  IF now() > v_last THEN RETURN jsonb_build_object('refusal', 'appealWindowClosed'); END IF;
  -- one appeal for one refusal of one content: a row of any state that names a verdict that judged this content
  IF EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
              WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND av.fingerprint = v_fp) THEN
    RETURN jsonb_build_object('refusal', 'alreadyAppealed');
  END IF;
  RETURN jsonb_build_object('refusal', NULL, 'verdict_id', v_v.id, 'last_day', v_last);
END
$function$;
COMMENT ON FUNCTION public.screening_appeal_check(uuid) IS
  'Cursor stage 2 A4, Part C: whether an appeal may be opened for an ad now — the first refusal in the door''s order, or none with the verdict and its last day. Asked by appeal_listing and my_listing_result alone. Service role only.';
REVOKE ALL ON FUNCTION public.screening_appeal_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_check(uuid) TO service_role;

-- ------------------------------------------------------------ 2. may a person be asked
CREATE FUNCTION public.screening_ask_check(p_appeal uuid, p_user uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_a  public.screening_appeals%ROWTYPE;
  v_av public.screening_verdicts%ROWTYPE;
  v_l  public.listings%ROWTYPE;
BEGIN
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal;
  IF NOT FOUND OR p_user IS NULL OR v_a.appellant_id IS DISTINCT FROM p_user THEN RETURN 'notYourAppeal'; END IF;
  -- the second level is the ask itself
  IF v_a.level <> 1 THEN RETURN 'alreadyAsked'; END IF;
  IF v_a.state <> 'upheld' OR v_a.answer_verdict_id IS NULL THEN RETURN 'appealNotSettled'; END IF;
  SELECT * INTO v_av FROM public.screening_verdicts v WHERE v.id = v_a.answer_verdict_id;
  IF v_av.pass = 'person' THEN RETURN 'personDecided'; END IF;
  IF v_av.pass <> 'appeal' THEN RETURN 'appealNotSettled'; END IF;
  SELECT * INTO v_l FROM public.listings l WHERE l.id = v_a.listing_id;
  IF NOT FOUND OR v_l.status IS DISTINCT FROM 'rejected'
     OR (SELECT v.fingerprint FROM public.screening_verdicts v WHERE v.id = v_a.verdict_id) IS DISTINCT FROM public.screening_fingerprint('listing', v_a.listing_id) THEN
    RETURN 'notRefused';
  END IF;
  IF now() > v_av.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_l.home_country_code)::integer) THEN
    RETURN 'appealWindowClosed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.verdict_id = v_a.verdict_id AND a.level = 2) THEN RETURN 'alreadyAsked'; END IF;
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_ask_check(uuid, uuid) IS
  'Cursor stage 2 A4, Part C: whether a person may be asked for the caller''s own first appeal that the second AI upheld — the first refusal in the door''s order, or null. Asked by appeal_to_person and my_listing_result alone. Service role only.';
REVOKE ALL ON FUNCTION public.screening_ask_check(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_ask_check(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 3. my_listing_result
CREATE FUNCTION public.my_listing_result(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx := public.door_context('reader');
  v_uid    uuid := v_ctx.uid;
  v_l      public.listings%ROWTYPE;
  v_v      public.screening_verdicts%ROWTYPE;
  v_fp     text;
  v_chk    jsonb;
  v_out    jsonb;
  v_appeal record;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT * INTO v_l FROM public.listings l WHERE l.id = p_listing;
  -- One answer for "not yours" and "not there", so the door tells nobody which ads exist.
  IF NOT FOUND OR v_l.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  v_fp := public.screening_fingerprint('listing', p_listing);
  SELECT * INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = 'listing' AND v.item_id = p_listing AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  -- a decision is told only once it was applied: the ad is in the state it maps to (a shadow verdict's ad still waits in review)
  IF NOT FOUND OR v_l.status IS DISTINCT FROM public.screening_decision_status(v_v.decision) THEN
    RETURN jsonb_build_object('decision', NULL);
  END IF;
  v_out := jsonb_build_object('decision', v_v.decision, 'by', CASE WHEN v_v.pass = 'person' THEN 'person' ELSE 'automatic' END);
  IF v_v.decision IN ('refuse', 'reduce') THEN
    v_out := v_out || jsonb_build_object('codes', coalesce((
      SELECT jsonb_agg(jsonb_build_object('code', e ->> 'code', 'kind', p.kind, 'box', e ->> 'box') ORDER BY o)
        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> 'code'), '[]'::jsonb));
  END IF;
  IF v_v.decision = 'refuse' THEN
    SELECT a.level, a.state INTO v_appeal
      FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
     WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND av.fingerprint = v_fp
     ORDER BY a.level DESC LIMIT 1;
    v_chk := public.screening_appeal_check(p_listing);
    v_out := v_out || jsonb_build_object(
      'appeal', CASE WHEN v_appeal.level IS NULL THEN NULL ELSE jsonb_build_object('level', v_appeal.level, 'state', v_appeal.state) END,
      'may_appeal', (v_chk ->> 'refusal') IS NULL,
      'appeal_last_day', CASE WHEN (v_chk ->> 'refusal') IS NULL THEN v_chk -> 'last_day' END,
      'may_ask_person', EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
                                 WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND a.level = 1 AND av.fingerprint = v_fp
                                   AND public.screening_ask_check(a.id, v_uid) IS NULL));
  END IF;
  RETURN v_out;
END $function$;
COMMENT ON FUNCTION public.my_listing_result(uuid) IS
  'Cursor stage 2 A4, Part C: the owner''s read of the decision applied to an ad — the decision, who made it, the codes of a refusal or a reduction, the appeal and whether one may be opened or a person asked. Never a number, a model, a rules version or an evidence piece.';
REVOKE ALL ON FUNCTION public.my_listing_result(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_result(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. appeal_listing
CREATE FUNCTION public.appeal_listing(p_listing uuid, p_sentence text)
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
COMMENT ON FUNCTION public.appeal_listing(uuid, text) IS
  'Cursor stage 2 A4, Part C: the owner opens the first appeal of the ad''s present refusal (one row, nothing else); the sentence is stored cleaned, as data.';
REVOKE ALL ON FUNCTION public.appeal_listing(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_listing(uuid, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. appeal_to_person
CREATE FUNCTION public.appeal_to_person(p_appeal uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx  public.door_ctx;
  v_uid  uuid;
  v_a    public.screening_appeals%ROWTYPE;
  v_code text;
BEGIN
  -- Stage 2 (A4), Part C: the seller asks a person, once, for a first appeal the second AI upheld: the level 2 row, with the same sentence.
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  v_uid := v_ctx.uid;
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  v_code := public.screening_ask_check(p_appeal, v_uid);
  IF v_code IS NOT NULL THEN PERFORM public.door_refuse(v_code); END IF;
  INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
  VALUES (v_a.item_kind, v_a.item_id, v_a.listing_id, v_a.verdict_id, v_uid, v_a.home_country_code, v_a.sentence, 2);
  RETURN jsonb_build_object('ok', true, 'level', 2);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('appeal_to_person', 'appeal', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.appeal_to_person(uuid) IS
  'Cursor stage 2 A4, Part C: the owner asks a person, once, for a first appeal the second AI upheld: the level 2 row with the same sentence.';
REVOKE ALL ON FUNCTION public.appeal_to_person(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_to_person(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 6. screening_reasons
CREATE FUNCTION public.screening_reasons()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  -- the public list of reasons a seller may be told: active codes of kind rule or fixable, each once; no severe code, no market, no count, no dial
  SELECT coalesce(jsonb_agg(jsonb_build_object('code', r.code, 'kind', r.kind) ORDER BY r.kind, r.code), '[]'::jsonb)
    FROM (SELECT DISTINCT p.code, p.kind FROM public.screening_policy p WHERE p.active AND p.kind IN ('rule', 'fixable')) r
$function$;
COMMENT ON FUNCTION public.screening_reasons() IS
  'Cursor stage 2 A4, Part C: every active policy code of kind rule or fixable, as code and kind, each once — the codes a seller''s wording is keyed by. No severe code, no market, no count, no dial.';
REVOKE ALL ON FUNCTION public.screening_reasons() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.screening_reasons() TO anon, authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the readers and doors are as declared: my_listing_result, appeal_listing and appeal_to_person are definer, executable by authenticated and
--       the service role only; screening_reasons by anon too; the two helpers are the service role's alone.
--   (b) my_listing_result: no decision for an ad in review whose verdict is a shadow one, for a refused ad with no verdict, with a passing verdict
--       or with content that changed; a pass, a hold, a reduction and a refusal each answer exactly their own keys, never a number, a model, a rules
--       version or an evidence piece; a stranger is refused notYourListing.
--   (c) appeal_listing: every refusal answers its code and writes nothing (appeals, verdicts, jobs, audit rows as they were): notSignedIn,
--       notYourListing, notRefused (live, no verdict, a passing verdict, changed content), severeNoAppeal (the ad's mark; a severe code), personDecided,
--       autoOff, appealWindowClosed, alreadyAppealed, badValue:sentence (empty after cleaning, too long), rateLimited. The success writes ONE row
--       (the cleaned sentence, level 1, open, the refused verdict) and nothing else; the reader then tells the appeal, no further appeal, no ask.
--   (d) appeal_to_person: notYourAppeal, appealNotSettled (open; upheld with no answer), personDecided, notRefused (live; changed content),
--       appealWindowClosed, alreadyAsked (also for the level 2 row itself); the success writes the level 2 row with the same sentence and the same
--       verdict; the reader then tells the ask is spent.
--   (e) screening_reasons: a visitor reads the active codes of kind rule or fixable as code and kind; no severe code, no inactive code, no market.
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
  v_fn      text;
  v_json    jsonb;
  v_case    record;
  v_got     text;
  v_before  text;
  v_lj      text;
  v_keys    text[];
  v_rc      integer;
  v_ids     uuid[];
  v_pid     uuid;
  v_ad      uuid;
  v_ap      uuid;
  v_vd      uuid;
  v_a_ok    uuid;
  v_a_per   uuid;
  v_a_sev   uuid;
  v_a_mark  uuid;
  v_a_old   uuid;
  v_a_live  uuid;
  v_a_none  uuid;
  v_a_pass  uuid;
  v_a_chg   uuid;
  v_a_shadow uuid;
  v_a_hold  uuid;
  v_a_red   uuid;
  v_t_ok    uuid;
  v_t_open  uuid;
  v_t_noans uuid;
  v_t_per   uuid;
  v_t_chg   uuid;
  v_t_old   uuid;
  v_t_two   uuid;
  v_t_live  uuid;
  v_ap_ok   uuid;
  v_ap_open uuid;
  v_ap_noans uuid;
  v_ap_per  uuid;
  v_ap_chg  uuid;
  v_ap_old  uuid;
  v_ap_two  uuid;
  v_ap_two2 uuid;
  v_ap_live uuid;
BEGIN
  -- (a)
  FOR v_fn IN SELECT unnest(ARRAY['public.my_listing_result(uuid)', 'public.appeal_listing(uuid,text)', 'public.appeal_to_person(uuid)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF NOT has_function_privilege('anon', 'public.screening_reasons()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.screening_reasons()'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_reasons()'::regprocedure)) a WHERE a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (a): screening_reasons is not granted to anon and authenticated alone';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_appeal_check(uuid)', 'public.screening_ask_check(uuid,uuid)']
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (a): % is not the service role''s alone', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2a4' || '8' || '-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof: the scratch market has no anchor'; END IF;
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
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof: a permission of the scratch roles is not declared';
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
    REVOKE ALL ON FUNCTION pg_temp.s2a4_as(uuid, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_service() FROM PUBLIC;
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
    REVOKE ALL ON FUNCTION pg_temp.s2a4_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.s2a4_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_code(jsonb) FROM PUBLIC;
    -- the seller may appeal as often as the proof needs; the stranger has two (to see the dial refuse the third)
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_a, 'appeal', 1000), (v_m, 'appeal', 2);
    -- an ad, a verdict for its present content (age, pass, decision, codes), an appeal (level, state, answering verdict's pass and age)
    CREATE FUNCTION pg_temp.s2a4_ad(p_name text, p_status text, p_cat uuid, p_city uuid, p_seller uuid, p_screening jsonb DEFAULT NULL) RETURNS uuid
    LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at, screening)
      VALUES (v_id, p_seller, p_cat, p_city, 'e2e-mig-s2a4 ' || p_name || ' ' || v_id, 'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END, p_screening);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_ad(text, text, uuid, uuid, uuid, jsonb) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_codes jsonb DEFAULT '[]'::jsonb) RETURNS uuid
    LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, codes, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, p_codes, 'scratch-model', 'scratch-rules', now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_verdict(uuid, text, text, interval, jsonb) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_appeal(p_ad uuid, p_verdict uuid, p_level smallint, p_state text, p_answer uuid DEFAULT NULL) RETURNS uuid
    LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state, answer_verdict_id)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, p_state, p_answer)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_appeal(uuid, uuid, smallint, text, uuid) FROM PUBLIC;
    -- one ad's whole state, for the refusals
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

    -- the window is the scratch market's own row (14 days), never the site's
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('appeal.window_days', v_code, 14, 7, 30, false, true);
    IF public.screening_dial('appeal.window_days', v_code) <> 14 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof: the scratch market''s own window is not the one read';
    END IF;

    -- the ads of the appeal door (the switch is off until the case that turns it on)
    v_a_ok := pg_temp.s2a4_ad('ok', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_ok, 'first', 'refuse', interval '1 hour', '[{"code":"e2e_rule","box":"description","evidence":"scratch evidence"}]'::jsonb);
    v_a_per := pg_temp.s2a4_ad('per', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_per, 'person', 'refuse', interval '1 hour');
    v_a_sev := pg_temp.s2a4_ad('sev', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_sev, 'first', 'refuse', interval '1 hour', '[{"code":"trafficking","box":"title","evidence":"x"}]'::jsonb);
    v_a_mark := pg_temp.s2a4_ad('mark', 'rejected', v_cat, v_city, v_a, '{"severe": true}'::jsonb);
    PERFORM pg_temp.s2a4_verdict(v_a_mark, 'first', 'refuse', interval '1 hour');
    v_a_old := pg_temp.s2a4_ad('old', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_old, 'first', 'refuse', interval '20 days');
    v_a_live := pg_temp.s2a4_ad('live', 'active', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_live, 'first', 'pass', interval '1 hour');
    v_a_none := pg_temp.s2a4_ad('none', 'rejected', v_cat, v_city, v_a);
    v_a_pass := pg_temp.s2a4_ad('pass', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_pass, 'first', 'pass', interval '1 hour');
    v_a_chg := pg_temp.s2a4_ad('chg', 'rejected', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_chg, 'first', 'refuse', interval '1 hour');
    UPDATE public.listings SET title = title || ' changed' WHERE id = v_a_chg;
    v_a_shadow := pg_temp.s2a4_ad('shadow', 'screening', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_shadow, 'first', 'refuse', interval '1 hour', '[{"code":"e2e_rule","box":"description","evidence":"scratch evidence"}]'::jsonb);
    v_a_hold := pg_temp.s2a4_ad('hold', 'held', v_cat, v_city, v_a, '{"severe": true}'::jsonb);
    PERFORM pg_temp.s2a4_verdict(v_a_hold, 'second', 'hold', interval '1 hour', '[{"code":"trafficking","box":"title","evidence":"x"}]'::jsonb);
    v_a_red := pg_temp.s2a4_ad('red', 'reduced', v_cat, v_city, v_a);
    PERFORM pg_temp.s2a4_verdict(v_a_red, 'first', 'reduce', interval '1 hour', '[{"code":"e2e_fix","box":"photos","evidence":"scratch evidence"}]'::jsonb);
    -- the ads of the ask: a first appeal the second AI upheld (answered by a verdict of the pass `appeal`), each with its own state of the world
    v_t_ok := pg_temp.s2a4_ad('t-ok', 'rejected', v_cat, v_city, v_a);
    v_vd := pg_temp.s2a4_verdict(v_t_ok, 'first', 'refuse', interval '2 hours');
    v_ap_ok := pg_temp.s2a4_appeal(v_t_ok, v_vd, 1::smallint, 'upheld', pg_temp.s2a4_verdict(v_t_ok, 'appeal', 'refuse', interval '1 hour'));
    v_t_open := pg_temp.s2a4_ad('t-open', 'rejected', v_cat, v_city, v_a);
    v_ap_open := pg_temp.s2a4_appeal(v_t_open, pg_temp.s2a4_verdict(v_t_open, 'first', 'refuse', interval '2 hours'), 1::smallint, 'open');
    v_t_noans := pg_temp.s2a4_ad('t-noans', 'rejected', v_cat, v_city, v_a);
    v_ap_noans := pg_temp.s2a4_appeal(v_t_noans, pg_temp.s2a4_verdict(v_t_noans, 'first', 'refuse', interval '2 hours'), 1::smallint, 'upheld');
    v_t_per := pg_temp.s2a4_ad('t-per', 'rejected', v_cat, v_city, v_a);
    v_vd := pg_temp.s2a4_verdict(v_t_per, 'first', 'refuse', interval '2 hours');
    v_ap_per := pg_temp.s2a4_appeal(v_t_per, v_vd, 1::smallint, 'upheld', pg_temp.s2a4_verdict(v_t_per, 'person', 'refuse', interval '1 hour'));
    v_t_chg := pg_temp.s2a4_ad('t-chg', 'rejected', v_cat, v_city, v_a);
    v_vd := pg_temp.s2a4_verdict(v_t_chg, 'first', 'refuse', interval '2 hours');
    v_ap_chg := pg_temp.s2a4_appeal(v_t_chg, v_vd, 1::smallint, 'upheld', pg_temp.s2a4_verdict(v_t_chg, 'appeal', 'refuse', interval '1 hour'));
    UPDATE public.listings SET title = title || ' changed' WHERE id = v_t_chg;
    v_t_old := pg_temp.s2a4_ad('t-old', 'rejected', v_cat, v_city, v_a);
    v_vd := pg_temp.s2a4_verdict(v_t_old, 'first', 'refuse', interval '30 days');
    v_ap_old := pg_temp.s2a4_appeal(v_t_old, v_vd, 1::smallint, 'upheld', pg_temp.s2a4_verdict(v_t_old, 'appeal', 'refuse', interval '20 days'));
    v_t_two := pg_temp.s2a4_ad('t-two', 'rejected', v_cat, v_city, v_a);
    v_vd := pg_temp.s2a4_verdict(v_t_two, 'first', 'refuse', interval '2 hours');
    v_ap_two := pg_temp.s2a4_appeal(v_t_two, v_vd, 1::smallint, 'upheld', pg_temp.s2a4_verdict(v_t_two, 'appeal', 'refuse', interval '1 hour'));
    v_ap_two2 := pg_temp.s2a4_appeal(v_t_two, v_vd, 2::smallint, 'open');
    v_t_live := pg_temp.s2a4_ad('t-live', 'active', v_cat, v_city, v_a);
    v_vd := pg_temp.s2a4_verdict(v_t_live, 'first', 'refuse', interval '2 hours');
    v_ap_live := pg_temp.s2a4_appeal(v_t_live, v_vd, 1::smallint, 'upheld', pg_temp.s2a4_verdict(v_t_live, 'appeal', 'refuse', interval '1 hour'));

    -- (b) the seller's result
    PERFORM pg_temp.s2a4_as(v_a);
    FOR v_case IN SELECT * FROM (VALUES
      (1, v_a_shadow, 'none'), (2, v_a_none, 'none'), (3, v_a_pass, 'none'), (4, v_a_chg, 'none'), (5, v_a_live, 'pass'), (6, v_a_hold, 'hold'),
      (7, v_a_red, 'reduce'), (8, v_a_ok, 'refuse'))
      AS t(n, ad, want)
    LOOP
      v_json := public.my_listing_result(v_case.ad);
      v_got := coalesce(v_json ->> 'decision', 'none');
      v_keys := CASE v_case.want
              WHEN 'none' THEN ARRAY['decision'] WHEN 'pass' THEN ARRAY['by', 'decision'] WHEN 'hold' THEN ARRAY['by', 'decision']
              WHEN 'reduce' THEN ARRAY['by', 'codes', 'decision']
              ELSE ARRAY['appeal', 'appeal_last_day', 'by', 'codes', 'decision', 'may_appeal', 'may_ask_person'] END;
      IF v_got IS DISTINCT FROM v_case.want
         OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM v_keys
         OR position('risk' IN v_json::text) > 0 OR position('scratch-model' IN v_json::text) > 0 OR position('scratch-rules' IN v_json::text) > 0
         OR position('scratch evidence' IN v_json::text) > 0 OR position('0.123' IN v_json::text) > 0 THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (b): result case % answered % with a wrong key set or a hidden piece: %', v_case.n, v_got, v_json;
      END IF;
    END LOOP;
    -- a refusal's codes, each with its kind and box; the person's pass; the switch off: no appeal may be opened, none was
    v_json := public.my_listing_result(v_a_ok);
    IF v_json -> 'codes' -> 0 ->> 'code' IS DISTINCT FROM 'e2e_rule' OR v_json -> 'codes' -> 0 ->> 'box' IS DISTINCT FROM 'description'
       OR (SELECT count(*) FROM jsonb_object_keys(v_json -> 'codes' -> 0)) <> 3 OR v_json ->> 'by' IS DISTINCT FROM 'automatic'
       OR (v_json ->> 'may_appeal') IS DISTINCT FROM 'false' OR v_json -> 'appeal' IS DISTINCT FROM 'null'::jsonb
       OR (v_json ->> 'may_ask_person') IS DISTINCT FROM 'false' OR v_json -> 'appeal_last_day' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (b): a refusal''s answer is wrong with the switch off: %', v_json;
    END IF;
    IF (public.my_listing_result(v_a_per) ->> 'by') IS DISTINCT FROM 'person' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (b): a person''s refusal is not told as a person''s';
    END IF;
    -- the stranger and the visitor
    PERFORM pg_temp.s2a4_as(v_m);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.my_listing_result(%L)', v_a_ok))) IS DISTINCT FROM 'notYourListing'
       OR pg_temp.s2a4_code(pg_temp.s2a4_call('public.my_listing_result(gen_random_uuid())')) IS DISTINCT FROM 'notYourListing' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (b): a stranger read a result';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.my_listing_result(%L)', v_a_ok))) IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (b): a visitor read a result';
    END IF;

    -- (c) the appeal door: every refusal leaves the ad's whole state as it was
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'v_a', v_a_ok, 'scratch sentence', 'autoOff'), (2, 'v_a', v_a_live, 'scratch sentence', 'notRefused'),
      (3, 'v_a', v_a_none, 'scratch sentence', 'notRefused'), (4, 'v_a', v_a_pass, 'scratch sentence', 'notRefused'),
      (5, 'v_a', v_a_chg, 'scratch sentence', 'notRefused'), (6, 'v_a', v_a_shadow, 'scratch sentence', 'notRefused'),
      (7, 'v_a', v_a_sev, 'scratch sentence', 'severeNoAppeal'), (8, 'v_a', v_a_mark, 'scratch sentence', 'severeNoAppeal'),
      (9, 'v_a', v_a_per, 'scratch sentence', 'personDecided'))
      AS t(n, who, ad, sentence, want)
    LOOP
      PERFORM pg_temp.s2a4_as(v_a);
      v_before := pg_temp.s2a4_snap(v_case.ad);
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, %L)', v_case.ad, v_case.sentence)));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap(v_case.ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;
    -- the switch on: the market decides automatically, so a first appeal is the second AI's
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.s2a4_as(v_a);
    FOR v_case IN SELECT * FROM (VALUES
      (10, v_a_old, 'scratch sentence', 'appealWindowClosed'), (11, v_a_ok, '   ', 'badValue:sentence'), (12, v_a_ok, NULL, 'badValue:sentence'),
      (13, v_a_ok, E'\t\n\u0007 \r', 'badValue:sentence'), (14, v_a_ok, repeat('x', 501), 'badValue:sentence'),
      (15, v_a_sev, 'scratch sentence', 'severeNoAppeal'), (16, v_a_per, 'scratch sentence', 'personDecided'))
      AS t(n, ad, sentence, want)
    LOOP
      v_before := pg_temp.s2a4_snap(v_case.ad);
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, %L)', v_case.ad, v_case.sentence)));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap(v_case.ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;
    -- the reader promises what the door will do: the refused ad may be appealed, until its last day
    v_json := public.my_listing_result(v_a_ok);
    IF (v_json ->> 'may_appeal') IS DISTINCT FROM 'true' OR (v_json ->> 'appeal_last_day')::timestamptz < now() + interval '12 days'
       OR (v_json ->> 'appeal_last_day')::timestamptz > now() + interval '14 days' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): the reader does not promise the appeal the door allows: %', v_json;
    END IF;
    IF public.my_listing_result(v_a_old) ->> 'may_appeal' IS DISTINCT FROM 'false' OR public.my_listing_result(v_a_sev) ->> 'may_appeal' IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): the reader promises an appeal the door refuses';
    END IF;
    -- the stranger and the visitor, and the dial: the stranger has two tries
    PERFORM pg_temp.s2a4_as(v_m);
    v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_a_ok)));
    v_got := v_got || ',' || pg_temp.s2a4_code(pg_temp.s2a4_call('public.appeal_listing(gen_random_uuid(), ''scratch sentence'')'));
    v_got := v_got || ',' || pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_a_ok)));
    IF v_got NOT LIKE 'notYourListing,notYourListing,rateLimited%' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): the stranger''s answers were %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_a_ok))) IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): a visitor appealed';
    END IF;
    -- the success: ONE row, the cleaned sentence, nothing else changes
    PERFORM pg_temp.s2a4_as(v_a);
    v_lj := (SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_a_ok);
    v_rc := (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_a_ok);
    v_json := public.appeal_listing(v_a_ok, E'  scratch\t\tsentence\u0007  of\nthe   seller ');
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_a_ok;
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_a_ok) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.level = 1 AND a.state = 'open' AND a.answer_verdict_id IS NULL
                         AND a.appellant_id = v_a AND a.home_country_code = v_code AND a.sentence = 'scratch sentence of the seller'
                         AND a.verdict_id = (SELECT v.id FROM public.screening_verdicts v WHERE v.item_id = v_a_ok))
       OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_a_ok) <> 1
       OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_a_ok)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = v_a_ok::text) <> 0
       OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_a_ok) <> v_rc
       OR (SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_a_ok) IS DISTINCT FROM v_lj THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): the appeal was not opened as one row: %', v_json;
    END IF;
    -- the same content appealed again, and the reader after it
    v_before := pg_temp.s2a4_snap(v_a_ok);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_a_ok))) IS DISTINCT FROM 'alreadyAppealed'
       OR pg_temp.s2a4_snap(v_a_ok) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): one refusal was appealed twice';
    END IF;
    v_json := public.my_listing_result(v_a_ok);
    IF v_json -> 'appeal' IS DISTINCT FROM '{"level": 1, "state": "open"}'::jsonb OR (v_json ->> 'may_appeal') IS DISTINCT FROM 'false'
       OR (v_json ->> 'may_ask_person') IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (c): the reader does not tell the open appeal: %', v_json;
    END IF;

    -- (d) the ask for a person
    FOR v_case IN SELECT * FROM (VALUES
      (1, v_ap_open, v_t_open, 'appealNotSettled'), (2, v_ap_noans, v_t_noans, 'appealNotSettled'), (3, v_ap_per, v_t_per, 'personDecided'),
      (4, v_ap_chg, v_t_chg, 'notRefused'), (5, v_ap_live, v_t_live, 'notRefused'), (6, v_ap_old, v_t_old, 'appealWindowClosed'),
      (7, v_ap_two, v_t_two, 'alreadyAsked'), (8, v_ap_two2, v_t_two, 'alreadyAsked'))
      AS t(n, appeal, ad, want)
    LOOP
      PERFORM pg_temp.s2a4_as(v_a);
      v_before := pg_temp.s2a4_snap(v_case.ad);
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_to_person(%L)', v_case.appeal)));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap(v_case.ad) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (d): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;
    PERFORM pg_temp.s2a4_as(v_sw);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_to_person(%L)', v_ap_ok))) IS DISTINCT FROM 'notYourAppeal'
       OR pg_temp.s2a4_code(pg_temp.s2a4_call('public.appeal_to_person(gen_random_uuid())')) IS DISTINCT FROM 'notYourAppeal' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (d): a stranger asked for a person';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_to_person(%L)', v_ap_ok))) IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (d): a visitor asked for a person';
    END IF;
    -- the reader promises it, the door does it once
    PERFORM pg_temp.s2a4_as(v_a);
    IF (public.my_listing_result(v_t_ok) ->> 'may_ask_person') IS DISTINCT FROM 'true'
       OR public.my_listing_result(v_t_ok) -> 'appeal' IS DISTINCT FROM '{"level": 1, "state": "upheld"}'::jsonb
       OR (public.my_listing_result(v_t_open) ->> 'may_ask_person') IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (d): the reader does not promise the ask the door allows';
    END IF;
    v_json := public.appeal_to_person(v_ap_ok);
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_t_ok) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a, public.screening_appeals b
                       WHERE a.id = v_ap_ok AND b.item_id = v_t_ok AND b.level = 2 AND b.state = 'open' AND b.answer_verdict_id IS NULL
                         AND b.verdict_id = a.verdict_id AND b.sentence = a.sentence AND b.appellant_id = v_a AND b.home_country_code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (d): the level 2 row was not written as the ask: %', v_json;
    END IF;
    IF pg_temp.s2a4_code(pg_temp.s2a4_call(format('public.appeal_to_person(%L)', v_ap_ok))) IS DISTINCT FROM 'alreadyAsked'
       OR (public.my_listing_result(v_t_ok) ->> 'may_ask_person') IS DISTINCT FROM 'false'
       OR public.my_listing_result(v_t_ok) -> 'appeal' IS DISTINCT FROM '{"level": 2, "state": "open"}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (d): the ask was not spent';
    END IF;

    -- (e) the public reasons, read as a visitor
    PERFORM pg_temp.s2a4_service();
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES
      ('e2e_mig_fx', 'fixable', v_code, true), ('e2e_mig_rl', 'rule', NULL, true), ('e2e_mig_rl2', 'rule', NULL, false), ('e2e_mig_sev', 'severe', NULL, true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_json := public.screening_reasons();
    IF jsonb_typeof(v_json) <> 'array'
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'kind' NOT IN ('rule', 'fixable') OR (SELECT count(*) FROM jsonb_object_keys(e)) <> 2)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'code' = 'e2e_mig_fx' AND e ->> 'kind' = 'fixable')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'code' = 'e2e_mig_rl' AND e ->> 'kind' = 'rule')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'code' IN ('e2e_mig_rl2', 'e2e_mig_sev', 'trafficking', 'provider_block'))
       OR (SELECT count(*) FROM jsonb_array_elements(v_json) e) <> (SELECT count(DISTINCT e ->> 'code') FROM jsonb_array_elements(v_json) e)
       OR position(v_code IN v_json::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof (e): the public reasons are wrong: %', v_json;
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-8-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-8-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2a48-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR to_regprocedure('pg_temp.s2a4_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 8 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070700') ON CONFLICT DO NOTHING;
