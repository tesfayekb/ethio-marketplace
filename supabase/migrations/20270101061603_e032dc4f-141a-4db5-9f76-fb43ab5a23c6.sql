-- cursor-stage3-set1, file 4 of 6 — A PERSON DECIDES WHAT WAITS (brief docs/governance/briefs/cursor-stage3-set1.md, contract 8; INC-1794).
--   0. screening_apply, one condition and one line (computed insertion in the live definition, md5 pinned): the release gate of
--      cursor-stage3-sec1 also asks about a message still waiting when a person releases it, so one its sender may not deliver is
--      hidden under releasedUndelivered.
--   1. screening_question_decide(p_question, p_part, p_decision, p_code, p_reviewer), service-only: a person's verdict on one part of a question,
--      of the shape of message_person_decide: a hidden part waits again, the verdict is written (screening_person_verdict) and screening_apply
--      shows or hides it as a judge's does; a private answer keeps its time.
--   2. screening_waiting_decide(p_kind, p_item, p_decision, p_reviewer), service-only: under the item's rows (the ad, the open appeal, the
--      conversation or the question: DEC-566) the item must still wait and the reviewer must not have written it. A hidden item under an open
--      appeal is decided as that appeal (appeal_person_apply); any other by message_person_decide or the question's core. A refusal hides it
--      under the code the judges named, or the report reason other's. The writer's strikes are then written by standing_apply alone: a release
--      ends them (a severe one is lifted), a refusal lifts a severe one.
--   3. admin_decide_waiting(p_kind, p_item, p_decision, p_reason), class staff: screening:decide under its second step, the dial
--      staff_moderation, the item's own market; release or refuse with a reason; audited screening.waiting_decide. admin_message_decision_reverse
--      and admin_ai_decision_review are not touched: they undo an AI's decision and keep answering severeStays.
-- e2e-areas: messages, admin-screening

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101090200') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4: the mark 20270101090200 (file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.admin_decide_waiting(text,uuid,text,text)') IS NOT NULL
     OR to_regprocedure('public.screening_waiting_decide(text,uuid,text,uuid)') IS NOT NULL
     OR to_regprocedure('public.screening_question_decide(uuid,text,text,text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4: a function of this file already exists';
  END IF;
  IF to_regprocedure('public.message_person_decide(uuid,text,text,uuid)') IS NULL OR to_regprocedure('public.appeal_person_apply(uuid,text,uuid)') IS NULL
     OR to_regprocedure('public.screening_person_verdict(text,uuid,text,uuid,jsonb)') IS NULL
     OR to_regprocedure('public.screening_apply(uuid,uuid)') IS NULL
     OR to_regprocedure('public.standing_apply(uuid,text,text,uuid,text,timestamptz)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4: a core this file calls is missing';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM '6f0232e8f4906d8050dc8a81f0ebdce3' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4: screening_apply is not the body this file was written over';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 0. the release gate also asks about a waiting message a person releases
DO $insert$
DECLARE
  v_def   text := replace(pg_get_functiondef('public.screening_apply(uuid,uuid)'::regprocedure), chr(13), '');
  v_pairs text[] := ARRAY[
    ARRAY['    IF v_msg.state = ''hidden'' AND v_target = ''delivered'' THEN',
      '    -- cursor-stage3-set1 (contract 8): and a waiting message a person releases'
        || chr(10) || '    IF v_target = ''delivered'' AND (v_msg.state = ''hidden'' OR (v_msg.state = ''pending'' AND v_verdict.pass = ''person'')) THEN'],
    ARRAY['    IF v_refusal IS NOT NULL THEN'
        || chr(10) || '      UPDATE public.messages m SET hidden_code = ''releasedUndelivered'', warn = false, judged_at = now() WHERE m.id = v_msg.id;',
      '    IF v_refusal IS NOT NULL THEN'
        || chr(10) || '      UPDATE public.messages m SET state = ''hidden'', hidden_at = coalesce(m.hidden_at, now()), hidden_code = ''releasedUndelivered'','
        || chr(10) || '             warn = false, judged_at = now() WHERE m.id = v_msg.id;']
  ];
  v_i     integer;
BEGIN
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 4: the part % to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
END
$insert$;
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 1. a person's verdict on one part of a question
CREATE FUNCTION public.screening_question_decide(p_question uuid, p_part text, p_decision text, p_code text, p_reviewer uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $part$
DECLARE
  v_q       public.listing_questions%ROWTYPE;
  v_codes   jsonb := CASE WHEN p_code IS NULL THEN '[]'::jsonb
                          ELSE jsonb_build_array(jsonb_build_object('code', p_code, 'box', 'description', 'evidence', '')) END;
  v_verdict uuid;
  v_job     uuid;
  v_claim   uuid := gen_random_uuid();
BEGIN
  -- the ad, its open appeal, then the question, as question_person_hide takes them (DEC-566); the job is taken last
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = p_question) FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.item_kind = 'question' AND a.item_id = p_question AND a.state = 'open' FOR UPDATE;
  SELECT q.* INTO v_q FROM public.listing_questions q WHERE q.id = p_question FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  IF p_part = 'question' AND p_decision = 'refuse' AND v_q.state = 'passed' AND v_q.answer_state IS NOT NULL THEN
    -- a shown, answered question refused for its own words: the apply would act on the answer, so the question is hidden here, then
    -- the verdict is written on its words
    UPDATE public.listing_questions q SET state = 'hidden', hidden_code = p_code, judged_at = now(), published_at = NULL WHERE q.id = p_question;
    v_verdict := public.screening_person_verdict('question', p_question, 'refuse', p_reviewer, v_codes);
    PERFORM public.standing_apply(v_q.asker_id, 'messaging', 'question', p_question, p_code);
    PERFORM public.log_audit('screening.apply', 'listing_questions', p_question::text,
                             jsonb_build_object('decision', 'refuse', 'state', 'hidden', 'verdict', v_verdict, 'part', 'question'));
    RETURN v_verdict;
  END IF;
  -- a hidden part waits again, so the apply reads it as a part that waits; a private answer's time is kept beside and put back below
  IF p_part = 'question' AND v_q.state = 'hidden' THEN
    UPDATE public.listing_questions q
       SET state = 'pending', hidden_code = NULL, judged_at = NULL,
           answered_at = CASE WHEN q.answer IS NULL THEN NULL ELSE q.answered_at END,
           answer_public = CASE WHEN q.answer IS NULL THEN NULL ELSE q.answer_public END
     WHERE q.id = p_question;
  ELSIF p_part = 'answer' AND v_q.answer_state = 'hidden' THEN
    UPDATE public.listing_questions q SET answer_state = 'pending', answer_hidden_code = NULL, answer_judged_at = NULL WHERE q.id = p_question;
  END IF;
  v_verdict := public.screening_person_verdict('question', p_question, CASE p_decision WHEN 'release' THEN 'pass' ELSE 'refuse' END,
                                               p_reviewer, v_codes);
  INSERT INTO public.screening_jobs (item_kind, item_id, state, stage, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
  VALUES ('question', p_question, 'claimed', 'apply', public.screening_fingerprint('question', p_question), now(), now() + interval '1 minute', now(), v_claim)
  RETURNING id INTO v_job;
  -- the part's state, its strike and its notices are written there, as for a judge's decision
  PERFORM public.screening_apply(v_job, v_claim);
  IF v_q.answered_at IS NOT NULL AND v_q.answer IS NULL THEN
    UPDATE public.listing_questions q SET answered_at = v_q.answered_at, answer_public = v_q.answer_public
     WHERE q.id = p_question AND q.answered_at IS NULL;
  END IF;
  RETURN v_verdict;
END
$part$;

-- ------------------------------------------------------------ 2. the decision on one waiting item
CREATE FUNCTION public.screening_waiting_decide(p_kind text, p_item uuid, p_decision text, p_reviewer uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $decide$
DECLARE
  v_w       record;
  v_appeal  uuid;
  v_hidden  boolean;
  v_code    text;
  v_state   text;
  v_hid     text;
BEGIN
  IF p_kind IS NULL OR p_kind NOT IN ('message', 'question') OR p_item IS NULL OR p_decision IS NULL OR p_decision NOT IN ('release', 'refuse')
     OR p_reviewer IS NULL THEN
    RAISE EXCEPTION 'screening_waiting_decide: a message or a question, release or refuse, and the person who decides';
  END IF;
  -- the rows in the one order every holder takes them (DEC-566): the ad, the open appeal, the conversation or the question; the job last
  PERFORM 1 FROM public.listings l
    WHERE l.id = CASE p_kind
                   WHEN 'message' THEN (SELECT c.listing_id FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = p_item)
                   ELSE (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = p_item) END
    FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = 'open' FOR UPDATE;
  PERFORM 1 FROM public.conversations c
    WHERE p_kind = 'message' AND c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_item) FOR UPDATE;
  PERFORM 1 FROM public.listing_questions q WHERE p_kind = 'question' AND q.id = p_item FOR UPDATE;
  -- read again under the locks: what no longer waits, or is gone, is not decided
  SELECT w.* INTO v_w FROM public.screening_waiting_item(p_kind, p_item) w;
  IF NOT FOUND THEN
    RETURN 'notWaiting';
  END IF;
  IF v_w.writer = p_reviewer THEN
    RETURN 'own';
  END IF;
  SELECT a.id INTO v_appeal FROM public.screening_appeals a
   WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = 'open' ORDER BY a.level DESC, a.created_at DESC LIMIT 1;
  IF p_kind = 'message' THEN
    SELECT m.state = 'hidden' INTO v_hidden FROM public.messages m WHERE m.id = p_item;
  ELSE
    SELECT CASE v_w.part WHEN 'question' THEN q.state = 'hidden' ELSE q.answer_state = 'hidden' END INTO v_hidden
      FROM public.listing_questions q WHERE q.id = p_item;
  END IF;
  IF v_appeal IS NOT NULL AND v_hidden THEN
    -- the appeal's own road: its close, its strike and its notices, as a person's answer to it
    PERFORM public.appeal_person_apply(v_appeal, CASE p_decision WHEN 'release' THEN 'overturned' ELSE 'upheld' END, p_reviewer);
  ELSE
    IF p_decision = 'refuse' THEN
      -- the code the judges named in their newest reading, severe first; none named, the report reason other's
      v_code := coalesce(
        (SELECT e.v ->> 'code'
           FROM public.screening_verdicts v
          CROSS JOIN LATERAL jsonb_array_elements(v.codes) WITH ORDINALITY e(v, i)
           LEFT JOIN public.screening_policy p ON p.code = e.v ->> 'code'
          WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.pass <> 'person' AND p.kind IS DISTINCT FROM 'fixable'
            AND v.fingerprint = (SELECT n.fingerprint FROM public.screening_verdicts n
                                  WHERE n.item_kind = p_kind AND n.item_id = p_item AND n.pass <> 'person'
                                  ORDER BY n.created_at DESC, n.id DESC LIMIT 1)
          ORDER BY (p.kind = 'severe') DESC NULLS LAST, v.created_at DESC, e.i LIMIT 1),
        (SELECT r.code FROM public.report_reasons r WHERE r.reason = 'other'));
    END IF;
    IF p_kind = 'message' THEN
      PERFORM public.message_person_decide(p_item, CASE p_decision WHEN 'release' THEN 'pass' ELSE 'refuse' END, v_code, p_reviewer);
    ELSE
      PERFORM public.screening_question_decide(p_item, v_w.part, p_decision, v_code, p_reviewer);
    END IF;
  END IF;
  -- the writer's stop ends by this verdict: standing_apply reads it, a release ends the item's strike (a severe one lifted), a refusal
  -- lifts a severe one
  PERFORM public.standing_apply(s.person_id, s.track, s.item_kind, s.item_id, NULL)
     FROM public.standing_strikes s
    WHERE s.item_kind = p_kind AND s.item_id = p_item AND s.person_id = v_w.writer AND s.overturned_at IS NULL
      AND (CASE WHEN s.severe THEN s.lifted_at IS NULL ELSE p_decision = 'release' END);
  -- what the decision says must be what stands, or nothing of it does
  IF p_kind = 'message' THEN
    SELECT m.state, m.hidden_code INTO v_state, v_hid FROM public.messages m WHERE m.id = p_item;
  ELSE
    SELECT CASE v_w.part WHEN 'question' THEN q.state ELSE q.answer_state END INTO v_state FROM public.listing_questions q WHERE q.id = p_item;
  END IF;
  IF v_state IS NULL
     OR (p_decision = 'refuse' AND v_state <> 'hidden')
     OR (p_decision = 'release' AND v_state NOT IN ('delivered', 'passed') AND v_hid IS DISTINCT FROM 'releasedUndelivered') THEN
    RAISE EXCEPTION 'screening_waiting_decide: the decision on % % was not applied (%)', p_kind, p_item, v_state;
  END IF;
  RETURN v_state;
END
$decide$;

-- ------------------------------------------------------------ 3. the door
CREATE FUNCTION public.admin_decide_waiting(p_kind text, p_item uuid, p_decision text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_place  character(2);
  v_reason text := btrim(coalesce(p_reason, ''));
  v_out    text;
BEGIN
  v_place := CASE p_kind WHEN 'message' THEN (SELECT m.country_code FROM public.messages m WHERE m.id = p_item)
                         WHEN 'question' THEN (SELECT q.country_code FROM public.listing_questions q WHERE q.id = p_item) END;
  IF v_place IS NULL THEN
    -- an item that is gone has no market: one the caller decides in stands for it, so the answer is notWaiting
    SELECT s.countries[1] INTO v_place FROM public.has_permission_scoped_core(auth.uid(), 'screening', 'decide', NULL, 'filter') s;
  END IF;
  v_ctx := public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_place, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('release', 'refuse') THEN PERFORM public.door_refuse('badValue', 'decision'); END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('message', 'question') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_item IS NULL THEN PERFORM public.door_refuse('notWaiting'); END IF;
  v_out := public.screening_waiting_decide(p_kind, p_item, p_decision, v_ctx.uid);
  IF v_out = 'notWaiting' THEN PERFORM public.door_refuse('notWaiting'); END IF;
  -- nobody decides about their own words
  IF v_out = 'own' THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  PERFORM public.log_audit('screening.waiting_decide', CASE p_kind WHEN 'message' THEN 'messages' ELSE 'listing_questions' END, p_item::text,
                           jsonb_build_object('kind', p_kind, 'decision', p_decision, 'state', v_out, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'state', v_out);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_decide_waiting', 'staff_moderation', SQLERRM);
END
$function$;

COMMENT ON FUNCTION public.screening_question_decide(uuid, text, text, text, uuid) IS
  'cursor-stage3-set1 (contract 8): a person''s verdict on one part of a question, written by screening_person_verdict and applied by screening_apply. Service-only; called by screening_waiting_decide.';
COMMENT ON FUNCTION public.screening_waiting_decide(text, uuid, text, uuid) IS
  'cursor-stage3-set1 (contract 8): decides one waiting message or question (release or refuse) under its rows'' locks; answers notWaiting, own, or the state it left. Service-only; called by admin_decide_waiting.';
COMMENT ON FUNCTION public.admin_decide_waiting(text, uuid, text, text) IS
  'cursor-stage3-set1 (contract 8): a person releases or refuses a message or a question that waits. screening:decide with its second factor, the dial staff_moderation, the item''s own market; audited screening.waiting_decide.';

REVOKE ALL ON FUNCTION public.screening_question_decide(uuid, text, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_question_decide(uuid, text, text, text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_waiting_decide(text, uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_waiting_decide(text, uuid, text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.admin_decide_waiting(text, uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_waiting(text, uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: screening_apply and the two cores closed to the browser roles, the door open to a signed-in caller alone; flags and bodies.
--   (b) the refusals: a member, no reason, an unknown decision, a decider's own words, an item that does not wait and one that is gone.
--   (c) a writer stopped by a severe hidden message is not stopped after the release; the message is delivered. A failed message refused is
--       hidden under the other reason's code; a doubt released is delivered; a refusal under an open appeal released closes it overturned; a waiting message released is
--       delivered while its sender may write and stays hidden under releasedUndelivered when not; a shown,
--       answered question refused is hidden alone. A severe answer refused stays hidden with its strike lifted; a
--       failed question released is shown; a hidden private-answered question released keeps its answer's time. Each decision is audited.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_staff  text;
  v_own    text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_conv   uuid;
  v_msgs   uuid[] := ARRAY[]::uuid[];
  v_qa     uuid := gen_random_uuid();
  v_qf     uuid := gen_random_uuid();
  v_qp     uuid := gen_random_uuid();
  v_qs     uuid := gen_random_uuid();
  v_i      integer;
  v_job    uuid;
  v_got    text;
  v_fn     text;
BEGIN
  FOREACH v_fn IN ARRAY ARRAY['public.screening_question_decide(uuid,text,text,text,uuid)', 'public.screening_waiting_decide(text,uuid,text,uuid)',
                              'public.admin_decide_waiting(text,uuid,text,text)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT p.proacl FROM pg_proc p WHERE p.oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn LIKE '%admin_decide_waiting%')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_question_decide(uuid,text,text,text,uuid)'::regprocedure), chr(13), ''))
       IS DISTINCT FROM '1b5393ddcb06561443eef7549f0e76a5'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_waiting_decide(text,uuid,text,uuid)'::regprocedure), chr(13), ''))
       IS DISTINCT FROM '17da6318577a943c358ea1e6fc4b2662'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.admin_decide_waiting(text,uuid,text,text)'::regprocedure), chr(13), ''))
       IS DISTINCT FROM 'd2b8ea68678ecf1a47abfa7103a88fba' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof (a): a body is not the one this file declares';
  END IF;
  IF has_function_privilege('anon', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), ''))
       IS DISTINCT FROM 'cfd7c089e4b816252d9545d55ff50eff' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof (a): the grants or body of screening_apply differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-set1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u, unnest(ARRAY['conversation_open', 'message_send', 'staff_moderation']) act
    ON CONFLICT DO NOTHING;
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the decider; the buyer holds the same permission, to be refused for their own words
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_s, v_b]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_s, v_b]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_s, v_b]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-decide', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-decide' AND r.name = 'screening' AND p.action IN ('view', 'decide');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country)
    SELECT u, o.id, 'country', v_code FROM public.roles o, unnest(ARRAY[v_s, v_b]) u WHERE o.name = v_tag || '-decide';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    v_own := json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text;
    -- six messages of the buyer: a severe hold with its strike, a failed one, a doubt, a refusal under an open appeal whose judging failed,
    -- two more failed ones still waiting
    FOR v_i IN 1 .. 6 LOOP
      v_ans := public.message_store(v_b, CASE WHEN v_conv IS NULL THEN v_pub END, v_conv, gen_random_uuid(), 'Scratch words ' || v_i);
      v_conv := (v_ans ->> 'conversation')::uuid;
      v_msgs := v_msgs || (v_ans ->> 'message')::uuid;
    END LOOP;
    IF cardinality(v_msgs) <> 6 OR array_position(v_msgs, NULL) IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof (messages): %', v_ans; END IF;
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'applied', lease_until = NULL, claim_token = NULL
     WHERE j.item_kind = 'message' AND j.item_id = ANY (ARRAY[v_msgs[1], v_msgs[3]]) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL
     WHERE j.item_kind = 'message' AND j.item_id = ANY (ARRAY[v_msgs[2], v_msgs[5], v_msgs[6]]) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages m SET state = 'hidden', hidden_at = now(), judged_at = now(), hidden_code = CASE WHEN m.id = v_msgs[1] THEN 'child_safety' END
     WHERE m.id = ANY (ARRAY[v_msgs[1], v_msgs[3]]) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('message', v_msgs[1], 'second', public.screening_fingerprint('message', v_msgs[1]), 'hold',
            '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig'),
           ('message', v_msgs[3], 'second', public.screening_fingerprint('message', v_msgs[3]), 'hold', '[]'::jsonb, 'e2e-mig');
    PERFORM public.standing_apply(v_b, 'messaging', 'message', v_msgs[1], 'child_safety');
    -- an answer a severe hold hid (the seller's strike), a failed question, and a hidden question the seller had answered privately
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, answer, answer_state, answer_public, answered_at, country_code)
    VALUES (v_qa, v_ad, v_m, 'Scratch question shown', 'passed', now(), 'Scratch answer held', 'hidden', true, now(), v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('question', v_qa, 'second', public.screening_fingerprint('question', v_qa), 'hold',
            '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    PERFORM public.standing_apply(v_a, 'messaging', 'question', v_qa, 'child_safety');
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, country_code) VALUES (v_qf, v_ad, v_m, 'Scratch question waits', v_code);
    v_job := public.screening_enqueue('question', v_qf);
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed'
     WHERE j.id = v_job AND j.item_id = v_qf AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, hidden_code, judged_at, answer_public, answered_at, country_code)
    VALUES (v_qp, v_ad, v_m, 'Scratch private question', 'hidden', 'child_safety', now(), false, now(), v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('question', v_qp, 'second', public.screening_fingerprint('question', v_qp), 'hold',
            '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    PERFORM public.standing_apply(v_m, 'messaging', 'question', v_qp, 'child_safety');
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL
     WHERE j.item_kind = 'message' AND j.item_id = v_msgs[4] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages m SET state = 'hidden', hidden_at = now(), judged_at = now()
     WHERE m.id = v_msgs[4] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('message', v_msgs[4], 'second', public.screening_fingerprint('message', v_msgs[4]), 'refuse', '[]'::jsonb, 'e2e-mig')
    RETURNING id INTO v_job;
    INSERT INTO public.screening_appeals (item_kind, item_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('message', v_msgs[4], v_job, v_b, v_code, 'scratch sentence', 1, 'open');
    -- (b) the refusals
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated')::text, true);
    v_got := public.admin_decide_waiting('message', v_msgs[1], 'release', 'proof') ->> 'message';
    PERFORM set_config('request.jwt.claims', v_own, true);
    v_got := v_got || ' ' || (public.admin_decide_waiting('message', v_msgs[1], 'release', 'proof') ->> 'message');
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_decide_waiting('message', v_msgs[1], 'release', ' ') ->> 'message')
             || ' ' || (public.admin_decide_waiting('message', v_msgs[1], 'keep', 'proof') ->> 'message')
             || ' ' || (public.admin_decide_waiting('ad', v_msgs[1], 'release', 'proof') ->> 'message')
             || ' ' || (public.admin_decide_waiting('message', gen_random_uuid(), 'release', 'proof') ->> 'message')
             || ' ' || public.message_frozen(v_b)::text;
    IF v_got IS DISTINCT FROM 'permissionDenied permissionDenied:own noteRequired badValue:decision badValue:kind notWaiting true' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof (b): %', v_got;
    END IF;
    -- (c) each decision
    v_ans := public.admin_decide_waiting('message', v_msgs[1], 'release', 'proof');
    v_got := coalesce(v_ans ->> 'state', v_ans ->> 'message') || ' ' || public.message_frozen(v_b)::text
             || ' ' || (SELECT (s.lifted_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_msgs[1])
             || ' ' || coalesce(public.admin_decide_waiting('message', v_msgs[1], 'release', 'proof') ->> 'message', 'decided again');
    -- the doubt first: the refusal after it is the buyer's second strike, which limits them
    v_ans := public.admin_decide_waiting('message', v_msgs[3], 'release', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message');
    -- under an open appeal: decided as the appeal is, which closes overturned
    v_ans := public.admin_decide_waiting('message', v_msgs[4], 'release', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message')
             || ' ' || (SELECT a.state FROM public.screening_appeals a WHERE a.item_id = v_msgs[4]);
    v_ans := public.admin_decide_waiting('message', v_msgs[5], 'release', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message');
    v_ans := public.admin_decide_waiting('message', v_msgs[2], 'refuse', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message')
             || ' ' || (SELECT m.hidden_code = (SELECT r.code FROM public.report_reasons r WHERE r.reason = 'other') FROM public.messages m WHERE m.id = v_msgs[2])::text;
    -- the buyer is limited now: a waiting message released stays hidden, under releasedUndelivered
    v_ans := public.admin_decide_waiting('message', v_msgs[6], 'release', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message')
             || ' ' || (SELECT m.hidden_code || ' ' || (m.delivered_at IS NULL)::text FROM public.messages m WHERE m.id = v_msgs[6]);
    v_ans := public.admin_decide_waiting('question', v_qa, 'refuse', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message')
             || ' ' || (SELECT q.answer_hidden_code || ' ' || (s.lifted_at IS NOT NULL)::text
                          FROM public.listing_questions q JOIN public.standing_strikes s ON s.item_id = q.id WHERE q.id = v_qa)
             || ' ' || public.message_frozen(v_a)::text;
    v_ans := public.admin_decide_waiting('question', v_qf, 'release', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message');
    v_ans := public.admin_decide_waiting('question', v_qp, 'release', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message')
             || ' ' || (SELECT (q.answered_at IS NOT NULL AND q.answer_public IS FALSE)::text FROM public.listing_questions q WHERE q.id = v_qp)
             || ' ' || public.message_frozen(v_m)::text;
    -- a shown, answered question whose asker's severe strike nobody ended: refused for its own words, the answer left as it was
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, answer, answer_state, answer_public, answered_at, published_at, country_code)
    VALUES (v_qs, v_ad, v_m, 'Scratch shown question', 'passed', now(), 'Scratch shown answer', 'passed', true, now(), now(), v_code);
    PERFORM public.standing_apply(v_m, 'messaging', 'question', v_qs, 'child_safety');
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_decide_waiting('question', v_qs, 'refuse', 'proof');
    v_got := v_got || ' | ' || coalesce(v_ans ->> 'state', v_ans ->> 'message')
             || ' ' || (SELECT q.state || ' ' || q.answer_state || ' ' || (q.published_at IS NULL)::text || ' ' || (s.lifted_at IS NOT NULL)::text
                          FROM public.listing_questions q JOIN public.standing_strikes s ON s.item_id = q.id WHERE q.id = v_qs);
    v_got := v_got || ' | ' || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.waiting_decide' AND a.actor_id = v_s)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'delivered false true notWaiting | delivered | delivered overturned | delivered | hidden true | hidden releasedUndelivered true | hidden child_safety true false | passed | passed true false | hidden hidden passed true true | 10' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof (c): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-set1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-set1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 4 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101090300') ON CONFLICT DO NOTHING;
