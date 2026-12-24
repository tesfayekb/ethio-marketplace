-- e2e-areas: messages
-- cursor-stage3-x2 file 3 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 12, AN AUTOMATIC MESSAGE IS NOT THE PERSON'S ACT (INC-1710): message_store leaves the seen and archive marks of
--   the person an automatic message speaks for as they are.
-- Chained after the mark 20261224020100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224020100') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 3: the mark 20261224020100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224020200') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 3: a mark at or past 20261224020200 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text,uuid)'::regprocedure)
     IS DISTINCT FROM '29de294533c2f93b43722cb75b1e441f' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 3: the live message_store is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE OR REPLACE FUNCTION public.message_store(
  p_sender uuid, p_listing_public_id text, p_conversation uuid, p_client_id uuid, p_body text, p_kind text DEFAULT 'person',
  p_question uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $store$
DECLARE
  v_body    text;
  v_ad      public.listings%ROWTYPE;
  v_conv    public.conversations%ROWTYPE;
  v_msg     public.messages%ROWTYPE;
  v_have    boolean;
  v_gate    text;
  v_dial    jsonb;
  v_country character(2);
  v_seq     bigint;
  v_job     uuid;
  v_away    public.seller_tools%ROWTYPE;
  v_auto    uuid;
  v_buyer   uuid;
  v_other   uuid;
BEGIN
  -- 1. the shape of the call: exactly one way in, a client id, a body of 1 to the working limit once trimmed
  IF p_sender IS NULL OR p_client_id IS NULL OR p_body IS NULL
     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)
     -- cursor-stage3-x1 (contract 6): a person's message, or a starter's answer (kind auto) in a conversation that exists
     OR p_kind IS NULL OR p_kind NOT IN ('person', 'auto') OR (p_kind = 'auto' AND p_conversation IS NULL)
     -- cursor-stage3-x1 (ruling 1, DEC-707): a question's private answer is a person's message by its ad
     OR (p_question IS NOT NULL AND (p_kind <> 'person' OR p_listing_public_id IS NULL)) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;
  v_body := regexp_replace(p_body, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_body) < 1 OR char_length(v_body) > public.message_body_limit() THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;

  -- 2. the conversation, and the gate for its ad
  IF p_conversation IS NOT NULL THEN
    SELECT c.* INTO v_conv
      FROM public.conversations c
      JOIN public.conversation_parties pp ON pp.conversation_id = c.id AND pp.user_id = p_sender
     WHERE c.id = p_conversation;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'code', 'conversationNotFound');
    END IF;
    v_have := true;
    -- cursor-stage3-x1 (ruling 1): the gate's answer in the route's form, a limit's end in resets_at
    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);
    IF v_gate IS NOT NULL THEN
      RETURN public.message_gate_answer(v_gate);
    END IF;
  ELSE
    -- held against a delete until this call's rows are written, as reveal_listing_contact holds it
    SELECT * INTO v_ad FROM public.listings WHERE public_id = p_listing_public_id FOR KEY SHARE;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
    END IF;
    -- cursor-stage3-x1 (ruling 1, DEC-707): THE STORE'S SECOND NAMED CASE. A first message by an ad is a buyer's, but for one: the
    -- seller writes to the asker of a question on the seller's own ad, its private answer, into the ad's conversation with the asker as
    -- buyer, opened if none exists. listing_question_answer's call alone names p_question; a person's call never reaches this
    v_buyer := p_sender;
    v_other := NULL;
    IF p_question IS NOT NULL THEN
      SELECT q.asker_id INTO v_buyer FROM public.listing_questions q
       WHERE q.id = p_question AND q.listing_id = v_ad.id AND q.state = 'passed' AND q.answered_at IS NOT NULL
         AND q.answer_public IS FALSE AND q.answer IS NULL;
      IF NOT FOUND OR v_ad.seller_id IS DISTINCT FROM p_sender THEN
        RETURN jsonb_build_object('ok', false, 'code', 'badValue');
      END IF;
      v_other := v_buyer;
    ELSIF v_ad.seller_id = p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'ownListing');
    END IF;
    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;
    v_have := FOUND;
    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id, v_other);
    IF v_gate IS NOT NULL THEN
      RETURN public.message_gate_answer(v_gate);
    END IF;
    IF NOT v_have THEN
      -- a NEW conversation needs a live ad: one sold, closed, expired or paused takes messages only where one exists
      IF v_ad.status NOT IN ('active', 'reduced') THEN
        RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
      END IF;
      v_country := public.listing_place_country(v_ad.id);
      IF v_country IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
      END IF;
      v_dial := public.rate_gate_for(p_sender, 'conversation_open');
      IF NOT (v_dial ->> 'allowed')::boolean THEN
        RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
      END IF;
    END IF;
  END IF;

  -- 3. the send dial: every call that gets this far is a send, a retry too (a private answer's door spent it, ruling 1)
  IF p_question IS NULL THEN
    v_dial := public.rate_gate_for(p_sender, 'message_send');
    IF NOT (v_dial ->> 'allowed')::boolean THEN
      RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
    END IF;
  END IF;

  -- 4. a new conversation and its two party rows (written only now, after both dials have answered)
  IF NOT v_have THEN
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code)
    VALUES (v_ad.id, v_buyer, v_ad.seller_id, v_country)
    ON CONFLICT (listing_id, buyer_id) DO NOTHING
    RETURNING * INTO v_conv;
    IF NOT FOUND THEN
      -- a first send of the same buyer made it a moment ago
      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;
    END IF;
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code)
    VALUES (v_conv.id, v_conv.buyer_id, 'buyer', v_conv.country_code),
           (v_conv.id, v_conv.seller_id, 'seller', v_conv.country_code)
    ON CONFLICT (conversation_id, user_id) DO NOTHING;
  END IF;

  -- 5. the conversation's row lock orders the numbers; a message already stored under this client id is the answer
  SELECT * INTO v_conv FROM public.conversations WHERE id = v_conv.id FOR UPDATE;
  SELECT * INTO v_msg FROM public.messages WHERE conversation_id = v_conv.id AND client_id = p_client_id;
  IF FOUND THEN
    IF v_msg.sender_id IS DISTINCT FROM p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'badValue');
    END IF;
    RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_msg.seq,
                              'state', v_msg.state, 'replay', true);
  END IF;

  v_seq := v_conv.next_seq;
  -- THE STORE'S NAMED RULE (contract 6, ruling 1): a starter's answer (kind auto, message_starter_answer's alone, built from the ad's
  -- own published fields) is delivered at once and skips the judge; every other message, the Away reply too, waits for it pending
  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)
  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code,
          CASE WHEN p_kind = 'auto' THEN 'delivered' ELSE 'pending' END,
          CASE WHEN p_kind = 'auto' THEN now() END, CASE WHEN p_kind = 'auto' THEN now() END)
  RETURNING * INTO v_msg;
  UPDATE public.conversations
     SET next_seq = v_seq + 1, last_message_at = v_msg.created_at
   WHERE id = v_conv.id;
  -- cursor-stage3-x2 (INC-1710): an automatic message is not the person's act: the marks of the person it speaks for stay as they are
  IF p_kind <> 'auto' THEN
    UPDATE public.conversation_parties
       SET last_seen_seq = v_seq, archived_at = NULL
     WHERE conversation_id = v_conv.id AND user_id = p_sender;
  END IF;
  -- cursor-stage3-b2 (contract 3, premise (4)): the message's one job, written in the store's own transaction under the conversation's
  -- row lock; a retry under the same client id answers above and writes no second one
  IF p_kind = 'auto' THEN
    PERFORM public.message_notify_received(v_msg.id);
  ELSE
    v_job := public.screening_enqueue('message', v_msg.id);
    -- cursor-stage3-x1 (contract 6, ruling 1): the seller's Away reply, once per conversation (its own client id), to a buyer's message
    -- while Away mode is on and the seller carries no live strike on the messaging track (DEC-711: a posting strike alone sends
    -- it) and no freeze: an automatic message that waits for the judge in
    -- state pending with its own job, delivered or hidden by screening_apply as any message (DEC-706)
    IF p_sender = v_conv.buyer_id THEN
      SELECT t.* INTO v_away FROM public.seller_tools t
       WHERE t.user_id = v_conv.seller_id AND t.away_until > now();
      v_auto := md5(v_conv.id::text || ':away')::uuid;
      IF v_away.user_id IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)
         AND NOT public.message_frozen(v_conv.seller_id)
         AND (public.standing_state(v_conv.seller_id) #>> '{messaging,strikes}')::integer = 0 THEN
        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state)
        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, 'auto', v_away.away_text, v_auto, v_conv.country_code, 'pending')
        RETURNING id INTO v_auto;
        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;
        PERFORM public.screening_enqueue('message', v_auto);
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false, 'job', v_job);
END
$store$;
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-3
-- (a) a starter's answer, (b) an Away reply: the seller's unread count, seen mark, archive mark and queued e-mail stand;
-- (c) the seller's own message moves both marks as before
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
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
  v_two    uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 3 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c]) u, unnest(ARRAY['message_send', 'conversation_open']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- the e-mail channel on, inside the rolled-back block, so the outbox row is written
    -- e2e-mig- park (DEC-350): switched inside the rolled-back block alone
    UPDATE public.notice_channels SET enabled = true WHERE channel = 'email' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    -- (a) the buyer writes, delivered as a judge would; the seller had put the conversation away; the starter answers
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_conv AND seq = 1;
    PERFORM public.message_notify_received(m.id) FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 1;
    UPDATE public.conversation_parties SET archived_at = now() WHERE conversation_id = v_conv AND user_id = v_b;
    v_ans := public.message_starter_answer(v_conv, 'still_for_sale', 'Yes, the ad is live.');
  END;
  BEGIN
    v_got := (v_ans ->> 'state') || ' ' || (SELECT p.last_seen_seq::text || ' ' || (p.archived_at IS NOT NULL)::text FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_b)
          || ' ' || (SELECT count(*) FROM public.notice_outbox o WHERE o.user_id = v_b AND o.channel = 'email' AND o.state = 'skipped')
          || ' ' || (SELECT count(*) FROM public.notice_outbox o WHERE o.user_id = v_b AND o.channel = 'email' AND o.state = 'queued')
          || ' ' || (SELECT count(*) FROM public.message_mail_pace p WHERE p.user_id = v_b AND p.returned_at IS NOT NULL);
    IF v_got IS DISTINCT FROM 'delivered 0 true 0 1 0' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 3 proof (a): after the starter''s answer the seller stands at %', v_got; END IF;
    UPDATE public.conversation_parties SET archived_at = NULL WHERE conversation_id = v_conv AND user_id = v_b;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := public.my_unseen() #>> '{panels,selling,messages}';
    -- (b) another buyer writes while the seller is away
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.seller_tools (user_id, away_until, away_text) VALUES (v_b, now() + interval '3 days', 'back on Friday')
    ON CONFLICT (user_id) DO UPDATE SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text;
    v_ans := public.message_store(v_c, v_pub, NULL, gen_random_uuid(), 'can I see it today?');
    v_two := (v_ans ->> 'conversation')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_two;
  END;
  BEGIN
    v_got := v_got || ' ' || (SELECT count(*) FROM public.messages m WHERE m.conversation_id = v_two AND m.author_kind = 'auto')
          || ' ' || (SELECT p.last_seen_seq FROM public.conversation_parties p WHERE p.conversation_id = v_two AND p.user_id = v_b);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.my_unseen() #>> '{panels,selling,messages}');
    -- (c) the seller's own message
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'yes, come by');
  END;
  BEGIN
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notice_outbox o WHERE o.user_id = v_b AND o.channel = 'email' AND o.state = 'skipped')
          || ' ' || (SELECT (p.last_seen_seq = (v_ans ->> 'seq')::bigint)::text FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_b);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.my_unseen() #>> '{panels,selling,messages}');
    IF v_got IS DISTINCT FROM '1 1 0 2 1 true 1' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 3 proof (b) or (c): the seller''s counts were %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f3-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-3
INSERT INTO public.migration_marks (version) VALUES ('20261224020200') ON CONFLICT DO NOTHING;
