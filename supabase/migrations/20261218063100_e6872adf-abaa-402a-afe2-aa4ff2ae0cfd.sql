-- cursor-stage3-b1 file 2: the conversations store — three tables born closed, the three dials, the working body limit.
-- e2e-areas: messages

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF to_regclass('public.migration_marks') IS NULL
     OR to_regclass('public.listings') IS NULL
     OR to_regclass('public.profiles') IS NULL
     OR to_regclass('public.countries') IS NULL
     OR to_regclass('public.rate_dials') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2: the mark table, the ads, the profiles, the countries or the dials are missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218080000') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2: the mark 20261218080000 of file 1 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261218080100') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2: a mark at or past 20261218080100 is already recorded';
  END IF;
  IF to_regclass('public.conversations') IS NOT NULL
     OR to_regclass('public.conversation_parties') IS NOT NULL
     OR to_regclass('public.messages') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2: a table of the store already exists';
  END IF;
  IF to_regprocedure('public.message_body_limit()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2: message_body_limit() already exists';
  END IF;
  IF EXISTS (SELECT 1 FROM public.rate_dials WHERE action IN ('message_send', 'conversation_open', 'conversation_mark')) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2: a dial of the store already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. conversations: one per buyer and ad
CREATE TABLE public.conversations (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id      uuid        NOT NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  buyer_id        uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  seller_id       uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  country_code    char(2)     NOT NULL REFERENCES public.countries (code),
  last_message_at timestamptz,
  next_seq        bigint      NOT NULL DEFAULT 1 CHECK (next_seq >= 1),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT conversations_two_people CHECK (buyer_id <> seller_id),
  CONSTRAINT conversations_listing_buyer_key UNIQUE (listing_id, buyer_id)
);
COMMENT ON TABLE public.conversations IS
  'Cursor stage 3 b1: one conversation per buyer and ad; its country is the ad place''s country at the first message and never changes. Service-only; written only by message_store.';
CREATE INDEX conversations_buyer_idx ON public.conversations (buyer_id);
CREATE INDEX conversations_seller_idx ON public.conversations (seller_id);
CREATE INDEX conversations_country_idx ON public.conversations (country_code);

-- ------------------------------------------------------------ 2. conversation_parties: who is in it, and what each has read
CREATE TABLE public.conversation_parties (
  conversation_id uuid        NOT NULL REFERENCES public.conversations (id) ON DELETE CASCADE,
  user_id         uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  role            text        NOT NULL CHECK (role IN ('buyer', 'seller')),
  last_seen_seq   bigint      NOT NULL DEFAULT 0 CHECK (last_seen_seq >= 0),
  archived_at     timestamptz,
  country_code    char(2)     NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);
COMMENT ON TABLE public.conversation_parties IS
  'Cursor stage 3 b1: a person''s side of a conversation — role, last seen message, archive mark. Service-only; read by the person''s own doors.';
CREATE INDEX conversation_parties_user_idx ON public.conversation_parties (user_id, archived_at);

-- ------------------------------------------------------------ 3. messages: stored once, in order
CREATE TABLE public.messages (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid        NOT NULL REFERENCES public.conversations (id) ON DELETE CASCADE,
  seq             bigint      NOT NULL CHECK (seq >= 1),
  sender_id       uuid        REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  author_kind     text        NOT NULL DEFAULT 'person' CHECK (author_kind IN ('person', 'auto', 'system')),
  body            text        NOT NULL CONSTRAINT messages_body_length CHECK (char_length(body) BETWEEN 1 AND 4000),
  client_id       uuid        NOT NULL,
  state           text        NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'delivered', 'hidden')),
  country_code    char(2)     NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  delivered_at    timestamptz,
  hidden_at       timestamptz,
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT messages_conversation_seq_key UNIQUE (conversation_id, seq),
  CONSTRAINT messages_conversation_client_key UNIQUE (conversation_id, client_id)
);
COMMENT ON TABLE public.messages IS
  'Cursor stage 3 b1: a message of a conversation — numbered in order, kept once per client id, waiting in state pending for the judge. Service-only; written only by message_store.';
