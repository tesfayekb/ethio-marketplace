-- Cursor stage 2, pull request T, part 1, file 2 of 2 - THE GATE ASKS THE HOLD'S OWN MARK, AND THE DIALS TABLE KEEPS ITS SWITCH ROWS (brief
-- docs/governance/briefs/cursor-stage2-t1.md, Parts B and C; INC-1484, INC-1485).
--   1. screening_posting_gate, redeclared whole (md5 before 41208f32527d4835105e83391c22c560, after c19146dd3efd6a239655c3776bfbc524), generated from its last declaration
--      (20261204060200) with ONE change: its test of a held ad also asks coalesce(l.screening->>'severe','false') = 'true'. The pipeline's hold
--      carries the mark and stops posting while the market's switch is on; an ad a reviewer parked by hand from review carries none and
--      stops nothing. Its comment (here and in the catalog) says so.
--   2. screening_dials_limits, redeclared whole (md5 before 8f29eb6eb89ef2a71f8463fbfaf7370b, after 09f2794ecfa8267420677598a2d8f261), generated from its last
--      declaration (20261203150000) with TWO added sentences, for INSERT and UPDATE, after the UPDATE block's own checks and before the
--      market block: switchIsSealed (a switch row is sealed: NEW.is_switch AND NOT NEW.sealed) and siteSwitchStaysOff (the site's own
--      switch row holds 0: NEW.is_switch AND NEW.country_code IS NULL AND NEW.value <> 0). A market's switch changes through its own doors.
--   3. admin_seal_screening_dial, redeclared whole (md5 before 3ee68bf37a98a899f724a923c3cee479, after 128fe824edffcd276bc278cae89dd923), generated from its last
--      declaration (20261204060800) with ONE change: after unknownDial and before alreadySealed, a row that is a switch refuses
--      switchByItsDoors. (The dial door admin_set_screening_dial already says so; the manifest's line for this door gains the code.)
-- The pre-check refuses to apply this file when a row of screening_dials already breaks either new sentence: a database that holds one is
-- not made worse, and a human reads it first. (That predicate is read, not proved, in this file: a proof of it would need a row the trigger
-- no longer lets be written.) No other function changes. Chained after file 1's mark 20261205060000; its own mark is the last line.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
DECLARE
  v_fn  text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261205060000') THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 2: file 1''s mark 20261205060000 must be applied first';
  END IF;
  FOR v_fn, v_md5 IN VALUES
    ('public.screening_posting_gate(uuid)', '41208f32527d4835105e83391c22c560'),
    ('public.screening_dials_limits()', '8f29eb6eb89ef2a71f8463fbfaf7370b'),
    ('public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)', '3ee68bf37a98a899f724a923c3cee479')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure(v_fn)) IS DISTINCT FROM v_md5 THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2: % is not the body this file redeclares', v_fn;
    END IF;
  END LOOP;
  -- a row that already breaks either new sentence: a switch row that is not sealed, or the site's switch row holding anything but 0
  IF EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.is_switch AND (NOT d.sealed OR (d.country_code IS NULL AND d.value <> 0))) THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 2: a switch row of screening_dials breaks switchIsSealed or siteSwitchStaysOff; read it before this file applies';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the posting gate, whole
