-- e2e-areas: messages
-- cursor-stage3-x1b file 3 of 5: the seller's questions (contract 4; INC-1699) (brief docs/governance/briefs/cursor-stage3-x1b.md).
--   1. my_listing_questions (new), a signed-in reader: the questions on the caller's own ads that passed the judge and wait for an answer,
--      newest first, paged by the pair (time, id) as listing_questions pages. "Waits" is what listing_question_answer takes an answer to:
--      not answered yet, or its public answer hidden with no appeal of it open; on an ad that is live or paused.
--   2. its index, listing_questions_waiting_idx.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after the mark 20261222010100; its own mark is the last
-- line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222010100') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3: the mark 20261222010100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222010200') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3: a mark at or past 20261222010200 is already recorded';
  END IF;
  IF to_regprocedure('public.my_listing_questions(timestamptz,uuid,integer)') IS NOT NULL
     OR to_regclass('public.listing_questions_waiting_idx') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE INDEX listing_questions_waiting_idx ON public.listing_questions (listing_id, created_at DESC, id DESC)
  WHERE state = 'passed' AND published_at IS NULL;

CREATE FUNCTION public.my_listing_questions(p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx public.door_ctx := public.door_context('reader');
  v_uid uuid := v_ctx.uid;
  v_out jsonb;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT q.id, q.body, q.asker_id, q.created_at, l.public_id, l.title,
           row_number() OVER (ORDER BY q.created_at DESC, q.id DESC) AS rn
      FROM public.listings l
      JOIN public.listing_questions q ON q.listing_id = l.id
     WHERE l.seller_id = v_uid AND l.status IN ('active', 'reduced', 'paused')
       AND q.state = 'passed' AND q.published_at IS NULL
       -- what listing_question_answer takes an answer to: none yet, or a public one hidden with no appeal of it open
       AND (q.answered_at IS NULL
            OR (q.answer_public AND q.answer_state = 'hidden'
                AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a
                                 WHERE a.item_kind = 'question' AND a.item_id = q.id AND a.state = 'open')))
       AND (p_before IS NULL OR q.created_at < p_before OR (q.created_at = p_before AND q.id < p_before_id))
     ORDER BY q.created_at DESC, q.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'question', g.id, 'listing', g.public_id, 'title', g.title, 'text', g.body,
                     'asker_name', public.seller_public_alias(g.asker_id), 'asked_at', g.created_at)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g;
  RETURN v_out;
END
$door$;
COMMENT ON FUNCTION public.my_listing_questions(timestamptz, uuid, integer) IS
  'Cursor stage 3 x1b (contract 4, INC-1699): the questions on the caller''s own live or paused ads that passed the judge and wait for an answer (none given yet, or a public one hidden with no appeal open), newest first, a page of at most 50 with a further-page flag; a further page starts after the last row''s pair (asked_at, question id), both given or neither; each row names the ad and the asker''s public name. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_listing_questions(timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_questions(timestamptz, uuid, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: grants, flags, the body; the index as declared, read from pg_index (never from a plan's text).
