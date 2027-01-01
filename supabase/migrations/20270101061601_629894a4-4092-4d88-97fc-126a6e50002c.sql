-- cursor-stage3-set1, file 2 of 6 — SEEN BOTH WAYS (brief docs/governance/briefs/cursor-stage3-set1.md, contract 3; DEC-677, INC-1701).
-- conversation_messages is redeclared whole with one change: its seen_seq is null when the caller has seen_marks off, or when the person whose
-- mark it is has it off; of a shop's conversation the shop side's switch is the owner's (the conversation's seller). Both sides of one
-- conversation are the buyer and the seller, so either one's switch off hides the mark from both. Nothing else of the answer changes;
-- conversation_seen records as before and every unread count reads as before.
-- e2e-areas: messages

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101090000') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 2: the mark 20270101090000 (file 1) must be applied first';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM '019a99108dc470e32860f23861b2d163' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 2: conversation_messages is not the body this file was written over';
  END IF;
END
$precheck$;

CREATE OR REPLACE FUNCTION public.conversation_messages(p_conversation uuid, p_after_seq bigint, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_uid   uuid;
  v_conv  public.conversations%ROWTYPE;
  v_items jsonb;
  v_gate  text;
  v_side  text;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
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
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  v_side := public.conversation_side(v_conv.id, v_uid);
  IF v_side IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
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
             END
             -- the seller side's own words by another hand: ours, with the first name of the member who wrote them; a buyer reads the shop's name alone
             || CASE WHEN v_side = 'seller' AND m.sender_id IS DISTINCT FROM v_uid AND m.sender_id IS DISTINCT FROM v_conv.buyer_id THEN
                  jsonb_build_object('ours', true, 'member', CASE WHEN m.author_kind = 'person' THEN public.shop_member_name(m.sender_id) END)
                ELSE '{}'::jsonb END AS item
        FROM public.messages m
       WHERE m.conversation_id = v_conv.id
         AND m.seq > coalesce(p_after_seq, 0)
         -- INC-1670: the other person's hidden message only when it was delivered before it was hidden
         AND (m.sender_id IS NOT DISTINCT FROM v_uid OR m.state = 'delivered' OR (m.state = 'hidden' AND m.delivered_at IS NOT NULL))
       ORDER BY m.seq
       LIMIT p_limit
    ) t;
  -- cursor-stage3-x1 (DEC-682): open is the gate's answer for this conversation; blocked_by_me is the blocker's own mark
  -- cursor-stage3-x1b (INC-1693): closed, only while open is false, is that answer's bare code for the caller, the one the send
  -- route answers a message with (the screen's sentence for blocked names nobody); head is what the thread's top shows
  v_gate := public.message_gate(v_uid, v_conv.listing_id, v_conv.id);
  RETURN jsonb_build_object('messages', v_items, 'open', v_gate IS NULL,
                            'head', (SELECT jsonb_build_object('listing', l.public_id, 'title', l.title, 'other_name',
                                              public.seller_public_alias(CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END))
                                       FROM public.listings l WHERE l.id = v_conv.listing_id),
                            'blocked_by_me', EXISTS (
                              SELECT 1 FROM public.conversation_blocks b
                               WHERE b.blocker_id = CASE v_side WHEN 'buyer' THEN v_uid ELSE v_conv.seller_id END AND b.lifted_at IS NULL
                                 AND b.blocked_id = CASE WHEN v_conv.buyer_id = v_uid THEN v_conv.seller_id ELSE v_conv.buyer_id END),
                            -- cursor-stage3-x1 (contract 6): Seen, the other person's last-seen number, only once the reader has written here
                            'seen_seq', CASE WHEN EXISTS (SELECT 1 FROM public.messages w
                                                           WHERE w.conversation_id = v_conv.id AND w.author_kind = 'person'
                                                             AND (w.sender_id IS NOT DISTINCT FROM v_conv.buyer_id) = (v_side = 'buyer'))
                                             -- cursor-stage3-set1 (DEC-677): both ways or not at all: either side's switch off hides the mark; a shop's side is its owner's
                                             AND NOT EXISTS (SELECT 1 FROM public.messaging_prefs mp
                                                              WHERE mp.user_id IN (v_conv.buyer_id, v_conv.seller_id) AND NOT mp.seen_marks)
                                             -- of a shop, the furthest any member has read: a mark that has not moved since they joined has read nothing
                                             THEN (SELECT coalesce(max(o.last_seen_seq) FILTER (WHERE o.last_seen_seq > o.marks_from), 0) FROM public.conversation_parties o
                                                    WHERE o.conversation_id = v_conv.id AND o.role <> v_side) END)
         || CASE WHEN v_gate IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('closed', public.message_gate_answer(v_gate) -> 'code') END;
END
$door$;

REVOKE ALL ON FUNCTION public.conversation_messages(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_messages(uuid, bigint, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: grants, flags and body.
--   (b) one conversation of a buyer and a seller who both wrote: with both switches on each read carries the other side's mark; with the
--       buyer's off, with the seller's off and with both off neither read carries it; on again, both do.
--   (c) each side's unread count is the same in every case; conversation_seen still records.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_as     text;
  v_bs     text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_conv   uuid;
  v_got    text;
  v_read   text;
  v_unread text;
  v_case   record;
BEGIN
  IF has_function_privilege('anon', 'public.conversation_messages(uuid,bigint,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.conversation_messages(uuid,bigint,integer)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}'
               FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure)
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_messages(uuid,bigint,integer)'::regprocedure), chr(13), ''))
        IS DISTINCT FROM '66545d7908d94a3d5f246324b961d735' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof (a): the grants, flags or body of conversation_messages differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-set1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'notice_pref']) act
    ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    v_as := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
    v_bs := json_build_object('sub', v_b::text, 'role', 'authenticated')::text;
    -- the buyer writes, the seller answers; each reads the other's words, then the seller writes once more (unread for the buyer)
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words one');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'Scratch words two');
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now()
     WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', v_as, true);
    v_got := public.conversation_seen(v_conv, 2) ->> 'last_seen_seq';
    PERFORM set_config('request.jwt.claims', v_bs, true);
    v_got := v_got || ' ' || (public.conversation_seen(v_conv, 2) ->> 'last_seen_seq');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'Scratch words three');
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now()
     WHERE conversation_id = v_conv AND state = 'pending' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    IF v_got IS DISTINCT FROM '2 2' THEN RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof (c, the marks): % %', v_got, v_ans; END IF;
    -- (b), (c): buyer's and seller's switch, the reads of both, and the unread counts of both
    v_got := '';
    FOR v_case IN SELECT * FROM (VALUES (1, true, true), (2, false, true), (3, true, false), (4, false, false), (5, true, true)) x (n, buyer_on, seller_on)
                  ORDER BY x.n LOOP
      -- both switches are set before either side reads
      PERFORM set_config('request.jwt.claims', v_bs, true);
      PERFORM public.my_messaging_pref_set('seen_marks', v_case.buyer_on);
      PERFORM set_config('request.jwt.claims', v_as, true);
      PERFORM public.my_messaging_pref_set('seen_marks', v_case.seller_on);
      PERFORM set_config('request.jwt.claims', v_bs, true);
      v_read := coalesce(public.conversation_messages(v_conv, NULL, 10) ->> 'seen_seq', 'null');
      v_unread := public.my_unseen()::text;
      PERFORM set_config('request.jwt.claims', v_as, true);
      v_read := v_read || ',' || coalesce(public.conversation_messages(v_conv, NULL, 10) ->> 'seen_seq', 'null');
      v_unread := v_unread || ',' || public.my_unseen()::text;
      IF v_case.n = 1 THEN v_got := v_unread || ' |'; END IF;
      IF v_got NOT LIKE v_unread || ' |%' THEN
        RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof (c, unread in case %): % after %', v_case.n, v_unread, v_got;
      END IF;
      v_got := v_got || ' ' || v_read;
      PERFORM set_config('request.jwt.claims', v_bs, true);
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF split_part(v_got, ' |', 2) IS DISTINCT FROM ' 3,2 null,null null,null null,null 3,2' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof (b): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-set1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-set1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 2 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101090100') ON CONFLICT DO NOTHING;