CREATE OR REPLACE FUNCTION public.screening_posting_gate(p_seller uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF p_seller IS NULL THEN
    PERFORM public.door_refuse('badValue', 'seller');
  END IF;
  -- Stage 2 (T1) — the pipeline's hold is an ad held with the severe mark: a person decides it; while one is open in a market that decides
  -- automatically the seller posts nothing. An ad a reviewer parked by hand from review carries no mark and stops no posting.
  IF EXISTS (SELECT 1 FROM public.listings l
              WHERE l.seller_id = p_seller AND l.status = 'held'
                AND coalesce(l.screening->>'severe','false') = 'true'
                AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0) THEN
    PERFORM public.door_refuse('postingHeld');
  END IF;
END
$function$;
COMMENT ON FUNCTION public.screening_posting_gate(uuid) IS
  'Cursor stage 2 T1: refuses postingHeld while the seller has an ad held with the severe mark (the pipeline''s hold) in a market whose switch is on. A hold placed by hand from review carries no mark and stops no posting. Reads only. Asked at every posting door after its own gate. Service role only.';
REVOKE ALL ON FUNCTION public.screening_posting_gate(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_posting_gate(uuid) TO service_role;

-- ------------------------------------------------------------ 2. the dials trigger, whole
-- The dials stay inside their hard limits: the key and the switch never change; a sealed row's limits never move; the site's row is never
-- deleted; a market's limits stay inside the site's; an unsealed row's limits are set once, in the change that seals it; a switch row is
-- sealed, and the site's own switch row holds 0 (Stage 2, T1).
CREATE OR REPLACE FUNCTION public.screening_dials_limits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
DECLARE
  v_site record;
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.country_code IS NULL THEN RAISE EXCEPTION 'siteDialIsFixed'; END IF;
    RETURN OLD;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    IF NEW.dial IS DISTINCT FROM OLD.dial OR NEW.country_code IS DISTINCT FROM OLD.country_code
       OR NEW.is_switch IS DISTINCT FROM OLD.is_switch THEN
      RAISE EXCEPTION 'dialKeyIsFixed';
    END IF;
    IF OLD.sealed AND NOT NEW.sealed THEN RAISE EXCEPTION 'sealIsOneWay'; END IF;
    IF (NEW.floor IS DISTINCT FROM OLD.floor OR NEW.ceiling IS DISTINCT FROM OLD.ceiling)
       AND NOT (NOT OLD.sealed AND NEW.sealed) THEN
      RAISE EXCEPTION 'limitsAreSealed';
    END IF;
  END IF;
  -- Stage 2 (T1) — a switch row is sealed, and the site's own switch row holds 0: a market's switch changes through its own doors alone.
  IF NEW.is_switch AND NOT NEW.sealed THEN RAISE EXCEPTION 'switchIsSealed'; END IF;
  IF NEW.is_switch AND NEW.country_code IS NULL AND NEW.value <> 0 THEN RAISE EXCEPTION 'siteSwitchStaysOff'; END IF;
  IF NEW.country_code IS NOT NULL THEN
    SELECT * INTO v_site FROM public.screening_dials s WHERE s.dial = NEW.dial AND s.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'siteDialRequired'; END IF;
    IF NEW.is_switch IS DISTINCT FROM v_site.is_switch OR NEW.floor < v_site.floor OR NEW.ceiling > v_site.ceiling THEN
      RAISE EXCEPTION 'marketLimitsOutsideSite';
    END IF;
  ELSIF TG_OP = 'UPDATE' AND (NEW.floor IS DISTINCT FROM OLD.floor OR NEW.ceiling IS DISTINCT FROM OLD.ceiling) THEN
    IF EXISTS (SELECT 1 FROM public.screening_dials m
                WHERE m.dial = NEW.dial AND m.country_code IS NOT NULL AND (m.floor < NEW.floor OR m.ceiling > NEW.ceiling)) THEN
      RAISE EXCEPTION 'marketLimitsOutsideSite';
    END IF;
  END IF;
  RETURN NEW;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_dials_limits() FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------ 3. the seal door, whole
CREATE OR REPLACE FUNCTION public.admin_seal_screening_dial(p_dial text, p_value numeric, p_floor numeric, p_ceiling numeric, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_site   public.screening_dials%ROWTYPE;
BEGIN
  -- Stage 2 (A4), Part B: a site row's value and limits, set once, in the change that seals it. Nothing of it is audited but the fact.
  PERFORM public.door_context('staff', 'screening', 'dials', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  SELECT * INTO v_site FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownDial'); END IF;
  -- Stage 2 (T1) — a switch row is its own doors' alone: opened by admin_open_screening_market, closed by admin_stop_screening.
  IF v_site.is_switch THEN PERFORM public.door_refuse('switchByItsDoors'); END IF;
  IF v_site.sealed THEN PERFORM public.door_refuse('alreadySealed'); END IF;
  IF p_value IS NULL OR p_floor IS NULL OR p_ceiling IS NULL OR NOT (p_floor <= p_value AND p_value <= p_ceiling)
     OR (v_site.is_switch AND (p_floor < 0 OR p_ceiling > 1 OR p_value NOT IN (0, 1)))
     OR (public.screening_dial_private(p_dial) AND (p_floor < 0 OR p_ceiling > 1))
     OR EXISTS (SELECT 1 FROM public.screening_dials m
                 WHERE m.dial = p_dial AND m.country_code IS NOT NULL AND (m.floor < p_floor OR m.ceiling > p_ceiling)) THEN
    PERFORM public.door_refuse('badValue', 'limits');
  END IF;
  UPDATE public.screening_dials d SET value = p_value, floor = p_floor, ceiling = p_ceiling, sealed = true WHERE d.id = v_site.id;
  PERFORM public.log_audit('screening.dial_seal', 'screening_dials', v_site.id::text, jsonb_build_object('dial', p_dial, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'dial', p_dial);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_seal_screening_dial', 'staff_config', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) catalog facts of the three functions (definer, VOLATILE, search_path public, return types, the grants as they stand), each body's md5,
--       and the gate's catalog comment.
--   (b) the gate: a seller with an ad held with the mark is refused postingHeld by the gate and at publish, copy and pin (nothing written);
--       a seller whose held ad carries no mark, one whose mark is false, and a seller with no held ad are answered alike; the same marked
--       seller with the market's switch off is answered as the control.
--   (c) the table's law, on scratch dials: an unsealed switch row, at INSERT for the site and for a market, answers switchIsSealed; a site
--       switch row at 1, at INSERT and at UPDATE, answers siteSwitchStaysOff; an unseal answers sealIsOneWay as before; none of them leaves a
--       row changed. Controls: a market's switch row set to 1, to 0 and to 1, a sealed switch row inserted at 0 for the site and at 1 for a
--       market, and a plain unsealed dial inserted. The seal door: unknownDial first, then switchByItsDoors for a sealed switch row (the old
--       answer was alreadySealed) with nothing written and no audit row, alreadySealed for a sealed plain dial, and a plain unsealed dial
--       sealed.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_r0      text;
  v_lang    text := public.language_code('base');
  -- the sellers: a (marked hold), b (control, none held), c (hold with no mark), d (hold with the mark false)
  v_s       uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_draft   uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_live    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_held    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_all     uuid[];
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_dial    text;
  v_sw      text := 'e2e_mig_s2t1.sw_' || substr(v_hex, 1, 8);
  v_sw2     text := 'e2e_mig_s2t1.sx_' || substr(v_hex, 1, 8);
  v_sw3     text := 'e2e_mig_s2t1.sy_' || substr(v_hex, 1, 8);
  v_sw4     text := 'e2e_mig_s2t1.sz_' || substr(v_hex, 1, 8);
  v_sw5     text := 'e2e_mig_s2t1.sv_' || substr(v_hex, 1, 8);
  v_pl      text := 'e2e_mig_s2t1.pl_' || substr(v_hex, 1, 8);
  v_pl2     text := 'e2e_mig_s2t1.pm_' || substr(v_hex, 1, 8);
  v_case    record;
  v_ans     jsonb;
  v_sig     text;
  v_want    text;
  v_got     text;
  v_before  text;
  v_n       bigint;
  v_msg     text;
  v_fn      text;
  v_md5     text;
BEGIN
  -- (a)
  FOR v_fn, v_md5 IN VALUES
    ('public.screening_posting_gate(uuid)', 'c19146dd3efd6a239655c3776bfbc524'),
    ('public.screening_dials_limits()', '09f2794ecfa8267420677598a2d8f261'),
    ('public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)', '128fe824edffcd276bc278cae89dd923')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_md5
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}'
                 AND p.prorettype = (CASE WHEN v_fn LIKE '%gate%' THEN 'void' WHEN v_fn LIKE '%limits%' THEN 'trigger' ELSE 'jsonb' END)::regtype
                 FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       -- the door is open to the browser's role; the gate and the trigger function are not
       OR (v_fn LIKE '%seal%') IS DISTINCT FROM has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (a): % is not the body this file names, or its flags or grants differ', v_fn;
    END IF;
  END LOOP;
  IF NOT has_function_privilege('service_role', 'public.screening_posting_gate(uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)'::regprocedure, 'EXECUTE')
     OR obj_description('public.screening_posting_gate(uuid)'::regprocedure, 'pg_proc') NOT LIKE 'Cursor stage 2 T1: refuses postingHeld while the seller has an ad held with the severe mark%'
     OR NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgname = 'screening_dials_limits' AND t.tgrelid = 'public.screening_dials'::regclass
                      AND t.tgfoid = 'public.screening_dials_limits()'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (a): the service role''s grants, the gate''s comment or the trigger''s binding differ';
  END IF;

  v_tag := 'e2e-mig-s2t1b-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_all := v_draft || v_live || v_held;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_s) u;
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(v_s) u WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, d, 1000 FROM unnest(v_s) u, unnest(ARRAY['post', 'revise', 'draft']) d;
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id = ANY (v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the sellers' names, as the judge asks them of a person
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id = ANY (v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;

    -- the ads: each seller's draft and live ad; the held ads of a (the mark), c (none) and d (the mark false)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT v_draft[i], v_s[i], v_cat, v_city, v_tag || ' draft ' || i, 'scratch description of the draft ' || i, v_code, 'draft', 'fixed', 100, v_cur
      FROM generate_series(1, 4) i;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_live[i], v_s[i], v_cat, v_city, v_tag || ' live ' || i, 'scratch description of the live ad ' || i, v_code, 'active', now(), now(),
           now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 4) i;
    INSERT INTO public.listing_locations (listing_id, location_id, position) SELECT l, v_city, 1 FROM unnest(v_live) l;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency, screening)
    SELECT v_held[t.k], v_s[t.seller], v_cat, v_city, v_tag || ' held ' || t.k, 'scratch description of the held ad ' || t.k, v_code, 'held', 'fixed', 100, v_cur, t.mark::jsonb
      FROM (VALUES (1, 1, '{"severe": true}'), (2, 3, NULL), (3, 4, '{"severe": false}')) AS t(k, seller, mark);

    -- the proof's own helpers (rolled back with the rest)
    -- a posting door's answer as a signature; 1 publishes the draft, 2 copies the live ad, 3 pins the draft
    CREATE FUNCTION pg_temp.s2t1b_door(p_n integer, p_i integer) RETURNS text LANGUAGE plpgsql AS $door$
    DECLARE
      v_answer jsonb;
    BEGIN
      PERFORM set_config('request.jwt.claims', json_build_object('sub', current_setting('s2t1b.sellers')::jsonb ->> (p_i - 1), 'role', 'authenticated')::text, true);
      v_answer := CASE p_n
        WHEN 1 THEN public.publish_listing((current_setting('s2t1b.draft')::jsonb ->> (p_i - 1))::uuid, NULL, NULL)
        WHEN 2 THEN public.copy_my_listing((current_setting('s2t1b.live')::jsonb ->> (p_i - 1))::uuid)
        ELSE public.set_listing_pin((current_setting('s2t1b.draft')::jsonb ->> (p_i - 1))::uuid, 9.03, 38.74, 'exact') END;
      RETURN concat_ws('|', v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
    END
    $door$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1b_door(integer, integer) FROM PUBLIC;
    -- the gate called as the service role: its refusal's text, or 'ok'
    CREATE FUNCTION pg_temp.s2t1b_gate(p_i integer) RETURNS text LANGUAGE plpgsql AS $gate$
    BEGIN
      PERFORM set_config('request.jwt.claims', '{}', true);
      PERFORM public.screening_posting_gate((current_setting('s2t1b.sellers')::jsonb ->> (p_i - 1))::uuid);
      RETURN 'ok';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      RETURN SQLERRM;
    END
    $gate$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1b_gate(integer) FROM PUBLIC;
    -- a statement, answered by its message or 'ok' (a refused statement leaves no trace: its sub-transaction rolls back)
    CREATE FUNCTION pg_temp.s2t1b_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      RETURN SQLERRM;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1b_try(text) FROM PUBLIC;
    -- a door's answer as its code
    CREATE FUNCTION pg_temp.s2t1b_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE WHEN p_json ->> 'ok' = 'true' THEN 'ok' ELSE p_json ->> 'message' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1b_code(jsonb) FROM PUBLIC;
    -- the scratch dials' whole state, and the seal's audit rows
    CREATE FUNCTION pg_temp.s2t1b_dials() RETURNS text LANGUAGE sql AS $dials$
      SELECT coalesce((SELECT md5(string_agg(to_jsonb(d)::text, '|' ORDER BY d.id)) FROM public.screening_dials d WHERE d.dial LIKE 'e2e_mig_s2t1.%'), '') || '#'
             || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.dial_seal')::text
    $dials$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1b_dials() FROM PUBLIC;
    -- the whole state of the sellers' ads, for the refusals
    CREATE FUNCTION pg_temp.s2t1b_snap() RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(l)::text, '|' ORDER BY l.id) FROM public.listings l
                            WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2t1b-%')), '') || '#'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2t1b-%'))::text || '#'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.actor_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2t1b-%'))::text || '#'
                 || (SELECT count(*) FROM public.screening_jobs j WHERE j.listing_id IN
                      (SELECT l.id FROM public.listings l WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2t1b-%')))::text || '#'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2t1b-%'))::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2t1b_snap() FROM PUBLIC;
    PERFORM set_config('s2t1b.sellers', to_jsonb(v_s)::text, true);
    PERFORM set_config('s2t1b.draft', to_jsonb(v_draft)::text, true);
    PERFORM set_config('s2t1b.live', to_jsonb(v_live)::text, true);

    -- (b) the gate. The switch on: the marked seller is refused postingHeld, by the gate and at each posting door, and nothing is written
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    IF pg_temp.s2t1b_gate(1) IS DISTINCT FROM 'postingHeld' THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (b): the gate did not refuse a seller whose ad is held with the mark: %', pg_temp.s2t1b_gate(1);
    END IF;
    FOR v_case IN SELECT * FROM (VALUES (2), (3), (4)) AS t(i)
    LOOP
      IF pg_temp.s2t1b_gate(v_case.i) IS DISTINCT FROM 'ok' THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (b): the gate refused seller %: %', v_case.i, pg_temp.s2t1b_gate(v_case.i);
      END IF;
    END LOOP;
    FOR v_case IN SELECT * FROM (VALUES (1), (2), (3)) AS t(n)
    LOOP
      v_before := pg_temp.s2t1b_snap();
      v_sig := pg_temp.s2t1b_door(v_case.n, 1);
      IF v_sig IS DISTINCT FROM 'false|postingHeld|postingHeld' OR pg_temp.s2t1b_snap() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (b): door % with a marked hold answered % or wrote a row', v_case.n, v_sig;
      END IF;
      -- the control (no ad held), then the unmarked hold and the mark false answer as the control did
      v_want := pg_temp.s2t1b_door(v_case.n, 2);
      IF v_want LIKE '%postingHeld%' OR (v_case.n >= 2 AND v_want NOT LIKE 'true%') THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (b): the control seller''s door % answered %', v_case.n, v_want;
      END IF;
      FOR v_n IN 3..4 LOOP
        v_sig := pg_temp.s2t1b_door(v_case.n, v_n::integer);
        IF v_sig IS DISTINCT FROM v_want THEN
          RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (b): door % for a hold with the mark absent or false answered % (the control answered %)', v_case.n, v_sig, v_want;
        END IF;
      END LOOP;
      -- the marked seller with the market's switch off answers as the control
      UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
      v_sig := pg_temp.s2t1b_door(v_case.n, 1);
      IF v_sig IS DISTINCT FROM v_want OR pg_temp.s2t1b_gate(1) IS DISTINCT FROM 'ok' THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (b): door % with the switch off answered % (the control answered %)', v_case.n, v_sig, v_want;
      END IF;
      UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    END LOOP;

    -- (c) the table's law and the seal door, on scratch dials. The site's switch row for the dial, sealed at 0, and a market's row for it
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES (v_sw, NULL, 0, 0, 1, true, true);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES (v_sw, v_code, 0, 0, 1, true, true);
    v_before := pg_temp.s2t1b_dials();
    FOR v_case IN SELECT * FROM (VALUES
      (1, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, NULL, 0, 0, 1, true, false)', v_sw2),
          'switchIsSealed'),
      (2, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, %L, 0, 0, 1, true, false)', v_sw3, v_code),
          'switchIsSealed'),
      (3, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, NULL, 1, 0, 1, true, true)', v_sw4),
          'siteSwitchStaysOff'),
      (4, format('UPDATE public.screening_dials SET value = 1 WHERE dial = %L AND country_code IS NULL;', v_sw) || ' -- park (DEC-350)',
          'siteSwitchStaysOff'),
      (5, format('UPDATE public.screening_dials SET sealed = false WHERE dial = %L AND country_code = %L', v_sw, v_code),
          'sealIsOneWay'),
      (6, format('UPDATE public.screening_dials SET sealed = false WHERE dial = %L AND country_code IS NULL;', v_sw) || ' -- park (DEC-350)',
          'sealIsOneWay'))
      AS t(n, stmt, want)
    LOOP
      v_got := pg_temp.s2t1b_try(v_case.stmt);
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2t1b_dials() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): table case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;
    -- the controls: a market's switch row to 1, to 0 and to 1; a sealed switch row for the site at 0 and for a market at 1; a plain unsealed dial
    FOR v_case IN SELECT * FROM (VALUES
      (1, format('UPDATE public.screening_dials SET value = 1 WHERE dial = %L AND country_code = %L', v_sw, v_code)),
      (2, format('UPDATE public.screening_dials SET value = 0 WHERE dial = %L AND country_code = %L', v_sw, v_code)),
      (3, format('UPDATE public.screening_dials SET value = 1 WHERE dial = %L AND country_code = %L', v_sw, v_code)),
      (4, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, NULL, 0, 0, 1, true, true)', v_sw5)),
      (5, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, %L, 1, 0, 1, true, true)', v_sw5, v_code)),
      (6, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, NULL, 3, 1, 5, false, false)', v_pl)),
      (7, format('INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES (%L, NULL, 3, 1, 5, false, false)', v_pl2)))
      AS t(n, stmt)
    LOOP
      v_got := pg_temp.s2t1b_try(v_case.stmt);
      IF v_got IS DISTINCT FROM 'ok' THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): table control % answered %', v_case.n, v_got;
      END IF;
    END LOOP;
    IF (SELECT d.value FROM public.screening_dials d WHERE d.dial = v_sw AND d.country_code = v_code) <> 1
       OR (SELECT d.value FROM public.screening_dials d WHERE d.dial = v_sw AND d.country_code IS NULL) <> 0
       OR (SELECT count(*) FROM public.screening_dials d WHERE d.dial = v_sw5) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): a control left a wrong value';
    END IF;
    -- the seal door, as the service role: unknownDial first; a sealed switch row answers switchByItsDoors (the old answer was alreadySealed)
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_before := pg_temp.s2t1b_dials();
    FOR v_case IN SELECT * FROM (VALUES
      (1, format('public.admin_seal_screening_dial(%L, 0, 0, 1, ''why'')', 'e2e_mig_s2t1.none_' || substr(v_hex, 1, 8)), 'unknownDial'),
      (2, format('public.admin_seal_screening_dial(%L, 0, 0, 1, ''why'')', v_sw), 'switchByItsDoors'),
      (3, format('public.admin_seal_screening_dial(%L, 1, 0, 1, ''why'')', v_sw5), 'switchByItsDoors'))
      AS t(n, call, want)
    LOOP
      EXECUTE 'SELECT ' || v_case.call INTO v_ans;
      IF pg_temp.s2t1b_code(v_ans) IS DISTINCT FROM v_case.want OR pg_temp.s2t1b_dials() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): seal case % answered % (wanted %) or wrote a row', v_case.n, v_ans, v_case.want;
      END IF;
    END LOOP;
    -- a plain dial: sealed once, then alreadySealed; a second plain dial is sealed (the controls)
    v_ans := public.admin_seal_screening_dial(v_pl, 3, 1, 5, 'scratch reason');
    IF pg_temp.s2t1b_code(v_ans) IS DISTINCT FROM 'ok'
       OR (SELECT count(*) FROM public.screening_dials d WHERE d.dial = v_pl AND d.sealed AND d.value = 3 AND d.floor = 1 AND d.ceiling = 5) <> 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.dial_seal') <> (right(v_before, length(v_before) - position('#' IN v_before)))::bigint + 1 THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): a plain dial was not sealed, or its audit row is missing: %', v_ans;
    END IF;
    v_before := pg_temp.s2t1b_dials();
    v_ans := public.admin_seal_screening_dial(v_pl, 3, 1, 5, 'scratch reason');
    IF pg_temp.s2t1b_code(v_ans) IS DISTINCT FROM 'alreadySealed' OR pg_temp.s2t1b_dials() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): a sealed plain dial answered % or changed a row', v_ans;
    END IF;
    v_ans := public.admin_seal_screening_dial(v_pl2, 3, 1, 5, 'scratch reason');
    IF pg_temp.s2t1b_code(v_ans) IS DISTINCT FROM 'ok' THEN
      RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof (c): the second plain dial was not sealed: %', v_ans;
    END IF;

    RAISE EXCEPTION 'stage2-t1-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-t1-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code OR dial LIKE 'e2e_mig_s2t1.%')
     OR to_regprocedure('pg_temp.s2t1b_snap()') IS NOT NULL OR to_regprocedure('pg_temp.s2t1b_dials()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-t1 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261205060100') ON CONFLICT DO NOTHING;