--   (b) the seller's list: a passed question, one whose public answer was hidden, one of the same moment; never one pending, answered
--       privately, published, on a sold ad, on another seller's ad, or whose hidden answer has an open appeal.
--   (c) paged one by one by the pair, two of the same moment included; the last page says so.
--   (d) another seller reads their own question alone, the asker none; half a pair, a size out of bounds and a signed-out call are refused.
-- >>> BEGIN PROOF cursor-stage3-x1b-file-3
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
  v_sold   uuid := gen_random_uuid();
  v_other  uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_q      uuid[] := ARRAY(SELECT gen_random_uuid() FROM generate_series(1, 9));
  v_ver    uuid;
  v_ans    jsonb;
  v_got    text;
  v_want   text;
  v_at     timestamptz;
  v_id     uuid;
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.my_listing_questions(timestamptz,uuid,integer)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.my_listing_questions(timestamptz,uuid,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.my_listing_questions(timestamptz,uuid,integer)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.my_listing_questions(timestamptz,uuid,integer)'::regprocedure)
     OR has_table_privilege('anon', 'public.listing_questions', 'SELECT') OR has_table_privilege('authenticated', 'public.listing_questions', 'SELECT') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (a): the reader''s grants or flags differ, or a browser role reads the table';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_index i
                  WHERE i.indexrelid = 'public.listing_questions_waiting_idx'::regclass AND i.indrelid = 'public.listing_questions'::regclass
                    AND i.indisvalid AND i.indnatts = 3 AND i.indpred IS NOT NULL
                    AND ARRAY(SELECT a.attname::text FROM unnest(i.indkey::smallint[]) WITH ORDINALITY k(num, ord)
                                JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.num ORDER BY k.ord) = ARRAY['listing_id', 'created_at', 'id']
                    AND ARRAY(SELECT o.opt::integer FROM unnest(i.indoption::smallint[]) WITH ORDINALITY o(opt, ord) ORDER BY o.ord) = ARRAY[0, 3, 3]) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (a): the waiting questions'' index is missing or not as declared';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_listing_questions(timestamptz,uuid,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM '1452a34124bcb1069563f391ef8ccaa6' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    -- the scratch scene: the buyer v_a, the seller v_b with the live ad v_ad, the stranger v_c; a scratch market with messaging on
    v_tag := 'e2e-mig-s3x1bf3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, sold_at,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_sold, v_b, v_cat, v_city, v_tag || ' sold', 'scratch description', v_code, 'sold', now(), now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_other, v_c, v_cat, v_city, v_tag || ' other', 'scratch description', v_code, 'active', NULL, now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, answer, answer_state, answer_public, answered_at, published_at, country_code, created_at)
    VALUES (v_q[1], v_ad, v_a, 'waiting', 'passed', NULL, NULL, NULL, NULL, NULL, v_code, now() - interval '1 hour'),
           (v_q[2], v_ad, v_a, 'pending', 'pending', NULL, NULL, NULL, NULL, NULL, v_code, now()),
           (v_q[3], v_ad, v_a, 'answered privately', 'passed', NULL, NULL, false, now(), NULL, v_code, now()),
           (v_q[4], v_ad, v_a, 'its answer was hidden', 'passed', 'an answer', 'hidden', true, now(), NULL, v_code, now() - interval '2 hours'),
           (v_q[5], v_other, v_a, 'another seller''s', 'passed', NULL, NULL, NULL, NULL, NULL, v_code, now()),
           (v_q[6], v_sold, v_a, 'on a sold ad', 'passed', NULL, NULL, NULL, NULL, NULL, v_code, now()),
           (v_q[7], v_ad, v_c, 'of the same moment', 'passed', NULL, NULL, NULL, NULL, NULL, v_code, now() - interval '2 hours'),
           (v_q[8], v_ad, v_a, 'published', 'passed', 'an answer', 'passed', true, now(), now(), v_code, now()),
           (v_q[9], v_ad, v_a, 'its hidden answer is appealed', 'passed', 'an answer', 'hidden', true, now(), NULL, v_code, now());
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version)
    VALUES ('question', v_q[9], NULL, 'first', repeat('a', 64), 0.5, 'refuse', 'scratch-model', 'scratch-rules') RETURNING id INTO v_ver;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('question', v_q[9], NULL, v_ver, v_b, v_code, 'scratch sentence', 1, 'open');
    -- (b) the seller's list
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.my_listing_questions(NULL, NULL, 50);
  END;
  BEGIN
    v_want := v_q[1]::text || ',' || greatest(v_q[4], v_q[7])::text || ',' || least(v_q[4], v_q[7])::text;
    SELECT string_agg(r.value ->> 'question', ',' ORDER BY r.ordinality) INTO v_got FROM jsonb_array_elements(v_ans -> 'rows') WITH ORDINALITY r;
    IF v_got IS DISTINCT FROM v_want OR (v_ans ->> 'more')::boolean
       OR (v_ans #> '{rows,0}') - 'asked_at' IS DISTINCT FROM jsonb_build_object('question', v_q[1], 'listing', v_pub, 'title', v_tag || ' ad', 'text', 'waiting',
                                                                                'asker_name', public.seller_public_alias(v_a))
       OR public.seller_public_alias(v_a) IS NULL OR (v_ans #>> '{rows,0,asked_at}')::timestamptz IS DISTINCT FROM now() - interval '1 hour' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (b): the seller reads % (wanted %): %', v_got, v_want, v_ans;
    END IF;
    -- (c) one by one
    v_got := NULL;
    v_at := NULL;
    v_id := NULL;
    FOR v_i IN 1 .. 3 LOOP
      v_ans := public.my_listing_questions(v_at, v_id, 1);
      v_at := (v_ans #>> '{rows,0,asked_at}')::timestamptz;
      v_id := (v_ans #>> '{rows,0,question}')::uuid;
      v_got := concat_ws(',', v_got, v_id::text || ':' || (v_ans ->> 'more'));
    END LOOP;
    v_want := v_q[1]::text || ':true,' || greatest(v_q[4], v_q[7])::text || ':true,' || least(v_q[4], v_q[7])::text || ':false';
    IF v_got IS DISTINCT FROM v_want OR public.my_listing_questions(v_at, v_id, 1) IS DISTINCT FROM '{"rows": [], "more": false}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (c): the pages were % (wanted %)', v_got, v_want;
    END IF;
    -- (d) the others, and the refusals
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_ans := public.my_listing_questions(NULL, NULL, 50);
    v_got := jsonb_array_length(v_ans -> 'rows')::text || ':' || coalesce(v_ans #>> '{rows,0,question}', '-');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := v_got || ',' || jsonb_array_length(public.my_listing_questions(NULL, NULL, 50) -> 'rows')::text;
    IF v_got IS DISTINCT FROM '1:' || v_q[5]::text || ',0' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (d): another seller and the asker read %', v_got;
    END IF;
    v_got := '';
    FOR v_i IN 1 .. 5 LOOP
      BEGIN
        IF v_i = 5 THEN
          PERFORM set_config('request.jwt.claims', '{}', true);
        END IF;
        PERFORM public.my_listing_questions(CASE WHEN v_i = 1 THEN now() END, CASE WHEN v_i = 2 THEN v_q[1] END,
                                            CASE v_i WHEN 3 THEN 0 WHEN 4 THEN 51 ELSE 10 END);
        v_got := v_got || 'answered,';
      EXCEPTION WHEN OTHERS THEN
        v_got := v_got || CASE WHEN SQLERRM LIKE '%badValue%' THEN 'badValue,' WHEN SQLERRM LIKE '%notSignedIn%' THEN 'notSignedIn,' ELSE SQLERRM END;
      END;
    END LOOP;
    IF v_got IS DISTINCT FROM 'badValue,badValue,badValue,badValue,notSignedIn,' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof (d): the refused calls answered %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1b-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1b-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1bf3-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = ANY (v_q))
     OR EXISTS (SELECT 1 FROM public.screening_verdicts sv WHERE sv.item_id = ANY (v_q)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1b-file-3

REVOKE ALL ON FUNCTION public.my_listing_questions(timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_questions(timestamptz, uuid, integer) TO authenticated, service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261222010200') ON CONFLICT DO NOTHING;
