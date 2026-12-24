-- e2e-areas: messages, admin-safety, my-listings
-- cursor-stage3-x2 file 10 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 11, A KEPT APPEAL REACHES A PERSON (INC-1724): the appeal of a strike that limits its person now, kept by the AI,
--   opens the second level by itself, for an ad, a message and a question alike; a person decides all three.
-- Chained after the mark 20261224030800; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224030800') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10: the mark 20261224030800 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224030900') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10: a mark at or past 20261224030900 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_ask_check(uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '5afd6bff3145e4f37bd4f87e91d06d52' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10: the live screening_ask_check is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notify_appeal_result()'::regprocedure)
     IS DISTINCT FROM '1424c61e8f4f2ff31499f1d1c034f9b6' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10: the live notify_appeal_result is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_decide_appeal(uuid,text,text)'::regprocedure)
     IS DISTINCT FROM '1d7c21dc8da63addfd010685c97daad8' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10: the live admin_decide_appeal is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure)
     IS DISTINCT FROM '237eb7bd18ee46256dcfdaaed30369ae' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10: the live admin_screening_exceptions is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a person's decision on the appeal of a message or a question
CREATE FUNCTION public.appeal_person_apply(p_appeal uuid, p_outcome text, p_reviewer uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $person$
DECLARE
  v_a       public.screening_appeals%ROWTYPE;
  v_verdict uuid;
  v_job     uuid;
  v_claim   uuid := gen_random_uuid();
BEGIN
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal AND a.item_kind IN ('message', 'question');
  IF NOT FOUND OR p_outcome NOT IN ('upheld', 'overturned') THEN
    RAISE EXCEPTION 'appeal_person_apply: an open appeal of a message or a question, and an outcome';
  END IF;
  -- the rows in the one order every holder takes them (DEC-566): a question's ad, the appeal, a message's conversation, then the job
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE v_a.item_kind = 'question' AND q.id = v_a.item_id) FOR UPDATE;
  PERFORM 1 FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE v_a.item_kind = 'message' AND m.id = v_a.item_id) FOR UPDATE;
  v_verdict := public.screening_person_verdict(v_a.item_kind, v_a.item_id, CASE WHEN p_outcome = 'overturned' THEN 'pass' ELSE 'refuse' END, p_reviewer);
  INSERT INTO public.screening_jobs (item_kind, item_id, state, stage, appeal_id, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
  VALUES (v_a.item_kind, v_a.item_id, 'claimed', 'apply', v_a.id, public.screening_fingerprint(v_a.item_kind, v_a.item_id), now(), now() + interval '1 minute', now(), v_claim)
  RETURNING id INTO v_job;
  -- the item's state, the appeal's close, the strike and limit it ends and the notices are written there, as for the appeal judge's answer
  PERFORM public.screening_apply(v_job, v_claim);
  RETURN v_verdict;
END
$person$;
COMMENT ON FUNCTION public.appeal_person_apply(uuid, text, uuid) IS
  'cursor-stage3-x2 (INC-1724): a person''s decision on an appeal of a message or a question, applied by screening_apply as the appeal judge''s is. Answers the verdict.';
REVOKE ALL ON FUNCTION public.appeal_person_apply(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.appeal_person_apply(uuid, text, uuid) TO service_role;


-- ------------------------------------------------------------ 2. the AI keeps an appeal of a live limit (appeal_judged_kept, file 9): its notice says a person decides, with nothing to ask
CREATE OR REPLACE FUNCTION public.notify_appeal_result()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.notify_emit(
    'appeal.result', NEW.appellant_id, NULL, NEW.id::text,
    jsonb_build_object('appeal', NEW.id::text, 'level', NEW.level::text,
                       'state', CASE WHEN NEW.state = 'upheld' AND NEW.answer_verdict_id IS NULL THEN 'left'
                                     -- cursor-stage3-x2 (INC-1724): a person decides now, by itself
                                     WHEN NEW.state = 'upheld' AND NEW.level = 1 AND EXISTS (
                                       SELECT 1 FROM public.screening_appeals a WHERE a.verdict_id = NEW.verdict_id AND a.level = 2 AND a.state = 'open') THEN 'person'
                                     ELSE NEW.state END)
    || CASE WHEN NEW.listing_id IS NOT NULL THEN jsonb_build_object('listing', NEW.listing_id::text) ELSE '{}'::jsonb END);
  RETURN NULL;
END
$function$;;
CREATE OR REPLACE FUNCTION public.screening_ask_check(p_appeal uuid, p_user uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_a  public.screening_appeals%ROWTYPE;
  v_av public.screening_verdicts%ROWTYPE;
BEGIN
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal;
  IF NOT FOUND OR p_user IS NULL OR v_a.appellant_id IS DISTINCT FROM p_user THEN RETURN 'notYourAppeal'; END IF;
  -- the second level is the ask itself
  IF v_a.level <> 1 THEN RETURN 'alreadyAsked'; END IF;
  IF v_a.state <> 'upheld' OR v_a.answer_verdict_id IS NULL THEN RETURN 'appealNotSettled'; END IF;
  SELECT * INTO v_av FROM public.screening_verdicts v WHERE v.id = v_a.answer_verdict_id;
  IF v_av.pass = 'person' THEN RETURN 'personDecided'; END IF;
  IF v_av.pass <> 'appeal' THEN RETURN 'appealNotSettled'; END IF;
  -- cursor-stage3-x2 (INC-1724): an ad, a message and a question alike
  IF NOT public.screening_item_refused(v_a.item_kind, v_a.item_id)
     OR (SELECT v.fingerprint FROM public.screening_verdicts v WHERE v.id = v_a.verdict_id) IS DISTINCT FROM public.screening_fingerprint(v_a.item_kind, v_a.item_id) THEN
    RETURN 'notRefused';
  END IF;
  IF now() > v_av.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_a.home_country_code)::integer) THEN
    RETURN 'appealWindowClosed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.verdict_id = v_a.verdict_id AND a.level = 2) THEN RETURN 'alreadyAsked'; END IF;
  RETURN NULL;
END
$function$;;

-- ------------------------------------------------------------ 3. the staff's list and decision, all three kinds
CREATE OR REPLACE FUNCTION public.admin_decide_appeal(p_appeal uuid, p_outcome text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_scope   character(2);
  v_listing uuid;
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_appeal  public.screening_appeals%ROWTYPE;
  v_judged  text;
  v_status  text;
  v_seller  uuid;
  v_verdict uuid;
  v_stale   boolean;
  v_kind    text;
  v_item    uuid;
BEGIN
  -- Stage 2 (A4), Part C: a person decides an open appeal that a person decides. screening:decide with its second factor, the dial
  -- staff_moderation, the authority over the appeal's market (matched).
  -- the first read of the appeal takes no lock: it names the appeal's market (the authority) and the appeal's ad (the lock below)
  SELECT a.home_country_code, a.listing_id, a.item_kind, a.item_id INTO v_scope, v_listing, v_kind, v_item FROM public.screening_appeals a WHERE a.id = p_appeal;
  PERFORM public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_scope, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_outcome IS NULL OR p_outcome NOT IN ('upheld', 'overturned') THEN PERFORM public.door_refuse('badValue', 'outcome'); END IF;
  -- DEC-566, the lock order: the ad's row first, then the appeal's row (every writer of an ad's status holds the ad before any of its appeals)
  SELECT l.status, l.seller_id INTO v_status, v_seller FROM public.listings l WHERE l.id = v_listing FOR UPDATE;
  -- cursor-stage3-x2 (INC-1724): a question's ad before the appeal, a message's conversation after it, the order screening_apply holds
  PERFORM 1 FROM public.listings l WHERE v_kind = 'question' AND l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_item) FOR UPDATE;
  SELECT * INTO v_appeal FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal that is not there, or no longer open, was settled while the person read it
  IF NOT FOUND OR v_appeal.state <> 'open' THEN PERFORM public.door_refuse('staleAppeal'); END IF;
  IF NOT public.screening_appeal_for_person(v_appeal.id) THEN
    PERFORM public.door_refuse('appealNotForPerson');
  END IF;
  PERFORM 1 FROM public.conversations c WHERE v_kind = 'message' AND c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_item) FOR UPDATE;
  SELECT v.fingerprint INTO v_judged FROM public.screening_verdicts v WHERE v.id = v_appeal.verdict_id;
  -- a stale appeal: the ad is no longer refused, or no longer has the content the appealed verdict judged. It may be closed (upheld, with no
  -- answer and no person's verdict), never overturned.
  v_stale := NOT FOUND OR NOT public.screening_item_refused(v_kind, v_item)
             OR v_judged IS DISTINCT FROM public.screening_fingerprint(v_kind, v_item);
  IF v_stale AND p_outcome = 'overturned' THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  -- DEC-403: a person never decides the appeal of their own ad
  IF v_seller = v_uid OR v_appeal.appellant_id = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF v_kind <> 'listing' AND NOT v_stale THEN
    PERFORM public.appeal_person_apply(p_appeal, p_outcome, v_uid);
  ELSIF p_outcome = 'overturned' THEN
    -- the state machine moves the ad, writes the person's verdict and closes the appeal through the close core
    PERFORM public.transition_listing_core(v_appeal.listing_id, 'active');
  ELSIF v_stale THEN
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', NULL);
  ELSE
    v_verdict := public.screening_person_verdict('listing', v_appeal.listing_id, 'refuse', v_uid);
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', v_verdict);
  END IF;
  PERFORM public.log_audit('screening.appeal_decide', CASE v_kind WHEN 'message' THEN 'messages' WHEN 'question' THEN 'listing_questions' ELSE 'listings' END, v_item::text,
    jsonb_build_object('appeal', p_appeal, 'level', v_appeal.level, 'outcome', p_outcome, 'reason', v_reason)
    || CASE WHEN v_stale THEN jsonb_build_object('stale', true) ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'outcome', p_outcome);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_decide_appeal', 'staff_moderation', SQLERRM);
END $function$;;
CREATE OR REPLACE FUNCTION public.admin_screening_exceptions(p_kind text, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: what a person decides — the ads held, or the open appeals a person decides; oldest first.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_kind IS NULL OR p_kind NOT IN ('held', 'appeal') THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  IF p_kind = 'held' THEN
    WITH hits AS MATERIALIZED (
      SELECT l.id, l.updated_at FROM public.listings l
       WHERE l.status = 'held' AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
    ), page AS (
      SELECT h.id, h.updated_at FROM hits h ORDER BY h.updated_at ASC, h.id ASC LIMIT p_limit OFFSET p_offset
    )
    SELECT jsonb_build_object(
             'total', (SELECT count(*) FROM hits),
             'rows', coalesce((
               SELECT jsonb_agg(jsonb_build_object(
                        'listing_id', l.id, 'title', l.title, 'country', l.home_country_code,
                        'held_at', coalesce(v.created_at, l.updated_at),
                        'severe', coalesce(l.screening ->> 'severe', '') = 'true',
                        'codes', coalesce(v.codes, '[]'::jsonb))
                      ORDER BY pg.updated_at ASC, pg.id ASC)
                 FROM page pg
                 JOIN public.listings l ON l.id = pg.id
                 LEFT JOIN public.screening_verdicts v
                        ON v.id = CASE WHEN l.screening ->> 'verdict_id' ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                                       THEN (l.screening ->> 'verdict_id')::uuid END), '[]'::jsonb))
      INTO v_answer;
  ELSE
    WITH hits AS MATERIALIZED (
      SELECT a.id, a.created_at FROM public.screening_appeals a
       WHERE a.state = 'open' AND public.screening_appeal_for_person(a.id)
         AND (v_ctx.countries IS NULL OR a.home_country_code = ANY (v_ctx.countries))
    ), page AS (
      SELECT h.id, h.created_at FROM hits h ORDER BY h.created_at ASC, h.id ASC LIMIT p_limit OFFSET p_offset
    )
    SELECT jsonb_build_object(
             'total', (SELECT count(*) FROM hits),
             'rows', coalesce((
               SELECT jsonb_agg(jsonb_build_object(
                        'appeal_id', a.id, 'listing_id', l.id, 'title', l.title, 'level', a.level, 'country', a.home_country_code,
                        'sentence', a.sentence, 'asked_at', a.created_at, 'due_at', a.due_at,
                        -- cursor-stage3-x2 (INC-1724): what is appealed. A message's words are the reading door's, so its codes come without
                        -- the words they were found in; a question's part is given here, as it was written for the ad's page
                        'codes', CASE WHEN a.item_kind = 'message'
                                      THEN (SELECT coalesce(jsonb_agg(e.v - 'evidence'), '[]'::jsonb) FROM jsonb_array_elements(v.codes) e(v)) ELSE v.codes END,
                        'kind', a.item_kind, 'conversation', m.conversation_id, 'seq', m.seq,
                        'text', CASE WHEN q.state = 'hidden' THEN q.body ELSE q.answer END)
                      ORDER BY pg.created_at ASC, pg.id ASC)
                 FROM page pg
                 JOIN public.screening_appeals a ON a.id = pg.id
                 JOIN public.screening_verdicts v ON v.id = a.verdict_id
                 LEFT JOIN public.messages m ON a.item_kind = 'message' AND m.id = a.item_id
                 LEFT JOIN public.conversations c ON c.id = m.conversation_id
                 LEFT JOIN public.listing_questions q ON a.item_kind = 'question' AND q.id = a.item_id
                 LEFT JOIN public.listings l ON l.id = coalesce(a.listing_id, c.listing_id, q.listing_id)), '[]'::jsonb))
      INTO v_answer;
  END IF;
  RETURN v_answer;
END $function$;;

-- ------------------------------------------------------------ 4. the proof
-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.screening_ask_check(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_ask_check(uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.notify_appeal_result() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_decide_appeal(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_appeal(uuid,text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_screening_exceptions(text,integer,integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_exceptions(text,integer,integer) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-10
-- (a) a kept appeal of a live limit from an ad, a message and a question, each applied from its own claimed job, opens the second level by itself, due
-- and alerted, and says so; one that ends in a doubt opens none; a kept appeal of a strike
-- with no live limit opens none, and its one ask works for a message; (b) the staff's list names each kind, a message with no word; (c) a person
-- overturns the message's (delivered, strike and limit ended, told), upholds the question's (final: asking again is refused), overturns nothing twice,
-- and never decides their own.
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
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_conv   uuid;
  v_q      uuid;
  v_plain  uuid;
  v_doubt  uuid;
  v_item   uuid;
  v_kind   text;
  v_strike uuid;
  v_verd   uuid;
  v_ap     uuid;
  v_job    uuid;
  v_why    text := 'Read with the whole conversation';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f10-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s]) u, unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'staff_moderation', 'appeal']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all' AND (r.name, p.action) IN (('screening', 'view'), ('screening', 'decide'), ('standing', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Limited secret words');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg := v_ans ->> 'message';
    v_plain := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Plain secret words') ->> 'message')::uuid;
    v_doubt := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Doubted secret words') ->> 'message')::uuid;
    INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code) VALUES (v_ad, v_b, 'A hidden question', v_code) RETURNING id INTO v_q;
    -- three refused items, a fourth whose appeal ends in a doubt and a fifth with no limit, each as the judges leave it: a verdict, its state, its strike
    FOR v_kind, v_item IN SELECT * FROM (VALUES ('listing', v_ad), ('message', v_msg::uuid), ('question', v_q), ('message', v_doubt), ('message', v_plain)) x LOOP
      UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE item_id = v_item AND state IN ('queued', 'claimed')
         AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version, created_at)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, 'second', public.screening_fingerprint(v_kind, v_item), 'refuse',
              '[{"code": "scam", "box": "description", "evidence": "secret"}]'::jsonb, 'e2e-mig', clock_timestamp()) RETURNING id INTO v_verd;
      UPDATE public.listings SET status = 'rejected' WHERE id = v_item AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
      UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now(), hidden_code = 'scam' WHERE id = v_item AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      UPDATE public.listing_questions SET state = 'hidden', judged_at = now(), hidden_code = 'scam' WHERE id = v_item AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
      VALUES (CASE WHEN v_kind = 'listing' THEN v_a ELSE v_b END, CASE WHEN v_kind = 'listing' THEN 'posting' ELSE 'messaging' END, v_kind, v_item, 'scam', false,
              CASE WHEN v_item = v_plain THEN 1 ELSE 2 END, v_code) RETURNING id INTO v_strike;
      IF v_item <> v_plain THEN
        INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, home_country_code)
        SELECT s.person_id, s.track, s.id, now() + interval '3 days', v_code FROM public.standing_strikes s WHERE s.id = v_strike;
      END IF;
      -- the appeal judge keeps it: its own claimed job, applied as the worker applies it
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
      SELECT v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, v_verd, s.person_id, v_code, 'It was fair', 1 FROM public.standing_strikes s WHERE s.id = v_strike
      RETURNING id INTO v_ap;
      INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, appeal_id, fingerprint, claimed_at, lease_until, heartbeat_at, claim_token)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, 'claimed', 'apply', v_ap, public.screening_fingerprint(v_kind, v_item), now(), now() + interval '1 minute', now(), v_ap) RETURNING id INTO v_job;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, decision, codes, rules_version, created_at)
      VALUES (v_kind, v_item, CASE WHEN v_kind = 'listing' THEN v_item END, v_job, 'appeal', public.screening_fingerprint(v_kind, v_item), CASE WHEN v_item = v_doubt THEN 'hold' ELSE 'refuse' END,
              CASE WHEN v_item = v_doubt THEN '[]' ELSE '[{"code": "scam", "box": "description", "evidence": "secret"}]' END::jsonb, 'e2e-mig', clock_timestamp());
      v_ans := public.screening_apply(v_job, v_ap);
      IF (v_ans ->> 'applied')::boolean IS NOT TRUE THEN RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof (a): the appeal of a % was answered %', v_kind, v_ans; END IF;
    END LOOP;
    -- (a)
    v_got := (SELECT string_agg(a.item_kind, ',' ORDER BY a.item_kind) FROM public.screening_appeals a WHERE a.level = 2 AND a.state = 'open' AND a.home_country_code = v_code);
    v_got := v_got || ' ' || (SELECT count(*) FILTER (WHERE n.facts ->> 'state' = 'person') || ' ' || count(*) FILTER (WHERE n.facts ->> 'state' = 'upheld') FROM public.notices n WHERE n.event = 'appeal.result' AND n.user_id IN (v_a, v_b));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.appeal_to_person(v_ap) ->> 'level');
    v_got := v_got || ' ' || (public.appeal_to_person(v_ap) ->> 'message');
    v_got := v_got || ' ' || (SELECT count(*) || ' ' || bool_and(a.due_at BETWEEN now() + interval '1 day' AND now() + interval '3 days')::text FROM public.screening_appeals a WHERE a.level = 2 AND a.due_at IS NOT NULL AND a.home_country_code = v_code);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'staff.standing_case' AND n.country_code = v_code AND n.facts ? 'appeal');
    IF v_got IS DISTINCT FROM 'listing,message,question 3 2 2 alreadyAsked 3 true 3' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof (a): %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := public.admin_screening_exceptions('appeal', 50, 0);
    v_got := (SELECT string_agg(r ->> 'kind', ',' ORDER BY r ->> 'kind') || ' ' || bool_and((r ->> 'listing_id')::uuid = v_ad)::text || ' ' || max(r ->> 'text') || ' ' || bool_or(r ->> 'kind' = 'message' AND r::text LIKE '%secret%')::text
                FROM jsonb_array_elements(v_ans -> 'rows') r WHERE r ->> 'country' = v_code);
    IF v_got IS DISTINCT FROM 'listing,message,message,question true A hidden question false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof (b): %', v_got; END IF;
    -- (c)
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_msg::uuid AND a.level = 2;
    v_got := (public.admin_decide_appeal(v_ap, 'overturned', v_why) ->> 'outcome');
    v_got := v_got || ' ' || (public.admin_decide_appeal(v_ap, 'overturned', v_why) ->> 'message');
    v_got := v_got || ' ' || (SELECT m.state FROM public.messages m WHERE m.id = v_msg::uuid);
    v_got := v_got || ' ' || (SELECT (s.overturned_at IS NOT NULL)::text || ' ' || (lm.ended_at IS NOT NULL)::text FROM public.standing_strikes s JOIN public.standing_limits lm ON lm.strike_id = s.id WHERE s.item_id = v_msg::uuid);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'appeal.result' AND n.user_id = v_b AND n.facts ->> 'state' = 'overturned');
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_q AND a.level = 2;
    v_got := v_got || ' ' || (public.admin_decide_appeal(v_ap, 'upheld', v_why) ->> 'outcome');
    v_got := v_got || ' ' || (SELECT q.state FROM public.listing_questions q WHERE q.id = v_q);
    v_got := v_got || ' ' || (SELECT v.pass FROM public.screening_verdicts v JOIN public.screening_appeals a ON a.answer_verdict_id = v.id WHERE a.id = v_ap);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log g WHERE g.action = 'screening.appeal_decide' AND g.entity_id IN (v_q::text, v_msg));
    UPDATE public.screening_appeals SET appellant_id = v_s WHERE item_id = v_plain AND level = 2 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_s AND u.email LIKE 'e2e-mig-%') RETURNING id INTO v_ap;
    v_got := v_got || ' ' || (public.admin_decide_appeal(v_ap, 'overturned', v_why) ->> 'message');
    IF v_got IS DISTINCT FROM 'overturned staleAppeal delivered true true 1 upheld hidden person 2 ownListing' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof (c): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-10-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-10-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f10-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 10 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-10
INSERT INTO public.migration_marks (version) VALUES ('20261224030900') ON CONFLICT DO NOTHING;
