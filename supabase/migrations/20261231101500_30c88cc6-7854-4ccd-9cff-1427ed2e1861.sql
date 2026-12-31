-- e2e-areas: messages, admin-screening, admin-listings, my-listings
-- cursor-stage3-sec1, file 1 (docs/governance/briefs/cursor-stage3-sec1.md, contracts 5 and 7): A STRIKE'S LIFT AND A LIMIT
-- UNTIL ITS CASE CLOSES.
--   1. standing_strikes.lifted_at: when a staff decision lifted a severe strike's stop (the strike itself is never overturned,
--      DEC-447). Set only on a severe strike.
--   2. standing_limits.case_id: the staff case a limit runs until (file 3 writes it; standing_limit_live, file 2, reads it).
--   3. Existing rows: every severe strike whose item is gone, or is no longer held by a hold nobody decided, is lifted at this
--      file's apply time, so nobody is stopped by history.
-- Chained after the mark 20261230200100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230200100') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 1: the mark 20261230200100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130000') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 1: this file is already applied (mark 20261231130000)';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public'
              AND (c.table_name, c.column_name) IN (('standing_strikes', 'lifted_at'), ('standing_limits', 'case_id'))) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 1: a column this file adds already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the columns
ALTER TABLE public.standing_strikes
  ADD COLUMN lifted_at timestamptz NULL,
  ADD CONSTRAINT standing_strikes_lift_severe CHECK (lifted_at IS NULL OR severe);
COMMENT ON COLUMN public.standing_strikes.lifted_at IS
  'cursor-stage3-sec1 (contract 5): when a staff decision lifted a severe strike''s stop; the strike is never overturned (DEC-447).';
ALTER TABLE public.standing_limits
  ADD COLUMN case_id uuid NULL REFERENCES public.staff_cases (id) ON DELETE SET NULL;
COMMENT ON COLUMN public.standing_limits.case_id IS
  'cursor-stage3-sec1 (contract 7): the staff case this limit runs until; while the case is open the limit holds (standing_limit_live).';
CREATE INDEX standing_limits_case_idx ON public.standing_limits (case_id) WHERE case_id IS NOT NULL;

-- ------------------------------------------------------------ 2. the existing rows
-- A severe strike still held: its ad held with the severe mark, its message hidden by a judge's hold, or its question's part
-- hidden by one. Every other severe strike is lifted now.
CREATE TEMPORARY VIEW sec1_lift_due AS
SELECT s.id
  FROM public.standing_strikes s
 WHERE s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL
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
     ELSE false END;

DO $lift$
DECLARE
  v_lifted integer;
  v_kept   integer;
BEGIN
  UPDATE public.standing_strikes s SET lifted_at = now() WHERE s.id IN (SELECT d.id FROM pg_temp.sec1_lift_due d);
  GET DIAGNOSTICS v_lifted = ROW_COUNT;
  SELECT count(*) INTO v_kept FROM public.standing_strikes s WHERE s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL;
  RAISE NOTICE 'cursor-stage3-sec1 file 1: % severe strikes lifted as history, % still held', v_lifted, v_kept;
END
$lift$;

-- ------------------------------------------------------------ 3. proofs (scratch rows only, under a sentinel rollback)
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
  v_gone   uuid := gen_random_uuid();
  v_lifted integer;
  v_kept   integer;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 1 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 1 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, screening, price_mode, price_amount, price_currency)
    VALUES (v_held, v_a, v_cat, v_city, v_tag || ' held', 'scratch description', v_code, 'held', '{"severe": true}'::jsonb, 'fixed', 100, v_cur);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code)
    VALUES (v_a, 'posting', 'listing', v_held, 'child_safety', true, 1, v_code),
           (v_a, 'messaging', 'message', v_gone, 'child_safety', true, 1, v_code),
           (v_b, 'messaging', 'message', gen_random_uuid(), 'spam', false, 1, v_code);
    SELECT count(*) INTO v_lifted FROM pg_temp.sec1_lift_due d JOIN public.standing_strikes s ON s.id = d.id WHERE s.person_id IN (v_a, v_b);
    UPDATE public.standing_strikes s SET lifted_at = now() WHERE s.person_id IN (v_a, v_b) AND s.id IN (SELECT d.id FROM pg_temp.sec1_lift_due d)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = s.person_id AND u.email LIKE 'e2e-mig-%');
    SELECT count(*) INTO v_kept FROM public.standing_strikes s WHERE s.person_id IN (v_a, v_b) AND s.severe AND s.lifted_at IS NULL;
    v_got := v_lifted || ' ' || v_kept;
    v_got := v_got || ' ' || (SELECT (s.lifted_at IS NOT NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_gone);
    v_got := v_got || ' ' || (SELECT (s.lifted_at IS NULL)::text FROM public.standing_strikes s WHERE s.item_id = v_held);
    IF v_got IS DISTINCT FROM '1 1 true true' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 1 proof (existing rows): %', v_got; END IF;
    BEGIN
      UPDATE public.standing_strikes s SET lifted_at = now()
       WHERE s.person_id = v_b AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
      RAISE EXCEPTION 'cursor-stage3-sec1 file 1 proof: a strike that is not severe was lifted';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 1 proof: a scratch row survived';
  END IF;
END
$proof$;

DROP VIEW pg_temp.sec1_lift_due;

INSERT INTO public.migration_marks (version) VALUES ('20261231130000') ON CONFLICT DO NOTHING;
