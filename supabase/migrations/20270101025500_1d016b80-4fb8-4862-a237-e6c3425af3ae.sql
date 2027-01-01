-- e2e-areas: messages, admin-screening, admin-listings, my-listings
-- cursor-stage3-sec1, file 9 (docs/governance/briefs/cursor-stage3-sec1-ruling-4.md, point 2): THE STRIKE OF AN AD ACTS ONLY
-- WHILE THE SWITCH OF THE AD'S MARKET IS ON (DEC-550), as the ad's own branch of the stop already reads it.
--   1. message_frozen: the one change is in the severe strike's branch. A message's and a question's strike read no switch.
-- Chained after the mark 20261231230000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231230000') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 9: the mark 20261231230000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101050000') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 9: this file is already applied (mark 20270101050000)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_frozen(uuid)'))
     IS DISTINCT FROM 'a41c8375be577ec0bae917916c45f76e' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 9: the live body is not the one this file redeclares: message_frozen';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the stop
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
      -- cursor-stage3-sec1 (contract 5): or a severe strike no staff decision has lifted, whatever became of its item
      -- cursor-stage3-sec1 (ruling 4, DEC-550): the strike of an ad acts only while the switch of the ad's market is on; of an ad
      -- that is gone, the strike's own market
      OR EXISTS (SELECT 1 FROM public.standing_strikes s
                  WHERE s.person_id = p_sender AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL
                    AND (s.item_kind <> 'listing' OR public.screening_dial('auto_decide.listing', coalesce((SELECT l.home_country_code FROM public.listings l WHERE l.id = s.item_id), s.home_country_code)) <> 0))
      -- cursor-stage3-x2 (contract 11): or a pause by the under-18 rule
      OR public.minor_paused(p_sender)
$frozen$;
REVOKE ALL ON FUNCTION public.message_frozen(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_frozen(uuid) TO service_role;

-- ------------------------------------------------------------ 2. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.message_frozen(uuid)'))
     IS DISTINCT FROM '662be4c4b863722f9beda99fa4492a11' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 9: the new body is not the one written: message_frozen';
  END IF;
  IF has_function_privilege('anon', 'public.message_frozen(uuid)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.message_frozen(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 9: a service function is open to a browser role';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ 3. proofs (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XY', 'XTS': scratch codes no market holds (K4: a recorded proof exception). 'XZ' is the ad's market, 'XY' the
  -- strike's own, so each read says whose switch decided
  v_code   character(2) := 'XZ';
  v_other  character(2) := 'XY';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_msg    uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_got    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_other)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_other, v_tag || ' other', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_other, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the ad is held with no severe mark, so the ad's own branch answers false and the strike's branch alone decides
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{}'::jsonb, 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    v_got := public.message_frozen(v_a)::text || ' ' || public.message_frozen(v_b)::text;
    IF v_got IS DISTINCT FROM 'false false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof (no strike yet): %', v_got; END IF;
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    VALUES (v_a, 'posting', 'listing', v_ad, 'child_safety', true, 1, v_other),
           (v_b, 'messaging', 'message', v_msg, 'child_safety', true, 1, v_code);
    -- (a) the ad's strike follows the switch of the ad's market: on, off, on again, the strike's own market set the other way
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, x.code, x.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d, (VALUES (v_code, 1), (v_other, 0)) x (code, value)
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    v_got := public.message_frozen(v_a)::text;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, x.code, x.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d, (VALUES (v_code, 0), (v_other, 1)) x (code, value)
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    v_got := v_got || ' ' || public.message_frozen(v_a)::text;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, x.code, x.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d, (VALUES (v_code, 1), (v_other, 0)) x (code, value)
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    v_got := v_got || ' ' || public.message_frozen(v_a)::text;
    IF v_got IS DISTINCT FROM 'true false true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof (the ad''s market): %', v_got; END IF;
    -- (d) the ad's strike lifted: not stopped, with the switch on and with it off
    UPDATE public.standing_strikes s SET lifted_at = now()
     WHERE s.item_id = v_ad AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = s.person_id AND u.email LIKE 'e2e-mig-%');
    v_got := public.message_frozen(v_a)::text;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, x.code, x.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d, (VALUES (v_code, 0), (v_other, 0)) x (code, value)
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    v_got := v_got || ' ' || public.message_frozen(v_a)::text;
    IF v_got IS DISTINCT FROM 'false false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof (lifted): %', v_got; END IF;
    -- (c) a message's strike reads no switch: stopped with both off
    v_got := public.message_frozen(v_b)::text;
    IF v_got IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof (a message''s strike): %', v_got; END IF;
    -- (b) the ad's row removed by the proof's own delete: the strike's own market's switch decides, on then off
    UPDATE public.standing_strikes s SET lifted_at = NULL
     WHERE s.item_id = v_ad AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = s.person_id AND u.email LIKE 'e2e-mig-%');
    DELETE FROM public.listings WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, x.code, x.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d, (VALUES (v_code, 0), (v_other, 1)) x (code, value)
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    v_got := public.message_frozen(v_a)::text;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, x.code, x.value, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d, (VALUES (v_code, 1), (v_other, 0)) x (code, value)
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    v_got := v_got || ' ' || public.message_frozen(v_a)::text;
    IF v_got IS DISTINCT FROM 'true false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof (the ad gone): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code IN (v_code, v_other) AND c.name_en LIKE 'e2e-mig-%' AND c.name_en LIKE v_tag || '%') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 9 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101050000') ON CONFLICT DO NOTHING;
