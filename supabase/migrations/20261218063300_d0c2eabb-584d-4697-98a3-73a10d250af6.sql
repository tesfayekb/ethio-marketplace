-- cursor-stage3-b1 file 4: the read doors of the conversations store — my_conversations, conversation_messages — and the two
-- marks of the caller's own row — conversation_seen, conversation_archive. Doors on the shell (door_context / door_refuse).
-- e2e-areas: messages

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF to_regclass('public.conversations') IS NULL
     OR to_regclass('public.conversation_parties') IS NULL
     OR to_regclass('public.messages') IS NULL
     OR to_regclass('public.migration_marks') IS NULL
     OR to_regprocedure('public.message_gate(uuid,uuid)') IS NULL
     OR to_regprocedure('public.message_store(uuid,text,uuid,uuid,text)') IS NULL
     OR to_regprocedure('public.seller_public_alias(uuid,text)') IS NULL
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_refuse(text,text)') IS NULL
     OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 4: the store, its gate or a door-shell function is missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218080200') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 4: the mark 20261218080200 of file 3 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261218080300') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 4: a mark at or past 20261218080300 is already recorded';
  END IF;
  IF to_regprocedure('public.my_conversations(text,boolean,timestamptz,integer)') IS NOT NULL
     OR to_regprocedure('public.conversation_messages(uuid,bigint,integer)') IS NOT NULL
     OR to_regprocedure('public.conversation_seen(uuid,bigint)') IS NOT NULL
     OR to_regprocedure('public.conversation_archive(uuid,boolean)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 4: a door of this file already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'conversation_mark') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 4: the dial conversation_mark is not there';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. my_conversations: the caller's list, newest first
-- One role at a time: the caller's party rows of that role, kept or archived, each with the ad, the other person's public
-- name and how many of the other person's delivered messages the caller has not read. A page is p_limit rows; `more` says
-- a further page exists; the next page asks for the last row's last_message_at as p_before. A reader: no dial.
CREATE FUNCTION public.my_conversations(p_role text, p_archived boolean, p_before timestamptz, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx := public.door_context('reader');
  v_uid  uuid := v_ctx.uid;
  v_out  jsonb;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_role IS NULL OR p_role NOT IN ('buyer', 'seller') OR p_archived IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT c.id AS conversation, c.listing_id, c.last_message_at, p.last_seen_seq, p.archived_at,
           CASE p.role WHEN 'buyer' THEN c.seller_id ELSE c.buyer_id END AS other_id,
           row_number() OVER (ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC) AS rn
      FROM public.conversation_parties p
      JOIN public.conversations c ON c.id = p.conversation_id
     WHERE p.user_id = v_uid
       AND p.role = p_role
       AND ((p_archived AND p.archived_at IS NOT NULL) OR (NOT p_archived AND p.archived_at IS NULL))
       AND (p_before IS NULL OR c.last_message_at < p_before)
     ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'conversation', g.conversation,
                     'listing', l.public_id,
                     'title', l.title,
                     'other_name', public.seller_public_alias(g.other_id),
                     'last_message_at', g.last_message_at,
                     'unread', (SELECT count(*) FROM public.messages m
                                 WHERE m.conversation_id = g.conversation AND m.state = 'delivered'
                                   AND m.sender_id IS DISTINCT FROM v_uid AND m.seq > g.last_seen_seq),
                     'archived', g.archived_at IS NOT NULL) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g
    JOIN public.listings l ON l.id = g.listing_id;
  RETURN v_out;
END
$door$;
COMMENT ON FUNCTION public.my_conversations(text, boolean, timestamptz, integer) IS
  'Cursor stage 3 b1 (contract 6): the caller''s conversations of one role, kept or archived, newest message first, a page of at most 50 with a further-page flag; each row names the ad, the other person''s public name and the unread count of their delivered messages. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_conversations(text, boolean, timestamptz, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_conversations(text, boolean, timestamptz, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. conversation_messages: one conversation, in order
-- The caller's own messages in every state (with the body); the other person's only once delivered; the other person's
-- hidden ones as a stub with no body. `open` says whether a message would be accepted now (the gate answers nothing).
-- A conversation the caller is not a party to is answered exactly as one that is not there.
CREATE FUNCTION public.conversation_messages(p_conversation uuid, p_after_seq bigint, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx := public.door_context('reader');
  v_uid   uuid := v_ctx.uid;
  v_conv  public.conversations%ROWTYPE;
  v_items jsonb;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 100
     OR (p_after_seq IS NOT NULL AND p_after_seq < 0) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_uid
   WHERE c.id = p_conversation;
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  SELECT coalesce(jsonb_agg(t.item ORDER BY t.seq), '[]'::jsonb) INTO v_items
    FROM (
      SELECT m.seq,
             CASE
               WHEN m.sender_id IS NOT DISTINCT FROM v_uid THEN
                 jsonb_build_object('seq', m.seq, 'mine', true, 'body', m.body, 'state', m.state, 'at', m.created_at)
               WHEN m.state = 'delivered' THEN
                 jsonb_build_object('seq', m.seq, 'mine', false, 'body', m.body, 'state', m.state, 'at', m.created_at)
               ELSE
                 jsonb_build_object('seq', m.seq, 'state', m.state)
             END AS item
        FROM public.messages m
       WHERE m.conversation_id = v_conv.id
         AND m.seq > coalesce(p_after_seq, 0)
         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state IN ('delivered', 'hidden'))
       ORDER BY m.seq
       LIMIT p_limit
    ) t;
  RETURN jsonb_build_object('messages', v_items, 'open', public.message_gate(v_uid, v_conv.listing_id) IS NULL);
END
$door$;
COMMENT ON FUNCTION public.conversation_messages(uuid, bigint, integer) IS
  'Cursor stage 3 b1 (contract 6): the messages of one conversation after a sequence number, at most 100: the caller''s own in every state, the other person''s once delivered, their hidden ones as a stub without a body; and whether a message would be accepted now. A non-party gets conversationNotFound, as for a missing conversation. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. conversation_seen: how far the caller has read
CREATE FUNCTION public.conversation_seen(p_conversation uuid, p_seq bigint)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_party public.conversation_parties%ROWTYPE;
  v_last  bigint;
  v_new   bigint;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 0 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the caller's own party row only: a conversation of other people and one that is not there are one answer
  SELECT p.* INTO v_party
    FROM public.conversation_parties p
   WHERE p.conversation_id = p_conversation AND p.user_id = v_ctx.uid
   FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  SELECT c.next_seq - 1 INTO v_last FROM public.conversations c WHERE c.id = p_conversation;
  -- never lowered, never past the last message there is
  v_new := greatest(v_party.last_seen_seq, least(p_seq, v_last));
  IF v_new > v_party.last_seen_seq THEN
    UPDATE public.conversation_parties
       SET last_seen_seq = v_new
     WHERE conversation_id = v_party.conversation_id AND user_id = v_party.user_id;
  END IF;
  RETURN jsonb_build_object('ok', true, 'last_seen_seq', v_new);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_seen', 'conversation_mark', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.conversation_seen(uuid, bigint) IS
  'Cursor stage 3 b1 (contract 6): the caller marks how far into a conversation they have read; the mark only rises and stops at the last message. Writes only the caller''s own party row; rate-gated conversation_mark.';
REVOKE ALL ON FUNCTION public.conversation_seen(uuid, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_seen(uuid, bigint) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. conversation_archive: keep or set aside, for the caller only
CREATE FUNCTION public.conversation_archive(p_conversation uuid, p_archived boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_party public.conversation_parties%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_archived IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT p.* INTO v_party
    FROM public.conversation_parties p
   WHERE p.conversation_id = p_conversation AND p.user_id = v_ctx.uid
   FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  IF (v_party.archived_at IS NOT NULL) = p_archived THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.conversation_parties
     SET archived_at = CASE WHEN p_archived THEN now() ELSE NULL END
   WHERE conversation_id = v_party.conversation_id AND user_id = v_party.user_id;
  RETURN jsonb_build_object('ok', true, 'archived', p_archived);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_archive', 'conversation_mark', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.conversation_archive(uuid, boolean) IS
  'Cursor stage 3 b1 (contract 6): the caller sets a conversation aside or brings it back; the other person''s list is not touched. Writes only the caller''s own party row; rate-gated conversation_mark.';
REVOKE ALL ON FUNCTION public.conversation_archive(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_archive(uuid, boolean) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-b1-file-4
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_lang    text;
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_ad1     uuid := gen_random_uuid();
  v_ad2     uuid := gen_random_uuid();
  v_pub1    text;
  v_pub2    text;
  v_conv1   uuid;
  v_conv2   uuid;
  v_alias_b text;
  v_ans     jsonb;
  v_at1     timestamptz;
  v_wait    numeric;
  v_text    text;
  v_plan    text;
  v_fn      text;
  v_fns     text[] := ARRAY['my_conversations(text,boolean,timestamptz,integer)', 'conversation_messages(uuid,bigint,integer)',
                            'conversation_seen(uuid,bigint)', 'conversation_archive(uuid,boolean)'];
  v_md5s    text[] := ARRAY['6aa8238684b9f9ec6644360f1bd39b09', 'b9bc020728c0b50e0b036fc31d93036e', '163a4ef10837998673d4e2128efd40f7', '1625bfd4ba82628300091603f0e2db63'];
  v_vol     text[] := ARRAY['s', 's', 'v', 'v'];
  v_i       integer;
  v_state   text;
  v_msg     text;
BEGIN
  -- (a) the catalog: browser-callable by a signed-in caller only, definer, the repository's search_path, the bodies this file declares
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (a): body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3b1f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: a buyer, a seller and a stranger; a scratch market (messaging open); two ads of the seller
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_alias_b := public.seller_public_alias(v_b);
    IF v_alias_b IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: the scratch seller has no public name'; END IF;
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad1, v_b, v_cat, v_city, v_tag || ' one', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_ad2, v_b, v_cat, v_city, v_tag || ' two', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad1, v_city, 1), (v_ad2, v_city, 1);
    SELECT l.public_id INTO v_pub1 FROM public.listings l WHERE l.id = v_ad1;
    SELECT l.public_id INTO v_pub2 FROM public.listings l WHERE l.id = v_ad2;
    -- the proof does not depend on the real pause: set it off inside this block (rolled back with the rest)
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    -- generous dials for the three people; the dial test lowers a's own
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c]) u, unnest(ARRAY['conversation_mark', 'message_send', 'conversation_open']) act;

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s3b1f4_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    -- the refusal a statement answers (the code before its colon), or none: a reader raises the PGRST body of its code, a door answers ok false
    CREATE FUNCTION pg_temp.s3b1f4_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    DECLARE v_j jsonb;
    BEGIN
      EXECUTE p_sql INTO v_j;
      IF jsonb_typeof(v_j) = 'object' AND v_j ->> 'ok' = 'false' THEN RETURN split_part(v_j ->> 'message', ':', 1); END IF;
      RETURN 'none';
    EXCEPTION
      WHEN SQLSTATE 'P0D01' THEN RETURN split_part(SQLERRM, ':', 1);
      WHEN SQLSTATE 'PGRST' THEN RETURN split_part(SQLERRM::jsonb ->> 'message', ':', 1);
    END $r$;
    -- a conversation's messages as one line: mine (or a dash), seq, state, body (or a dash)
    CREATE FUNCTION pg_temp.s3b1f4_view(p_json jsonb) RETURNS text LANGUAGE sql AS $v$
      SELECT coalesce(string_agg(coalesce(m ->> 'mine', '-') || ':' || (m ->> 'seq') || ':' || (m ->> 'state') || ':' || coalesce(m ->> 'body', '-'),
                                 '|' ORDER BY (m ->> 'seq')::bigint), '')
        FROM jsonb_array_elements(p_json -> 'messages') m
    $v$;
    -- one conversation's unread count in a list answer
    CREATE FUNCTION pg_temp.s3b1f4_unread(p_json jsonb, p_conv uuid) RETURNS integer LANGUAGE sql AS $u$
      SELECT (r ->> 'unread')::integer FROM jsonb_array_elements(p_json -> 'rows') r WHERE (r ->> 'conversation')::uuid = p_conv
    $u$;
    -- a statement's plan as text
    CREATE FUNCTION pg_temp.s3b1f4_plan(p_sql text) RETURNS text LANGUAGE plpgsql AS $p$
    DECLARE v_line text; v_out text := '';
    BEGIN
      FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) ' || p_sql LOOP v_out := v_out || v_line || E'\n'; END LOOP;
      RETURN v_out;
    END $p$;
    REVOKE ALL ON FUNCTION pg_temp.s3b1f4_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b1f4_refusal(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b1f4_view(jsonb) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b1f4_unread(jsonb, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b1f4_plan(text) FROM PUBLIC;

    -- the conversations, made by the store: on ad one a1 a2 a3 (a), b4 (b), a5 (a); on ad two a1
    v_ans := public.message_store(v_a, v_pub1, NULL, gen_random_uuid(), 'first from a');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: the scene''s first message: %', v_ans; END IF;
    v_conv1 := (v_ans ->> 'conversation')::uuid;
    PERFORM public.message_store(v_a, NULL, v_conv1, gen_random_uuid(), 'second from a');
    PERFORM public.message_store(v_a, NULL, v_conv1, gen_random_uuid(), 'third from a');
    PERFORM public.message_store(v_b, NULL, v_conv1, gen_random_uuid(), 'answer from b');
    PERFORM public.message_store(v_a, NULL, v_conv1, gen_random_uuid(), 'fifth from a');
    v_ans := public.message_store(v_a, v_pub2, NULL, gen_random_uuid(), 'about the second ad');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: the scene''s second conversation: %', v_ans; END IF;
    v_conv2 := (v_ans ->> 'conversation')::uuid;
    IF (SELECT count(*) FROM public.messages WHERE conversation_id IN (v_conv1, v_conv2) AND state = 'pending') <> 6
       OR (SELECT next_seq FROM public.conversations WHERE id = v_conv1) <> 6 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: the scene''s messages differ from the scene''s';
    END IF;
    -- one transaction has one now(): give the two conversations their own times
    UPDATE public.conversations SET last_message_at = now() - interval '1 hour' WHERE id = v_conv1;
    UPDATE public.conversations SET last_message_at = now() - interval '10 minutes' WHERE id = v_conv2;

    -- (b) my_conversations, the buyer's side: two rows, the newer conversation first; nothing delivered, nothing unread
    PERFORM pg_temp.s3b1f4_as(v_a);
    v_ans := public.my_conversations('buyer', false, NULL, 20);
    IF jsonb_array_length(v_ans -> 'rows') <> 2 OR v_ans -> 'more' IS DISTINCT FROM 'false'::jsonb
       OR (v_ans -> 'rows' -> 0 ->> 'conversation')::uuid IS DISTINCT FROM v_conv2
       OR (v_ans -> 'rows' -> 1 ->> 'conversation')::uuid IS DISTINCT FROM v_conv1
       OR v_ans -> 'rows' -> 0 ->> 'listing' IS DISTINCT FROM v_pub2
       OR v_ans -> 'rows' -> 1 ->> 'title' IS DISTINCT FROM v_tag || ' one'
       OR v_ans -> 'rows' -> 0 ->> 'other_name' IS DISTINCT FROM v_alias_b
       OR (v_ans -> 'rows' -> 0 ->> 'unread')::integer <> 0 OR (v_ans -> 'rows' -> 1 ->> 'unread')::integer <> 0
       OR v_ans -> 'rows' -> 0 -> 'archived' IS DISTINCT FROM 'false'::jsonb
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans -> 'rows' -> 0) k)
          IS DISTINCT FROM 'archived,conversation,last_message_at,listing,other_name,title,unread'
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM 'more,rows' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): the buyer''s list differs: %', v_ans;
    END IF;
    -- the keyset: one row a page, then the next from the last row's time, then none
    v_ans := public.my_conversations('buyer', false, NULL, 1);
    IF jsonb_array_length(v_ans -> 'rows') <> 1 OR v_ans -> 'more' IS DISTINCT FROM 'true'::jsonb
       OR (v_ans -> 'rows' -> 0 ->> 'conversation')::uuid IS DISTINCT FROM v_conv2 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): the first page differs: %', v_ans;
    END IF;
    v_at1 := (v_ans -> 'rows' -> 0 ->> 'last_message_at')::timestamptz;
    v_ans := public.my_conversations('buyer', false, v_at1, 1);
    IF jsonb_array_length(v_ans -> 'rows') <> 1 OR v_ans -> 'more' IS DISTINCT FROM 'false'::jsonb
       OR (v_ans -> 'rows' -> 0 ->> 'conversation')::uuid IS DISTINCT FROM v_conv1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): the second page differs: %', v_ans;
    END IF;
    v_ans := public.my_conversations('buyer', false, (v_ans -> 'rows' -> 0 ->> 'last_message_at')::timestamptz, 1);
    IF jsonb_array_length(v_ans -> 'rows') <> 0 OR v_ans -> 'more' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a page past the end is not empty: %', v_ans;
    END IF;
    -- the same person as a seller has none; the archived list of a is empty
    IF jsonb_array_length(public.my_conversations('seller', false, NULL, 20) -> 'rows') <> 0
       OR jsonb_array_length(public.my_conversations('buyer', true, NULL, 20) -> 'rows') <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a list holds what the role or the archive does not';
    END IF;
    -- the seller's side: once a's messages are delivered, the seller's unread counts those after their own last (b4):
    -- a5 on ad one, a1 on ad two; a hidden message is not counted; a's own are counted for nobody but the other person
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id IN (v_conv1, v_conv2) AND sender_id = v_a;
    PERFORM pg_temp.s3b1f4_as(v_b);
    v_ans := public.my_conversations('seller', false, NULL, 20);
    IF jsonb_array_length(v_ans -> 'rows') <> 2
       OR (v_ans -> 'rows' -> 0 ->> 'conversation')::uuid IS DISTINCT FROM v_conv2
       OR pg_temp.s3b1f4_unread(v_ans, v_conv1) IS DISTINCT FROM 1
       OR pg_temp.s3b1f4_unread(v_ans, v_conv2) IS DISTINCT FROM 1
       OR v_ans -> 'rows' -> 0 ->> 'other_name' IS DISTINCT FROM public.seller_public_alias(v_a) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): the seller''s list or its unread counts differ: %', v_ans;
    END IF;
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE conversation_id = v_conv2 AND seq = 1;
    IF pg_temp.s3b1f4_unread(public.my_conversations('seller', false, NULL, 20), v_conv2) IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a hidden message was counted as unread';
    END IF;
    UPDATE public.messages SET state = 'delivered', hidden_at = NULL WHERE conversation_id = v_conv2 AND seq = 1;
    PERFORM pg_temp.s3b1f4_as(v_a);
    IF (SELECT sum((r ->> 'unread')::integer) FROM jsonb_array_elements(public.my_conversations('buyer', false, NULL, 20) -> 'rows') r) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a person''s own messages count as unread to them';
    END IF;
    -- bad arguments, a stranger's empty lists, no caller
    IF pg_temp.s3b1f4_refusal('SELECT public.my_conversations(NULL, false, NULL, 20)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.my_conversations(''admin'', false, NULL, 20)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.my_conversations(''buyer'', NULL, NULL, 20)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.my_conversations(''buyer'', false, NULL, 0)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.my_conversations(''buyer'', false, NULL, 51)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.my_conversations(''buyer'', false, NULL, NULL)') IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a bad argument was not refused as badValue';
    END IF;
    PERFORM pg_temp.s3b1f4_as(v_c);
    IF jsonb_array_length(public.my_conversations('buyer', false, NULL, 20) -> 'rows') <> 0
       OR jsonb_array_length(public.my_conversations('seller', false, NULL, 20) -> 'rows') <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a stranger''s list is not empty';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF pg_temp.s3b1f4_refusal('SELECT public.my_conversations(''buyer'', false, NULL, 20)') IS DISTINCT FROM 'notSignedIn'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(gen_random_uuid(), 0, 10)') IS DISTINCT FROM 'notSignedIn'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(gen_random_uuid(), 0)') IS DISTINCT FROM 'notSignedIn'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(gen_random_uuid(), true)') IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (b): a door answered no caller with something else than notSignedIn';
    END IF;

    -- (c) the plan: the list reads the caller's party rows by the (user, archived) index, the conversation by its key
    -- (the scratch tables are tiny: the sequential scan is switched off so the plan shows what the planner CAN do by index)
    SET LOCAL enable_seqscan = off;
    v_plan := pg_temp.s3b1f4_plan(
      'SELECT c.id FROM public.conversation_parties p JOIN public.conversations c ON c.id = p.conversation_id '
      || 'WHERE p.user_id = ' || quote_literal(v_a) || ' AND p.role = ''buyer'' AND p.archived_at IS NULL '
      || 'ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC LIMIT 21');
    SET LOCAL enable_seqscan = on;
    IF v_plan NOT LIKE '%conversation_parties_user_idx%' OR v_plan NOT LIKE '%conversations_pkey%' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (c): the list does not read by the party index and the conversation key: %', v_plan;
    END IF;

    -- (d) conversation_messages: states by whose they are. Seq 2 of ad one is hidden; b's own seq 4 is still pending
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE conversation_id = v_conv1 AND seq = 2;
    PERFORM pg_temp.s3b1f4_as(v_a);
    v_ans := public.conversation_messages(v_conv1, 0, 100);
    IF pg_temp.s3b1f4_view(v_ans) IS DISTINCT FROM 'true:1:delivered:first from a|true:2:hidden:second from a|true:3:delivered:third from a|true:5:delivered:fifth from a'
       OR v_ans -> 'open' IS DISTINCT FROM 'true'::jsonb
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM 'messages,open'
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans -> 'messages' -> 0) k) IS DISTINCT FROM 'at,body,mine,seq,state' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): the sender''s view differs: %', v_ans;
    END IF;
    PERFORM pg_temp.s3b1f4_as(v_b);
    v_ans := public.conversation_messages(v_conv1, NULL, 100);
    IF pg_temp.s3b1f4_view(v_ans) IS DISTINCT FROM 'false:1:delivered:first from a|-:2:hidden:-|false:3:delivered:third from a|true:4:pending:answer from b|false:5:delivered:fifth from a'
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans -> 'messages' -> 1) k) IS DISTINCT FROM 'seq,state'
       OR v_ans::text LIKE '%second from a%' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): the other person''s view differs: %', v_ans;
    END IF;
    -- a position and a page size
    IF pg_temp.s3b1f4_view(public.conversation_messages(v_conv1, 3, 100)) IS DISTINCT FROM 'true:4:pending:answer from b|false:5:delivered:fifth from a'
       OR pg_temp.s3b1f4_view(public.conversation_messages(v_conv1, NULL, 2)) IS DISTINCT FROM 'false:1:delivered:first from a|-:2:hidden:-'
       OR pg_temp.s3b1f4_view(public.conversation_messages(v_conv1, 5, 10)) IS DISTINCT FROM '' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): a position or a page size differs';
    END IF;
    -- once b's message is delivered, a sees it, in its place
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id = v_conv1 AND seq = 4;
    PERFORM pg_temp.s3b1f4_as(v_a);
    IF pg_temp.s3b1f4_view(public.conversation_messages(v_conv1, 2, 100)) IS DISTINCT FROM 'true:3:delivered:third from a|false:4:delivered:answer from b|true:5:delivered:fifth from a' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): the delivered message of the other person is not shown';
    END IF;
    -- open: the market's switch and the pause close it; the thread stays readable
    UPDATE public.markets SET messaging_open = false WHERE country_code = v_code;
    v_ans := public.conversation_messages(v_conv1, 4, 100);
    IF v_ans -> 'open' IS DISTINCT FROM 'false'::jsonb OR jsonb_array_length(v_ans -> 'messages') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): a closed market did not close the conversation: %', v_ans;
    END IF;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    UPDATE public.pause_switches SET paused = true WHERE switch = 'messages';
    IF public.conversation_messages(v_conv1, 4, 100) -> 'open' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): the pause did not close the conversation';
    END IF;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    IF public.conversation_messages(v_conv1, 4, 100) -> 'open' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): the conversation did not open again';
    END IF;
    -- refusals: a stranger and a conversation that is not there are one answer; bad arguments are badValue
    PERFORM pg_temp.s3b1f4_as(v_c);
    IF pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(' || quote_literal(v_conv1) || ', 0, 10)') IS DISTINCT FROM 'conversationNotFound'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(gen_random_uuid(), 0, 10)') IS DISTINCT FROM 'conversationNotFound' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): a stranger or a missing conversation was not conversationNotFound';
    END IF;
    BEGIN
      PERFORM public.conversation_messages(v_conv1, 0, 10);
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): a stranger read a conversation';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      v_text := SQLERRM;
    END;
    BEGIN
      PERFORM public.conversation_messages(gen_random_uuid(), 0, 10);
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): a missing conversation was read';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      -- the whole answer, not only its code, is the same (the conversation's own id is not in it)
      IF regexp_replace(SQLERRM, '[0-9a-f-]{36}', '', 'g') IS DISTINCT FROM regexp_replace(v_text, '[0-9a-f-]{36}', '', 'g') THEN
        RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): the answers for a stranger and for a missing conversation differ: % / %', v_text, SQLERRM;
      END IF;
    END;
    PERFORM pg_temp.s3b1f4_as(v_a);
    IF pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(NULL, 0, 10)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(' || quote_literal(v_conv1) || ', 0, 0)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(' || quote_literal(v_conv1) || ', 0, 101)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(' || quote_literal(v_conv1) || ', 0, NULL)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_messages(' || quote_literal(v_conv1) || ', -1, 10)') IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (d): a bad argument was not refused as badValue';
    END IF;

    -- (e) conversation_seen: it rises, never falls, stops at the last message; only the caller's own row moves
    PERFORM pg_temp.s3b1f4_as(v_b);
    IF pg_temp.s3b1f4_unread(public.my_conversations('seller', false, NULL, 20), v_conv1) IS DISTINCT FROM 1
       OR (SELECT last_seen_seq FROM public.conversation_parties WHERE conversation_id = v_conv1 AND user_id = v_b) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): the seller does not stand where the store left them';
    END IF;
    v_ans := public.conversation_seen(v_conv1, 5);
    IF v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb OR (v_ans ->> 'last_seen_seq')::bigint <> 5
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM 'last_seen_seq,ok' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): the mark did not rise: %', v_ans;
    END IF;
    IF (public.conversation_seen(v_conv1, 2) ->> 'last_seen_seq')::bigint <> 5
       OR (public.conversation_seen(v_conv1, 0) ->> 'last_seen_seq')::bigint <> 5
       OR (public.conversation_seen(v_conv1, 99) ->> 'last_seen_seq')::bigint <> 5 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): the mark fell, or passed the last message';
    END IF;
    IF pg_temp.s3b1f4_unread(public.my_conversations('seller', false, NULL, 20), v_conv1) IS DISTINCT FROM 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): the unread count did not follow the mark';
    END IF;
    IF (public.conversation_seen(v_conv2, 0) ->> 'last_seen_seq')::bigint <> 0
       OR (public.conversation_seen(v_conv2, 1) ->> 'last_seen_seq')::bigint <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): the mark on the second conversation differs';
    END IF;
    IF (SELECT last_seen_seq FROM public.conversation_parties WHERE conversation_id = v_conv1 AND user_id = v_a) <> 5
       OR (SELECT last_seen_seq FROM public.conversation_parties WHERE conversation_id = v_conv1 AND user_id = v_b) <> 5
       OR (SELECT last_seen_seq FROM public.conversation_parties WHERE conversation_id = v_conv2 AND user_id = v_a) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): a mark moved a row that is not the caller''s';
    END IF;
    -- a stranger and a missing conversation: one answer; bad arguments; and each call spent the caller's own dial
    PERFORM pg_temp.s3b1f4_as(v_c);
    IF pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(' || quote_literal(v_conv1) || ', 1)') IS DISTINCT FROM 'conversationNotFound'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(gen_random_uuid(), 1)') IS DISTINCT FROM 'conversationNotFound'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(NULL, 1)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(' || quote_literal(v_conv1) || ', NULL)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(' || quote_literal(v_conv1) || ', -1)') IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): a refused mark was not answered as the door says';
    END IF;
    IF (SELECT last_seen_seq FROM public.conversation_parties WHERE conversation_id = v_conv1 AND user_id = v_a) <> 5 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): a stranger moved a mark';
    END IF;
    IF (SELECT coalesce(sum(r.count), 0) FROM public.rate_limits r WHERE r.key = v_b::text AND r.action = 'conversation_mark') < 5 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (e): the mark dial was not spent by the marks';
    END IF;

    -- (f) conversation_archive: for the caller only; the same value is nothingChanged
    PERFORM pg_temp.s3b1f4_as(v_b);
    v_ans := public.conversation_archive(v_conv1, true);
    IF v_ans -> 'ok' IS DISTINCT FROM 'true'::jsonb OR v_ans -> 'archived' IS DISTINCT FROM 'true'::jsonb
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM 'archived,ok' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): the archive did not answer: %', v_ans;
    END IF;
    IF pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(' || quote_literal(v_conv1) || ', true)') IS DISTINCT FROM 'nothingChanged'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(' || quote_literal(v_conv2) || ', false)') IS DISTINCT FROM 'nothingChanged' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): the same value was not nothingChanged';
    END IF;
    v_ans := public.my_conversations('seller', false, NULL, 20);
    IF jsonb_array_length(v_ans -> 'rows') <> 1 OR (v_ans -> 'rows' -> 0 ->> 'conversation')::uuid IS DISTINCT FROM v_conv2 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): an archived conversation is still in the kept list: %', v_ans;
    END IF;
    v_ans := public.my_conversations('seller', true, NULL, 20);
    IF jsonb_array_length(v_ans -> 'rows') <> 1 OR (v_ans -> 'rows' -> 0 ->> 'conversation')::uuid IS DISTINCT FROM v_conv1
       OR v_ans -> 'rows' -> 0 -> 'archived' IS DISTINCT FROM 'true'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): the archived list differs: %', v_ans;
    END IF;
    PERFORM pg_temp.s3b1f4_as(v_a);
    IF jsonb_array_length(public.my_conversations('buyer', false, NULL, 20) -> 'rows') <> 2
       OR (SELECT archived_at FROM public.conversation_parties WHERE conversation_id = v_conv1 AND user_id = v_a) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): the other person''s list was touched by an archive';
    END IF;
    PERFORM pg_temp.s3b1f4_as(v_b);
    v_ans := public.conversation_archive(v_conv1, false);
    IF v_ans -> 'archived' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): bringing a conversation back did not answer: %', v_ans;
    END IF;
    IF jsonb_array_length(public.my_conversations('seller', false, NULL, 20) -> 'rows') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): a conversation brought back is not in the kept list';
    END IF;
    PERFORM pg_temp.s3b1f4_as(v_c);
    IF pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(' || quote_literal(v_conv1) || ', true)') IS DISTINCT FROM 'conversationNotFound'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(gen_random_uuid(), true)') IS DISTINCT FROM 'conversationNotFound'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(NULL, true)') IS DISTINCT FROM 'badValue'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(' || quote_literal(v_conv1) || ', NULL)') IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (f): a refused archive was not answered as the door says';
    END IF;

    -- (g) the mark dial: a second mark past a limit of one, in one minute, is refused rateLimited
    v_wait := 60 - mod(extract(epoch FROM clock_timestamp())::numeric, 60);
    IF v_wait < 15 THEN PERFORM pg_sleep(v_wait + 0.5); END IF;
    UPDATE public.rate_overrides SET max_count = 1 WHERE user_id = v_a AND action = 'conversation_mark';
    PERFORM pg_temp.s3b1f4_as(v_a);
    IF (public.conversation_seen(v_conv2, 1) ->> 'last_seen_seq')::bigint <> 1
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_seen(' || quote_literal(v_conv2) || ', 1)') IS DISTINCT FROM 'rateLimited'
       OR pg_temp.s3b1f4_refusal('SELECT public.conversation_archive(' || quote_literal(v_conv2) || ', true)') IS DISTINCT FROM 'rateLimited' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (g): the mark dial did not refuse';
    END IF;
    IF (SELECT archived_at FROM public.conversation_parties WHERE conversation_id = v_conv2 AND user_id = v_a) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (g): a refused archive wrote';
    END IF;
    -- the readers spend no dial: nobody who only read has a counter row for anything but the marks above
    IF EXISTS (SELECT 1 FROM public.rate_limits r WHERE r.key = v_c::text AND r.action <> 'conversation_mark') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (g): a reader spent a dial';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (h) no door of this file added or removed a message or moved a number
    IF (SELECT count(*) FROM public.messages WHERE conversation_id IN (v_conv1, v_conv2)) <> 6
       OR (SELECT next_seq FROM public.conversations WHERE id = v_conv1) <> 6
       OR (SELECT next_seq FROM public.conversations WHERE id = v_conv2) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof (h): a door changed the messages';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b1-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b1-file-4-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM public.conversations) OR EXISTS (SELECT 1 FROM public.conversation_parties) OR EXISTS (SELECT 1 FROM public.messages)
     OR EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b1f4-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.rate_overrides WHERE action IN ('message_send', 'conversation_open', 'conversation_mark')) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b1-file-4

INSERT INTO public.migration_marks (version) VALUES ('20261218080300') ON CONFLICT DO NOTHING;
