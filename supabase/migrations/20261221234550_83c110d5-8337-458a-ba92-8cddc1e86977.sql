-- e2e-areas: messages
-- cursor-stage3-x1b file 5 of 5: the standing rows (contract 6; INC-1704) (brief docs/governance/briefs/cursor-stage3-x1b.md).
--   standing_state, whole: each row of its list gains kind (what the strike was for: listing, message or question), listing (a Posting
--   strike's ad public id, else null) and appeal (null, or the state of the person's newest appeal of that item: open, upheld,
--   overturned). my_standing answers standing_state as it is, so the caller reads their own rows alone and no other door changes.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after the mark 20261222010300; its own mark is the last
-- line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222010300') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5: the mark 20261222010300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222010400') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5: a mark at or past 20261222010400 is already recorded';
  END IF;
  IF false THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.standing_state(uuid,timestamptz)'))
       IS DISTINCT FROM '07b74362f2149dc42b699869847ccd11' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE OR REPLACE FUNCTION public.standing_state(p_person uuid, p_at timestamptz DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $state$
DECLARE
  v_at    timestamptz := coalesce(p_at, now());
  v_clean numeric;
  v_track text;
  v_live  integer;
  v_total integer := 0;
  v_ends  timestamptz;
  v_out   jsonb := '{}'::jsonb;
  v_list  jsonb := '[]'::jsonb;
BEGIN
  -- the site row read directly: a door reads this reader, and screening_dial's refusal is not a person's to meet
  SELECT d.value INTO v_clean FROM public.screening_dials d WHERE d.dial = 'standing_clean_days' AND d.country_code IS NULL;
  IF v_clean IS NULL THEN
    RAISE EXCEPTION 'standing_state: the site row of standing_clean_days is missing';
  END IF;
  FOREACH v_track IN ARRAY ARRAY['posting', 'messaging'] LOOP
    -- a track's strikes live while its newest strike is younger than the clean days
    SELECT count(*) INTO v_live
      FROM public.standing_strikes s
     WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at
       AND EXISTS (SELECT 1 FROM public.standing_strikes t
                    WHERE t.person_id = p_person AND t.track = v_track AND t.overturned_at IS NULL AND t.created_at <= v_at
                      AND t.created_at > v_at - make_interval(days => v_clean::integer));
    SELECT max(lm.ends_at) INTO v_ends
      FROM public.standing_limits lm
     WHERE lm.person_id = p_person AND lm.track = v_track AND lm.ended_at IS NULL AND lm.created_at <= v_at AND lm.ends_at > v_at;
    v_total := v_total + v_live;
    v_out := v_out || jsonb_build_object(v_track, jsonb_build_object('strikes', v_live, 'limit_ends', v_ends));
    IF v_live > 0 THEN
      v_list := v_list || coalesce((
        SELECT jsonb_agg(jsonb_build_object('id', s.id, 'track', s.track, 'code', s.code, 'step', s.step, 'severe', s.severe, 'at', s.created_at,
                                            -- cursor-stage3-x1b (INC-1704): what it was for, a Posting strike's ad, and the
                                            -- person's own newest appeal of that item
                                            'kind', s.item_kind,
                                            'listing', CASE WHEN s.item_kind = 'listing'
                                                            THEN (SELECT l.public_id FROM public.listings l WHERE l.id = s.item_id) END,
                                            'appeal', (SELECT a.state FROM public.screening_appeals a
                                                        WHERE a.item_kind = s.item_kind AND a.item_id = s.item_id AND a.appellant_id = p_person
                                                        ORDER BY a.created_at DESC, a.level DESC LIMIT 1))
                         ORDER BY s.created_at DESC, s.id)
          FROM public.standing_strikes s
         WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at), '[]'::jsonb);
    END IF;
  END LOOP;
  RETURN v_out || jsonb_build_object('strikes', v_total, 'frozen', public.message_frozen(p_person), 'list', v_list);
END
$state$;
COMMENT ON FUNCTION public.standing_state(uuid, timestamptz) IS
  'Cursor stage 3 x1 (contract 1), x1b (INC-1704): the one reader of a person''s standing as of p_at (now when null): per track its live strikes (none once standing_clean_days passed with no newer one) and its limit''s end; the total, the freeze (message_frozen) and the live strikes'' list, each row with what it was for (kind), a Posting strike''s ad public id (listing) and the state of the person''s newest appeal of that item (appeal). Read by message_gate, message_fallback, screening_posting_gate, reveal_listing_contact, my_standing and the rules module. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.standing_state(uuid,timestamptz)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '4b5767890e77ef8e7e98e7477852f5bd' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5 post: the live body of public.standing_state is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '''severe'', s.severe, ''at'', s.created_at,' || chr(10) || '                                            -- cursor-stage3-x1b (INC-1704): what it was for, a Posting strike''s ad, and the' || chr(10) || '                                            -- person''s own newest appeal of that item' || chr(10) || '                                            ''kind'', s.item_kind,' || chr(10) || '                                            ''listing'', CASE WHEN s.item_kind = ''listing''' || chr(10) || '                                                            THEN (SELECT l.public_id FROM public.listings l WHERE l.id = s.item_id) END,' || chr(10) || '                                            ''appeal'', (SELECT a.state FROM public.screening_appeals a' || chr(10) || '                                                        WHERE a.item_kind = s.item_kind AND a.item_id = s.item_id AND a.appellant_id = p_person' || chr(10) || '                                                        ORDER BY a.created_at DESC, a.level DESC LIMIT 1))' || chr(10) || '', ''))) <> length('''severe'', s.severe, ''at'', s.created_at,' || chr(10) || '                                            -- cursor-stage3-x1b (INC-1704): what it was for, a Posting strike''s ad, and the' || chr(10) || '                                            -- person''s own newest appeal of that item' || chr(10) || '                                            ''kind'', s.item_kind,' || chr(10) || '                                            ''listing'', CASE WHEN s.item_kind = ''listing''' || chr(10) || '                                                            THEN (SELECT l.public_id FROM public.listings l WHERE l.id = s.item_id) END,' || chr(10) || '                                            ''appeal'', (SELECT a.state FROM public.screening_appeals a' || chr(10) || '                                                        WHERE a.item_kind = s.item_kind AND a.item_id = s.item_id AND a.appellant_id = p_person' || chr(10) || '                                                        ORDER BY a.created_at DESC, a.level DESC LIMIT 1))' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5 post: change 1 of public.standing_state is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '''severe'', s.severe, ''at'', s.created_at,' || chr(10) || '                                            -- cursor-stage3-x1b (INC-1704): what it was for, a Posting strike''s ad, and the' || chr(10) || '                                            -- person''s own newest appeal of that item' || chr(10) || '                                            ''kind'', s.item_kind,' || chr(10) || '                                            ''listing'', CASE WHEN s.item_kind = ''listing''' || chr(10) || '                                                            THEN (SELECT l.public_id FROM public.listings l WHERE l.id = s.item_id) END,' || chr(10) || '                                            ''appeal'', (SELECT a.state FROM public.screening_appeals a' || chr(10) || '                                                        WHERE a.item_kind = s.item_kind AND a.item_id = s.item_id AND a.appellant_id = p_person' || chr(10) || '                                                        ORDER BY a.created_at DESC, a.level DESC LIMIT 1))' || chr(10) || '', '''severe'', s.severe, ''at'', s.created_at)' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '07b74362f2149dc42b699869847ccd11' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5 post: public.standing_state differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the reader is the service role's alone, its flags and body; my_standing's body calls it.
