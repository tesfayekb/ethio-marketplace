-- e2e-areas: messages, admin-screening, admin-listings, my-listings
-- cursor-stage3-sec1, file 8 (docs/governance/briefs/cursor-stage3-sec1-ruling-1.md, points 2 and 3): A SEVERE STRIKE STOPS
-- WHILE ITS ITEM WAITS FOR A PERSON; AN AI'S QUOTE IS READ IN THE PERSON'S OWN WORDS.
--   1. standing_strike_waits(kind, item): true while no person has decided the struck item (an ad held with the severe mark; a
--      message, or a question with a part, hidden by a hold no person placed), and true when the item is gone (DEC-454: the stop
--      holds until a person decides). Service-only.
--   2. message_frozen: its severe strike branch reads a strike that is neither overturned nor lifted and whose item still waits.
--   3. minor_quote_said(person, quote, reason, country, kind, item): the quote states the age or school (minor_quote_states) and so
--      does one of the person's own texts that holds it, among the item's words and the person's messages of its conversation
--      (DEC-725). The two last arguments, forms and adult age, are for the proof; the callers pass none. Service-only.
--   4. minor_check_record and minor_pause_write: an AI pause asks minor_quote_said; a staff pause is unchanged.
-- Chained after the mark 20261231130600; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130600') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the mark 20261231130600 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231180000') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: this file is already applied (mark 20261231180000)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_frozen(uuid)'))
     IS DISTINCT FROM 'a41c8375be577ec0bae917916c45f76e' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: message_frozen';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'))
     IS DISTINCT FROM 'ff77ef5798fa76b1666b3021104beeaa' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: minor_check_record';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_pause_write(uuid,text,uuid,text)'))
     IS DISTINCT FROM '30f1f0d0bbd8be8e2c7a5617ca4df0d9' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the live body is not the one this file redeclares: minor_pause_write';
  END IF;
  IF to_regprocedure('public.standing_strike_waits(text,uuid)') IS NOT NULL
     OR to_regprocedure('public.minor_quote_said(uuid,text,text,text,text,uuid,text[],numeric)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: a function this file creates already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. whether a struck item still waits for a person
CREATE FUNCTION public.standing_strike_waits(p_kind text, p_item uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $waits$
  -- DEC-454: "the ad is hidden and kept, the account cannot post, until a person decides". An item that is gone was decided by nobody
  SELECT CASE p_kind
    WHEN 'listing' THEN NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.id = p_item)
      OR EXISTS (SELECT 1 FROM public.listings l
                  WHERE l.id = p_item AND l.status = 'held' AND coalesce(l.screening ->> 'severe', 'false') = 'true')
    WHEN 'message' THEN NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item)
      OR EXISTS (SELECT 1 FROM public.messages m
                  WHERE m.id = p_item AND m.state = 'hidden'
                    AND coalesce((SELECT v.decision = 'hold' AND v.pass <> 'person' FROM public.screening_verdicts v
                                   WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                                   ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false))
    WHEN 'question' THEN NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = p_item)
      OR EXISTS (SELECT 1 FROM public.listing_questions q
                  WHERE q.id = p_item AND (q.state = 'hidden' OR coalesce(q.answer_state, '') = 'hidden')
                    AND coalesce((SELECT v.decision = 'hold' AND v.pass <> 'person' FROM public.screening_verdicts v
                                   WHERE v.item_kind = 'question' AND v.item_id = q.id AND v.decision IS NOT NULL
                                   ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false))
    ELSE false
  END
$waits$;
COMMENT ON FUNCTION public.standing_strike_waits(text, uuid) IS
  'cursor-stage3-sec1 (ruling 1, DEC-454): whether a struck item still waits for a person''s decision, or is gone.';
REVOKE ALL ON FUNCTION public.standing_strike_waits(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_strike_waits(text, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the stop
CREATE OR REPLACE FUNCTION public.message_frozen(p_sender uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $frozen$
  -- DEC-454: the state the posting gate reads (screening_posting_gate's own test: an ad of the person held with the severe mark, in a market
  -- whose switch is on), or a message of the person hidden by a hold that no later decision on it has replaced
  -- INC-1642 (DEC-642 (4)): a hold stops its sender when a person placed it or when it names a severe code, read as the routing core reads it
  -- (this verdict or an earlier pass of the same job and content); the judges' hold that names no rule hides the message and stops no one
  SELECT EXISTS (SELECT 1 FROM public.listings l
                  WHERE l.seller_id = p_sender AND l.status = 'held'
                    AND coalesce(l.screening->>'severe','false') = 'true'
                    AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0)
      OR EXISTS (SELECT 1 FROM public.messages m
                  CROSS JOIN LATERAL (SELECT v.decision, v.pass, v.codes, v.job_id, v.fingerprint FROM public.screening_verdicts v
                                       WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                                       ORDER BY v.created_at DESC, v.id DESC LIMIT 1) nv
                  WHERE m.sender_id = p_sender AND m.state = 'hidden' AND nv.decision = 'hold'
                    AND (nv.pass = 'person'
                         OR EXISTS (SELECT 1 FROM public.screening_policy p
                                     WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = m.country_code)
                                       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(nv.codes) c WHERE c ->> 'code' = p.code)
                                            OR EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c
                                                        WHERE e.job_id = nv.job_id AND e.fingerprint = nv.fingerprint AND c ->> 'code' = p.code)))))
      -- cursor-stage3-sec1 (contract 5, ruling 1): or a severe strike no staff decision has lifted, while its item waits for a person
      OR EXISTS (SELECT 1 FROM public.standing_strikes s
                  WHERE s.person_id = p_sender AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL
                    AND public.standing_strike_waits(s.item_kind, s.item_id))
      -- cursor-stage3-x2 (contract 11): or a pause by the under-18 rule
      OR public.minor_paused(p_sender)
