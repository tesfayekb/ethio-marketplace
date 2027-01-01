-- cursor-stage3-set1, file 5 of 6 — A HELD AD LEAVES ITS HOLD ONLY WITH A PERSON'S VERDICT (brief docs/governance/briefs/cursor-stage3-set1.md,
-- contract 9; INC-1795). transition_listing_core, two lines' worth of its body (over 10 KB, so changed in the live definition, rule 30, pinned
-- by md5 before and after):
--   (a) a staff removal of a held ad writes a person's refusal, as the move to rejected does, and reaches the ladder line: the stop of its seller
--       ends by that decision; the ad stays kept, and record_held is not touched.
--   (b) the ladder line runs only in a call that itself wrote a person's verdict that releases, refuses or removes the ad: never on an owner's
--       close and reopen, never on a staff edit, never on a staff hold.
-- e2e-areas: admin-screening

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101090300') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 5: the mark 20270101090300 (file 4) must be applied first';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM '47b1d4fbd8e95dfe07721044da4c62a2' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 5: transition_listing_core is not the body this file was written over';
  END IF;
END
$precheck$;

DO $insert$
DECLARE
  v_def   text := replace(pg_get_functiondef('public.transition_listing_core(uuid,text)'::regprocedure), chr(13), '');
  v_pairs text[] := ARRAY[
    ARRAY['                        OR (v_row.status = ''rejected'' AND p_new_status = ''active'')) THEN'
        || chr(10) || '    v_answer := public.screening_person_verdict(''listing'', p_listing_id, public.screening_status_decision(p_new_status), v_uid);',
      '                        OR (v_row.status = ''rejected'' AND p_new_status = ''active'')'
        || chr(10) || '                        -- cursor-stage3-set1 (contract 9): a staff removal of a held ad is a person''s refusal of it'
        || chr(10) || '                        OR (v_row.status = ''held'' AND p_new_status = ''removed'')) THEN'
        || chr(10) || '    v_answer := public.screening_person_verdict(''listing'', p_listing_id,'
        || chr(10) || '      CASE WHEN p_new_status = ''removed'' THEN ''refuse'' ELSE public.screening_status_decision(p_new_status) END, v_uid);'],
    ARRAY['  -- cursor-stage3-sec1 (contract 5): a staff move that makes the ad live again lifts its severe strike''s stop, when the caller'
        || chr(10) || '  -- holds the standing permission (standing_apply judges that)'
        || chr(10) || '  IF NOT v_service AND p_new_status IN (''active'', ''reduced'', ''rejected'')',
      '  -- cursor-stage3-set1 (contract 9): the ladder line runs only in a call that itself wrote a person''s verdict that releases, refuses or'
        || chr(10) || '  -- removes the ad (never an owner''s close and reopen, never a staff edit, never a hold): standing_apply reads that verdict and lifts the'
        || chr(10) || '  -- ad''s severe strike'
        || chr(10) || '  IF NOT v_service AND v_answer IS NOT NULL AND p_new_status IN (''active'', ''reduced'', ''rejected'', ''removed'')']
  ];
  v_i     integer;
BEGIN
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 5: the part % to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
END
$insert$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback; the scratch market decides)
--   (a) a held severe ad removed by staff leaves a person's refusal on record; its seller, stopped before, is not stopped after; the ad is kept.
--   (b) an ad whose severe strike has no decision of a person, restored, passed by a judge, edited by staff and closed and reopened by its
--       owner, leaves its seller stopped.
--   (c) a staff hold from review lifts no stop; the release of that held ad does.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_held   uuid := gen_random_uuid();
  v_old    uuid := gen_random_uuid();
  v_rev    uuid := gen_random_uuid();
  v_staff  text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_got    text;
  v_ans    jsonb;