--   (b) a Posting strike names its ad, a Messaging strike none; no appeal yet.
--   (c) the seller's appeal of the ad shows its state, then its answer, then the second level's; an appeal another person sent of the
--       messaging strike's item is not the seller's.
--   (d) my_standing answers the seller exactly that list, and a stranger an empty one; the tracks' counts are as before.
-- >>> BEGIN PROOF cursor-stage3-x1b-file-5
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
  v_item   uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_rule   text;
  v_ver    uuid;
  v_ver2   uuid;
  v_ap     uuid;
  v_ans    jsonb;
  v_two    jsonb;
  v_got    text;
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.standing_state(uuid,timestamptz)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.standing_state(uuid,timestamptz)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.standing_state(uuid,timestamptz)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.standing_state(uuid,timestamptz)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.standing_state(uuid,timestamptz)'::regprocedure)
     OR (SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_standing()'::regprocedure) NOT LIKE '%public.standing_state(%' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof (a): the reader''s grants or flags differ, or my_standing does not read it';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.standing_state(uuid,timestamptz)'::regprocedure), chr(13), '')) IS DISTINCT FROM '4b5767890e77ef8e7e98e7477852f5bd' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    -- the scratch scene: the buyer v_a, the seller v_b with the live ad v_ad, the stranger v_c; a scratch market with messaging on
    v_tag := 'e2e-mig-s3x1bf5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof: the scratch market has no anchor'; END IF;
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
    SELECT p.code INTO v_rule FROM public.screening_policy p WHERE p.kind = 'rule' ORDER BY p.code LIMIT 1;
    v_got := public.standing_apply(v_b, 'posting', 'listing', v_ad, v_rule, NULL);
    v_got := v_got || ',' || public.standing_apply(v_b, 'messaging', 'message', v_item, v_rule, NULL);
  END;
  BEGIN
    -- (b) no appeal yet: the list is posting's rows, then messaging's
    v_ans := public.standing_state(v_b);
    IF v_rule IS NULL OR jsonb_array_length(v_ans -> 'list') IS DISTINCT FROM 2
       OR (v_ans #> '{list,0}') - 'id' - 'at' IS DISTINCT FROM jsonb_build_object('track', 'posting', 'code', v_rule, 'step', 1, 'severe', false,
                                                                                  'kind', 'listing', 'listing', v_pub, 'appeal', NULL)
       OR (v_ans #> '{list,1}') - 'id' - 'at' IS DISTINCT FROM jsonb_build_object('track', 'messaging', 'code', v_rule, 'step', 1, 'severe', false,
                                                                                  'kind', 'message', 'listing', NULL, 'appeal', NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof (b): the strikes (%) read %', v_got, v_ans;
    END IF;
    -- (c) the seller's appeal of the ad, and another person's of the message
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version)
    VALUES ('listing', v_ad, v_ad, 'first', repeat('a', 64), 0.5, 'refuse', 'scratch-model', 'scratch-rules') RETURNING id INTO v_ver;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version)
    VALUES ('message', v_item, NULL, 'first', repeat('b', 64), 0.5, 'refuse', 'scratch-model', 'scratch-rules') RETURNING id INTO v_ver2;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('listing', v_ad, v_ad, v_ver, v_b, v_code, 'scratch sentence', 1, 'open') RETURNING id INTO v_ap;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('message', v_item, NULL, v_ver2, v_c, v_code, 'scratch sentence', 1, 'open');
  END;
  BEGIN
    v_ans := public.standing_state(v_b);
    v_got := concat_ws(',', v_ans #>> '{list,0,appeal}', coalesce(v_ans #>> '{list,1,appeal}', '-'));
    UPDATE public.screening_appeals SET state = 'upheld' WHERE id = v_ap;
  END;
  BEGIN
    v_got := v_got || ',' || coalesce(public.standing_state(v_b) #>> '{list,0,appeal}', '-');
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('listing', v_ad, v_ad, v_ver, v_b, v_code, 'scratch sentence', 2, 'open');
  END;
  BEGIN
    v_got := v_got || ',' || coalesce(public.standing_state(v_b) #>> '{list,0,appeal}', '-');
    IF v_got IS DISTINCT FROM 'open,-,upheld,open' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof (c): the appeals read %', v_got;
    END IF;
    -- (d) the caller's own door
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.my_standing();
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_two := public.my_standing();
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_ans IS DISTINCT FROM public.standing_state(v_b) OR v_ans #>> '{posting,strikes}' IS DISTINCT FROM '1' OR v_ans #>> '{messaging,strikes}' IS DISTINCT FROM '1'
       OR v_ans ->> 'strikes' IS DISTINCT FROM '2' OR v_two -> 'list' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof (d): my_standing answered the seller % and a stranger %', v_ans, v_two;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1b-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1b-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1bf5-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id = v_b)
     OR EXISTS (SELECT 1 FROM public.screening_verdicts sv WHERE sv.item_id IN (v_ad, v_item)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1b-file-5

REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261222010400') ON CONFLICT DO NOTHING;
