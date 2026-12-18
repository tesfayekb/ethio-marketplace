-- e2e-areas: messages
-- cursor-stage3-b2 file 1 of 4: a message's verdict columns, the fallback's two dials and the notice of a received message
-- (brief docs/governance/briefs/cursor-stage3-b2.md, contracts 2, 4 and 6).
--   1. public.messages gains three columns (contract 2): warn (boolean, not null, default false: the receiver's warning on a delivered
--      message), hidden_code (text, null: the policy code a hidden message was hidden by, in the policy table's own code pattern, and set
--      only on a hidden message) and judged_at (timestamptz, null: when the pipeline's verdict was applied; null on a message the fallback
--      delivered before any verdict).
--   2. public.screening_dials gains two site rows, sealed with their limits (contract 4): message_trust_days 7 (1 to 30) and
--      message_trust_count 3 (1 to 20). Only message_fallback (file 3) reads them; a market may set its own inside the limits.
--   3. public.notice_events gains messages.received (contract 6): a member event of the group messages, priority important, the panel
--      account, not locked, the members' hourly cap 20 — and its e-mail row, which a person may mute and which ships off (enabled false)
--      until the operator turns it on. The notice's words are Lovable's (the key notices.event.messages.received, the next screens lane).
-- No function changes here. Each statement runs after what it needs: the columns' defaults fill every existing row, the seeds name every
-- column with no default. K4: the proof's scratch codes (XZ) are the proof's own, recorded here. Chained after cursor-stage3-b1 (the mark
-- 20261218080300); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218080300') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1: the mark 20261218080300 of cursor-stage3-b1 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219020000') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1: a mark at or past 20261219020000 is already recorded';
  END IF;
  IF to_regclass('public.messages') IS NULL OR to_regclass('public.screening_dials') IS NULL OR to_regclass('public.notice_events') IS NULL
     OR to_regclass('public.notice_event_channels') IS NULL
     OR to_regprocedure('public.notify_emit(text,uuid,character,text,jsonb)') IS NULL
     OR to_regprocedure('public.screening_dial(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1: a table or function this file needs is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c
              WHERE c.table_schema = 'public' AND c.table_name = 'messages' AND c.column_name IN ('warn', 'hidden_code', 'judged_at')) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1: a column of this file is already on public.messages';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial IN ('message_trust_days', 'message_trust_count')) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1: a dial of this file is already there';
  END IF;
  IF EXISTS (SELECT 1 FROM public.notice_events e WHERE e.event = 'messages.received')
     OR NOT EXISTS (SELECT 1 FROM public.notice_channels c WHERE c.channel = 'email') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1: the event messages.received is already there, or the channel email is not';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the message's verdict columns
ALTER TABLE public.messages
  ADD COLUMN warn        boolean     NOT NULL DEFAULT false,
  ADD COLUMN hidden_code text        NULL CONSTRAINT messages_hidden_code_check CHECK (hidden_code ~ '^[a-z][a-z0-9_]{1,40}$'),
  ADD COLUMN judged_at   timestamptz NULL;
ALTER TABLE public.messages
  ADD CONSTRAINT messages_hidden_code_state CHECK (hidden_code IS NULL OR state = 'hidden');
COMMENT ON COLUMN public.messages.warn IS
  'Cursor stage 3 b2 (contract 2): the receiver''s warning on a delivered message (a person''s reduce, or a refusal whose every code is fixable). Written by screening_apply alone.';
COMMENT ON COLUMN public.messages.hidden_code IS
  'Cursor stage 3 b2 (contract 2): the policy code a hidden message was hidden by (the policy table''s code pattern); null on any message not hidden. Written by screening_apply alone.';
COMMENT ON COLUMN public.messages.judged_at IS
  'Cursor stage 3 b2 (contract 2): when the pipeline''s verdict was applied to the message; null while it waits, and on a message the fallback delivered before any verdict (its job then stays queued).';

-- ------------------------------------------------------------ 2. the fallback's two dials (site rows, sealed with their limits)
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('message_trust_days', NULL, 7, 1, 30, false, true),
  ('message_trust_count', NULL, 3, 1, 20, false, true);