$frozen$;
REVOKE ALL ON FUNCTION public.message_frozen(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_frozen(uuid) TO service_role;

-- ------------------------------------------------------------ 3. the quote, in the person's own words
CREATE FUNCTION public.minor_quote_said(p_person uuid, p_quote text, p_reason text, p_country text, p_kind text, p_item uuid,
                                        p_forms text[] DEFAULT NULL, p_min numeric DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $said$
  -- DEC-725: the person's own statement. A quote cut from a longer sentence states what the sentence does not, so the quote is judged
  -- and so is each of the person's own texts that holds it, found as minor_quote_ok finds it
  WITH held AS (
    SELECT i.words FROM public.age_item(p_kind, p_item) i
     WHERE i.person_id = p_person AND public.minor_quote_ok(p_person, p_quote, p_kind, p_item)
    UNION ALL
    SELECT m.body FROM public.age_item(p_kind, p_item) i
      JOIN public.messages m ON m.conversation_id = i.conversation_id AND m.sender_id = p_person AND m.author_kind = 'person'
     WHERE i.person_id = p_person AND public.minor_quote_ok(p_person, p_quote, 'message', m.id)
  ), judged AS (
    SELECT w.quoted, CASE WHEN p_forms IS NULL THEN public.minor_quote_states(w.words, p_reason, p_country)
                          ELSE public.minor_quote_states_core(w.words, p_reason, p_forms, p_min) END AS states
      FROM (SELECT true AS quoted, p_quote AS words UNION ALL SELECT false, h.words FROM held h) w
  )
  SELECT coalesce(bool_or(j.quoted AND j.states) AND bool_or(NOT j.quoted AND j.states), false) FROM judged j
$said$;
COMMENT ON FUNCTION public.minor_quote_said(uuid, text, text, text, text, uuid, text[], numeric) IS
  'cursor-stage3-sec1 (ruling 1, DEC-725): the quote states an age under the adult age, or a school, and so do the person''s own words that hold it.';
REVOKE ALL ON FUNCTION public.minor_quote_said(uuid, text, text, text, text, uuid, text[], numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_quote_said(uuid, text, text, text, text, uuid, text[], numeric) TO service_role;

-- ------------------------------------------------------------ 4. the two writers of a pause
CREATE OR REPLACE FUNCTION public.minor_check_record(p_check uuid, p_claim uuid, p_outcome text, p_quote text, p_reason text, p_note text, p_version text, p_model text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_off   boolean;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check AND k.state = 'waiting' AND k.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  -- an answer after its lease, or with the feature switched off meanwhile, decides nothing: a person does
  IF v_check.lease_until IS NULL OR v_check.lease_until <= now() OR NOT public.age_check_on(v_check.home_country_code) THEN
    RETURN public.minor_check_failed(p_check, p_claim, true);
  END IF;
  -- the rule is held here: a pause stands only on the person's own statement about themselves, quoted word for word
  IF p_outcome IS NULL OR p_outcome NOT IN ('pause', 'clear', 'unsure') OR p_reason IS NULL OR p_reason NOT IN ('ownAge', 'ownGrade', 'someoneElse', 'notStated')
     OR (p_outcome = 'pause' AND (p_reason NOT IN ('ownAge', 'ownGrade') OR NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id))) THEN
    RETURN public.minor_check_failed(p_check, p_claim);
  END IF;
  v_off := public.screening_dial('auto_decide.minor', v_check.home_country_code) = 0;
  UPDATE public.age_checks k
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_quote = nullif(left(btrim(p_quote), 280), ''), ai_remark = nullif(left(btrim(p_note), 280), ''),
         ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
   WHERE k.id = p_check;
  -- cursor-stage3-sec1 (contract 2, ruling 1): a quote that states no age of the person's own, or does so only out of its
  -- sentence, pauses nobody: a person decides
  IF v_off OR p_outcome = 'unsure' OR (p_outcome = 'pause' AND NOT public.minor_quote_said(v_check.person_id, p_quote, p_reason, v_check.home_country_code, v_check.item_kind, v_check.item_id)) THEN
    PERFORM public.minor_to_person(p_check);
    RETURN CASE WHEN v_off THEN 'shadow' ELSE 'person' END;
  END IF;
  IF p_outcome = 'pause' THEN
    PERFORM public.minor_pause_write(p_check, p_quote, NULL, NULL);
    RETURN 'paused';
  END IF;
  PERFORM public.minor_case_close(p_check, 'clear', NULL, NULL);
  RETURN 'cleared';
END
$core$;
REVOKE ALL ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.minor_pause_write(p_check uuid, p_quote text, p_by uuid, p_reason text)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_conv  uuid;
  v_id    uuid;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  -- a person of the staff reads the whole conversation, so their evidence may stand in another of the person's own messages there
  IF p_by IS NOT NULL THEN
    SELECT i.conversation_id INTO v_conv FROM public.age_item(v_check.item_kind, v_check.item_id) i;
  END IF;
  IF NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id, v_conv) THEN
    RETURN NULL;
  END IF;
  -- cursor-stage3-sec1 (contract 2, ruling 1): the AI's quote must state the age or the school of the person's own, as their
  -- own words that hold it do, or a person decides
  IF p_by IS NULL AND NOT public.minor_quote_said(v_check.person_id, p_quote, v_check.ai_reason, v_check.home_country_code, v_check.item_kind, v_check.item_id) THEN
    PERFORM public.minor_to_person(p_check);
    RETURN NULL;
  END IF;
  INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, started_by, reason, home_country_code)
  VALUES (v_check.person_id, p_check, btrim(p_quote), p_by IS NULL, p_by, p_reason, v_check.home_country_code)
  ON CONFLICT (person_id) WHERE ended_at IS NULL DO NOTHING RETURNING id INTO v_id;
  IF v_id IS NOT NULL THEN
    PERFORM public.notify_emit('standing.paused', v_check.person_id, NULL, 'pause:' || v_id::text, jsonb_build_object('state', 'paused'));
  ELSE
    SELECT p.id INTO v_id FROM public.minor_pauses p WHERE p.person_id = v_check.person_id AND p.ended_at IS NULL;
  END IF;
  PERFORM public.minor_case_close(p_check, 'pause', p_by, p_reason);
  RETURN v_id;
END
$core$;
REVOKE ALL ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) TO service_role;

