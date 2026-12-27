-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 10 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 13, THREE ANSWERS GAIN A KEY: a published question names its asker (INC-1740); a shop's log says that staff acted
--   and never who; a shop's conversation says whether it is the caller's (INC-1753).
-- Chained after the mark 20261227130800; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130800') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10: the mark 20261227130800 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130900') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10: the mark 20261227130900 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_questions(text, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '8ab613851cf94fe15e7e6ccbafa021ea' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10: the live listing_questions is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.shop_log(uuid, uuid, text, uuid, text, text, uuid)'::regprocedure)
     IS DISTINCT FROM 'a5340208d3f3c731c1fee64fe1da6412' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10: the live shop_log is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.shop_activity(uuid, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '56d97e6539929371639a1d1102f32f58' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10: the live shop_activity is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.shop_conversations(uuid, text, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM 'b40885853d49a0d2c115e7d66c496170' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10: the live shop_conversations is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a published question names who asked it (INC-1740)
CREATE OR REPLACE FUNCTION public.listing_questions(p_listing text, p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_out     jsonb;
  v_listing uuid;
BEGIN
  IF p_listing IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the pairs are the ad's content: shown only while the ad is live (DEC-690); the ad by its public id (INC-1714)
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing AND l.status IN ('active', 'reduced');
  END IF;
  IF v_listing IS NULL THEN
    RETURN NULL;
  END IF;
  WITH page AS (
    SELECT q.id, q.body, q.answer, q.published_at, q.asker_id,
           row_number() OVER (ORDER BY q.published_at DESC, q.id DESC) AS rn
      FROM public.listing_questions q
     WHERE q.listing_id = v_listing AND q.published_at IS NOT NULL
       AND (p_before IS NULL OR q.published_at < p_before OR (q.published_at = p_before AND q.id < p_before_id))
     ORDER BY q.published_at DESC, q.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'question', g.id, 'text', g.body,
                     -- cursor-stage3-x3 (contract 13): the asker's public name, as every screen shows a person
                     'asker_name', public.seller_public_alias(g.asker_id), 'answer', g.answer, 'published_at', g.published_at)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g;
  RETURN v_out;
END
$door$;

-- ------------------------------------------------------------ 2. a shop's log says that staff acted, never who (INC-1753)
ALTER TABLE public.shop_activity_rows ADD COLUMN by_staff boolean NOT NULL DEFAULT false;
-- the rows that stand: a suspension, or a closing by someone who is not the shop's owner, was a staff act
UPDATE public.shop_activity_rows a SET by_staff = true FROM public.shops s
 WHERE s.id = a.shop_id AND a.kind IN ('suspended', 'closed') AND a.actor_id IS NOT NULL AND a.actor_id <> s.owner_id;
CREATE OR REPLACE FUNCTION public.shop_log(p_shop uuid, p_actor uuid, p_kind text, p_member uuid DEFAULT NULL, p_role text DEFAULT NULL,
                                p_role_before text DEFAULT NULL, p_conversation uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $log$
DECLARE
  v_id  uuid;
  v_who uuid;
BEGIN
  INSERT INTO public.shop_activity_rows (shop_id, actor_id, kind, member_id, role, role_before, conversation_id, home_country_code, by_staff)
  -- cursor-stage3-x3 (contract 13): the shop's state moved by a person who is not its owner is a staff act; a job is nobody
  SELECT s.id, p_actor, p_kind, p_member, p_role, p_role_before, p_conversation, s.home_country_code,
         p_kind IN ('suspended', 'closed') AND p_actor IS NOT NULL AND p_actor <> s.owner_id FROM public.shops s WHERE s.id = p_shop
  RETURNING id INTO v_id;
  IF p_kind IN ('member_added', 'role_set', 'member_removed', 'member_left') THEN
    FOR v_who IN SELECT public.notice_people('shop.member_changed', NULL, p_shop) LOOP
      PERFORM public.notify_emit('shop.member_changed', v_who, NULL, 'shop:' || v_id::text, jsonb_build_object('shop', p_shop::text, 'action', p_kind));
    END LOOP;
  END IF;
  RETURN v_id;
END
$log$;
CREATE OR REPLACE FUNCTION public.shop_activity(p_shop uuid, p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT a.*, row_number() OVER (ORDER BY a.created_at DESC, a.id DESC) AS rn
      FROM public.shop_activity_rows a
     WHERE a.shop_id = p_shop AND (p_before IS NULL OR (a.created_at, a.id) < (p_before, p_before_id))
     ORDER BY a.created_at DESC, a.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'id', g.id, 'kind', g.kind, 'at', g.created_at, 'actor', CASE WHEN NOT g.by_staff THEN public.seller_public_alias(g.actor_id) END, 'by_staff', g.by_staff,
                     'member', public.seller_public_alias(g.member_id), 'role', g.role, 'role_before', g.role_before, 'conversation', g.conversation_id)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$door$;

-- ------------------------------------------------------------ 3. a shop's conversation says whether it is the caller's
CREATE OR REPLACE FUNCTION public.shop_conversations(p_shop uuid, p_filter text DEFAULT 'all', p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_uid uuid;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_uid, p_shop, 'messages');
  IF p_filter IS NULL OR p_filter NOT IN ('unassigned', 'mine', 'all') OR p_limit IS NULL OR p_limit < 1 OR p_limit > 50
     OR (p_before IS NULL) <> (p_before_id IS NULL) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- my_conversations' page and shape; one the caller archived is in all alone
  WITH page AS (
    SELECT c.id AS conversation, c.listing_id, c.last_message_at, c.buyer_id, c.assignee_id, p.last_seen_seq, p.archived_at,
           row_number() OVER (ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC) AS rn
      FROM public.shops s
      JOIN public.conversations c ON c.seller_id = s.owner_id
      JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_uid AND p.role = 'seller'
     WHERE s.id = p_shop
       -- a conversation whose member may answer no more is nobody's
       AND CASE p_filter WHEN 'unassigned' THEN (c.assignee_id IN (SELECT m.user_id FROM public.shop_people m WHERE m.shop_id = p_shop AND public.shop_right(m.user_id, p_shop, 'messages'))) IS NOT TRUE
                                            AND p.archived_at IS NULL
                         WHEN 'mine' THEN c.assignee_id = v_uid AND p.archived_at IS NULL ELSE true END
       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))
     ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'conversation', g.conversation, 'listing', l.public_id, 'title', l.title,
                     'other_name', public.seller_public_alias(g.buyer_id), 'last_message_at', g.last_message_at,
                     'unread', (SELECT count(*) FROM public.messages m
                                 WHERE m.conversation_id = g.conversation AND m.state = 'delivered' AND m.sender_id = g.buyer_id AND m.seq > g.last_seen_seq),
                     'archived', g.archived_at IS NOT NULL,
                     'ended', EXISTS (SELECT 1 FROM public.conversation_parties e WHERE e.conversation_id = g.conversation AND e.ended_at IS NOT NULL),
                     'assignee', CASE WHEN public.shop_right(g.assignee_id, p_shop, 'messages') THEN public.shop_member_name(g.assignee_id) END,
                     'assignee_me', g.assignee_id IS NOT DISTINCT FROM v_uid) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g JOIN public.listings l ON l.id = g.listing_id;
  RETURN v_out;
END
$door$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.listing_questions(text, timestamptz, uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_questions(text, timestamptz, uuid, integer) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.shop_log(uuid, uuid, text, uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_log(uuid, uuid, text, uuid, text, text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.shop_activity(uuid, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_activity(uuid, timestamptz, uuid, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.shop_conversations(uuid, text, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_conversations(uuid, text, timestamptz, uuid, integer) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-10
-- (a) the asker's name; (b) an owner's act and a staff act in the shop's log; (c) the caller's own conversation
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_o      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_x      uuid := gen_random_uuid();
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
  v_shop   uuid;
  v_conv   uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f10-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 10 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_o, v_b, v_x]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_o, v_b, v_x) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_o, v_b, v_x]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 10 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_o, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_o, v_b, v_x]) u, unnest(ARRAY['seller_tools']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- (a)
    INSERT INTO public.listing_questions (listing_id, asker_id, body, state, judged_at, answer, answer_state, answer_public, answered_at, answer_judged_at, published_at, country_code)
    VALUES (v_ad, v_b, 'an e2e question', 'passed', now(), 'an e2e answer', 'passed', true, now(), now(), now(), v_code);
    v_got := (SELECT ((public.listing_questions(v_pub, NULL, NULL, 10) #>> '{rows,0,asker_name}') = p.seller_alias)::text FROM public.profiles p WHERE p.user_id = v_b AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%'));
    IF v_got IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 10 proof (a): the asker answered %', v_got; END IF;
    -- (b)
    INSERT INTO public.shops (owner_id, state, home_country_code) VALUES (v_o, 'open', v_code) RETURNING id INTO v_shop;
    INSERT INTO public.shop_people (shop_id, user_id, role, home_country_code) VALUES (v_shop, v_o, 'owner', v_code);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at) VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    PERFORM public.shop_log(v_shop, v_o, 'closed');
    PERFORM public.shop_log(v_shop, v_x, 'suspended');
    PERFORM public.shop_log(v_shop, NULL, 'suspended');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_ans := public.shop_activity(v_shop);
    v_got := (SELECT string_agg((r ->> 'kind') || ':' || (r ->> 'by_staff') || ':' || (r ->> 'actor' IS NULL)::text, ',' ORDER BY n DESC) FROM jsonb_array_elements(v_ans -> 'rows') WITH ORDINALITY e(r, n));
    IF v_got IS DISTINCT FROM 'closed:false:false,suspended:true:true,suspended:false:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 10 proof (b): the log answered %', v_got; END IF;
    -- (c)
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at) VALUES (v_ad, v_b, v_o, v_code, now()) RETURNING id INTO v_conv;
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code) VALUES (v_conv, v_o, 'seller', v_code), (v_conv, v_b, 'buyer', v_code) ON CONFLICT DO NOTHING;
    v_got := (public.shop_conversations(v_shop) #>> '{rows,0,assignee_me}');
    UPDATE public.conversations SET assignee_id = v_o WHERE id = v_conv;
    v_got := v_got || ' ' || (public.shop_conversations(v_shop) #>> '{rows,0,assignee_me}');
    IF v_got IS DISTINCT FROM 'false true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 10 proof (c): the conversation answered %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'cursor-stage3-x3-file-10-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-10-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f10-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 10 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-10
INSERT INTO public.migration_marks (version) VALUES ('20261227130900') ON CONFLICT DO NOTHING;
