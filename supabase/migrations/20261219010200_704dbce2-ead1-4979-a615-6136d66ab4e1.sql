-- e2e-areas: messages
-- cursor-stage3-b2 file 3 of 4: the fallback, the severe stop and the two read doors (brief docs/governance/briefs/cursor-stage3-b2.md,
-- contracts 2, 4 and 5; INC-1669, INC-1670).
--   New, service-only:
--   1. message_frozen(uuid): DEC-454's stop for a sender (premise (3)): the state screening_posting_gate reads — an ad of the person held
--      with the severe mark in a market whose switch is on (its own test, repeated here: K2, named in the stop report) — or a message of the
--      person hidden whose newest decided verdict is a hold (the severe code), until a person decides it.
--   2. message_fallback(uuid) RETURNS text (contract 4, DEC-497 (1)): asked by the send core when the judge at once did not close the job.
--      Under the conversation's row lock, a pending message is delivered (delivered_at now, judged_at NULL, its job left queued) when each
--      party has a delivered message in the conversation before it and the message is not HELD: the sender's account younger than the
--      market's message_trust_days or with fewer delivered messages than its message_trust_count (contract 4's words; whether DEC-497's
--      "two people in good standing" reads the receiver's account too is named for the ruling); the message's language not proven for the
--      market (the newest verdict that read a language on the message, else
--      on the sender's newest judged message of the conversation, under that verdict's rules version; none read is not proven). The receiver
--      is told as the apply door tells (message_notify_received). The answer is the message's state; NULL for a message that is not there.
--   Changed:
--   3. message_gate, whole: the step frozen after accountDeactivated (message_frozen).
--   4. my_conversations: DROP and CREATE with p_before_id (INC-1669): a further page starts after the last row's pair (last_message_at, id);
--      p_before without p_before_id, or the reverse, is badValue. The body is the old one but for the two named changes.
--   5. conversation_messages, whole (INC-1670): the other party's hidden message only when its delivered_at is set; the other party's
--      delivered message carries warn.
--   Before the changes, a RED-FIRST block shows each defect on the bodies as they stand (premises (12), (13)): the old list skips a
--   conversation of the same time on its second page, and the old door answers the receiver a stub of a message hidden before delivery.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 2 (the mark 20261219020100); its own mark is the
-- last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261219020100') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: the mark 20261219020100 of file 2 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219020200') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: a mark at or past 20261219020200 is already recorded';
  END IF;
  IF to_regprocedure('public.message_frozen(uuid)') IS NOT NULL OR to_regprocedure('public.message_fallback(uuid)') IS NOT NULL
     OR to_regprocedure('public.my_conversations(text,boolean,timestamptz,uuid,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: a function this file creates already exists';
  END IF;
  IF to_regprocedure('public.message_notify_received(uuid)') IS NULL OR to_regprocedure('public.screening_language_proven(text,text,text)') IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial = 'message_trust_days' AND d.country_code IS NULL)
     OR NOT EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial = 'message_trust_count' AND d.country_code IS NULL) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: a function or a dial this file reads is missing';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '6b53d0c9740dc8406b28e9840ac98925' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: the live body of public.message_gate is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_conversations(text,boolean,timestamptz,integer)'::regprocedure)
     IS DISTINCT FROM '6aa8238684b9f9ec6644360f1bd39b09' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: the live body of public.my_conversations is not the one this file replaces';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure)
     IS DISTINCT FROM 'b9bc020728c0b50e0b036fc31d93036e' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3: the live body of public.conversation_messages is not the one this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ RED-FIRST (premises (12) and (13)), on the bodies as they stand