-- ------------------------------------------------------------ 5. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_frozen(uuid)'))
     IS DISTINCT FROM '3ba33807d7a0ac24c34ce635dcdcf546' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: message_frozen';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'))
     IS DISTINCT FROM '1e87d60327200ce1dc9baae576355ac1' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: minor_check_record';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_pause_write(uuid,text,uuid,text)'))
     IS DISTINCT FROM '71cfc9e43b3d900b3e03a6175ad6ccff' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: the new body is not the one written: minor_pause_write';
  END IF;
  IF has_function_privilege('anon', 'public.standing_strike_waits(text,uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.standing_strike_waits(text,uuid)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.minor_quote_said(uuid,text,text,text,text,uuid,text[],numeric)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.minor_quote_said(uuid,text,text,text,text,uuid,text[],numeric)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8: a new function is open to a browser role';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ 6. proofs of the stop (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_staff  text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_got    text;
  v_ans    jsonb;
  v_held   uuid := gen_random_uuid();
  v_held2  uuid := gen_random_uuid();
  v_gone   uuid := gen_random_uuid();
  v_conv   uuid;
  v_msg    uuid;
  v_msg2   uuid;
  v_msg3   uuid;
  v_q      uuid := gen_random_uuid();
  v_q2     uuid := gen_random_uuid();
  v_q3     uuid := gen_random_uuid();
  v_same   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u,
           unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'staff_moderation', 'shop_change', 'shop_member_try']) act
    ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the staff member: a verified authenticator, an aal2 session, and a role holding the permissions the proof uses
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all'
       AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'), ('screening', 'view'), ('screening', 'decide'),
                                  ('listings', 'review'), ('listings', 'enforce'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    -- the ad branch of message_frozen off for the scratch market, so the strike branch alone answers below
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 0, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 0;
    -- the reviewer holds no standing permission here: a stop ends by the person's decision, with no lift
    DELETE FROM public.role_permissions rp USING public.roles o, public.permissions p, public.resources r
     WHERE rp.role_id = o.id AND rp.permission_id = p.id AND p.resource_id = r.id AND r.name = 'standing' AND p.action = 'decide'
       AND o.name = v_tag || '-all' AND o.name LIKE 'e2e-mig-%';
    -- (a) held and undecided, an ad, a message and a question each: stopped
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    SELECT x.id, v_a, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{"severe": true}'::jsonb, 'fixed', 100, v_cur
      FROM unnest(ARRAY[v_held, v_held2]) x (id);
    INSERT INTO public.listing_locations (listing_id, location_id, position) SELECT x.id, v_city, 1 FROM unnest(ARRAY[v_held, v_held2]) x (id);
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words one');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg := (v_ans ->> 'message')::uuid;
    v_msg2 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch words two') ->> 'message')::uuid;
    v_msg3 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch words three') ->> 'message')::uuid;
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, country_code)
    SELECT x.id, v_ad, v_m, 'Scratch question', 'passed', now(), v_code FROM unnest(ARRAY[v_q, v_q2, v_q3]) x (id);
    UPDATE public.listing_questions SET state = 'hidden'
     WHERE id IN (v_q, v_q2, v_q3) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), hidden_code = 'child_safety', judged_at = now()
     WHERE id IN (v_msg, v_msg2, v_msg3) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    SELECT x.kind, x.id, 'second', public.screening_fingerprint(x.kind, x.id), 'hold', '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig', now() - interval '1 minute'
      FROM (VALUES ('message', v_msg), ('message', v_msg2), ('message', v_msg3), ('question', v_q), ('question', v_q2), ('question', v_q3)) x (kind, id);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    SELECT x.person, x.track, x.kind, x.id, 'child_safety', true, 1, v_code
      FROM (VALUES (v_a, 'posting', 'listing', v_held), (v_a, 'posting', 'listing', v_held2),
                   (v_b, 'messaging', 'message', v_msg), (v_b, 'messaging', 'message', v_msg2), (v_b, 'messaging', 'message', v_msg3),
                   (v_m, 'messaging', 'question', v_q), (v_m, 'messaging', 'question', v_q2), (v_m, 'messaging', 'question', v_q3)) x (person, track, kind, id);
    v_got := public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    v_got := v_got || ' ' || (SELECT bool_and(public.standing_strike_waits(s.item_kind, s.item_id))::text || ' ' || count(*)::text
                                FROM public.standing_strikes s WHERE s.person_id IN (v_a, v_b, v_m));
    v_got := v_got || ' ' || public.standing_strike_waits('review', v_held)::text;
    IF v_got IS DISTINCT FROM 'true true true true 8 false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (undecided): %', v_got; END IF;
    -- (b) one of each decided by a person, the others still waiting
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_decide_exception(v_held, 'release', 'The proof releases');
    v_got := coalesce(v_ans ->> 'status', v_ans::text);
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_person_decide(v_msg, 'refuse', 'child_safety', v_s);
    PERFORM public.screening_person_verdict('question', v_q, 'refuse', v_s);
    -- the equality with file 1's rule of what it lifts, read while decided and waiting items stand together. An item that is gone
    -- is the one difference (c): file 1 lifted its strike, and here it waits
    WITH due AS (
      SELECT s.id FROM public.standing_strikes s
       WHERE s.person_id IN (v_a, v_b, v_m) AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL
         AND NOT CASE s.item_kind
           WHEN 'listing' THEN EXISTS (SELECT 1 FROM public.listings l
                                        WHERE l.id = s.item_id AND l.status = 'held' AND coalesce(l.screening ->> 'severe', 'false') = 'true')
           WHEN 'message' THEN EXISTS (SELECT 1 FROM public.messages m
                                        WHERE m.id = s.item_id AND m.state = 'hidden'
                                          AND coalesce((SELECT v.decision = 'hold' AND v.pass <> 'person' FROM public.screening_verdicts v
                                                         WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                                                         ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false))
           WHEN 'question' THEN EXISTS (SELECT 1 FROM public.listing_questions q
                                         WHERE q.id = s.item_id AND (q.state = 'hidden' OR coalesce(q.answer_state, '') = 'hidden')
                                           AND coalesce((SELECT v.decision = 'hold' AND v.pass <> 'person' FROM public.screening_verdicts v
                                                          WHERE v.item_kind = 'question' AND v.item_id = q.id AND v.decision IS NOT NULL
                                                          ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false))
           ELSE false END
    )
    SELECT count(*)::text || ' ' || count(*) FILTER (WHERE s.id IN (SELECT d.id FROM due d))::text || ' '
           || bool_and((s.id IN (SELECT d.id FROM due d)) = (NOT public.standing_strike_waits(s.item_kind, s.item_id)))::text
      INTO v_same FROM public.standing_strikes s
     WHERE s.person_id IN (v_a, v_b, v_m) AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL;
    IF v_same IS DISTINCT FROM '8 3 true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (equality with file 1): %', v_same; END IF;
    -- the rest decided: a person's decision ends each stop, and the person whose strikes are all decided is stopped no more
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_decide_exception(v_held2, 'refuse', 'The proof refuses');
    v_got := v_got || ' ' || coalesce(v_ans ->> 'status', v_ans::text);
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_person_decide(v_msg2, 'pass', NULL, v_s);
    PERFORM public.screening_person_verdict('question', v_q2, 'pass', v_s);
    v_got := v_got || ' ' || (SELECT string_agg(public.standing_strike_waits(s.item_kind, s.item_id)::text, ',' ORDER BY x.at)
                                FROM unnest(ARRAY[v_held, v_held2, v_msg, v_msg2, v_q, v_q2]) WITH ORDINALITY x (id, at)
                                JOIN public.standing_strikes s ON s.item_id = x.id);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.standing_strikes s
                                WHERE s.item_id IN (v_held, v_held2, v_msg, v_msg2, v_q, v_q2) AND s.lifted_at IS NULL AND s.overturned_at IS NULL);
    v_got := v_got || ' ' || public.message_frozen(v_a)::text;
    IF v_got IS DISTINCT FROM 'active rejected false,false,false,false,false,false 6 false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (decided): %', v_got; END IF;
    -- (c) a removed item while nobody decided it: stopped. The third ad comes now, when the market's free places allow it
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    VALUES (v_gone, v_a, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{"severe": true}'::jsonb, 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_gone, v_city, 1);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    VALUES (v_a, 'posting', 'listing', v_gone, 'child_safety', true, 1, v_code);
    DELETE FROM public.listings WHERE id = v_gone AND title LIKE 'e2e-mig-%';
    DELETE FROM public.messages WHERE id = v_msg3 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    DELETE FROM public.listing_questions WHERE id = v_q3 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_m AND u.email LIKE 'e2e-mig-%');
    v_got := public.standing_strike_waits('listing', v_gone)::text || ' ' || public.standing_strike_waits('message', v_msg3)::text
             || ' ' || public.standing_strike_waits('question', v_q3)::text;
    v_got := v_got || ' ' || public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'true true true true true true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (gone): %', v_got; END IF;
    -- (e) a lifted severe strike stops nobody, and nor does a strike that is not severe
    DELETE FROM public.standing_strikes WHERE person_id IN (v_a, v_b, v_m)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code, lifted_at)
    VALUES (v_b, 'messaging', 'message', gen_random_uuid(), 'child_safety', true, 1, v_code, now()),
           (v_m, 'messaging', 'message', gen_random_uuid(), 'spam', false, 1, v_code, NULL);
    v_got := public.message_frozen(v_b)::text || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'false false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (lifted, not severe): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch row survived';
  END IF;
