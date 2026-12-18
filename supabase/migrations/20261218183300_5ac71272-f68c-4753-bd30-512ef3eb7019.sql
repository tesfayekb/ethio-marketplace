-- e2e-areas: messages
-- cursor-stage3-b2 file 4 of 4: the kind built (brief docs/governance/briefs/cursor-stage3-b2.md, contract 1's last line, contract 3).
--   1. screening_kinds: the message kind built, so the pipeline's doors take it (files 2 and 3 wrote every branch it needs).
--   2. message_store, whole: a stored message writes its one screening job (screening_enqueue) in the store's transaction, under the
--      conversation's row lock; the answer names it ('job'). A retry under the same client id answers the stored message, as before, and
--      writes no second job (premise (4)).
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 3 (the mark 20261218210200); its own mark is the
-- last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218210200') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4: the mark 20261218210200 of file 3 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261218210300') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4: a mark at or past 20261218210300 is already recorded';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'message' AND NOT k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4: the message kind is missing or already built';
  END IF;
  IF to_regprocedure('public.message_fallback(uuid)') IS NULL OR to_regprocedure('public.message_verdict_outcome(text,jsonb)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4: a function of files 2 and 3 is missing';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text)'::regprocedure)
     IS DISTINCT FROM 'b3473f6c742b28543b9a5e8d7e901dba' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4: the live body of public.message_store is not the one this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the kind built
UPDATE public.screening_kinds SET built = true WHERE kind = 'message';

-- ------------------------------------------------------------ 2. message_store, whole
CREATE OR REPLACE FUNCTION public.message_store(
  p_sender uuid, p_listing_public_id text, p_conversation uuid, p_client_id uuid, p_body text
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
BEGIN
  -- 1. the shape of the call: exactly one way in, a client id, a body of 1 to the working limit once trimmed
  IF p_sender IS NULL OR p_client_id IS NULL OR p_body IS NULL
     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL) THEN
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
    v_gate := public.message_gate(p_sender, v_conv.listing_id);
    IF v_gate IS NOT NULL THEN
      RETURN jsonb_build_object('ok', false, 'code', v_gate);
    END IF;
  ELSE
    -- held against a delete until this call's rows are written, as reveal_listing_contact holds it
    SELECT * INTO v_ad FROM public.listings WHERE public_id = p_listing_public_id FOR KEY SHARE;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
    END IF;
    IF v_ad.seller_id = p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'ownListing');
    END IF;
    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = p_sender;
    v_have := FOUND;
    v_gate := public.message_gate(p_sender, v_ad.id);
    IF v_gate IS NOT NULL THEN
      RETURN jsonb_build_object('ok', false, 'code', v_gate);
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

  -- 3. the send dial: every call that gets this far is a send, a retry too
  v_dial := public.rate_gate_for(p_sender, 'message_send');
  IF NOT (v_dial ->> 'allowed')::boolean THEN
    RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
  END IF;

  -- 4. a new conversation and its two party rows (written only now, after both dials have answered)
  IF NOT v_have THEN
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code)
    VALUES (v_ad.id, p_sender, v_ad.seller_id, v_country)
    ON CONFLICT (listing_id, buyer_id) DO NOTHING
    RETURNING * INTO v_conv;
    IF NOT FOUND THEN
      -- a first send of the same buyer made it a moment ago
      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = p_sender;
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
  INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code)
  VALUES (v_conv.id, v_seq, p_sender, v_body, p_client_id, v_conv.country_code)
  RETURNING * INTO v_msg;
  UPDATE public.conversations
     SET next_seq = v_seq + 1, last_message_at = v_msg.created_at
   WHERE id = v_conv.id;
  UPDATE public.conversation_parties
     SET last_seen_seq = v_seq, archived_at = NULL
   WHERE conversation_id = v_conv.id AND user_id = p_sender;
  -- cursor-stage3-b2 (contract 3, premise (4)): the message's one job, written in the store's own transaction under the conversation's
  -- row lock; a retry under the same client id answers above and writes no second one
  v_job := public.screening_enqueue('message', v_msg.id);
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false, 'job', v_job);
END
$store$;
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) TO service_role;