--   INC-1669: a buyer with two conversations of one time; the old list's first page of one row, then its second page from that row's time,
--   answers the two conversations once between them: one is skipped. INC-1670: a message hidden while it waited is answered to the receiver
--   as a stub. Each block fails unless the defect shows; all under a sentinel rollback.
-- >>> BEGIN PROOF cursor-stage3-b2-file-3-red-first
DO $redfirst$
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
  v_ad1    uuid := gen_random_uuid();
  v_ad2    uuid := gen_random_uuid();
  v_pub1   text;
  v_pub2   text;
  v_conv1  uuid;
  v_conv2  uuid;
  v_m1     uuid;
  v_ans    jsonb;
  v_page1  jsonb;
  v_page2  jsonb;
  v_seen   uuid[];
  v_state  text;
  v_msg    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3b2f3r-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 red-first: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b2 file 3 red-first: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad1, v_b, v_cat, v_city, v_tag || ' one', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_ad2, v_b, v_cat, v_city, v_tag || ' two', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad1, v_city, 1), (v_ad2, v_city, 1);
    SELECT l.public_id INTO v_pub1 FROM public.listings l WHERE l.id = v_ad1;
    SELECT l.public_id INTO v_pub2 FROM public.listings l WHERE l.id = v_ad2;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'conversation_open']) act;

    -- two conversations of the buyer, written in one transaction: one last_message_at
    v_ans := public.message_store(v_a, v_pub1, NULL, gen_random_uuid(), 'about the first ad');
    v_conv1 := (v_ans ->> 'conversation')::uuid;
    v_m1 := (v_ans ->> 'message')::uuid;
    v_ans := public.message_store(v_a, v_pub2, NULL, gen_random_uuid(), 'about the second ad');
    v_conv2 := (v_ans ->> 'conversation')::uuid;
    IF v_conv1 IS NULL OR v_conv2 IS NULL
       OR (SELECT count(DISTINCT c.last_message_at) FROM public.conversations c WHERE c.id IN (v_conv1, v_conv2)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 red-first: the two conversations are not of one time';
    END IF;

    -- INC-1669 on the old list: the second page, from the first page's last time, does not hold the other conversation
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_page1 := public.my_conversations('buyer', false, NULL::timestamptz, 1);
    v_page2 := public.my_conversations('buyer', false, (v_page1 -> 'rows' -> 0 ->> 'last_message_at')::timestamptz, 1);
    SELECT array_agg((r ->> 'conversation')::uuid) INTO v_seen
      FROM (SELECT jsonb_array_elements(v_page1 -> 'rows') r UNION ALL SELECT jsonb_array_elements(v_page2 -> 'rows')) s;
    IF jsonb_array_length(v_page1 -> 'rows') <> 1 OR (v_page1 ->> 'more')::boolean IS DISTINCT FROM true
       OR cardinality(v_seen) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 red-first: INC-1669 does not show on the old list (pages % and %)', v_page1, v_page2;
    END IF;

    -- INC-1670 on the old door: a message hidden while it waited is answered to the seller as a stub
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_m1;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.conversation_messages(v_conv1, NULL, 100);
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_ans -> 'messages') m WHERE m = '{"seq": 1, "state": "hidden"}'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 red-first: INC-1670 does not show on the old door (%)', v_ans;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b2-file-3-red-first-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b2-file-3-red-first-ok' THEN
      RAISE;
    END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b2f3r-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.conversations WHERE id IN (v_conv1, v_conv2)) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 red-first: a scratch row survived the rollback';
  END IF;
END
$redfirst$;
-- <<< END PROOF cursor-stage3-b2-file-3-red-first

-- ------------------------------------------------------------ 1. message_frozen
CREATE FUNCTION public.message_frozen(p_sender uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $frozen$
  -- DEC-454: the state the posting gate reads (screening_posting_gate's own test: an ad of the person held with the severe mark, in a market
  -- whose switch is on), or a message of the person hidden by a hold that no later decision on it has replaced
  SELECT EXISTS (SELECT 1 FROM public.listings l
                  WHERE l.seller_id = p_sender AND l.status = 'held'
                    AND coalesce(l.screening->>'severe','false') = 'true'
                    AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0)
      OR EXISTS (SELECT 1 FROM public.messages m
                  WHERE m.sender_id = p_sender AND m.state = 'hidden'
                    AND (SELECT v.decision FROM public.screening_verdicts v
                          WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                          ORDER BY v.created_at DESC, v.id DESC LIMIT 1) = 'hold')
$frozen$;
COMMENT ON FUNCTION public.message_frozen(uuid) IS
  'Cursor stage 3 b2 (contract 2, DEC-454): true while the person holds an ad held with the severe mark in a market whose switch is on (the posting gate''s state), or a hidden message whose newest decided verdict is a hold; a person''s later decision on that message ends it. Read by message_gate. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.message_frozen(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_frozen(uuid) TO service_role;

-- ------------------------------------------------------------ 2. message_fallback
CREATE FUNCTION public.message_fallback(p_message uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $fallback$
DECLARE
  v_conv  public.conversations%ROWTYPE;
  v_msg   public.messages%ROWTYPE;
  v_days  integer;
  v_count integer;
  v_lang  text;
  v_rules text;
BEGIN
  -- the conversation's row lock first, as the store and the apply door take it; then the message as it stands under the lock
  SELECT c.* INTO v_conv FROM public.conversations c
   WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_message)
     FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT m.* INTO v_msg FROM public.messages m WHERE m.id = p_message;
  -- a message the judge, or an earlier call, has moved answers its state as it stands
  IF v_msg.state <> 'pending' THEN
    RETURN v_msg.state;
  END IF;
  -- both people have written: each party has a delivered message in this conversation before this one
  IF v_conv.buyer_id IS NULL OR v_conv.seller_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.messages o WHERE o.conversation_id = v_conv.id AND o.sender_id = v_conv.buyer_id
                       AND o.state = 'delivered' AND o.seq < v_msg.seq)
     OR NOT EXISTS (SELECT 1 FROM public.messages o WHERE o.conversation_id = v_conv.id AND o.sender_id = v_conv.seller_id
                       AND o.state = 'delivered' AND o.seq < v_msg.seq) THEN
    RETURN 'pending';
  END IF;
  -- HELD, in the contract's order. 1. the sender's account is younger than the market's trust days, or has fewer delivered messages than
  -- its trust count; a sender whose account is gone is held
  v_days := public.screening_dial('message_trust_days', v_conv.country_code)::integer;
  v_count := public.screening_dial('message_trust_count', v_conv.country_code)::integer;
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr
                  WHERE pr.user_id = v_msg.sender_id AND pr.created_at <= now() - make_interval(days => v_days))
     OR (SELECT count(*) FROM (SELECT 1 FROM public.messages o
                                WHERE o.sender_id = v_msg.sender_id AND o.state = 'delivered' LIMIT v_count) s) < v_count THEN
    RETURN 'pending';
  END IF;
  -- 2. the message's language: the newest verdict that read one on this message, else on the sender's newest judged message of this
  -- conversation, proven for the conversation's market under that verdict's rules version; none read is not proven
  SELECT v.language, v.rules_version INTO v_lang, v_rules
    FROM public.screening_verdicts v
    JOIN public.messages o ON o.id = v.item_id
   WHERE v.item_kind = 'message' AND v.language IS NOT NULL
     AND o.conversation_id = v_conv.id AND o.sender_id = v_msg.sender_id
   ORDER BY (o.id = v_msg.id) DESC, v.created_at DESC, v.id DESC
   LIMIT 1;
  IF v_lang IS NULL OR NOT public.screening_language_proven(v_lang, v_conv.country_code::text, v_rules) THEN
    RETURN 'pending';
  END IF;
  -- (phase 2's strike joins here)
  UPDATE public.messages m
     SET state = 'delivered', delivered_at = now(), judged_at = NULL
   WHERE m.id = v_msg.id;
  PERFORM public.message_notify_received(v_msg.id);
  RETURN 'delivered';
END
$fallback$;
COMMENT ON FUNCTION public.message_fallback(uuid) IS
  'Cursor stage 3 b2 (contract 4, DEC-497 (1)): under the conversation''s row lock, delivers a pending message (judged_at NULL, its job left queued) when each party has a delivered message before it and the message is not held (the sender''s account under message_trust_days or with fewer than message_trust_count delivered messages; the language not proven for the market), and tells the receiver; answers the message''s state, NULL for a message that is not there. Asked by the send core when the judge at once did not close the job. Service role only.';
REVOKE ALL ON FUNCTION public.message_fallback(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_fallback(uuid) TO service_role;

-- ------------------------------------------------------------ 3. message_gate, whole
CREATE OR REPLACE FUNCTION public.message_gate(p_sender uuid, p_listing uuid)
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
  -- 1a. cursor-stage3-b2 (DEC-454): a sender a severe code stopped writes nothing until a person decides (message_frozen)
  IF public.message_frozen(p_sender) THEN
    RETURN 'frozen';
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
REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 4. my_conversations: DROP and CREATE with the page's pair
DROP FUNCTION public.my_conversations(text, boolean, timestamptz, integer);
CREATE OR REPLACE FUNCTION public.my_conversations(p_role text, p_archived boolean, p_before timestamptz, p_before_id uuid, p_limit integer)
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
  -- INC-1669: a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT c.id AS conversation, c.listing_id, c.last_message_at, p.last_seen_seq, p.archived_at,
           CASE p.role WHEN 'buyer' THEN c.seller_id ELSE c.buyer_id END AS other_id,
           row_number() OVER (ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC) AS rn
      FROM public.conversation_parties p
      JOIN public.conversations c ON c.id = p.conversation_id
     WHERE p.user_id = v_uid
       AND p.role = p_role
       AND ((p_archived AND p.archived_at IS NOT NULL) OR (NOT p_archived AND p.archived_at IS NULL))
       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))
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
COMMENT ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) IS
  'Cursor stage 3 b1 (contract 6), b2 (INC-1669): the caller''s conversations of one role, kept or archived, newest message first, a page of at most 50 with a further-page flag; a further page starts after the last row''s pair (last_message_at, conversation id), both given or neither; each row names the ad, the other person''s public name and the unread count of their delivered messages. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_conversations(text, boolean, timestamptz, uuid, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. conversation_messages, whole