-- ------------------------------------------------------------ 3. the notice of a received message
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked)
VALUES ('messages.received', 'member', NULL, NULL, 20, 'messages', 'important', 'account', false);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled)
VALUES ('messages.received', 'email', true, false);

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the columns: their types, nulls and defaults; the two checks; the table still closed to the browser roles.
--   (b) the two dials: the site rows with their values, limits and seal, read through screening_dial.
--   (c) the event and its one channel row as declared.
--   (d) the columns' checks hold on a scratch message: a code outside the pattern, and a code on a message not hidden, are refused; a hidden
--       message with a code is taken. notify_emit writes the event for a scratch member with the conversation and the ad as its facts and no
--       outbox row (the channel row is off), answers the same notice for the same cause, and refuses a country on this member event.
-- >>> BEGIN PROOF cursor-stage3-b2-file-1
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
  v_conv   uuid;
  v_msg1   uuid;
  v_ans    jsonb;
  v_n1     uuid;
  v_n2     uuid;
  v_row    record;
  v_got    text;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a) the columns
  SELECT string_agg(c.column_name || ':' || c.data_type || ':' || c.is_nullable || ':' || coalesce(c.column_default, '-'), ',' ORDER BY c.column_name)
    INTO v_got
    FROM information_schema.columns c
   WHERE c.table_schema = 'public' AND c.table_name = 'messages' AND c.column_name IN ('hidden_code', 'judged_at', 'warn');
  IF v_got IS DISTINCT FROM 'hidden_code:text:YES:-,judged_at:timestamp with time zone:YES:-,warn:boolean:NO:false' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (a): the columns are %', v_got;
  END IF;
  IF (SELECT count(*) FROM pg_constraint k WHERE k.conrelid = 'public.messages'::regclass AND k.contype = 'c'
         AND k.conname IN ('messages_hidden_code_check', 'messages_hidden_code_state')) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (a): the two checks are not both there';
  END IF;
  IF has_table_privilege('anon', 'public.messages', 'SELECT') OR has_table_privilege('authenticated', 'public.messages', 'SELECT')
     OR has_table_privilege('authenticated', 'public.messages', 'UPDATE') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (a): public.messages is open to a browser role';
  END IF;

  -- (b) the two dials
  SELECT string_agg(d.dial || ':' || d.value || ':' || d.floor || ':' || d.ceiling || ':' || d.is_switch || ':' || d.sealed, ',' ORDER BY d.dial)
    INTO v_got
    FROM public.screening_dials d
   WHERE d.country_code IS NULL AND d.dial IN ('message_trust_count', 'message_trust_days');
  IF v_got IS DISTINCT FROM 'message_trust_count:3:1:20:false:true,message_trust_days:7:1:30:false:true' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (b): the dials are %', v_got;
  END IF;
  IF public.screening_dial('message_trust_days', NULL) IS DISTINCT FROM 7 OR public.screening_dial('message_trust_count', NULL) IS DISTINCT FROM 3 THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (b): screening_dial does not read the two dials';
  END IF;

  -- (c) the event and its channel row
  SELECT e.* INTO v_row FROM public.notice_events e WHERE e.event = 'messages.received';
  IF concat_ws('|', v_row.audience, coalesce(v_row.resource, '-'), coalesce(v_row.action, '-'), v_row.hourly_cap, v_row.grp, v_row.priority,
               v_row.panel, v_row.enabled::text, v_row.locked::text) IS DISTINCT FROM 'member|-|-|20|messages|important|account|true|false' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (c): the event row differs: %', v_row;
  END IF;
  SELECT string_agg(ec.channel || ':' || ec.may_mute || ':' || ec.enabled, ',' ORDER BY ec.channel) INTO v_got
    FROM public.notice_event_channels ec WHERE ec.event = 'messages.received';
  IF v_got IS DISTINCT FROM 'email:true:false' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (c): the channel rows are %', v_got;
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3b2f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: a buyer and a seller with public names, a scratch market with messaging open, one ad of the seller, one message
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
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' one', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'conversation_open']) act;
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still there');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof: the scene''s message: %', v_ans; END IF;
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg1 := (v_ans ->> 'message')::uuid;
    IF (SELECT m.warn::text || ':' || coalesce(m.hidden_code, '-') || ':' || coalesce(m.judged_at::text, '-') FROM public.messages m WHERE m.id = v_msg1)
       IS DISTINCT FROM 'false:-:-' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): a stored message does not start with no warning, no code and no verdict time';
    END IF;

    -- (d) the checks: a code outside the pattern; a code on a message not hidden; a hidden message with its code
    BEGIN
      UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = 'Not A Code' WHERE id = v_msg1;
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): a code outside the pattern was taken';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    BEGIN
      UPDATE public.messages SET hidden_code = 'e2e_mig_code' WHERE id = v_msg1;
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): a code on a message not hidden was taken';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = 'e2e_mig_code' WHERE id = v_msg1;
    IF (SELECT m.hidden_code FROM public.messages m WHERE m.id = v_msg1) IS DISTINCT FROM 'e2e_mig_code' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): a hidden message did not take its code';
    END IF;

    -- (d) the notice: one row for the seller, its facts the conversation and the ad, no outbox row; the same cause answers the same notice
    v_n1 := public.notify_emit('messages.received', v_b, NULL, v_conv::text || ':1',
                               jsonb_build_object('conversation', v_conv::text, 'listing', v_pub));
    IF v_n1 IS NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): no notice was written';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.notices n
                    WHERE n.id = v_n1 AND n.event = 'messages.received' AND n.user_id = v_b AND n.country_code IS NULL
                      AND n.facts = jsonb_build_object('conversation', v_conv::text, 'listing', v_pub))
       OR EXISTS (SELECT 1 FROM public.notice_outbox o WHERE o.notice_id = v_n1) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): the notice differs, or it has an outbox row';
    END IF;
    v_n2 := public.notify_emit('messages.received', v_b, NULL, v_conv::text || ':1',
                               jsonb_build_object('conversation', v_conv::text, 'listing', v_pub));
    IF v_n2 IS DISTINCT FROM v_n1
       OR (SELECT count(*) FROM public.notices n WHERE n.event = 'messages.received' AND n.user_id = v_b) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): the same cause wrote a second notice';
    END IF;
    BEGIN
      PERFORM public.notify_emit('messages.received', v_b, v_code, v_conv::text || ':2', '{}'::jsonb);
      RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof (d): a member event took a country';
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg LIKE 'cursor-stage3-b2 file 1 proof%' THEN RAISE; END IF;
    END;

    RAISE EXCEPTION 'cursor-stage3-b2-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b2-file-1-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b2f1-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR EXISTS (SELECT 1 FROM public.messages WHERE id = v_msg1)
     OR EXISTS (SELECT 1 FROM public.notices WHERE id = v_n1) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b2-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261219020000') ON CONFLICT DO NOTHING;
