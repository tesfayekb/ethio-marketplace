-- e2e-areas: messages
-- cursor-stage3-x1b file 4 of 5: the report's reasons (contract 5; INC-1700, DEC-682, DEC-715) (brief docs/governance/briefs/cursor-stage3-x1b.md).
--   1. staff_cases.note: the reporter's own words, 1 to 280 characters, only on a report whose reason is other. For staff alone: the table
--      stays closed to the browser roles, and no function that builds a judge's material reads it.
--   2. conversation_report, DROP and CREATE with a trailing p_note (DEFAULT NULL): the reasons scam, harassment, spam, minor and other. A
--      minor report opens its case for staff at once (state open), queues no job and changes nothing for either person. offensive leaves
--      the list; the stored cases of that reason stay as they are (the column's own CHECK is a form, not a list).
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after the mark 20261222010200; its own mark is the last
-- line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222010200') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4: the mark 20261222010200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222010300') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4: a mark at or past 20261222010300 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'staff_cases' AND c.column_name = 'note')
     OR to_regprocedure('public.conversation_report(uuid,bigint,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.conversation_report(uuid,bigint,text)'))
       IS DISTINCT FROM '62ea4f4af255867bf87f95fb4d27d664' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

ALTER TABLE public.staff_cases
  ADD COLUMN note text NULL,
  ADD CONSTRAINT staff_cases_note_of_other
    CHECK (note IS NULL OR (kind = 'report' AND reason IS NOT DISTINCT FROM 'other' AND char_length(note) BETWEEN 1 AND 280));
COMMENT ON COLUMN public.staff_cases.note IS
  'Cursor stage 3 x1b (contract 5, DEC-715): what the reporter wrote beside the reason other, 1 to 280 characters of plain text. Shown to staff alone; never given to a judge. Written by conversation_report.';

DROP FUNCTION public.conversation_report(uuid,bigint,text);
CREATE FUNCTION public.conversation_report(p_conversation uuid, p_seq bigint, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_conv public.conversations%ROWTYPE;
  v_msg  public.messages%ROWTYPE;
  v_case uuid;
  v_job  uuid;
  v_note text;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_report');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 1
     OR p_reason IS NULL OR p_reason NOT IN ('scam', 'harassment', 'spam', 'minor', 'other') THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- cursor-stage3-x1b (DEC-715): the reporter's words go with other alone, 1 to 280 characters of plain text (no control character but
  -- a line's end); staff read them, no judge does
  IF p_note IS NOT NULL THEN
    v_note := regexp_replace(p_note, '^[[:space:]]+|[[:space:]]+$', '', 'g');
    IF p_reason <> 'other' OR char_length(v_note) NOT BETWEEN 1 AND 280
       OR translate(v_note, chr(10) || chr(13), '') ~ '[[:cntrl:]]' THEN
      PERFORM public.door_refuse('badValue', 'note');
    END IF;
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_ctx.uid
   WHERE c.id = p_conversation;
  IF NOT FOUND THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- the other person's own words, delivered: a person's message, never the caller's, an automatic one or one the judge hid
  SELECT m.* INTO v_msg
    FROM public.messages m
   WHERE m.conversation_id = v_conv.id AND m.seq = p_seq AND m.author_kind = 'person' AND m.state = 'delivered'
     AND m.sender_id IS NOT NULL AND m.sender_id <> v_ctx.uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'seq'); END IF;
  -- the ad's row first, as the store holds it, before the case and the job (the lock order: an ad, then the rows that hang on it)
  PERFORM 1 FROM public.listings l WHERE l.id = v_conv.listing_id FOR KEY SHARE;
  INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, note, state, home_country_code)
  VALUES ('report', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,
          -- DEC-715: a person of the staff looks at a report about a child first, at once; no judge stands before them
          CASE WHEN p_reason = 'minor' THEN 'open' ELSE 'review' END, v_conv.country_code)
  ON CONFLICT (reporter_id, message_id) WHERE kind = 'report' DO NOTHING
  RETURNING id INTO v_case;
  IF v_case IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- the second judge re-reads the message through the pipeline (file 5 lets a reported, delivered message be claimed)
  IF p_reason <> 'minor' THEN
    v_job := public.screening_enqueue('message', v_msg.id);
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_report', 'message_report', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.conversation_report(uuid, bigint, text, text) IS
  'Cursor stage 3 x1 (contract 4, DEC-682), x1b (contract 5, DEC-715): a party reports the other person''s delivered message by its number, with a reason from the list (scam, harassment, spam, minor, other) and, with other alone, a note of 1 to 280 characters for staff (badValue:note otherwise): a case for the second judge (staff_cases, kind report, state review) and the message''s screening job, written together; a minor report is a case for staff at once (state open) with no job, and changes nothing for either person. The same message again is nothingChanged; a refused report writes nothing. A block does not stop a report. Rate-gated message_report.';