CREATE OR REPLACE FUNCTION public.conversation_messages(p_conversation uuid, p_after_seq bigint, p_limit integer)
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
                 jsonb_build_object('seq', m.seq, 'mine', false, 'body', m.body, 'state', m.state, 'at', m.created_at, 'warn', m.warn)
               ELSE
                 jsonb_build_object('seq', m.seq, 'state', m.state)
             END AS item
        FROM public.messages m
       WHERE m.conversation_id = v_conv.id
         AND m.seq > coalesce(p_after_seq, 0)
         -- INC-1670: the other person's hidden message only when it was delivered before it was hidden
         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = 'delivered' OR (m.state = 'hidden' AND m.delivered_at IS NOT NULL))
       ORDER BY m.seq
       LIMIT p_limit
    ) t;
  RETURN jsonb_build_object('messages', v_items, 'open', public.message_gate(v_uid, v_conv.listing_id) IS NULL);
END
$door$;
COMMENT ON FUNCTION public.conversation_messages(uuid, bigint, integer) IS
  'Cursor stage 3 b1 (contract 6), b2 (INC-1670): the messages of one conversation after a sequence number, at most 100: the caller''s own in every state; the other person''s once delivered, with its warning; their hidden ones as a stub without a body only when delivered before they were hidden; and whether a message would be accepted now. A non-party gets conversationNotFound, as for a missing conversation. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'b439491493fabcd428c0c8f572a89b74' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: the live body of public.message_gate is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    RETURN ''accountDeactivated'';' || chr(10) || '  END IF;' || chr(10) || '  -- 1a. cursor-stage3-b2 (DEC-454): a sender a severe code stopped writes nothing until a person decides (message_frozen)' || chr(10) || '  IF public.message_frozen(p_sender) THEN' || chr(10) || '    RETURN ''frozen'';' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('    RETURN ''accountDeactivated'';' || chr(10) || '  END IF;' || chr(10) || '  -- 1a. cursor-stage3-b2 (DEC-454): a sender a severe code stopped writes nothing until a person decides (message_frozen)' || chr(10) || '  IF public.message_frozen(p_sender) THEN' || chr(10) || '    RETURN ''frozen'';' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: change 1 of public.message_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    RETURN ''accountDeactivated'';' || chr(10) || '  END IF;' || chr(10) || '  -- 1a. cursor-stage3-b2 (DEC-454): a sender a severe code stopped writes nothing until a person decides (message_frozen)' || chr(10) || '  IF public.message_frozen(p_sender) THEN' || chr(10) || '    RETURN ''frozen'';' || chr(10) || '  END IF;' || chr(10) || '', '    RETURN ''accountDeactivated'';' || chr(10) || '  END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '6b53d0c9740dc8406b28e9840ac98925' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: public.message_gate differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.my_conversations(text,boolean,timestamptz,uuid,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '4fa01857edd95059a6ec22651d21e5c7' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: the live body of public.my_conversations is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))' || chr(10) || '', ''))) <> length('       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: change 2 of public.my_conversations is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '       AND (p_before IS NULL OR c.last_message_at < p_before OR (c.last_message_at = p_before AND c.id < p_before_id))' || chr(10) || '', '       AND (p_before IS NULL OR c.last_message_at < p_before)' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '  -- INC-1669: a further page starts after the last row''s pair, its time and its id: both are given, or neither' || chr(10) || '  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '', ''))) <> length('  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '  -- INC-1669: a further page starts after the last row''s pair, its time and its id: both are given, or neither' || chr(10) || '  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: change 1 of public.my_conversations is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '  -- INC-1669: a further page starts after the last row''s pair, its time and its id: both are given, or neither' || chr(10) || '  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '', '  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse(''badValue''); END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '6aa8238684b9f9ec6644360f1bd39b09' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: public.my_conversations differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '479925472c8862729ad53d1ef07f3b03' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: the live body of public.conversation_messages is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '         -- INC-1670: the other person''s hidden message only when it was delivered before it was hidden' || chr(10) || '         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = ''delivered'' OR (m.state = ''hidden'' AND m.delivered_at IS NOT NULL))' || chr(10) || '', ''))) <> length('         -- INC-1670: the other person''s hidden message only when it was delivered before it was hidden' || chr(10) || '         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = ''delivered'' OR (m.state = ''hidden'' AND m.delivered_at IS NOT NULL))' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: change 2 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '         -- INC-1670: the other person''s hidden message only when it was delivered before it was hidden' || chr(10) || '         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = ''delivered'' OR (m.state = ''hidden'' AND m.delivered_at IS NOT NULL))' || chr(10) || '', '         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state IN (''delivered'', ''hidden''))' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, 'jsonb_build_object(''seq'', m.seq, ''mine'', false, ''body'', m.body, ''state'', m.state, ''at'', m.created_at, ''warn'', m.warn)', ''))) <> length('jsonb_build_object(''seq'', m.seq, ''mine'', false, ''body'', m.body, ''state'', m.state, ''at'', m.created_at, ''warn'', m.warn)') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: change 1 of public.conversation_messages is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'jsonb_build_object(''seq'', m.seq, ''mine'', false, ''body'', m.body, ''state'', m.state, ''at'', m.created_at, ''warn'', m.warn)', 'jsonb_build_object(''seq'', m.seq, ''mine'', false, ''body'', m.body, ''state'', m.state, ''at'', m.created_at)');
  IF md5(v_src) IS DISTINCT FROM 'b9bc020728c0b50e0b036fc31d93036e' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 post: public.conversation_messages differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the two new functions and the gate closed to the browser roles; the two doors callable by a signed-in caller only; the