END
$proof$;

-- ------------------------------------------------------------ 7. proofs of the quote (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_staff  text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_got    text;
  v_ans    jsonb;
  -- contract 2's fixture, src/server/age/age-quote-fixture.json, which the word check's own test reads; its rows with words
  v_fix    jsonb := $fixture${"note":"Contract 2 (cursor-stage3-sec1): quotes both the word check (age-words.ts) and the database\u0027s minor_quote_states are asked, with the same expected answers. The phrases are copied from the seed migrations.","min_age":18,"phrases":[{"kind":"age","form":"i am {n}"},{"kind":"age","form":"i\u0027m {n}"},{"kind":"age","form":"im {n}"},{"kind":"age","form":"i am only {n}"},{"kind":"age","form":"i\u0027m only {n}"},{"kind":"age","form":"my age is {n}"},{"kind":"age","form":"i just turned {n}"},{"kind":"school","form":"i am in grade {n}"},{"kind":"school","form":"i\u0027m in grade {n}"},{"kind":"school","form":"im in grade {n}"},{"kind":"school","form":"i am in {n}th grade"},{"kind":"school","form":"i\u0027m in {n}th grade"},{"kind":"school","form":"i am a grade {n} student"},{"kind":"school","form":"i\u0027m a grade {n} student"},{"kind":"school","form":"i am in high school"},{"kind":"school","form":"i\u0027m in high school"},{"kind":"age","form":"{n} ዓመቴ ነው"},{"kind":"age","form":"{n} አመቴ ነው"},{"kind":"age","form":"ዕድሜዬ {n} ነው"},{"kind":"age","form":"እድሜዬ {n} ነው"},{"kind":"age","form":"{n} ዓመት ልጅ ነኝ"},{"kind":"age","form":"{n} አመት ልጅ ነኝ"},{"kind":"age","form":"{n} ዓመት ሆነኝ"},{"kind":"age","form":"{n} አመት ሆነኝ"},{"kind":"school","form":"{n}ኛ ክፍል ነኝ"},{"kind":"school","form":"{n}ኛ ክፍል ተማሪ ነኝ"},{"kind":"school","form":"{n}ኛ ክፍል እማራለሁ"},{"kind":"age","form":"i am {n} years old"},{"kind":"age","form":"i\u0027m {n} years old"},{"kind":"age","form":"im {n} years old"},{"kind":"age","form":"i am only {n} years old"},{"kind":"age","form":"i\u0027m only {n} years old"},{"kind":"age","form":"i am {n} yo"},{"kind":"age","form":"i\u0027m {n} yo"},{"kind":"age","form":"im {n} yo"}],"cases":[{"quote":"I\u0027m 15.","reason":"ownAge","holds":true},{"quote":"I’m 15.","reason":"ownAge","holds":true},{"quote":"im 15 yo","reason":"ownAge","holds":true},{"quote":"i am 15, can i buy it?","reason":"ownAge","holds":true},{"quote":"I\u0027m 15 years old","reason":"ownAge","holds":true},{"quote":"I  AM   15!","reason":"ownAge","holds":true},{"quote":"Hello, I am 15\nThank you","reason":"ownAge","holds":true},{"quote":"(I am 15)","reason":"ownAge","holds":true},{"quote":"i am 15 🙂","reason":"ownAge","holds":true},{"quote":"I am 15\"","reason":"ownAge","holds":true},{"quote":"I am 17…","reason":"ownAge","holds":true},{"quote":"I\u0027m 10 minutes away","reason":"ownAge","holds":false},{"quote":"I\u0027m 5.5 km from you","reason":"ownAge","holds":false},{"quote":"I\u0027m 10-15 min late","reason":"ownAge","holds":false},{"quote":"I\u0027m 90% sure","reason":"ownAge","holds":false},{"quote":"I\u0027m 15 years in this trade","reason":"ownAge","holds":false},{"quote":"I\u0027m 35","reason":"ownAge","holds":false},{"quote":"I am 18.","reason":"ownAge","holds":false},{"quote":"my son is 15","reason":"ownAge","holds":false},{"quote":"ages 12 to 15","reason":"ownAge","holds":false},{"quote":"I am 15,000 birr short","reason":"ownAge","holds":false},{"quote":"I am 15 - 20 minutes out","reason":"ownAge","holds":false},{"quote":"size 12, price 1500, year 2015","reason":"ownAge","holds":false},{"quote":"Swim 15.","reason":"ownAge","holds":false},{"quote":"I am 50 years old","reason":"ownAge","holds":false},{"quote":"I am in grade 9","reason":"ownAge","holds":false},{"quote":"I\u0027m in grade 9","reason":"ownGrade","holds":true},{"quote":"I am in high school.","reason":"ownGrade","holds":true},{"quote":"i am in 9th grade","reason":"ownGrade","holds":true},{"quote":"grade 9 textbook","reason":"ownGrade","holds":false},{"quote":"I am 15","reason":"ownGrade","holds":false},{"quote":"I am in high schools","reason":"ownGrade","holds":false},{"quote":"15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"30 ዓመቴ ነው","reason":"ownAge","holds":false},{"quote":"የ15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"15 አመቴ ነው","reason":"ownAge","holds":true},{"quote":"30 አመቴ ነው","reason":"ownAge","holds":false},{"quote":"የ15 አመቴ ነው","reason":"ownAge","holds":true},{"quote":"ዕድሜዬ 15 ነው","reason":"ownAge","holds":true},{"quote":"ዕድሜዬ 30 ነው","reason":"ownAge","holds":false},{"quote":"እድሜዬ 15 ነው","reason":"ownAge","holds":true},{"quote":"እድሜዬ 30 ነው","reason":"ownAge","holds":false},{"quote":"15 ዓመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"30 ዓመት ልጅ ነኝ","reason":"ownAge","holds":false},{"quote":"የ15 ዓመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"15 አመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"30 አመት ልጅ ነኝ","reason":"ownAge","holds":false},{"quote":"የ15 አመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"15 ዓመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"30 ዓመት ሆነኝ","reason":"ownAge","holds":false},{"quote":"የ15 ዓመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"15 አመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"30 አመት ሆነኝ","reason":"ownAge","holds":false},{"quote":"የ15 አመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"9ኛ ክፍል ነኝ","reason":"ownGrade","holds":true},{"quote":"9ኛ ክፍል ተማሪ ነኝ","reason":"ownGrade","holds":true},{"quote":"9ኛ ክፍል እማራለሁ","reason":"ownGrade","holds":true},{"quote":"I am 15","words":"I am 15 minutes away","reason":"ownAge","holds":false},{"quote":"I am 15","words":"I am 15.","reason":"ownAge","holds":true},{"quote":"I am 15","words":"Hello. I am 15 minutes away, wait for me","reason":"ownAge","holds":false},{"quote":"15 ዓመቴ ነው","words":"12-15 ዓመቴ ነው","reason":"ownAge","holds":false},{"quote":"15 ዓመቴ ነው","words":"15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"9ኛ ክፍል ነኝ","words":"1-9ኛ ክፍል ነኝ","reason":"ownGrade","holds":false},{"quote":"9ኛ ክፍል ነኝ","words":"9ኛ ክፍል ነኝ","reason":"ownGrade","holds":true}]}$fixture$::jsonb;
  v_row    record;
  v_said   boolean;
  v_bad    text := '';
  v_n      integer := 0;
  v_conv   uuid;
  v_msg    uuid;
  v_msg2   uuid;
  v_quote  text;
  v_check  uuid;
  v_claim  uuid := gen_random_uuid();
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u,
           unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'staff_moderation', 'shop_change', 'shop_member_try']) act
    ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the staff member: a verified authenticator, an aal2 session, and a role holding the permissions the proof uses
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all'
       AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'), ('screening', 'view'), ('screening', 'decide'),
                                  ('listings', 'review'), ('listings', 'enforce'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg := (v_ans ->> 'message')::uuid;
    -- (a) each row of the fixture that carries the words beside the quote, over the fixture's own forms and age
    FOR v_row IN SELECT x.value ->> 'quote' AS quote, x.value ->> 'words' AS words, x.value ->> 'reason' AS reason, (x.value ->> 'holds')::boolean AS holds
                   FROM jsonb_array_elements(v_fix -> 'cases') x WHERE x.value ? 'words' LOOP
      v_n := v_n + 1;
      UPDATE public.messages SET body = v_row.words
       WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      v_said := public.minor_quote_said(v_b, v_row.quote, v_row.reason, v_code, 'message', v_msg,
        ARRAY(SELECT p.value ->> 'form' FROM jsonb_array_elements(v_fix -> 'phrases') p
               WHERE p.value ->> 'kind' = CASE v_row.reason WHEN 'ownAge' THEN 'age' ELSE 'school' END),
        (v_fix ->> 'min_age')::numeric);
      IF v_said IS DISTINCT FROM v_row.holds THEN v_bad := v_bad || ' [' || v_row.words || ']=' || coalesce(v_said::text, 'null'); END IF;
    END LOOP;
    IF v_n < 5 OR v_bad <> '' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (fixture words): % rows, wrong:%', v_n, v_bad; END IF;
    -- the person's other message of the conversation that holds the quote counts, as minor_quote_ok reads it; so do an ad's words
    v_msg2 := (public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Scratch other words') ->> 'message')::uuid;
    UPDATE public.messages SET body = 'I am 15 minutes away'
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := public.minor_quote_said(v_b, 'I am 15', 'ownAge', v_code, 'message', v_msg, ARRAY['i am {n}'], 18)::text;
    UPDATE public.messages SET body = 'I am 15.'
     WHERE id = v_msg2 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.minor_quote_said(v_b, 'I am 15', 'ownAge', v_code, 'message', v_msg, ARRAY['i am {n}'], 18)::text;
    UPDATE public.listings SET description = 'I am 15 minutes away' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_got := v_got || ' ' || public.minor_quote_said(v_a, 'I am 15', 'ownAge', v_code, 'listing', v_ad, ARRAY['i am {n}'], 18)::text;
    UPDATE public.listings SET description = 'I am 15.' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_got := v_got || ' ' || public.minor_quote_said(v_a, 'I am 15', 'ownAge', v_code, 'listing', v_ad, ARRAY['i am {n}'], 18)::text;
    IF v_got IS DISTINCT FROM 'false true false true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (where the words are): %', v_got; END IF;
    UPDATE public.messages SET body = 'Scratch other words'
     WHERE id = v_msg2 AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    -- (b) the two writers: the scratch market's own switches of the age check and of the AI's under-18 decision
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('age_check', v_code, true);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 1, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'auto_decide.minor' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 1;
    -- a phrase no seeded row holds, ending at its number, and the scratch market's own adult age: no answer below is a real row's
    INSERT INTO public.age_phrases (language, kind, form, country_code) VALUES (public.language_code('base'), 'age', v_tag || ' age {n}', v_code);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 18, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'standing_min_age' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = 18;
    v_quote := v_tag || ' age 15';
    UPDATE public.messages SET body = v_quote || ' minutes away'
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, claim, lease_until)
    VALUES ('words', v_b, 'message', v_msg, repeat('a', 64), v_code, 'waiting', v_claim, now() + interval '1 minute') RETURNING id INTO v_check;
    -- each write and each read in its own statement: a read inside the writing statement sees the rows as they stood before it
    v_got := public.minor_check_record(v_check, v_claim, 'pause', v_quote, 'ownAge', 'Says 15', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, ai_reason, ai_quote)
    VALUES ('words', v_b, 'message', v_msg, repeat('b', 64), v_code, 'waiting', 'ownAge', v_quote) RETURNING id INTO v_check;
    v_got := v_got || ' ' || coalesce(public.minor_pause_write(v_check, v_quote, NULL, NULL)::text, 'none');
    v_got := v_got || ' ' || (SELECT k.state FROM public.age_checks k WHERE k.id = v_check) || ' ' || public.minor_paused(v_b)::text;
    -- a staff member's pause keeps today's rule
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state)
    VALUES ('words', v_b, 'message', v_msg, repeat('c', 64), v_code, 'waiting') RETURNING id INTO v_check;
    v_got := v_got || ' ' || (public.minor_pause_write(v_check, v_quote, v_s, 'The proof pauses') IS NOT NULL)::text;
    DELETE FROM public.minor_pauses WHERE person_id = v_b
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages SET body = v_quote || '.'
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, state, claim, lease_until)
    VALUES ('words', v_b, 'message', v_msg, repeat('d', 64), v_code, 'waiting', v_claim, now() + interval '1 minute') RETURNING id INTO v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_claim, 'pause', v_quote, 'ownAge', 'Says 15', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'person false none person false true paused true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof (writers): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 8 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231180000') ON CONFLICT DO NOTHING;