BEGIN
  IF has_function_privilege('anon', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure)
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid,text)'::regprocedure), chr(13), ''))
        IS DISTINCT FROM '1230229aa648c816cf9b23fd80d8e78a' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof: the grants, flags or body of transition_listing_core differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-set1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_m, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_m, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_m, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 1, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d
     WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL
    ON CONFLICT (dial, country_code) DO UPDATE SET value = EXCLUDED.value;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- a held severe ad, a removed ad and an ad in review, each of its own seller with a severe strike no person has decided
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    SELECT x.id, x.seller, v_cat, v_city, v_tag || ' ' || x.status, 'A scratch description of the proof ad', v_code, x.status, x.screening::jsonb, 'fixed', 100, v_cur
      FROM (VALUES (v_held, v_a, 'held', '{"severe": true}'), (v_old, v_b, 'removed', '{}'), (v_rev, v_m, 'screening', '{}')) x (id, seller, status, screening);
    INSERT INTO public.listing_locations (listing_id, location_id, position)
    SELECT u, v_city, 1 FROM unnest(ARRAY[v_held, v_old, v_rev]) u;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('listing', v_held, v_held, 'second', public.screening_fingerprint('listing', v_held), 'hold',
            '[{"code": "child_safety", "box": "description", "evidence": ""}]'::jsonb, 'e2e-mig');
    PERFORM public.standing_apply(v_a, 'posting', 'listing', v_held, 'child_safety');
    PERFORM public.standing_apply(v_b, 'posting', 'listing', v_old, 'child_safety');
    PERFORM public.standing_apply(v_m, 'posting', 'listing', v_rev, 'child_safety');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ads', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ads' AND (r.name, p.action) IN (('listings', 'review'), ('listings', 'enforce'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-ads';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    -- (a) the removal of the held ad
    v_got := public.message_frozen(v_a)::text;
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || coalesce(public.admin_move_listing_core(v_held, 'removed', 'rules') ->> 'status', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.message_frozen(v_a)::text
             || ' ' || (SELECT v.pass || ':' || v.decision || ':' || (v.reviewer = v_s)::text FROM public.screening_verdicts v
                         WHERE v.item_kind = 'listing' AND v.item_id = v_held ORDER BY v.created_at DESC, v.id DESC LIMIT 1)
             || ' ' || (SELECT (s.lifted_at IS NOT NULL AND s.overturned_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_held)
             || ' ' || (SELECT l.status || ':' || (l.deleted_at IS NULL)::text FROM public.listings l WHERE l.id = v_held);
    IF v_got IS DISTINCT FROM 'true removed false person:refuse:true true removed:true' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof (a): %', v_got;
    END IF;
    -- (b) restored, passed by a judge, edited by staff, closed and reopened by its owner
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := coalesce(public.admin_move_listing_core(v_old, 'screening', 'removed_in_error') ->> 'status', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version)
    VALUES ('listing', v_old, v_old, 'second', public.screening_fingerprint('listing', v_old), 'pass', '[]'::jsonb, 'e2e-mig');
    v_got := v_got || ' ' || coalesce(public.transition_listing_core(v_old, 'active') ->> 'status', 'refused');
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_edit_listing_core(v_old, jsonb_build_object('title', v_tag || ' edited'), 'rules');
    v_got := v_got || ' ' || coalesce(v_ans ->> 'status', v_ans::text);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || coalesce(public.transition_listing_core(v_old, 'closed') ->> 'status', 'refused');
    v_got := v_got || ' ' || coalesce(public.transition_listing_core(v_old, 'active') ->> 'status', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.message_frozen(v_b)::text
             || ' ' || (SELECT (s.lifted_at IS NULL AND s.overturned_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_old);
    IF v_got IS DISTINCT FROM 'screening active active closed active true true' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof (b): %', v_got;
    END IF;
    -- (c) a staff hold lifts nothing; the release does
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := coalesce(public.transition_listing_core(v_rev, 'held') ->> 'status', 'refused') || ' ' || public.message_frozen(v_m)::text;
    v_got := v_got || ' ' || coalesce(public.transition_listing_core(v_rev, 'active') ->> 'status', 'refused');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.message_frozen(v_m)::text;
    IF v_got IS DISTINCT FROM 'held true active false' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof (c): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-set1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-set1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 5 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101090400') ON CONFLICT DO NOTHING;