CREATE INDEX messages_sender_idx ON public.messages (sender_id);

-- ------------------------------------------------------------ born closed, in the form of markets
REVOKE ALL ON public.conversations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.conversation_parties FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.messages FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.conversations TO service_role;
GRANT ALL ON public.conversation_parties TO service_role;
GRANT ALL ON public.messages TO service_role;

ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "conversations_deny_select" ON public.conversations FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "conversations_deny_insert" ON public.conversations FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "conversations_deny_update" ON public.conversations FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "conversations_deny_delete" ON public.conversations FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY "conversation_parties_deny_select" ON public.conversation_parties FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "conversation_parties_deny_insert" ON public.conversation_parties FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "conversation_parties_deny_update" ON public.conversation_parties FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "conversation_parties_deny_delete" ON public.conversation_parties FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY "messages_deny_select" ON public.messages FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "messages_deny_insert" ON public.messages FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "messages_deny_update" ON public.messages FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "messages_deny_delete" ON public.messages FOR DELETE TO anon, authenticated USING (false);

CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_conversation_parties_updated_at
  BEFORE UPDATE ON public.conversation_parties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_messages_updated_at
  BEFORE UPDATE ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 4. the dials (contract 3)
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES
  ('message_send', 10, 60),
  ('conversation_open', 30, 86400),
  ('conversation_mark', 120, 60);

-- ------------------------------------------------------------ 5. the working body limit: not a rate, one value, never a literal in a body
CREATE FUNCTION public.message_body_limit()
RETURNS integer
LANGUAGE sql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $limit$
  SELECT 1000
$limit$;
COMMENT ON FUNCTION public.message_body_limit() IS
  'Cursor stage 3 b1: the working length, in characters, a message body is held to. The messages table''s own check (4000) is the hard ceiling above it. Service role only.';
REVOKE ALL ON FUNCTION public.message_body_limit() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_body_limit() TO service_role;

-- >>> BEGIN PROOF cursor-stage3-b1-file-2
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
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_ad      uuid := gen_random_uuid();
  v_conv    uuid := gen_random_uuid();
  v_conv2   uuid := gen_random_uuid();
  v_msg1    uuid := gen_random_uuid();
  v_cl1     uuid := gen_random_uuid();
  v_cl2     uuid := gen_random_uuid();
  v_t       text;
  v_state   text;
  v_msg     text;
  v_row     record;