--       old list's signature gone; flags, search path and bodies as declared.
--   (b) INC-1669 fixed: the same two conversations of one time are answered once each across two pages, the second page last; a lone
--       p_before or a lone p_before_id is badValue; a further page's plan reads by the party index and the conversation key.
--   (c) INC-1670 fixed: a message hidden while it waited is not answered to the receiver (the sender reads it, hidden); one delivered and then
--       hidden is a stub; a delivered message carries its warning to the receiver, true or false.
--   (d) the fallback, each branch, on a scratch market whose two trust dials are its own rows (parked, DEC-350): a message not there (NULL);
--       one already moved (its state); the other party has not written (pending); the sender's account under the trust days (pending);
--       a market row of one day lets the same account through; fewer delivered messages than the trust count (pending); no language read
--       (pending); a language whose runs did not pass (pending); a language proven: delivered, judged_at NULL, its job still queued, the
--       receiver told once; a second fallback delivery while the notice is unseen tells no one; once the receiver has looked, the next one
--       tells them again, and the receiver's own new account holds nothing.
--   (e) the severe stop: a sender with a message hidden by a hold is frozen (the gate, the store and the door's open flag) until a person's
--       pass on it; a sender with an ad held with the severe mark is frozen while the market's switch is on, and not when it is off.
-- >>> BEGIN PROOF cursor-stage3-b2-file-3
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sv     text := 'e2e_mig_s3b2_sv';
  v_lg     text;
  v_rv     text := 'e2e-mig-s3b2-rules';
  v_lang   text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
  v_ad1    uuid := gen_random_uuid();
  v_ad2    uuid := gen_random_uuid();
  v_held   uuid := gen_random_uuid();
  v_pub1   text;
  v_pub2   text;
  v_conv1  uuid;
  v_conv2  uuid;
  v_m      uuid;
  v_m2     uuid;
  v_job    uuid;
  v_ans    jsonb;
  v_page1  jsonb;
  v_page2  jsonb;
  v_got    text;
  v_plan   text;
  v_fn     text;
  v_fns    text[] := ARRAY['message_frozen(uuid)', 'message_fallback(uuid)', 'message_gate(uuid,uuid)',
                           'my_conversations(text,boolean,timestamptz,uuid,integer)', 'conversation_messages(uuid,bigint,integer)'];
  v_md5s   text[] := ARRAY['1b9435076fe927d687707d90c47dd81b', 'ff432d77988420602caf96371f6897b2', 'b439491493fabcd428c0c8f572a89b74', '4fa01857edd95059a6ec22651d21e5c7',
                           '479925472c8862729ad53d1ef07f3b03'];
  v_vol    text[] := ARRAY['s', 'v', 's', 's', 's'];
  v_door   boolean[] := ARRAY[false, false, false, true, true];
  v_i      integer;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a) the catalog
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM v_door[v_i]
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (a): body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;
  IF to_regprocedure('public.my_conversations(text,boolean,timestamptz,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (a): the old signature of my_conversations is still there';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3b2f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_lg := 'q' || translate(substr(v_hex, 12, 5), '0123456789', 'ghijklmnop');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: a buyer (a), a seller (b) and a third person (c), each with a public name; a scratch market with messaging open; two ads of b
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad1, v_b, v_cat, v_city, v_tag || ' one', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_ad2, v_b, v_cat, v_city, v_tag || ' two', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad1, v_city, 1), (v_ad2, v_city, 1);
    SELECT l.public_id INTO v_pub1 FROM public.listings l WHERE l.id = v_ad1;
    SELECT l.public_id INTO v_pub2 FROM public.listings l WHERE l.id = v_ad2;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c]) u, unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark']) act;
    INSERT INTO public.screening_policy (code, kind, active, country_code) VALUES (v_sv, 'severe', true, v_code);
    -- the kind built inside this block, as file 4 builds it; the two trust dials parked as the market's own rows (DEC-350), at 7 and 3
    UPDATE public.screening_kinds SET built = true WHERE kind = 'message';
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, d.value, d.floor, d.ceiling, d.is_switch, d.sealed
      FROM public.screening_dials d WHERE d.dial IN ('message_trust_days', 'message_trust_count') AND d.country_code IS NULL;
    UPDATE public.screening_dials SET value = 7 WHERE dial = 'message_trust_days' AND country_code = v_code;
    UPDATE public.screening_dials SET value = 3 WHERE dial = 'message_trust_count' AND country_code = v_code;
    IF public.screening_dial('message_trust_days', v_code) IS DISTINCT FROM 7 OR public.screening_dial('message_trust_count', v_code) IS DISTINCT FROM 3 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof: the market''s trust dials are not its own rows';
    END IF;
    -- the market's own switch on (an ad held with the severe mark stops its seller while it is on)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s3b2f3_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    -- the refusal a reader raises (the code before its colon), or none
    CREATE FUNCTION pg_temp.s3b2f3_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    BEGIN
      EXECUTE p_sql;
      RETURN 'none';
    EXCEPTION
      WHEN SQLSTATE 'P0D01' THEN RETURN split_part(SQLERRM, ':', 1);
      WHEN SQLSTATE 'PGRST' THEN RETURN split_part(SQLERRM::jsonb ->> 'message', ':', 1);
    END $r$;
    -- a message of the conversation, through the store
    CREATE FUNCTION pg_temp.s3b2f3_send(p_from uuid, p_conv uuid, p_body text) RETURNS uuid LANGUAGE plpgsql AS $s$
    DECLARE v_j jsonb;
    BEGIN
      v_j := public.message_store(p_from, NULL, p_conv, gen_random_uuid(), p_body);
      IF v_j ->> 'ok' IS DISTINCT FROM 'true' THEN
        RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof: a scene message was refused: %', v_j;
      END IF;
      RETURN (v_j ->> 'message')::uuid;
    END $s$;
    -- a message delivered as a verdict would leave it (the proof's own scene, not the apply door's)
    CREATE FUNCTION pg_temp.s3b2f3_delivered(p_msg uuid, p_warn boolean DEFAULT false) RETURNS void LANGUAGE sql AS $d$
      UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now(), warn = p_warn WHERE id = p_msg
    $d$;
    -- a verdict on a message, of the decision, codes and language given
    CREATE FUNCTION pg_temp.s3b2f3_verdict(p_msg uuid, p_decision text, p_codes jsonb, p_lang text, p_rules text) RETURNS uuid LANGUAGE sql AS $v$
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, language, decision, model, rules_version, created_at)
      VALUES ('message', p_msg, NULL, NULL, 'first', public.screening_fingerprint('message', p_msg), 0.123, p_codes, p_lang, p_decision, 'scratch-model', p_rules,
              clock_timestamp())
      RETURNING id
    $v$;
    -- a language's two runs in the market, closed in the state given under the rules version given
    CREATE FUNCTION pg_temp.s3b2f3_runs(p_lang text, p_country character, p_rules text, p_state text) RETURNS void LANGUAGE plpgsql AS $rn$
    DECLARE v_kind text; v_set uuid;
    BEGIN
      FOREACH v_kind IN ARRAY ARRAY['test', 'attack'] LOOP
        INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
        VALUES (p_lang, p_country, v_kind, gen_random_uuid(), 'retired', now(), now(), 1) RETURNING id INTO v_set;
        INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, total, counts, finished_at)
        VALUES (v_set, p_lang, p_country, v_kind, p_rules, p_state, 1, '{}'::jsonb, clock_timestamp());
      END LOOP;
    END $rn$;
    -- a message as one line: state:delivered:judged (the last two whether the time is set)
    CREATE FUNCTION pg_temp.s3b2f3_row(p_msg uuid) RETURNS text LANGUAGE sql AS $rw$
      SELECT m.state || ':' || (m.delivered_at IS NOT NULL)::text || ':' || (m.judged_at IS NOT NULL)::text FROM public.messages m WHERE m.id = p_msg
    $rw$;
    -- a statement's plan as text
    CREATE FUNCTION pg_temp.s3b2f3_plan(p_sql text) RETURNS text LANGUAGE plpgsql AS $p$
    DECLARE v_line text; v_out text := '';
    BEGIN
      FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) ' || p_sql LOOP v_out := v_out || v_line || E'\n'; END LOOP;
      RETURN v_out;
    END $p$;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_plan(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_refusal(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_send(uuid, uuid, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_delivered(uuid, boolean) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_verdict(uuid, text, jsonb, text, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_runs(text, character, text, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f3_row(uuid) FROM PUBLIC;

    -- two conversations of the buyer, of one time
    v_ans := public.message_store(v_a, v_pub1, NULL, gen_random_uuid(), 'about the first ad');
    v_conv1 := (v_ans ->> 'conversation')::uuid;
    v_m := (v_ans ->> 'message')::uuid;
    v_ans := public.message_store(v_a, v_pub2, NULL, gen_random_uuid(), 'about the second ad');
    v_conv2 := (v_ans ->> 'conversation')::uuid;
    IF v_conv1 IS NULL OR v_conv2 IS NULL
       OR (SELECT count(DISTINCT c.last_message_at) FROM public.conversations c WHERE c.id IN (v_conv1, v_conv2)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (b): the two conversations are not of one time';
    END IF;

    -- (b) INC-1669: each conversation once across the two pages, the second page the last
    PERFORM pg_temp.s3b2f3_as(v_a);
    v_page1 := public.my_conversations('buyer', false, NULL::timestamptz, NULL::uuid, 1);
    v_page2 := public.my_conversations('buyer', false, (v_page1 -> 'rows' -> 0 ->> 'last_message_at')::timestamptz,
                                       (v_page1 -> 'rows' -> 0 ->> 'conversation')::uuid, 1);
    IF jsonb_array_length(v_page1 -> 'rows') <> 1 OR (v_page1 ->> 'more')::boolean IS DISTINCT FROM true
       OR jsonb_array_length(v_page2 -> 'rows') <> 1 OR (v_page2 ->> 'more')::boolean IS DISTINCT FROM false
       OR ARRAY[(v_page1 -> 'rows' -> 0 ->> 'conversation')::uuid, (v_page2 -> 'rows' -> 0 ->> 'conversation')::uuid]
          IS DISTINCT FROM ARRAY[greatest(v_conv1, v_conv2), least(v_conv1, v_conv2)] THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (b): the pages of one time differ: % then %', v_page1, v_page2;
    END IF;
    v_got := pg_temp.s3b2f3_refusal(format('SELECT public.my_conversations(%L, false, %L::timestamptz, NULL::uuid, 1)', 'buyer', now()));
    IF v_got IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (b): a lone p_before answered %', v_got;
    END IF;
    v_got := pg_temp.s3b2f3_refusal(format('SELECT public.my_conversations(%L, false, NULL::timestamptz, %L::uuid, 1)', 'buyer', v_conv1));
    IF v_got IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (b): a lone p_before_id answered %', v_got;
    END IF;
    -- the plan of a further page: the caller's party rows by the (user, archived) index, the conversation by its key, the pair's predicate
    -- on the joined row (the scratch tables are tiny: the sequential scan is switched off so the plan shows what the planner CAN do by index)
    PERFORM set_config('request.jwt.claims', '{}', true);
    SET LOCAL enable_seqscan = off;
    v_plan := pg_temp.s3b2f3_plan(
      'SELECT c.id FROM public.conversation_parties p JOIN public.conversations c ON c.id = p.conversation_id '
      || 'WHERE p.user_id = ' || quote_literal(v_a) || ' AND p.role = ''buyer'' AND p.archived_at IS NULL '
      || 'AND (c.last_message_at < now() OR (c.last_message_at = now() AND c.id < ' || quote_literal(v_conv1) || '::uuid)) '
      || 'ORDER BY c.last_message_at DESC NULLS LAST, c.id DESC LIMIT 21');
    SET LOCAL enable_seqscan = on;
    IF v_plan NOT LIKE '%conversation_parties_user_idx%' OR v_plan NOT LIKE '%conversations_pkey%' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (b): a further page does not read by the party index and the conversation key: %', v_plan;
    END IF;

    -- (c) INC-1670: hidden while it waited, not answered to the receiver; the sender reads it
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_m;
    PERFORM pg_temp.s3b2f3_as(v_b);
    v_ans := public.conversation_messages(v_conv1, NULL, 100);
    IF v_ans -> 'messages' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (c): a message hidden before delivery is answered to the receiver: %', v_ans;
    END IF;
    PERFORM pg_temp.s3b2f3_as(v_a);
    v_ans := public.conversation_messages(v_conv1, NULL, 100);
    IF jsonb_array_length(v_ans -> 'messages') <> 1 OR v_ans -> 'messages' -> 0 ->> 'state' IS DISTINCT FROM 'hidden'
       OR (v_ans -> 'messages' -> 0 ->> 'mine')::boolean IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (c): the sender does not read their hidden message: %', v_ans;
    END IF;
    -- delivered and then hidden: a stub; delivered: the body and the warning, true or false
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_m := pg_temp.s3b2f3_send(v_a, v_conv1, 'delivered then hidden');
    PERFORM pg_temp.s3b2f3_delivered(v_m);
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_m;
    v_m := pg_temp.s3b2f3_send(v_a, v_conv1, 'delivered with a warning');
    PERFORM pg_temp.s3b2f3_delivered(v_m, true);
    v_m := pg_temp.s3b2f3_send(v_a, v_conv1, 'delivered');
    PERFORM pg_temp.s3b2f3_delivered(v_m);
    PERFORM pg_temp.s3b2f3_as(v_b);
    v_ans := public.conversation_messages(v_conv1, NULL, 100);
    IF v_ans -> 'messages' IS DISTINCT FROM jsonb_build_array(
         jsonb_build_object('seq', 2, 'state', 'hidden'),
         jsonb_build_object('seq', 3, 'mine', false, 'body', 'delivered with a warning', 'state', 'delivered', 'warn', true,
                            'at', (SELECT m.created_at FROM public.messages m WHERE m.conversation_id = v_conv1 AND m.seq = 3)),
         jsonb_build_object('seq', 4, 'mine', false, 'body', 'delivered', 'state', 'delivered', 'warn', false,
                            'at', (SELECT m.created_at FROM public.messages m WHERE m.conversation_id = v_conv1 AND m.seq = 4))) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (c): the receiver''s messages differ: %', v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (d) the fallback. The scene of conversation 2: a's first message and b's answer delivered; a and b each with three delivered messages
    -- (conversation 1 holds a's two others); both accounts thirty days old
    v_m := (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv2 AND m.seq = 1);
    IF public.message_fallback(gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message that is not there has a state';
    END IF;
    IF public.message_fallback((SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv1 AND m.seq = 2)) IS DISTINCT FROM 'hidden'
       OR public.message_fallback((SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv1 AND m.seq = 3)) IS DISTINCT FROM 'delivered' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message already moved does not answer its state';
    END IF;
    PERFORM pg_temp.s3b2f3_delivered(v_m);
    UPDATE public.profiles p SET created_at = now() - interval '30 days'
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    -- the seller has not written in this conversation: pending
    v_m2 := pg_temp.s3b2f3_send(v_a, v_conv2, 'still there?');
    v_got := public.message_fallback(v_m2);
    IF v_got IS DISTINCT FROM 'pending' OR pg_temp.s3b2f3_row(v_m2) IS DISTINCT FROM 'pending:false:false' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message delivered before the other party wrote';
    END IF;
    -- the seller answers (delivered), and two more of the seller's elsewhere: three each
    PERFORM pg_temp.s3b2f3_delivered(pg_temp.s3b2f3_send(v_b, v_conv2, 'yes it is'));
    PERFORM pg_temp.s3b2f3_delivered(pg_temp.s3b2f3_send(v_b, v_conv1, 'hello buyer'));
    PERFORM pg_temp.s3b2f3_delivered(pg_temp.s3b2f3_send(v_b, v_conv1, 'are you there'));
    -- the language the seller's and the buyer's messages were read in, proven for the market under the verdict's rules version
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public) VALUES (v_lg, v_tag || ' ' || v_lg, v_tag || ' ' || v_lg, false, false);
    v_m := pg_temp.s3b2f3_send(v_a, v_conv2, 'the message the fallback reads');
    -- no language read on a's messages of this conversation: pending
    IF public.message_fallback(v_m) IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message with no language read was delivered';
    END IF;
    PERFORM pg_temp.s3b2f3_verdict((SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv2 AND m.seq = 1), 'pass', '[]'::jsonb, v_lg, v_rv);
    -- a language whose runs failed: pending
    PERFORM pg_temp.s3b2f3_runs(v_lg, v_code, v_rv, 'failed');
    IF public.message_fallback(v_m) IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message in a language not proven was delivered';
    END IF;
    PERFORM pg_temp.s3b2f3_runs(v_lg, v_code, v_rv, 'passed');
    IF NOT public.screening_language_proven(v_lg, v_code::text, v_rv) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): the scratch language is not proven';
    END IF;
    -- the buyer's account under the trust days: pending; a market row of one day lets it through (checked at the end)
    UPDATE public.profiles p SET created_at = now() - interval '2 days'
     WHERE p.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    IF public.message_fallback(v_m) IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message of an account under the trust days was delivered';
    END IF;
    UPDATE public.profiles p SET created_at = now() - interval '30 days'
     WHERE p.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    -- the market's trust count of four: the buyer has three delivered messages, pending
    UPDATE public.screening_dials SET value = 4 WHERE dial = 'message_trust_count' AND country_code = v_code;
    IF public.message_fallback(v_m) IS DISTINCT FROM 'pending' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a message of an account under the trust count was delivered';
    END IF;
    UPDATE public.screening_dials SET value = 3 WHERE dial = 'message_trust_count' AND country_code = v_code;
    -- the job of the message, queued: the fallback leaves it so
    v_job := public.screening_enqueue('message', v_m);
    IF (SELECT count(*) FROM public.notices n WHERE n.user_id = v_b AND n.event = 'messages.received') <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): the seller was told before any delivery';
    END IF;
    v_got := public.message_fallback(v_m);
    IF v_got IS DISTINCT FROM 'delivered' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): the fallback answered % (accounts %)', v_got,
        (SELECT string_agg(p.created_at::text, ',') FROM public.profiles p WHERE p.user_id IN (v_a, v_b)
            AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%'));
    END IF;
    IF pg_temp.s3b2f3_row(v_m) IS DISTINCT FROM 'delivered:true:false'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued')
       OR (SELECT count(*) FROM public.notices n WHERE n.user_id = v_b AND n.event = 'messages.received'
             AND n.facts = jsonb_build_object('conversation', v_conv2::text, 'listing', v_pub2)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): the fallback did not deliver, left no queued job, or did not tell the seller once';
    END IF;
    -- a second delivery by the fallback while the notice is unseen tells no one; a market row of one trust day lets a two-day account through
    UPDATE public.profiles p SET created_at = now() - interval '2 days'
     WHERE p.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'message_trust_days' AND country_code = v_code;
    v_m2 := pg_temp.s3b2f3_send(v_a, v_conv2, 'one more');
    v_got := public.message_fallback(v_m2);
    IF v_got IS DISTINCT FROM 'delivered'
       OR (SELECT count(*) FROM public.notices n WHERE n.user_id = v_b AND n.event = 'messages.received') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): the market''s trust days are not read, or a second notice was written while one is unseen';
    END IF;
    -- the seller opens the panel: the next delivery by the fallback tells them again; the receiver's own account, new, holds nothing
    -- (HELD reads the sender)
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_b, 'account', now())
    ON CONFLICT (user_id, audience) DO UPDATE SET seen_at = excluded.seen_at;
    UPDATE public.profiles p SET created_at = now()
     WHERE p.user_id = v_b AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_m2 := pg_temp.s3b2f3_send(v_a, v_conv2, 'and one after you looked');
    v_got := public.message_fallback(v_m2);
    IF v_got IS DISTINCT FROM 'delivered'
       OR (SELECT count(*) FROM public.notices n WHERE n.user_id = v_b AND n.event = 'messages.received') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (d): a delivery after the seller looked did not tell them again';
    END IF;

    -- (e) the severe stop: a hidden message whose newest decision is a hold freezes its sender until a person's pass
    IF public.message_gate(v_a, v_ad2) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): the buyer is stopped before any hold';
    END IF;
    v_m := pg_temp.s3b2f3_send(v_a, v_conv2, 'a message held');
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = v_sv WHERE id = v_m;
    PERFORM pg_temp.s3b2f3_verdict(v_m, 'hold', jsonb_build_array(jsonb_build_object('code', v_sv, 'box', 'description', 'evidence', 'scratch')), NULL, v_rv);
    v_ans := public.message_store(v_a, NULL, v_conv2, gen_random_uuid(), 'and another');
    IF public.message_gate(v_a, v_ad2) IS DISTINCT FROM 'frozen' OR NOT public.message_frozen(v_a)
       OR v_ans IS DISTINCT FROM '{"ok": false, "code": "frozen"}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): a sender of a held message is not stopped: %', v_ans;
    END IF;
    PERFORM pg_temp.s3b2f3_as(v_a);
    IF (public.conversation_messages(v_conv2, NULL, 1) ->> 'open')::boolean IS DISTINCT FROM false THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): the door reads a frozen sender''s conversation as open';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF public.message_gate(v_b, v_ad2) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): the receiver of a held message is stopped';
    END IF;
    PERFORM public.screening_person_verdict('message', v_m, 'pass', v_b);
    IF public.message_gate(v_a, v_ad2) IS NOT NULL OR public.message_frozen(v_a) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): a person''s pass did not end the stop';
    END IF;
    -- an ad of c held with the severe mark stops c while the market's switch is on, and not when it is off
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 price_mode, price_amount, price_currency, screening)
    VALUES (v_held, v_c, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', 'fixed', 100, v_cur, '{"severe": true}'::jsonb);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_held, v_city, 1);
    IF public.message_gate(v_c, v_ad1) IS DISTINCT FROM 'frozen' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): a seller with an ad held severe is not stopped while the switch is on';
    END IF;
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    IF public.message_gate(v_c, v_ad1) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof (e): a seller with an ad held severe is stopped while the switch is off';
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b2-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b2-file-3-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b2f3-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.conversations WHERE id IN (v_conv1, v_conv2))
     OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_lg)
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code = v_sv)
     OR NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'message' AND NOT k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 3 proof: a scratch row survived the rollback, or the kind stayed built';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b2-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261219020200') ON CONFLICT DO NOTHING;