REVOKE ALL ON FUNCTION public.conversation_report(uuid, bigint, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid, bigint, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.conversation_report(uuid,bigint,text,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '4de5a10b0824baaf0ffebccd7a368765' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 post: the live body of public.conversation_report is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF p_reason <> ''minor'' THEN' || chr(10) || '    v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('  IF p_reason <> ''minor'' THEN' || chr(10) || '    v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 post: change 4 of public.conversation_report is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF p_reason <> ''minor'' THEN' || chr(10) || '    v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '  END IF;' || chr(10) || '', '  v_job := public.screening_enqueue(''message'', v_msg.id);' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, 'message_id, reason, note, state, home_country_code)' || chr(10) || '  VALUES (''report'', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,' || chr(10) || '          -- DEC-715: a person of the staff looks at a report about a child first, at once; no judge stands before them' || chr(10) || '          CASE WHEN p_reason = ''minor'' THEN ''open'' ELSE ''review'' END, v_conv.country_code)', ''))) <> length('message_id, reason, note, state, home_country_code)' || chr(10) || '  VALUES (''report'', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,' || chr(10) || '          -- DEC-715: a person of the staff looks at a report about a child first, at once; no judge stands before them' || chr(10) || '          CASE WHEN p_reason = ''minor'' THEN ''open'' ELSE ''review'' END, v_conv.country_code)') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 post: change 3 of public.conversation_report is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'message_id, reason, note, state, home_country_code)' || chr(10) || '  VALUES (''report'', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,' || chr(10) || '          -- DEC-715: a person of the staff looks at a report about a child first, at once; no judge stands before them' || chr(10) || '          CASE WHEN p_reason = ''minor'' THEN ''open'' ELSE ''review'' END, v_conv.country_code)', 'message_id, reason, state, home_country_code)' || chr(10) || '  VALUES (''report'', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, ''review'', v_conv.country_code)');
  IF (length(v_src) - length(replace(v_src, 'p_reason NOT IN (''scam'', ''harassment'', ''spam'', ''minor'', ''other'') THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1b (DEC-715): the reporter''s words go with other alone, 1 to 280 characters of plain text (no control character but' || chr(10) || '  -- a line''s end); staff read them, no judge does' || chr(10) || '  IF p_note IS NOT NULL THEN' || chr(10) || '    v_note := regexp_replace(p_note, ''^[[:space:]]+|[[:space:]]+$'', '''', ''g'');' || chr(10) || '    IF p_reason <> ''other'' OR char_length(v_note) NOT BETWEEN 1 AND 280' || chr(10) || '       OR translate(v_note, chr(10) || chr(13), '''') ~ ''[[:cntrl:]]'' THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''note'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('p_reason NOT IN (''scam'', ''harassment'', ''spam'', ''minor'', ''other'') THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1b (DEC-715): the reporter''s words go with other alone, 1 to 280 characters of plain text (no control character but' || chr(10) || '  -- a line''s end); staff read them, no judge does' || chr(10) || '  IF p_note IS NOT NULL THEN' || chr(10) || '    v_note := regexp_replace(p_note, ''^[[:space:]]+|[[:space:]]+$'', '''', ''g'');' || chr(10) || '    IF p_reason <> ''other'' OR char_length(v_note) NOT BETWEEN 1 AND 280' || chr(10) || '       OR translate(v_note, chr(10) || chr(13), '''') ~ ''[[:cntrl:]]'' THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''note'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 post: change 2 of public.conversation_report is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'p_reason NOT IN (''scam'', ''harassment'', ''spam'', ''minor'', ''other'') THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1b (DEC-715): the reporter''s words go with other alone, 1 to 280 characters of plain text (no control character but' || chr(10) || '  -- a line''s end); staff read them, no judge does' || chr(10) || '  IF p_note IS NOT NULL THEN' || chr(10) || '    v_note := regexp_replace(p_note, ''^[[:space:]]+|[[:space:]]+$'', '''', ''g'');' || chr(10) || '    IF p_reason <> ''other'' OR char_length(v_note) NOT BETWEEN 1 AND 280' || chr(10) || '       OR translate(v_note, chr(10) || chr(13), '''') ~ ''[[:cntrl:]]'' THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''note'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '', 'p_reason NOT IN (''spam'', ''scam'', ''harassment'', ''offensive'', ''other'') THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'');' || chr(10) || '  END IF;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_job  uuid;' || chr(10) || '  v_note text;' || chr(10) || 'BEGIN', ''))) <> length('  v_job  uuid;' || chr(10) || '  v_note text;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 post: change 1 of public.conversation_report is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_job  uuid;' || chr(10) || '  v_note text;' || chr(10) || 'BEGIN', '  v_job  uuid;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '62ea4f4af255867bf87f95fb4d27d664' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 post: public.conversation_report differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: grants, flags, the body; the old signature gone; the note's table closed to the browser roles.
--   (b) the refused reports: a note with any reason but other, a blank one, one of 281 characters, one with a control character (badValue:note);
--       the reason offensive and one of no list (badValue); a stranger (conversationNotFound). They write no case and no job.
--   (c) a minor report: its case open for staff, no note, no job; both people's standing, notices, blocks and party rows, the conversation and the
--       message as they were; the settling answers unchanged; the same report again is nothingChanged.
--   (d) other with a note of 280 characters inside blanks: stored trimmed, state review, its job queued; the call without a note (three arguments).
--   (e) a stored case of the reason offensive is kept, and the table refuses a note beside another reason.
-- >>> BEGIN PROOF cursor-stage3-x1b-file-4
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
  v_c      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_conv   uuid;
  v_ans    jsonb;
  v_got    text;
  v_before jsonb;
  v_after  jsonb;
  v_case   uuid;
  v_note   text := repeat('n', 280);
  v_fn     text := 'public.conversation_report(uuid,bigint,text,text)';
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
     OR to_regprocedure('public.conversation_report(uuid,bigint,text)') IS NOT NULL
     OR has_any_column_privilege('anon', 'public.staff_cases', 'SELECT') OR has_any_column_privilege('authenticated', 'public.staff_cases', 'SELECT') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (a): the door''s grants or flags differ, the old signature stands, or a browser role reads the cases';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.conversation_report(uuid,bigint,text,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '4de5a10b0824baaf0ffebccd7a368765' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    -- the scratch scene: the buyer v_a, the seller v_b with the live ad v_ad, the stranger v_c; a scratch market with messaging on
    v_tag := 'e2e-mig-s3x1bf4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000
      FROM unnest(ARRAY[v_a, v_b, v_c]) u,
           unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark', 'message_report', 'seller_tools']) act
    ON CONFLICT DO NOTHING;
    -- the conversation, seeded whole: the buyer's message (seq 1) and four of the seller's (seq 2 to 5), all delivered, no job of theirs left
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at, next_seq)
    VALUES (v_ad, v_a, v_b, v_code, now(), 6) RETURNING id INTO v_conv;
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code)
    VALUES (v_conv, v_a, 'buyer', v_code), (v_conv, v_b, 'seller', v_code);
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, state, country_code, delivered_at, judged_at)
    SELECT v_conv, s.seq, CASE WHEN s.seq = 1 THEN v_a ELSE v_b END, 'scratch message ' || s.seq::text, gen_random_uuid(), 'delivered', v_code, now(), now()
      FROM generate_series(1, 5) s(seq);
    -- what a report may change, for both people, in one picture
    CREATE FUNCTION pg_temp.x1b_picture(p_people uuid[], p_conv uuid) RETURNS jsonb LANGUAGE sql AS $pic$
      SELECT jsonb_build_object(
        'standing', (SELECT jsonb_agg(public.standing_state(u) ORDER BY u) FROM unnest(p_people) u),
        'notices', (SELECT count(*) FROM public.notices n WHERE n.user_id = ANY (p_people)),
        'blocks', (SELECT count(*) FROM public.conversation_blocks b WHERE b.conversation_id = p_conv),
        'conversation', (SELECT to_jsonb(c) FROM public.conversations c WHERE c.id = p_conv),
        'parties', (SELECT jsonb_agg(to_jsonb(p) ORDER BY p.user_id) FROM public.conversation_parties p WHERE p.conversation_id = p_conv),
        'messages', (SELECT jsonb_agg(to_jsonb(m) ORDER BY m.seq) FROM public.messages m WHERE m.conversation_id = p_conv),
        'jobs', (SELECT count(*) FROM public.screening_jobs j WHERE j.item_kind = 'message'
                   AND j.item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = p_conv)))
    $pic$;
    REVOKE ALL ON FUNCTION pg_temp.x1b_picture(uuid[], uuid) FROM PUBLIC;
    v_before := pg_temp.x1b_picture(ARRAY[v_a, v_b], v_conv);
    -- (b) the refused reports
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := (public.conversation_report(v_conv, 2, 'scam', 'a note')) ->> 'message';
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'harassment', 'a note')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'spam', 'a note')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'minor', 'a note')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'other', '   ')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'other', v_note || 'n')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'other', 'a' || chr(7) || 'b')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'offensive')) ->> 'message');
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'e2e-mig')) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_got := v_got || ',' || ((public.conversation_report(v_conv, 2, 'minor')) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'badValue:note,badValue:note,badValue:note,badValue:note,badValue:note,badValue:note,badValue:note,badValue,badValue,conversationNotFound' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (b): the refused reports answered %', v_got;
    END IF;
    IF EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.conversation_id = v_conv)
       OR pg_temp.x1b_picture(ARRAY[v_a, v_b], v_conv) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (b): a refused report left a trace';
    END IF;
    -- (c) a report about a child
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.conversation_report(v_conv, 2, 'minor');
    v_case := (v_ans ->> 'case')::uuid;
    v_got := (public.conversation_report(v_conv, 2, 'minor')) ->> 'message';
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  BEGIN
    v_after := pg_temp.x1b_picture(ARRAY[v_a, v_b], v_conv);
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_got IS DISTINCT FROM 'nothingChanged'
       OR NOT EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.id = v_case AND sc.kind = 'report' AND sc.reason = 'minor' AND sc.state = 'open'
                         AND sc.note IS NULL AND sc.person_id = v_b AND sc.reporter_id = v_a AND sc.closed_at IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (c): the minor report answered %, again %', v_ans, v_got;
    END IF;
    IF v_after IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (c): the minor report changed something for a person: % became %', v_before, v_after;
    END IF;
    v_got := public.message_report_settle(v_case, false);
    IF v_got IS DISTINCT FROM 'unchanged' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (c): the settling of a minor report answered %', v_got;
    END IF;
    -- (d) other with a note; a reason alone, by three arguments
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.conversation_report(v_conv, 3, 'other', '  ' || v_note || chr(10));
    v_case := (v_ans ->> 'case')::uuid;
    v_ans := public.conversation_report(v_conv, 4, 'spam');
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.id = v_case AND sc.reason = 'other' AND sc.state = 'review' AND sc.note = v_note)
       OR NOT EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.id = (v_ans ->> 'case')::uuid AND sc.reason = 'spam' AND sc.state = 'review' AND sc.note IS NULL)
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.state = 'queued'
              AND j.item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq IN (3, 4))) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (d): the reports of other and spam wrote % and %', v_case, v_ans;
    END IF;
    -- (e) a stored case of the reason that left the list; the table's own rule for a note
    INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, state, home_country_code)
    SELECT 'report', v_b, v_a, v_conv, m.id, 'offensive', 'review', v_code FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 5;
    BEGIN
      UPDATE public.staff_cases SET note = 'a note' WHERE conversation_id = v_conv AND reason = 'offensive';
      v_got := 'written';
    EXCEPTION WHEN check_violation THEN
      v_got := 'refused';
    END;
    IF v_got IS DISTINCT FROM 'refused' OR NOT EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.conversation_id = v_conv AND sc.reason = 'offensive') THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof (e): a note beside another reason was %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1b-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1b-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1bf4-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.reporter_id IN (v_a, v_b)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1b-file-4

REVOKE ALL ON FUNCTION public.conversation_report(uuid, bigint, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid, bigint, text, text) TO authenticated, service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261222010300') ON CONFLICT DO NOTHING;