BEGIN
  -- (a) the catalog: each table closed, with its policies, its trigger and its indexes
  FOREACH v_t IN ARRAY ARRAY['conversations', 'conversation_parties', 'messages'] LOOP
    IF has_table_privilege('anon', 'public.' || v_t, 'SELECT') OR has_table_privilege('authenticated', 'public.' || v_t, 'SELECT')
       OR has_table_privilege('anon', 'public.' || v_t, 'INSERT') OR has_table_privilege('authenticated', 'public.' || v_t, 'INSERT')
       OR has_table_privilege('anon', 'public.' || v_t, 'UPDATE') OR has_table_privilege('authenticated', 'public.' || v_t, 'UPDATE')
       OR has_table_privilege('anon', 'public.' || v_t, 'DELETE') OR has_table_privilege('authenticated', 'public.' || v_t, 'DELETE')
       OR has_any_column_privilege('anon', 'public.' || v_t, 'SELECT') OR has_any_column_privilege('authenticated', 'public.' || v_t, 'SELECT')
       OR NOT has_table_privilege('service_role', 'public.' || v_t, 'SELECT')
       OR NOT has_table_privilege('service_role', 'public.' || v_t, 'INSERT')
       OR NOT has_table_privilege('service_role', 'public.' || v_t, 'UPDATE')
       OR NOT has_table_privilege('service_role', 'public.' || v_t, 'DELETE') THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (a): the grants of % differ', v_t;
    END IF;
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = ('public.' || v_t)::regclass)
       OR (SELECT count(*) FROM pg_policy p WHERE p.polrelid = ('public.' || v_t)::regclass) <> 4
       OR (SELECT count(*) FROM pg_policy p WHERE p.polrelid = ('public.' || v_t)::regclass AND p.polpermissive
             AND p.polqual IS NOT NULL AND pg_get_expr(p.polqual, p.polrelid) = 'false' AND p.polcmd IN ('r', 'w', 'd')) <> 3
       OR (SELECT count(*) FROM pg_policy p WHERE p.polrelid = ('public.' || v_t)::regclass AND p.polcmd = 'a'
             AND pg_get_expr(p.polwithcheck, p.polrelid) = 'false') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (a): the policies of % differ', v_t;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_trigger g
       WHERE g.tgrelid = ('public.' || v_t)::regclass AND g.tgname = 'update_' || v_t || '_updated_at' AND NOT g.tgisinternal
    ) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (a): the updated_at trigger of % is missing', v_t;
    END IF;
  END LOOP;
  FOREACH v_t IN ARRAY ARRAY['conversations_buyer_idx', 'conversations_seller_idx', 'conversations_country_idx',
                             'conversation_parties_user_idx', 'messages_sender_idx'] LOOP
    IF to_regclass('public.' || v_t) IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (a): the index % is missing', v_t;
    END IF;
  END LOOP;

  -- (b) the dials and the limit: three rows as the brief gives them; one function, service-only, one value
  IF (SELECT string_agg(d.action || ':' || d.max_count || ':' || d.window_seconds, ',' ORDER BY d.action)
        FROM public.rate_dials d WHERE d.action IN ('message_send', 'conversation_open', 'conversation_mark'))
       IS DISTINCT FROM 'conversation_mark:120:60,conversation_open:30:86400,message_send:10:60' THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (b): the dial rows differ';
  END IF;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.message_body_limit()'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.message_body_limit()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.message_body_limit()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.message_body_limit()'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (b): the grants of message_body_limit() differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 'i' AND p.proconfig::text = '{search_path=public}'
            FROM pg_proc p WHERE p.oid = 'public.message_body_limit()'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (b): the flags of message_body_limit() differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_body_limit()'::regprocedure), chr(13), ''))
       IS DISTINCT FROM 'dd75889bc1716c9f0590266199e191db' THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (b): body of message_body_limit() is %',
      md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_body_limit()'::regprocedure), chr(13), ''));
  END IF;
  IF public.message_body_limit() IS DISTINCT FROM 1000 THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (b): the working limit differs';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3b1f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: three people, a scratch market, a place, a category and one ad of the second person
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description of the ad', v_code, 'active',
            now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);

    -- (c) a conversation: its defaults, and each rule the table keeps
    INSERT INTO public.conversations (id, listing_id, buyer_id, seller_id, country_code)
    VALUES (v_conv, v_ad, v_a, v_b, v_code);
    SELECT * INTO v_row FROM public.conversations WHERE id = v_conv;
    IF v_row.next_seq IS DISTINCT FROM 1 OR v_row.last_message_at IS NOT NULL OR v_row.created_at IS NULL OR v_row.updated_at IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (c): the defaults of a conversation differ';
    END IF;
    BEGIN
      INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code) VALUES (v_ad, v_b, v_b, v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (c): a conversation with oneself was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code) VALUES (v_ad, v_a, v_b, v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (c): a second conversation of one buyer and ad was taken';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code) VALUES (v_ad, v_c, v_b, 'QQ');
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (c): a conversation of no country was taken';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;
    BEGIN
      UPDATE public.conversations SET next_seq = 0 WHERE id = v_conv;
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (c): a next_seq below one was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    -- (d) the parties
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code)
    VALUES (v_conv, v_a, 'buyer', v_code), (v_conv, v_b, 'seller', v_code);
    SELECT * INTO v_row FROM public.conversation_parties WHERE conversation_id = v_conv AND user_id = v_a;
    IF v_row.last_seen_seq IS DISTINCT FROM 0 OR v_row.archived_at IS NOT NULL OR v_row.role IS DISTINCT FROM 'buyer' THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (d): the defaults of a party differ';
    END IF;
    BEGIN
      INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code) VALUES (v_conv, v_c, 'desk', v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (d): a party of a role of no kind was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code) VALUES (v_conv, v_a, 'buyer', v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (d): a person was taken twice into one conversation';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
      UPDATE public.conversation_parties SET last_seen_seq = -1 WHERE conversation_id = v_conv AND user_id = v_a;
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (d): a negative last_seen_seq was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    -- (e) the messages: defaults, the body's bounds, the kinds and states, the two unique keys
    INSERT INTO public.messages (id, conversation_id, seq, sender_id, body, client_id, country_code)
    VALUES (v_msg1, v_conv, 1, v_a, 'hello', v_cl1, v_code);
    SELECT * INTO v_row FROM public.messages WHERE id = v_msg1;
    IF v_row.author_kind IS DISTINCT FROM 'person' OR v_row.state IS DISTINCT FROM 'pending'
       OR v_row.delivered_at IS NOT NULL OR v_row.hidden_at IS NOT NULL OR v_row.created_at IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): the defaults of a message differ';
    END IF;
    BEGIN
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code) VALUES (v_conv, 2, v_a, '', gen_random_uuid(), v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): an empty body was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code) VALUES (v_conv, 2, v_a, repeat('x', 4001), gen_random_uuid(), v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): a body past the ceiling was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code)
    VALUES (v_conv, 2, v_a, repeat('x', 4000), gen_random_uuid(), v_code);
    BEGIN
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code, author_kind) VALUES (v_conv, 3, v_a, 'x', gen_random_uuid(), v_code, 'bot');
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): an author kind of no kind was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code, state) VALUES (v_conv, 3, v_a, 'x', gen_random_uuid(), v_code, 'sent');
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): a state of no kind was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code) VALUES (v_conv, 1, v_a, 'again', gen_random_uuid(), v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): a second message of one number was taken';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code) VALUES (v_conv, 3, v_a, 'again', v_cl1, v_code);
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (e): a second message of one client id was taken';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    -- the same client id in another conversation is another message
    INSERT INTO public.conversations (id, listing_id, buyer_id, seller_id, country_code) VALUES (v_conv2, v_ad, v_c, v_b, v_code);
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code, author_kind)
    VALUES (v_conv2, 1, NULL, 'a line from the house', v_cl1, v_code, 'system');

    -- (f) the keys' own ends: a sender's account going takes the sender off the message, never the message
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code)
    VALUES (v_conv, 3, v_c, 'from a third person', v_cl2, v_code);
    DELETE FROM auth.users WHERE id = v_c AND email LIKE 'e2e-mig-%';
    IF (SELECT count(*) FROM public.messages WHERE conversation_id = v_conv AND client_id = v_cl2 AND sender_id IS NULL) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (f): a deleted sender did not leave the message with no sender';
    END IF;
    IF EXISTS (SELECT 1 FROM public.conversations WHERE id = v_conv2) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (f): a deleted buyer left a conversation behind';
    END IF;
    DELETE FROM public.conversations WHERE id = v_conv;
    IF EXISTS (SELECT 1 FROM public.conversation_parties WHERE conversation_id = v_conv)
       OR EXISTS (SELECT 1 FROM public.messages WHERE conversation_id = v_conv) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (f): a deleted conversation left parties or messages behind';
    END IF;
    INSERT INTO public.conversations (id, listing_id, buyer_id, seller_id, country_code) VALUES (v_conv, v_ad, v_a, v_b, v_code);
    DELETE FROM public.listings WHERE id = v_ad;
    IF EXISTS (SELECT 1 FROM public.conversations WHERE listing_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof (f): a deleted ad left its conversation behind';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b1-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b1-file-2-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM public.conversations) OR EXISTS (SELECT 1 FROM public.conversation_parties) OR EXISTS (SELECT 1 FROM public.messages)
     OR EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b1f2-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b1-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261218080100') ON CONFLICT DO NOTHING;