-- ------------------------------------------------------------ the post-check: the body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '30aa50fae1f5f42b245ef9a0f978dad8' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 post: the live body of public.message_store is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- cursor-stage3-b2 (contract 3, premise (4)): the message''s one job, written in the store''s own transaction under the conversation''s' || chr(10) || '  -- row lock; a retry under the same client id answers above and writes no second one' || chr(10) || '  v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''conversation'', v_conv.id, ''message'', v_msg.id, ''seq'', v_seq,' || chr(10) || '                            ''state'', v_msg.state, ''replay'', false, ''job'', v_job);' || chr(10) || '', ''))) <> length('  -- cursor-stage3-b2 (contract 3, premise (4)): the message''s one job, written in the store''s own transaction under the conversation''s' || chr(10) || '  -- row lock; a retry under the same client id answers above and writes no second one' || chr(10) || '  v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''conversation'', v_conv.id, ''message'', v_msg.id, ''seq'', v_seq,' || chr(10) || '                            ''state'', v_msg.state, ''replay'', false, ''job'', v_job);' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 post: change 2 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- cursor-stage3-b2 (contract 3, premise (4)): the message''s one job, written in the store''s own transaction under the conversation''s' || chr(10) || '  -- row lock; a retry under the same client id answers above and writes no second one' || chr(10) || '  v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''conversation'', v_conv.id, ''message'', v_msg.id, ''seq'', v_seq,' || chr(10) || '                            ''state'', v_msg.state, ''replay'', false, ''job'', v_job);' || chr(10) || '', '  RETURN jsonb_build_object(''ok'', true, ''conversation'', v_conv.id, ''message'', v_msg.id, ''seq'', v_seq,' || chr(10) || '                            ''state'', v_msg.state, ''replay'', false);' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_seq     bigint;' || chr(10) || '  v_job     uuid;' || chr(10) || 'BEGIN' || chr(10) || '', ''))) <> length('  v_seq     bigint;' || chr(10) || '  v_job     uuid;' || chr(10) || 'BEGIN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 post: change 1 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_seq     bigint;' || chr(10) || '  v_job     uuid;' || chr(10) || 'BEGIN' || chr(10) || '', '  v_seq     bigint;' || chr(10) || 'BEGIN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'b3473f6c742b28543b9a5e8d7e901dba' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 post: public.message_store differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the kind built; message_store closed to the browser roles, its flags, search path and body as declared.
--   (b) a first message writes its conversation, the message pending and one queued job of the message kind with no ad; the answer names
--       the job. A retry under the same client id answers replay with the same message and writes no second job. A second message of the
--       conversation writes its own one job.
-- >>> BEGIN PROOF cursor-stage3-b2-file-4
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_lang   text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_pub    text;
  v_client uuid := gen_random_uuid();
  v_ans    jsonb;
  v_again  jsonb;
  v_conv   uuid;
  v_m      uuid;
  v_fn     text := 'public.message_store(uuid,text,uuid,uuid,text)';
  v_state  text;
  v_msg    text;
BEGIN
  -- (a) the catalog
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'message' AND k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (a): the message kind is not built';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (a): the grants of message_store differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
            FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (a): the flags of message_store differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM '30aa50fae1f5f42b245ef9a0f978dad8' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (a): the body of message_store is %',
      md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3b2f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'conversation_open']) act;

    -- (b) a first message: the conversation, the message pending, one queued job of the message kind, named by the answer
    v_ans := public.message_store(v_a, v_pub, NULL, v_client, 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_m := (v_ans ->> 'message')::uuid;
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' OR v_ans ->> 'state' IS DISTINCT FROM 'pending' OR (v_ans ->> 'replay')::boolean IS DISTINCT FROM false
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = v_m) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j
                       WHERE j.id = (v_ans ->> 'job')::uuid AND j.item_kind = 'message' AND j.item_id = v_m
                         AND j.listing_id IS NULL AND j.state = 'queued') THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (b): the first message did not write its one job: %', v_ans;
    END IF;
    -- a retry under the same client id: the same message, a replay, no second job
    v_again := public.message_store(v_a, v_pub, NULL, v_client, 'is it still for sale?');
    IF v_again ->> 'ok' IS DISTINCT FROM 'true' OR (v_again ->> 'replay')::boolean IS DISTINCT FROM true
       OR (v_again ->> 'message')::uuid IS DISTINCT FROM v_m
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = v_m) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (b): a retry wrote a second job or did not answer replay: %', v_again;
    END IF;
    -- a second message of the conversation: its own one job
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'I can come tomorrow');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true'
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = (v_ans ->> 'message')::uuid) <> 1
       OR (SELECT count(*) FROM public.screening_jobs j
             JOIN public.messages m ON m.id = j.item_id WHERE j.item_kind = 'message' AND m.conversation_id = v_conv) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof (b): a second message did not write its own one job: %', v_ans;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b2-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b2-file-4-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b2f4-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.conversations WHERE id = v_conv)
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_kind = 'message' AND item_id = v_m) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b2-file-4

INSERT INTO public.migration_marks (version) VALUES ('20261218210300') ON CONFLICT DO NOTHING;
