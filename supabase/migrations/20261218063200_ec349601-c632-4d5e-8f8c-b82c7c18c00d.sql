-- cursor-stage3-b1 file 3: the one send gate and the store's one write door — the dial for a named person, the ad's place
-- country, message_gate and message_store. All four are service-only.
-- e2e-areas: messages

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF to_regclass('public.conversations') IS NULL
     OR to_regclass('public.conversation_parties') IS NULL
     OR to_regclass('public.messages') IS NULL
     OR to_regclass('public.migration_marks') IS NULL
     OR to_regprocedure('public.message_body_limit()') IS NULL
     OR to_regprocedure('public.pause_state()') IS NULL
     OR to_regprocedure('public.consume_rate_limit(text,text,integer,interval)') IS NULL
     OR to_regprocedure('public.account_is_deactivated(uuid)') IS NULL
     OR to_regprocedure('public.legal_acceptance_pending(uuid,uuid)') IS NULL
     OR to_regprocedure('public.seller_public_alias(uuid,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 3: the store, its limit or a function the gate asks is missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218080100') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 3: the mark 20261218080100 of file 2 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261218080200') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 3: a mark at or past 20261218080200 is already recorded';
  END IF;
  IF to_regprocedure('public.rate_gate_for(uuid,text)') IS NOT NULL
     OR to_regprocedure('public.listing_place_country(uuid)') IS NOT NULL
     OR to_regprocedure('public.message_gate(uuid,uuid)') IS NOT NULL
     OR to_regprocedure('public.message_store(uuid,text,uuid,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 3: a function of this file already exists';
  END IF;
  IF (SELECT count(*) FROM public.rate_dials WHERE action IN ('message_send', 'conversation_open')) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 3: the dials message_send and conversation_open are not both there';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dial for a named person
-- rate_gate counts for auth.uid(); a service-only function acting for a person the server named counts through
-- this one, on the same counter row (key = the person's id) and the same override table, so one dial is one count.
CREATE FUNCTION public.rate_gate_for(p_user uuid, p_action text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $dial$
DECLARE
  v_dial  public.rate_dials%ROWTYPE;
  v_limit integer;
BEGIN
  IF p_user IS NULL THEN
    RAISE EXCEPTION 'rate_gate_for: a person is named';
  END IF;
  SELECT * INTO v_dial FROM public.rate_dials WHERE action = p_action;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown rate dial: %', p_action;
  END IF;
  SELECT o.max_count INTO v_limit
    FROM public.rate_overrides o
   WHERE o.user_id = p_user AND o.action = p_action;
  RETURN public.consume_rate_limit(
    p_action, p_user::text, coalesce(v_limit, v_dial.max_count), make_interval(secs => v_dial.window_seconds));
END
$dial$;
COMMENT ON FUNCTION public.rate_gate_for(uuid, text) IS
  'Cursor stage 3 b1: spends one count of a dial for a named person (rate_gate''s counter row and override, for a caller that is not the session). Answers {allowed, remaining, resets_at}. Service role only.';
REVOKE ALL ON FUNCTION public.rate_gate_for(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_gate_for(uuid, text) TO service_role;

-- ------------------------------------------------------------ 2. the country of an ad's place
CREATE FUNCTION public.listing_place_country(p_listing uuid)
RETURNS character(2)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $country$
  SELECT loc.country_code
    FROM public.listings l
    JOIN public.locations loc ON loc.id = l.location_id
   WHERE l.id = p_listing
$country$;
COMMENT ON FUNCTION public.listing_place_country(uuid) IS
  'Cursor stage 3 b1: the country of the ad''s primary place (DEC-661); NULL when the ad or its place is not there. Service role only.';
REVOKE ALL ON FUNCTION public.listing_place_country(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_place_country(uuid) TO service_role;

-- ------------------------------------------------------------ 3. the one send gate
CREATE FUNCTION public.message_gate(p_sender uuid, p_listing uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $gate$
DECLARE
  -- DEC-652: an ad sold, closed or expired within this many days still takes messages in a conversation that exists.
  v_tail    constant integer := 30;
  v_status  text;
  v_sold_at timestamptz;
  v_expires timestamptz;
  v_ended   timestamptz;
  v_country character(2);
BEGIN
  IF p_sender IS NULL OR p_listing IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- 1. a deactivated account writes nothing
  IF public.account_is_deactivated(p_sender) THEN
    RETURN 'accountDeactivated';
  END IF;
  -- 2. a person who owes a Terms or Privacy acceptance writes nothing until it is given (as reveal_listing_contact asks)
  IF public.legal_acceptance_pending(p_sender, p_listing) THEN
    RETURN 'acceptanceRequired';
  END IF;
  -- 3. no message without a public name (DEC-669, DEC-690)
  IF public.seller_public_alias(p_sender) IS NULL THEN
    RETURN 'noPublicName';
  END IF;
  -- 4. the ad: live ones, and ended ones for DEC-652's days
  SELECT l.status, l.sold_at, l.expires_at INTO v_status, v_sold_at, v_expires
    FROM public.listings l WHERE l.id = p_listing;
  IF NOT FOUND THEN
    RETURN 'listingNotAvailable';
  END IF;
  IF v_status IN ('active', 'reduced', 'paused') THEN
    NULL;
  ELSIF v_status IN ('sold', 'closed', 'expired') THEN
    -- sold: its own column; closed and expired: the newest state row that moved the ad to that status
    -- (an expired ad with no such row falls back to its deadline; a closed one with none is read as long ago)
    IF v_status = 'sold' THEN
      v_ended := v_sold_at;
    ELSE
      SELECT max(r.created_at) INTO v_ended
        FROM public.listing_revisions r
       WHERE r.listing_id = p_listing AND r.kind = 'state' AND r.after ->> 'status' = v_status;
      IF v_ended IS NULL AND v_status = 'expired' THEN
        v_ended := v_expires;
      END IF;
    END IF;
    IF v_ended IS NULL OR v_ended < now() - make_interval(days => v_tail) THEN
      RETURN 'listingNotAvailable';
    END IF;
  ELSE
    RETURN 'listingNotAvailable';
  END IF;
  v_country := public.listing_place_country(p_listing);
  IF v_country IS NULL THEN
    RETURN 'listingNotAvailable';
  END IF;
  -- 5. the ad's market has messaging off (a market with no row has it off)
  IF NOT coalesce((SELECT m.messaging_open FROM public.markets m WHERE m.country_code = v_country), false) THEN
    RETURN 'messagingClosed';
  END IF;
  -- 6. staff paused messages
  IF (public.pause_state() ->> 'messages')::boolean THEN
    RETURN 'paused';
  END IF;
  -- 7. phase 2's blocks, strikes and limits join here; nothing in this file
  RETURN NULL;
END
$gate$;
COMMENT ON FUNCTION public.message_gate(uuid, uuid) IS
  'Cursor stage 3 b1: the one gate every send passes — NULL when the sender may write about this ad now, otherwise the first refusal''s code (accountDeactivated, acceptanceRequired, noPublicName, listingNotAvailable, messagingClosed, paused). Service role only.';
REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 4. the store's one write door
CREATE FUNCTION public.message_store(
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
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false);
END
$store$;
COMMENT ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) IS
  'Cursor stage 3 b1: the one write door of the conversations store — one conversation per buyer and ad, one message per client id, behind message_gate and the dials conversation_open and message_send. Every answer is a JSON object; a refusal is {ok:false, code} and writes nothing but the dials it spent. Service role only.';
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-b1-file-3
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_d       uuid := gen_random_uuid();
  v_e       uuid := gen_random_uuid();
  v_f       uuid := gen_random_uuid();
  v_g       uuid := gen_random_uuid();
  v_ads     jsonb;
  v_ad      uuid;
  v_pub     text;
  v_pub2    text;
  v_doc     uuid;
  v_ver     uuid;
  v_conv    uuid;
  v_cl1     uuid := gen_random_uuid();
  v_cl2     uuid := gen_random_uuid();
  v_cl3     uuid := gen_random_uuid();
  v_cl4     uuid := gen_random_uuid();
  v_msg1    uuid;
  v_ans     jsonb;
  v_ans2    jsonb;
  v_dial    jsonb;
  v_snap    text;
  v_snap2   text;
  v_n       integer;
  v_k       text;
  v_want    text;
  v_got     text;
  v_row     record;
  v_fn      text;
  v_fns     text[] := ARRAY['rate_gate_for(uuid,text)', 'listing_place_country(uuid)', 'message_gate(uuid,uuid)',
                            'message_store(uuid,text,uuid,uuid,text)'];
  v_md5s    text[] := ARRAY['21e1234bccdaa8800c9ca815b6c5c233', '6911a29689f195f591aa2c36941bba12', '6b53d0c9740dc8406b28e9840ac98925', 'b3473f6c742b28543b9a5e8d7e901dba'];
  v_vol     text[] := ARRAY['v', 's', 's', 'v'];
  v_i       integer;
  v_wait    numeric;
  v_state   text;
  v_msg     text;
BEGIN
  -- (a) the catalog: service-only, definer, the repository's search_path, the bodies this file declares
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (a): body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3b1f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: seven people, a scratch market (messaging off), a place, a category and the ads of the second person
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c, v_d, v_e, v_f, v_g]) u;
    -- a, b, c, e, f, g have a public name; d has none
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c, v_e, v_f, v_g)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    IF (SELECT count(*) FROM public.profiles p WHERE p.user_id IN (v_a, v_b, v_c, v_e, v_f, v_g) AND p.seller_alias IS NOT NULL
          AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%')) <> 6
       OR (SELECT p.seller_alias FROM public.profiles p WHERE p.user_id = v_d
             AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%')) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof: the scratch people''s names differ from the scene''s';
    END IF;
    -- every person but e has accepted every document in force; e owes the one scratch document of the person seam
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b, v_c, v_d, v_e, v_f, v_g]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.legal_documents (kind, country_code) VALUES ('e2e-acc-u' || replace(v_e::text, '-', ''), NULL) RETURNING id INTO v_doc;
    INSERT INTO public.legal_versions (document_id, version, status, label, body_en, body_am, changelog, material,
                                       effective_at, published_at, settings_snapshot)
    VALUES (v_doc, 1, 'published', 'v1', 'S3B1 proof', 'S3B1 proof', 'S3B1 proof', false,
            now() - interval '1 minute', now() - interval '1 minute', '{"seed": "S3B1 proof"}'::jsonb)
    RETURNING id INTO v_ver;
    UPDATE public.profiles p SET account_status = 'deactivated'
     WHERE p.user_id = v_f AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');

    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the market's own free-slot number (the table's slot law counts a seller's ads against it): a scratch package and a scratch setting
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- one ad per state the gate reads: label, status, sold time, deadline
    WITH made AS (
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, sold_at, expires_at, price_mode, price_amount, price_currency)
      SELECT gen_random_uuid(), v_b, v_cat, v_city, v_tag || ' ' || t.label, 'scratch description', v_code, t.st,
             now(), now(), t.sold, t.exp, 'fixed', 100, v_cur
        FROM (VALUES
          ('active',      'active',    NULL::timestamptz,               now() + interval '10 days'),
          ('active2',     'active',    NULL::timestamptz,               now() + interval '10 days'),
          ('active3',     'active',    NULL::timestamptz,               now() + interval '10 days'),
          ('reduced',     'reduced',   NULL::timestamptz,               now() + interval '10 days'),
          ('paused',      'paused',    NULL::timestamptz,               now() + interval '10 days'),
          ('draft',       'draft',     NULL::timestamptz,               NULL::timestamptz),
          ('screening',   'screening', NULL::timestamptz,               NULL::timestamptz),
          ('rejected',    'rejected',  NULL::timestamptz,               NULL::timestamptz),
          ('held',        'held',      NULL::timestamptz,               NULL::timestamptz),
          ('removed',     'removed',   NULL::timestamptz,               NULL::timestamptz),
          ('sold_new',    'sold',      now() - interval '5 days',       NULL::timestamptz),
          ('sold_old',    'sold',      now() - interval '31 days',      NULL::timestamptz),
          ('sold_none',   'sold',      NULL::timestamptz,               NULL::timestamptz),
          ('closed_new',  'closed',    NULL::timestamptz,               NULL::timestamptz),
          ('closed_old',  'closed',    NULL::timestamptz,               NULL::timestamptz),
          ('closed_none', 'closed',    NULL::timestamptz,               NULL::timestamptz),
          ('exp_new',     'expired',   NULL::timestamptz,               now() - interval '40 days'),
          ('exp_old',     'expired',   NULL::timestamptz,               now() - interval '2 days'),
          ('exp_fall_new','expired',   NULL::timestamptz,               now() - interval '5 days'),
          ('exp_fall_old','expired',   NULL::timestamptz,               now() - interval '45 days')
        ) AS t(label, st, sold, exp)
      RETURNING id, title
    )
    SELECT jsonb_object_agg(substr(m.title, length(v_tag) + 2), m.id) INTO v_ads FROM made m;
    IF (SELECT count(*) FROM jsonb_object_keys(v_ads)) <> 20 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof: the scratch ads differ from the scene''s';
    END IF;
    INSERT INTO public.listing_locations (listing_id, location_id, position)
    SELECT (e.value #>> '{}')::uuid, v_city, 1 FROM jsonb_each(v_ads) e WHERE e.key <> 'draft';
    -- a draft is the one state of an ad that may have no place (listings_place_unless_draft)
    UPDATE public.listings SET location_id = NULL WHERE id = (v_ads ->> 'draft')::uuid;
    -- the state rows a closed or an expired ad carries (the newest one counts)
    INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, created_at)
    VALUES ((v_ads ->> 'closed_new')::uuid, v_b, 'state', '{"status": "active"}', '{"status": "closed"}', now() - interval '5 days'),
           ((v_ads ->> 'closed_old')::uuid, v_b, 'state', '{"status": "active"}', '{"status": "closed"}', now() - interval '31 days'),
           ((v_ads ->> 'exp_new')::uuid, v_b, 'state', '{"status": "active"}', '{"status": "expired"}', now() - interval '3 days'),
           ((v_ads ->> 'exp_old')::uuid, v_b, 'state', '{"status": "active"}', '{"status": "expired"}', now() - interval '35 days'),
           ((v_ads ->> 'closed_old')::uuid, v_b, 'state', '{"status": "closed"}', '{"status": "active"}', now() - interval '1 day');
    -- a closed ad's newest row to the status 'closed' is read, not the newest state row of any kind
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = (v_ads ->> 'active')::uuid;
    SELECT l.public_id INTO v_pub2 FROM public.listings l WHERE l.id = (v_ads ->> 'active2')::uuid;
    -- the proof does not depend on the real pause: set it off inside this block (rolled back with the rest)
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';

    -- (b) rate_gate_for: the counter row of rate_gate, the override, the refusal with its reset time
    BEGIN
      PERFORM public.rate_gate_for(v_a, 'e2e_no_such_dial');
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (b): an unknown dial was counted';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg NOT LIKE 'unknown rate dial%' THEN RAISE; END IF;
    END;
    BEGIN
      PERFORM public.rate_gate_for(NULL, 'message_send');
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (b): no person was counted';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg NOT LIKE 'rate_gate_for:%' THEN RAISE; END IF;
    END;
    -- the clock: a 60-second window has at least 15 seconds left before the counts below
    v_wait := 60 - mod(extract(epoch FROM clock_timestamp())::numeric, 60);
    IF v_wait < 15 THEN PERFORM pg_sleep(v_wait + 0.5); END IF;
    v_wait := 86400 - mod(extract(epoch FROM clock_timestamp())::numeric, 86400);
    IF v_wait < 120 THEN PERFORM pg_sleep(v_wait + 0.5); END IF;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_g, 'message_send', 2);
    v_dial := public.rate_gate_for(v_g, 'message_send');
    IF NOT (v_dial ->> 'allowed')::boolean OR (v_dial ->> 'remaining')::integer <> 1 OR v_dial -> 'resets_at' IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (b): the first count differs: %', v_dial;
    END IF;
    v_dial := public.rate_gate_for(v_g, 'message_send');
    IF NOT (v_dial ->> 'allowed')::boolean OR (v_dial ->> 'remaining')::integer <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (b): the second count differs: %', v_dial;
    END IF;
    v_dial := public.rate_gate_for(v_g, 'message_send');
    IF (v_dial ->> 'allowed')::boolean OR (v_dial ->> 'resets_at')::timestamptz <= now() THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (b): the third count was not refused: %', v_dial;
    END IF;
    IF (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_g::text AND r.action = 'message_send') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (b): the counter row is not the person''s own';
    END IF;
    DELETE FROM public.rate_overrides WHERE user_id = v_g AND action = 'message_send';
    DELETE FROM public.rate_limits WHERE key = v_g::text;

    -- (c) listing_place_country
    IF public.listing_place_country((v_ads ->> 'active')::uuid) IS DISTINCT FROM v_code
       OR public.listing_place_country((v_ads ->> 'draft')::uuid) IS NOT NULL
       OR public.listing_place_country(gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (c): the country of an ad''s place differs';
    END IF;

    -- (d) the gate, step by step: the market is closed, so a person who passes steps 1 to 4 meets step 5
    FOR v_row IN
      SELECT * FROM (VALUES
        -- who, the ad, the code the gate answers (NULL = may write), why
        (v_f, 'active',       'accountDeactivated',  'step 1 refused'),
        (v_a, 'active',       'messagingClosed',     'step 1 passed, a market with messaging off'),
        (v_e, 'active',       'acceptanceRequired',  'step 2 refused'),
        (v_d, 'active',       'noPublicName',        'step 3 refused'),
        (v_a, 'draft',        'listingNotAvailable', 'step 4 refused before step 5: a draft'),
        (v_a, 'screening',    'listingNotAvailable', 'a screening ad'),
        (v_a, 'rejected',     'listingNotAvailable', 'a rejected ad'),
        (v_a, 'held',         'listingNotAvailable', 'a held ad'),
        (v_a, 'removed',      'listingNotAvailable', 'a removed ad'),
        (v_a, 'sold_old',     'listingNotAvailable', 'sold more than 30 days ago'),
        (v_a, 'sold_none',    'listingNotAvailable', 'sold with no time: read as long ago'),
        (v_a, 'closed_old',   'listingNotAvailable', 'closed more than 30 days ago (its newest row to closed)'),
        (v_a, 'closed_none',  'listingNotAvailable', 'closed with no state row: read as long ago'),
        (v_a, 'exp_old',      'listingNotAvailable', 'expired more than 30 days ago by its state row, though its deadline is recent'),
        (v_a, 'exp_fall_old', 'listingNotAvailable', 'expired with no state row, by its deadline'),
        (v_a, 'sold_new',     'messagingClosed',     'sold within 30 days passes step 4'),
        (v_a, 'closed_new',   'messagingClosed',     'closed within 30 days passes step 4'),
        (v_a, 'exp_new',      'messagingClosed',     'expired within 30 days by its state row, though its deadline is old'),
        (v_a, 'exp_fall_new', 'messagingClosed',     'expired with no state row, by its deadline'),
        (v_a, 'reduced',      'messagingClosed',     'a reduced ad passes step 4'),
        (v_a, 'paused',       'messagingClosed',     'a paused ad passes step 4'),
        (v_f, 'draft',        'accountDeactivated',  'step 1 before step 4'),
        (v_e, 'draft',        'acceptanceRequired',  'step 2 before step 4'),
        (v_d, 'draft',        'noPublicName',        'step 3 before step 4')
      ) AS t(who, ad, want, why)
    LOOP
      v_got := public.message_gate(v_row.who, (v_ads ->> v_row.ad)::uuid);
      IF v_got IS DISTINCT FROM v_row.want THEN
        RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): % answered %, not % (%)', v_row.ad, v_got, v_row.want, v_row.why;
      END IF;
    END LOOP;
    IF public.message_gate(v_a, gen_random_uuid()) IS DISTINCT FROM 'listingNotAvailable'
       OR public.message_gate(NULL, (v_ads ->> 'active')::uuid) IS DISTINCT FROM 'badValue'
       OR public.message_gate(v_a, NULL) IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): an unknown ad or a missing argument was not refused';
    END IF;
    -- the market opens: the order past step 5, and every step passed
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    IF public.message_gate(v_a, (v_ads ->> 'active')::uuid) IS NOT NULL
       OR public.message_gate(v_a, (v_ads ->> 'sold_new')::uuid) IS NOT NULL
       OR public.message_gate(v_a, (v_ads ->> 'paused')::uuid) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): a person who may write was refused with the market open';
    END IF;
    -- the accepted person passes step 2 once the document is signed
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method) VALUES (v_e, v_ver, v_lang, 'e2e-mig');
    IF public.message_gate(v_e, (v_ads ->> 'active')::uuid) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): a person who accepted was still refused';
    END IF;
    -- a name gives step 3 its pass
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Nameless', seller_alias = 'Scratch D ' || substr(v_hex, 1, 6)
     WHERE p.user_id = v_d AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    IF public.message_gate(v_d, (v_ads ->> 'active')::uuid) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): a person with a name was still refused';
    END IF;
    UPDATE public.profiles p SET seller_alias = NULL
     WHERE p.user_id = v_d AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    -- step 6: paused, after step 5
    UPDATE public.pause_switches SET paused = true WHERE switch = 'messages';
    IF public.message_gate(v_a, (v_ads ->> 'active')::uuid) IS DISTINCT FROM 'paused' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): a paused switch did not close the gate';
    END IF;
    UPDATE public.markets SET messaging_open = false WHERE country_code = v_code;
    IF public.message_gate(v_a, (v_ads ->> 'active')::uuid) IS DISTINCT FROM 'messagingClosed' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (d): step 5 did not come before step 6';
    END IF;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';

    -- (e) the store: the shape of a call. Nothing is written and no dial is spent by a bad value.
    SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.conversation_parties) || '/'
           || (SELECT count(*) FROM public.messages) || '/'
           || (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_a::text) INTO v_snap;
    FOR v_row IN
      SELECT * FROM (VALUES
        (v_a, v_pub, gen_random_uuid(), v_cl1,          'hello',          'both ways in given'),
        (v_a, NULL,  NULL::uuid,       v_cl1,           'hello',          'neither way in'),
        (v_a, v_pub, NULL::uuid,       NULL::uuid,      'hello',          'no client id'),
        (v_a, v_pub, NULL::uuid,       v_cl1,           NULL,             'no body'),
        (v_a, v_pub, NULL::uuid,       v_cl1,           '',               'an empty body'),
        (v_a, v_pub, NULL::uuid,       v_cl1,           E' \t\r\n  ',     'a body of spaces'),
        (v_a, v_pub, NULL::uuid,       v_cl1,           repeat('x', 1001), 'a body past the working limit'),
        (NULL, v_pub, NULL::uuid,      v_cl1,           'hello',          'no sender')
      ) AS t(sender, pub, conv, cl, body, why)
    LOOP
      v_ans := public.message_store(v_row.sender, v_row.pub, v_row.conv, v_row.cl, v_row.body);
      IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'badValue') THEN
        RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (e): % answered %', v_row.why, v_ans;
      END IF;
    END LOOP;
    -- the body of exactly the working limit is taken, after its trim
    UPDATE public.markets SET messaging_open = false WHERE country_code = v_code;
    v_ans := public.message_store(v_a, v_pub, NULL, v_cl1, repeat('x', 1000));
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'messagingClosed') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (e): a body of the limit did not reach the gate: %', v_ans;
    END IF;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.conversation_parties) || '/'
           || (SELECT count(*) FROM public.messages) || '/'
           || (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_a::text) INTO v_snap2;
    IF v_snap2 IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (e): a refused call wrote or spent a dial (% then %)', v_snap, v_snap2;
    END IF;

    -- (f) the store: the ad's side. An unknown ad, one's own ad, each gate step: refused, nothing written, no dial spent.
    FOR v_row IN
      SELECT * FROM (VALUES
        (v_a, 'abcdefghjk', 'listingNotAvailable', 'an unknown public id'),
        (v_b, v_pub,        'ownListing',          'the sender''s own ad'),
        (v_f, v_pub,        'accountDeactivated',  'a deactivated sender'),
        (v_d, v_pub,        'noPublicName',        'a sender with no name'),
        (v_a, (SELECT l.public_id FROM public.listings l WHERE l.id = (v_ads ->> 'draft')::uuid),   'listingNotAvailable', 'a draft'),
        (v_a, (SELECT l.public_id FROM public.listings l WHERE l.id = (v_ads ->> 'sold_old')::uuid), 'listingNotAvailable', 'sold long ago'),
        (v_a, (SELECT l.public_id FROM public.listings l WHERE l.id = (v_ads ->> 'sold_new')::uuid), 'listingNotAvailable', 'sold within 30 days: no NEW conversation'),
        (v_a, (SELECT l.public_id FROM public.listings l WHERE l.id = (v_ads ->> 'closed_new')::uuid), 'listingNotAvailable', 'closed within 30 days: no NEW conversation'),
        (v_a, (SELECT l.public_id FROM public.listings l WHERE l.id = (v_ads ->> 'exp_new')::uuid), 'listingNotAvailable', 'expired within 30 days: no NEW conversation'),
        (v_a, (SELECT l.public_id FROM public.listings l WHERE l.id = (v_ads ->> 'paused')::uuid), 'listingNotAvailable', 'a paused ad: no NEW conversation')
      ) AS t(sender, pub, want, why)
    LOOP
      SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.conversation_parties) || '/'
             || (SELECT count(*) FROM public.messages) || '/' || (SELECT count(*) FROM public.rate_limits) INTO v_snap;
      v_ans := public.message_store(v_row.sender, v_row.pub, NULL, gen_random_uuid(), 'hello');
      IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', v_row.want) THEN
        RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (f): % answered %', v_row.why, v_ans;
      END IF;
      SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.conversation_parties) || '/'
             || (SELECT count(*) FROM public.messages) || '/' || (SELECT count(*) FROM public.rate_limits) INTO v_snap2;
      IF v_snap2 IS DISTINCT FROM v_snap THEN
        RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (f): % wrote or spent a dial', v_row.why;
      END IF;
    END LOOP;
    -- a person who owes an acceptance: refused (the person seam), then taken in once it is signed (e did sign above)
    DELETE FROM public.legal_acceptances WHERE user_id = v_e AND version_id = v_ver;
    v_ans := public.message_store(v_e, v_pub, NULL, gen_random_uuid(), 'hello');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'acceptanceRequired') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (f): a sender who owes an acceptance answered %', v_ans;
    END IF;
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method) VALUES (v_e, v_ver, v_lang, 'e2e-mig');
    -- messaging closed, then paused
    UPDATE public.markets SET messaging_open = false WHERE country_code = v_code;
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'hello');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'messagingClosed') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (f): a closed market answered %', v_ans;
    END IF;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    UPDATE public.pause_switches SET paused = true WHERE switch = 'messages';
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'hello');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'paused') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (f): a paused switch answered %', v_ans;
    END IF;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    IF (SELECT count(*) FROM public.conversations) <> 0 OR (SELECT count(*) FROM public.rate_limits WHERE key IN (v_a::text, v_d::text, v_e::text, v_f::text)) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (f): a refusal left a conversation or a count';
    END IF;

    -- (g) the first message of a buyer: the conversation, its two parties, the message, the two dials
    v_ans := public.message_store(v_a, v_pub, NULL, v_cl1, E'  hello there \n');
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM ARRAY['conversation', 'message', 'ok', 'replay', 'seq', 'state']
       OR v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb OR v_ans -> 'replay' IS DISTINCT FROM 'false'::jsonb
       OR v_ans ->> 'state' IS DISTINCT FROM 'pending' OR (v_ans ->> 'seq')::bigint IS DISTINCT FROM 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (g): the first answer differs: %', v_ans;
    END IF;
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg1 := (v_ans ->> 'message')::uuid;
    SELECT * INTO v_row FROM public.conversations WHERE id = v_conv;
    IF v_row.listing_id IS DISTINCT FROM (v_ads ->> 'active')::uuid OR v_row.buyer_id IS DISTINCT FROM v_a OR v_row.seller_id IS DISTINCT FROM v_b
       OR v_row.country_code IS DISTINCT FROM v_code OR v_row.next_seq IS DISTINCT FROM 2 OR v_row.last_message_at IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (g): the conversation row differs';
    END IF;
    IF (SELECT string_agg(p.user_id::text || ':' || p.role || ':' || p.last_seen_seq || ':' || (p.archived_at IS NULL)::text || ':' || p.country_code, ',' ORDER BY p.role)
          FROM public.conversation_parties p WHERE p.conversation_id = v_conv)
         IS DISTINCT FROM v_a::text || ':buyer:1:true:' || v_code || ',' || v_b::text || ':seller:0:true:' || v_code THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (g): the party rows differ';
    END IF;
    SELECT * INTO v_row FROM public.messages WHERE id = v_msg1;
    IF v_row.conversation_id IS DISTINCT FROM v_conv OR v_row.seq IS DISTINCT FROM 1 OR v_row.sender_id IS DISTINCT FROM v_a
       OR v_row.body IS DISTINCT FROM 'hello there' OR v_row.client_id IS DISTINCT FROM v_cl1 OR v_row.state IS DISTINCT FROM 'pending'
       OR v_row.author_kind IS DISTINCT FROM 'person' OR v_row.country_code IS DISTINCT FROM v_code
       OR v_row.delivered_at IS NOT NULL OR v_row.hidden_at IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (g): the message row differs';
    END IF;
    IF (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_a::text AND r.action = 'conversation_open') <> 1
       OR (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_a::text AND r.action = 'message_send') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (g): the dials were not spent once each';
    END IF;

    -- (h) a retry with the same client id: the stored message, nothing written, the send dial spent
    v_ans := public.message_store(v_a, v_pub, NULL, v_cl1, 'a different body on the retry');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'conversation', v_conv, 'message', v_msg1, 'seq', 1, 'state', 'pending', 'replay', true)
       OR (SELECT count(*) FROM public.messages WHERE conversation_id = v_conv) <> 1
       OR (SELECT body FROM public.messages WHERE id = v_msg1) IS DISTINCT FROM 'hello there'
       OR (SELECT next_seq FROM public.conversations WHERE id = v_conv) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (h): the retry by listing differs: %', v_ans;
    END IF;
    v_ans := public.message_store(v_a, NULL, v_conv, v_cl1, 'and again');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'conversation', v_conv, 'message', v_msg1, 'seq', 1, 'state', 'pending', 'replay', true)
       OR (SELECT count(*) FROM public.messages WHERE conversation_id = v_conv) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (h): the retry by conversation differs: %', v_ans;
    END IF;
    IF (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_a::text AND r.action = 'conversation_open') <> 1
       OR (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_a::text AND r.action = 'message_send') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (h): a retry did not spend the send dial alone';
    END IF;
    -- a client id another person's message holds is no replay of this person's
    v_ans := public.message_store(v_b, NULL, v_conv, v_cl1, 'from the seller');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'badValue') OR (SELECT count(*) FROM public.messages WHERE conversation_id = v_conv) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (h): the other party''s use of a client id differs: %', v_ans;
    END IF;

    -- (i) the conversation goes on: by listing and by conversation, numbers in order, the sender's own row follows
    v_ans := public.message_store(v_a, v_pub, NULL, v_cl2, 'a second line');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'conversation', v_conv, 'message', v_ans -> 'message', 'seq', 2, 'state', 'pending', 'replay', false) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (i): the second message differs: %', v_ans;
    END IF;
    UPDATE public.conversation_parties SET archived_at = now() WHERE conversation_id = v_conv AND user_id = v_b;
    v_ans := public.message_store(v_b, NULL, v_conv, v_cl3, 'the seller answers');
    IF (v_ans ->> 'seq')::bigint IS DISTINCT FROM 3 OR (v_ans ->> 'conversation')::uuid IS DISTINCT FROM v_conv OR v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (i): the answer of the seller differs: %', v_ans;
    END IF;
    IF (SELECT p.last_seen_seq FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_b) IS DISTINCT FROM 3
       OR (SELECT p.archived_at FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_b) IS NOT NULL
       OR (SELECT p.last_seen_seq FROM public.conversation_parties p WHERE p.conversation_id = v_conv AND p.user_id = v_a) IS DISTINCT FROM 2
       OR (SELECT c.next_seq FROM public.conversations c WHERE c.id = v_conv) IS DISTINCT FROM 4
       OR (SELECT count(*) FROM public.conversations WHERE listing_id = (v_ads ->> 'active')::uuid) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (i): the sender''s party row or the numbers differ';
    END IF;
    IF (SELECT string_agg(m.seq::text || ':' || m.sender_id::text, ',' ORDER BY m.seq) FROM public.messages m WHERE m.conversation_id = v_conv)
         IS DISTINCT FROM '1:' || v_a::text || ',2:' || v_a::text || ',3:' || v_b::text THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (i): the messages differ';
    END IF;

    -- (j) the conversation's own door: a stranger and a conversation that is not there answer the same
    SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.messages) || '/'
           || (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_c::text) INTO v_snap;
    v_ans := public.message_store(v_c, NULL, v_conv, gen_random_uuid(), 'let me in');
    v_ans2 := public.message_store(v_c, NULL, gen_random_uuid(), gen_random_uuid(), 'let me in');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'conversationNotFound') OR v_ans2 IS DISTINCT FROM v_ans THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (j): a stranger or an unknown conversation answered % and %', v_ans, v_ans2;
    END IF;
    SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.messages) || '/'
           || (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_c::text) INTO v_snap2;
    IF v_snap2 IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (j): a stranger wrote or spent a dial';
    END IF;

    -- (k) an ad that ends: an existing conversation goes on for 30 days and not after; a new one never
    UPDATE public.listings SET status = 'sold', sold_at = now() - interval '5 days' WHERE id = (v_ads ->> 'active')::uuid;
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'is it still there');
    IF (v_ans ->> 'seq')::bigint IS DISTINCT FROM 4 OR v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (k): an ad sold five days ago did not take a message: %', v_ans;
    END IF;
    v_ans := public.message_store(v_c, v_pub, NULL, gen_random_uuid(), 'a new conversation');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'listingNotAvailable') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (k): a new conversation on a sold ad answered %', v_ans;
    END IF;
    UPDATE public.listings SET sold_at = now() - interval '31 days' WHERE id = (v_ads ->> 'active')::uuid;
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'hello?');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', false, 'code', 'listingNotAvailable') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (k): an ad sold 31 days ago took a message: %', v_ans;
    END IF;
    UPDATE public.listings SET status = 'active', sold_at = NULL WHERE id = (v_ads ->> 'active')::uuid;

    -- (l) the dials refuse, in their order: conversation_open before the conversation, message_send before the write
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_c, 'conversation_open', 1), (v_c, 'message_send', 100);
    v_ans := public.message_store(v_c, v_pub, NULL, gen_random_uuid(), 'first conversation of c');
    IF v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (l): the first conversation of c was refused: %', v_ans;
    END IF;
    SELECT (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.messages) INTO v_snap;
    v_ans := public.message_store(v_c, v_pub2, NULL, gen_random_uuid(), 'second conversation of c');
    IF v_ans ->> 'code' IS DISTINCT FROM 'rateLimited' OR v_ans -> 'ok' IS DISTINCT FROM 'false'::jsonb
       OR (v_ans ->> 'resets_at')::timestamptz <= now() THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (l): the open dial did not refuse: %', v_ans;
    END IF;
    IF (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.messages) IS DISTINCT FROM v_snap
       OR (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_c::text AND r.action = 'message_send') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (l): an open refusal wrote or spent the send dial';
    END IF;
    -- a send refused after the open dial answered: the conversation is never made
    DELETE FROM public.rate_overrides WHERE user_id = v_c;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_c, 'conversation_open', 100), (v_c, 'message_send', 1);
    v_ans := public.message_store(v_c, v_pub2, NULL, gen_random_uuid(), 'second conversation of c');
    IF v_ans ->> 'code' IS DISTINCT FROM 'rateLimited' OR v_ans -> 'ok' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (l): the send dial did not refuse: %', v_ans;
    END IF;
    IF (SELECT count(*) FROM public.conversations) || '/' || (SELECT count(*) FROM public.messages) IS DISTINCT FROM v_snap
       OR EXISTS (SELECT 1 FROM public.conversations WHERE listing_id = (v_ads ->> 'active2')::uuid)
       OR (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_c::text AND r.action = 'conversation_open') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (l): a send refusal made a conversation, or the open dial was not spent';
    END IF;
    -- the existing conversation of c is refused by the send dial too, with its own count
    v_ans := public.message_store(v_c, v_pub, NULL, gen_random_uuid(), 'one more');
    IF v_ans ->> 'code' IS DISTINCT FROM 'rateLimited' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (l): the send dial did not refuse an existing conversation: %', v_ans;
    END IF;

    -- (m) a person's removal: the conversation goes with the account (the table's own cascade is the end of it)
    DELETE FROM auth.users WHERE id = v_c AND email LIKE 'e2e-mig-%';
    IF EXISTS (SELECT 1 FROM public.conversations WHERE buyer_id = v_c) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof (m): a deleted buyer left a conversation behind';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b1-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b1-file-3-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM public.conversations) OR EXISTS (SELECT 1 FROM public.conversation_parties) OR EXISTS (SELECT 1 FROM public.messages)
     OR EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b1f3-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.rate_overrides WHERE action IN ('message_send', 'conversation_open')) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b1-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261218080200') ON CONFLICT DO NOTHING;
