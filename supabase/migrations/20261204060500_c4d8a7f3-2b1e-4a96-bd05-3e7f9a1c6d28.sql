-- Cursor stage 2, pull request A, part 4, file 6 of 8 — THE STAFF WRITERS OF THE SCREENING AREA: THE DIALS, THE POLICY, THE EMERGENCY STOP AND
-- THE MARKET'S SWITCH (brief docs/governance/briefs/cursor-stage2-a4.md, Part B; docs/governance/stage2-spec.md §The admin area).
--   Every writer is class staff, step row (a fresh second factor), with a reason of 1 to 500 characters (noteRequired / noteTooLong, the reviewer
--   door's codes), one audit row in the same transaction, and asks ONE permission of the resource screening. Every refusal the limits trigger or
--   the policy floor would raise is pre-checked and answered as a door code, so no raw exception reaches a caller. An answer carries no value.
--   1. admin_set_screening_dial(dial, country, value, reason) — screening:dials, dial staff_config, audit screening.dial_set.
--   2. admin_seal_screening_dial(dial, value, floor, ceiling, reason) — screening:dials, dial staff_config, audit screening.dial_seal (no number).
--   3. admin_set_screening_policy(code, kind, country, active, reason) — screening:policy, dial staff_config, audit screening.policy_set.
--   4. admin_stop_screening(reason) — screening:stop, dial staff_moderation (DEC-380: the exit is not rationed by the entry's dial), audit
--      screening.stop: ONE statement sets to 0 every switch row that is on, the site's and every market's (screening_dial reads a market's
--      row before the site's, so a stop that wrote the site's row alone would leave an opened market deciding).
--   5. admin_open_screening_market(country, reason) — screening:switch, dial staff_config, audit screening.market_open: the super admin's alone
--      (DEC-561), while every dial row is sealed; the site's own row is never set to 1 by any door.
--   THE PRIVATE-NUMBER LAW: the audit row of a change to a private dial holds no number, old or new; an answer holds none.
-- Chained after the mark 20261204070400; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070400') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 6: the mark 20261204070400 (file 5 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_dial_private(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 6: file 1 of this part must exist';
  END IF;
  IF to_regprocedure('public.admin_set_screening_dial(text,character,numeric,text)') IS NOT NULL
     OR to_regprocedure('public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)') IS NOT NULL
     OR to_regprocedure('public.admin_set_screening_policy(text,text,character,boolean,text)') IS NOT NULL
     OR to_regprocedure('public.admin_stop_screening(text)') IS NOT NULL
     OR to_regprocedure('public.admin_open_screening_market(character,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 6: a function of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. admin_set_screening_dial
CREATE FUNCTION public.admin_set_screening_dial(p_dial text, p_country character, p_value numeric, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_reason text := btrim(coalesce(p_reason, ''));
  v_site   public.screening_dials%ROWTYPE;
  v_row    public.screening_dials%ROWTYPE;
  v_id     uuid;
  v_old    numeric;
BEGIN
  -- Stage 2 (A4), Part B: a dial's value, inside its sealed limits — the site's row (p_country null) or a market's own, which this door
  -- inserts with the site's limits when the market has none. A switch goes on by its own door and off by the stop.
  PERFORM public.door_context('staff', 'screening', 'dials', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  SELECT * INTO v_site FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownDial'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN
    PERFORM public.door_refuse('unknownMarket');
  END IF;
  IF v_site.is_switch THEN PERFORM public.door_refuse('switchByItsDoors'); END IF;
  IF NOT v_site.sealed THEN PERFORM public.door_refuse('dialUnsealed'); END IF;
  IF p_country IS NULL THEN
    v_row := v_site;
  ELSE
    SELECT * INTO v_row FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code = p_country FOR UPDATE;
    IF NOT FOUND THEN v_row := v_site; END IF;
  END IF;
  IF p_value IS NULL OR p_value < v_row.floor OR p_value > v_row.ceiling THEN
    PERFORM public.door_refuse('badValue', 'value');
  END IF;
  IF p_country IS NULL THEN
    v_id := v_site.id;
    v_old := v_site.value;
    UPDATE public.screening_dials d SET value = p_value WHERE d.id = v_id;
  ELSIF EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code = p_country) THEN
    SELECT d.id, d.value INTO v_id, v_old FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code = p_country;
    UPDATE public.screening_dials d SET value = p_value WHERE d.id = v_id;
  ELSE
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES (p_dial, p_country, p_value, v_site.floor, v_site.ceiling, false, true) RETURNING id INTO v_id;
  END IF;
  -- the private-number law: no number, old or new, of a private dial reaches the audit row
  PERFORM public.log_audit('screening.dial_set', 'screening_dials', v_id::text,
    jsonb_strip_nulls(jsonb_build_object('dial', p_dial, 'country', p_country, 'reason', v_reason)
      || CASE WHEN public.screening_dial_private(p_dial) THEN jsonb_build_object('private', true)
              ELSE jsonb_build_object('from', v_old, 'to', p_value) END));
  RETURN jsonb_build_object('ok', true, 'dial', p_dial, 'country', p_country);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_dial', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_screening_dial(text, character, numeric, text) IS
  'Cursor stage 2 A4, Part B: a screening dial''s value for screening:dials, inside its sealed limits; the audit row holds no number of a private dial; the answer holds no value.';
REVOKE ALL ON FUNCTION public.admin_set_screening_dial(text, character, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_dial(text, character, numeric, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. admin_seal_screening_dial
CREATE FUNCTION public.admin_seal_screening_dial(p_dial text, p_value numeric, p_floor numeric, p_ceiling numeric, p_reason text)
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
  IF v_site.sealed THEN PERFORM public.door_refuse('alreadySealed'); END IF;
  IF p_value IS NULL OR p_floor IS NULL OR p_ceiling IS NULL OR NOT (p_floor <= p_value AND p_value <= p_ceiling)
     OR (v_site.is_switch AND (p_floor < 0 OR p_ceiling > 1 OR p_value NOT IN (0, 1)))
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
COMMENT ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) IS
  'Cursor stage 2 A4, Part B: seals a site dial row once — its value and its hard limits — for screening:dials; the audit row and the answer hold no number.';
REVOKE ALL ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_seal_screening_dial(text, numeric, numeric, numeric, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. admin_set_screening_policy
CREATE FUNCTION public.admin_set_screening_policy(p_code text, p_kind text, p_country character, p_active boolean, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_old    public.screening_policy%ROWTYPE;
  v_found  boolean;
BEGIN
  -- Stage 2 (A4), Part B: inserts or changes one policy code (retiring is p_active false). What the policy floor (DEC-455) would raise is
  -- refused here first: provider_block stays a severe, active, every-market code, and an active severe code of every market always remains.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_code IS NULL OR p_code !~ '^[a-z][a-z0-9_]{1,40}$' THEN PERFORM public.door_refuse('badValue', 'code'); END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('severe', 'rule', 'fixable') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_active IS NULL THEN PERFORM public.door_refuse('badValue', 'active'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN
    PERFORM public.door_refuse('unknownMarket');
  END IF;
  SELECT * INTO v_old FROM public.screening_policy p WHERE p.code = p_code FOR UPDATE;
  v_found := FOUND;
  IF p_code = 'provider_block' AND (p_kind <> 'severe' OR NOT p_active OR p_country IS NOT NULL) THEN
    PERFORM public.door_refuse('providerBlockIsSevere');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.kind = 'severe' AND p.active AND p.country_code IS NULL AND p.code <> p_code)
     AND NOT (p_kind = 'severe' AND p_active AND p_country IS NULL) THEN
    PERFORM public.door_refuse('severeCodeRequired');
  END IF;
  IF v_found THEN
    UPDATE public.screening_policy p SET kind = p_kind, country_code = p_country, active = p_active WHERE p.code = p_code;
  ELSE
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES (p_code, p_kind, p_country, p_active);
  END IF;
  PERFORM public.log_audit('screening.policy_set', 'screening_policy', p_code,
    jsonb_build_object('code', p_code, 'reason', v_reason, 'new', jsonb_build_object('kind', p_kind, 'country', p_country, 'active', p_active))
      || CASE WHEN v_found THEN jsonb_build_object('old', jsonb_build_object('kind', v_old.kind, 'country', v_old.country_code, 'active', v_old.active))
              ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'code', p_code);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_policy', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_screening_policy(text, text, character, boolean, text) IS
  'Cursor stage 2 A4, Part B: inserts or changes one policy code for screening:policy; the policy floor''s two refusals are answered as door codes before any write.';
REVOKE ALL ON FUNCTION public.admin_set_screening_policy(text, text, character, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_policy(text, text, character, boolean, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. admin_stop_screening
CREATE FUNCTION public.admin_stop_screening(p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_closed jsonb;
BEGIN
  -- Stage 2 (A4), Part B: the emergency stop. It takes no surface and no market: ONE statement sets to 0 every switch row that is on, the
  -- site's and every market's. Its dial is staff_moderation, not the opening's (DEC-380: the exit is not rationed by the entry).
  PERFORM public.door_context('staff', 'screening', 'stop', 'staff_moderation', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  WITH closed AS (
    UPDATE public.screening_dials d SET value = 0 WHERE d.is_switch AND d.value <> 0 RETURNING d.dial, d.country_code
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object('dial', c.dial, 'country', c.country_code) ORDER BY c.dial, c.country_code NULLS FIRST), '[]'::jsonb)
    INTO v_closed FROM closed c;
  PERFORM public.log_audit('screening.stop', 'screening_dials', 'stop', jsonb_build_object('closed', v_closed, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'closed', jsonb_array_length(v_closed));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_stop_screening', 'staff_moderation', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_stop_screening(text) IS
  'Cursor stage 2 A4, Part B: the emergency stop for screening:stop — one statement zeroes every switch row that is on, the site''s and every market''s; its audit row lists the rows it closed.';
REVOKE ALL ON FUNCTION public.admin_stop_screening(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_stop_screening(text) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. admin_open_screening_market
CREATE FUNCTION public.admin_open_screening_market(p_country character, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
  v_site   public.screening_dials%ROWTYPE;
  v_id     uuid;
  v_value  numeric;
BEGIN
  -- Stage 2 (A4), Part B: a market's switch goes on by this door alone, and only the super admin's hand opens it (DEC-561), whatever a role
  -- is later given; never while a dial row is unsealed (a pass mark nobody has set would let a number of zero decide). The site's own row
  -- is never set to 1 by any door.
  PERFORM public.door_context('staff', 'screening', 'switch', 'staff_config', NULL, 'global');
  IF NOT public.is_super_admin(auth.uid()) THEN PERFORM public.door_refuse('superAdminOnly'); END IF;
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_country IS NULL THEN PERFORM public.door_refuse('badValue', 'country'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN PERFORM public.door_refuse('unknownMarket'); END IF;
  SELECT * INTO v_site FROM public.screening_dials d WHERE d.dial = 'auto_decide.listing' AND d.country_code IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownDial'); END IF;
  IF EXISTS (SELECT 1 FROM public.screening_dials d WHERE NOT d.sealed) THEN PERFORM public.door_refuse('passMarkUnsealed'); END IF;
  SELECT d.id, d.value INTO v_id, v_value FROM public.screening_dials d WHERE d.dial = 'auto_decide.listing' AND d.country_code = p_country FOR UPDATE;
  IF coalesce(v_value, v_site.value) = 1 THEN PERFORM public.door_refuse('alreadyOn'); END IF;
  IF v_id IS NOT NULL THEN
    UPDATE public.screening_dials d SET value = 1 WHERE d.id = v_id;
  ELSE
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', p_country, 1, v_site.floor, v_site.ceiling, true, true) RETURNING id INTO v_id;
  END IF;
  PERFORM public.log_audit('screening.market_open', 'screening_dials', v_id::text, jsonb_build_object('country', p_country, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'country', p_country);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_open_screening_market', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_open_screening_market(character, text) IS
  'Cursor stage 2 A4, Part B: turns a market''s automatic decisions on — the super admin''s alone (DEC-561), while every dial row is sealed; the site''s own row is never set to 1.';
REVOKE ALL ON FUNCTION public.admin_open_screening_market(character, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_open_screening_market(character, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the five writers are definer, VOLATILE, search_path public, executable by authenticated and the service role and by no one else.
--   (b) every refusal of every writer answers its code and writes nothing: the dial rows, the policy rows and the audit rows are as they were
--       (one snapshot before and after); a refusal before the gate (a member, a viewer, a stale second factor) leaves the door's dial count as it
--       was, a door's own refusal counts exactly once. Covered: unknownDial, unknownMarket, switchByItsDoors, dialUnsealed, badValue (value,
--       limits, code, kind, active, country), alreadySealed, providerBlockIsSevere, superAdminOnly (a holder of screening:switch who is not the
--       super admin among them), passMarkUnsealed, alreadyOn, noteRequired, noteTooLong, permissionDenied, P0009.
--   (c) the dials: a value set at the site's row and at a market's (inserted with the site's limits, then changed in place); the answer holds no
--       value; the pass marks sealed with numbers drawn at run time, each sealed once; the audit rows of a private dial hold no number.
--   (d) the policy: a code inserted and retired, with the old and new row in its audit row.
--   (e) the stop with the site's row and two markets' rows planted on: one statement leaves no switch on; its audit row lists the three rows; a
--       second stop closes none.
--   (f) the open door: refused to a holder of screening:switch who is not the super admin and while a dial row is unsealed; the super admin
--       opens a market (a row inserted with the site's limits), cannot open it twice, opens a second; the site's row stays 0.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ', 'XY': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_a       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_v       uuid := gen_random_uuid();
  v_dl      uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_sw      uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_r       uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_users   uuid[];
  v_role_v  uuid;
  v_role_dl uuid;
  v_role_w  uuid;
  v_role_sw uuid;
  v_role_r  uuid;
  v_role_sa uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_site_sw numeric;
  v_n       integer;
  v_r0      text;
  v_fn      text;
  v_json    jsonb;
  v_case    record;
  v_got     text;
  v_before  text;
  v_used    integer;
  v_step    integer;
  v_floor   numeric;
  v_mark    numeric;
  v_ceil    numeric;
  v_mark2   numeric;
BEGIN
  -- (a)
  FOR v_fn IN SELECT unnest(ARRAY['public.admin_set_screening_dial(text,character,numeric,text)',
                                  'public.admin_seal_screening_dial(text,numeric,numeric,numeric,text)',
                                  'public.admin_set_screening_policy(text,text,character,boolean,text)',
                                  'public.admin_stop_screening(text)', 'public.admin_open_screening_market(character,text)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2a4' || '6' || '-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_users := ARRAY[v_a, v_m, v_v, v_dl, v_w, v_sw, v_s, v_r];
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- the staff: a viewer; a viewer who also holds the dials; a holder of all six; a viewer who holds the switch; a holder of listings:review
    -- (not screening); the super admin; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-dl', v_tag) RETURNING id INTO v_role_dl;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_role_w;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sw', v_tag) RETURNING id INTO v_role_sw;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_role_r;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_v, 'screening', 'view'), (v_role_dl, 'screening', 'view'), (v_role_dl, 'screening', 'dials'),
                   (v_role_w, 'screening', 'view'), (v_role_w, 'screening', 'decide'), (v_role_w, 'screening', 'dials'),
                   (v_role_w, 'screening', 'policy'), (v_role_w, 'screening', 'stop'), (v_role_w, 'screening', 'switch'),
                   (v_role_sw, 'screening', 'view'), (v_role_sw, 'screening', 'switch'), (v_role_r, 'listings', 'review'))
           AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_v, v_role_dl, v_role_w, v_role_sw, v_role_r)) <> 12 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof: a permission of the scratch roles is not declared';
    END IF;
    SELECT r.id INTO v_role_sa FROM public.roles r WHERE r.name = 'super_admin';
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_v, v_role_v, 'global'), (v_dl, v_role_dl, 'global'), (v_w, v_role_w, 'global'), (v_sw, v_role_sw, 'global'),
           (v_r, v_role_r, 'global'), (v_s, v_role_sa, 'global');
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id); the holder of all six
    -- has a second session whose factor is thirty minutes old
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_old, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(v_users) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_old, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s2a4_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_as(uuid, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_service() FROM PUBLIC;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.s2a4_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.s2a4_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_code(jsonb) FROM PUBLIC;
    v_floor := round((random() * 0.3)::numeric, 3);
    v_mark := v_floor + 0.2;
    v_ceil := v_mark + 0.3;
    v_mark2 := v_mark + 0.1;
    -- the rows every refusal leaves as they were: the dials, the policy, the audit rows of this area
    CREATE FUNCTION pg_temp.s2a4_snap() RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(d)::text, ',' ORDER BY d.dial, d.country_code NULLS FIRST) FROM public.screening_dials d), '') || '|'
                 || coalesce((SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY p.code) FROM public.screening_policy p), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action LIKE 'screening.%')::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_snap() FROM PUBLIC;
    -- what a person's door has counted against a dial
    CREATE FUNCTION pg_temp.s2a4_used(p_user uuid, p_action text) RETURNS integer LANGUAGE sql AS $used$
      SELECT coalesce(sum(r.count), 0)::integer FROM public.rate_limits r WHERE r.key = p_user::text AND r.action = p_action
    $used$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_used(uuid, text) FROM PUBLIC;

    -- the proof's own dials (the site's rows of the real dials are never written or expected): a limit dial, a switch dial (its site row and the
    -- two scratch markets' rows, off) and a private dial holding pass_mark whose site row is unsealed
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('e2e_mig_s2a46_tries', NULL, 3, 1, 5, false, true),
           ('e2e_mig_s2a46_switch', NULL, 0, 0, 1, true, true), ('e2e_mig_s2a46_switch', v_code, 0, 0, 1, true, true),
           ('e2e_mig_s2a46_switch', v_code2, 0, 0, 1, true, true),
           ('e2e_mig_s2a46_pass_mark', NULL, 0, 0, 1, false, false);
    -- (b) the refusals, one by one (who: m member, v viewer, o holder of all six with a stale second factor, w holder of all six, h holder of the
    -- switch who is not the super admin, s super admin)
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'v', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 2, ''why'')', 'permissionDenied'),
      (2, 'm', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 2, ''why'')', 'permissionDenied'),
      (3, 'o', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 2, ''why'')', 'P0009'),
      (4, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_nope'', NULL, 1, ''why'')', 'unknownDial'),
      (5, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', ''XW'', 2, ''why'')', 'unknownMarket'),
      (6, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_switch'', NULL, 1, ''why'')', 'switchByItsDoors'),
      (7, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_switch'', ''XZ'', 1, ''why'')', 'switchByItsDoors'),
      (8, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_pass_mark'', NULL, 0, ''why'')', 'dialUnsealed'),
      (9, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 9, ''why'')', 'badValue:value'),
      (10, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 0, ''why'')', 'badValue:value'),
      (11, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, NULL, ''why'')', 'badValue:value'),
      (12, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 2, ''  '')', 'noteRequired'),
      (13, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 2, NULL)', 'noteRequired'),
      (14, 'w', 'staff_config', 'public.admin_set_screening_dial(''e2e_mig_s2a46_tries'', NULL, 2, repeat(''x'', 501))', 'noteTooLong'),
      (15, 'v', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', 0.5, 0.1, 0.9, ''why'')', 'permissionDenied'),
      (16, 'o', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', 0.5, 0.1, 0.9, ''why'')', 'P0009'),
      (17, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_nope'', 0.5, 0.1, 0.9, ''why'')', 'unknownDial'),
      (18, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_tries'', 3, 1, 5, ''why'')', 'alreadySealed'),
      (19, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', 0.5, 0.9, 0.1, ''why'')', 'badValue:limits'),
      (20, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', 0.95, 0.1, 0.9, ''why'')', 'badValue:limits'),
      (21, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', NULL, 0.1, 0.9, ''why'')', 'badValue:limits'),
      (22, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', 0.5, 0.1, 0.9, '' '')', 'noteRequired'),
      (23, 'w', 'staff_config', 'public.admin_seal_screening_dial(''e2e_mig_s2a46_pass_mark'', 0.5, 0.1, 0.9, repeat(''x'', 501))', 'noteTooLong'),
      (24, 'v', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''rule'', NULL, true, ''why'')', 'permissionDenied'),
      (25, 'o', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''rule'', NULL, true, ''why'')', 'P0009'),
      (26, 'w', 'staff_config', 'public.admin_set_screening_policy(''BAD!'', ''rule'', NULL, true, ''why'')', 'badValue:code'),
      (27, 'w', 'staff_config', 'public.admin_set_screening_policy(NULL, ''rule'', NULL, true, ''why'')', 'badValue:code'),
      (28, 'w', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''nope'', NULL, true, ''why'')', 'badValue:kind'),
      (29, 'w', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''rule'', NULL, NULL, ''why'')', 'badValue:active'),
      (30, 'w', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''rule'', ''XW'', true, ''why'')', 'unknownMarket'),
      (31, 'w', 'staff_config', 'public.admin_set_screening_policy(''provider_block'', ''severe'', NULL, false, ''why'')', 'providerBlockIsSevere'),
      (32, 'w', 'staff_config', 'public.admin_set_screening_policy(''provider_block'', ''rule'', NULL, true, ''why'')', 'providerBlockIsSevere'),
      (33, 'w', 'staff_config', 'public.admin_set_screening_policy(''provider_block'', ''severe'', ''XZ'', true, ''why'')', 'providerBlockIsSevere'),
      (34, 'w', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''rule'', NULL, true, '' '')', 'noteRequired'),
      (35, 'w', 'staff_config', 'public.admin_set_screening_policy(''e2e_mig_rule'', ''rule'', NULL, true, repeat(''x'', 501))', 'noteTooLong'),
      (36, 'v', 'staff_moderation', 'public.admin_stop_screening(''why'')', 'permissionDenied'),
      (37, 'o', 'staff_moderation', 'public.admin_stop_screening(''why'')', 'P0009'),
      (38, 'w', 'staff_moderation', 'public.admin_stop_screening('' '')', 'noteRequired'),
      (39, 'w', 'staff_moderation', 'public.admin_stop_screening(repeat(''x'', 501))', 'noteTooLong'),
      (40, 'm', 'staff_config', 'public.admin_open_screening_market(''XZ'', ''why'')', 'permissionDenied'),
      (41, 'v', 'staff_config', 'public.admin_open_screening_market(''XZ'', ''why'')', 'permissionDenied'),
      (42, 'w', 'staff_config', 'public.admin_open_screening_market(''XZ'', ''why'')', 'superAdminOnly'),
      (43, 'h', 'staff_config', 'public.admin_open_screening_market(''XZ'', ''why'')', 'superAdminOnly'),
      (44, 's', 'staff_config', 'public.admin_open_screening_market(''XZ'', '' '')', 'noteRequired'),
      (45, 's', 'staff_config', 'public.admin_open_screening_market(''XZ'', repeat(''x'', 501))', 'noteTooLong'),
      (46, 's', 'staff_config', 'public.admin_open_screening_market(NULL, ''why'')', 'badValue:country'),
      (47, 's', 'staff_config', 'public.admin_open_screening_market(''XW'', ''why'')', 'unknownMarket'),
      (48, 's', 'staff_config', 'public.admin_open_screening_market(''XZ'', ''why'')', 'passMarkUnsealed'))
      AS t(n, who, dial, call, want)
    LOOP
      IF v_case.who = 'o' THEN PERFORM pg_temp.s2a4_as(v_w, v_old);
      ELSE
        PERFORM pg_temp.s2a4_as(CASE v_case.who WHEN 'm' THEN v_m WHEN 'v' THEN v_v WHEN 'w' THEN v_w WHEN 'h' THEN v_sw ELSE v_s END);
      END IF;
      v_before := pg_temp.s2a4_snap();
      v_used := pg_temp.s2a4_used((SELECT (current_setting('request.jwt.claims')::jsonb ->> 'sub')::uuid), v_case.dial);
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (b): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
      -- a gate refusal counts nothing; a refusal of the door's own counts once
      v_step := CASE WHEN v_case.want IN ('permissionDenied', 'P0009') THEN 0 ELSE 1 END;
      IF pg_temp.s2a4_used((SELECT (current_setting('request.jwt.claims')::jsonb ->> 'sub')::uuid), v_case.dial) IS DISTINCT FROM v_used + v_step THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (b): case % counted the dial wrongly', v_case.n;
      END IF;
    END LOOP;

    -- (c) the dials
    PERFORM pg_temp.s2a4_as(v_w);
    v_json := public.admin_set_screening_dial('e2e_mig_s2a46_tries', NULL, 4, 'scratch reason');
    IF (SELECT count(*) FROM jsonb_object_keys(v_json)) <> 3 OR NOT (v_json ?& ARRAY['ok', 'dial', 'country'])
       OR (SELECT d.value FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_tries' AND d.country_code IS NULL) <> 4
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.dial_set' AND a.actor_id = v_w
                       AND a.meta ->> 'dial' = 'e2e_mig_s2a46_tries' AND (a.meta ->> 'from')::numeric = 3 AND (a.meta ->> 'to')::numeric = 4
                       AND a.meta ->> 'reason' = 'scratch reason') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): the site row was not set, or its answer or audit row is wrong: %', v_json;
    END IF;
    v_json := public.admin_set_screening_dial('e2e_mig_s2a46_tries', v_code, 2, 'scratch reason');
    IF NOT EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_tries' AND d.country_code = v_code AND d.value = 2 AND d.floor = 1
                                                              AND d.ceiling = 5 AND NOT d.is_switch AND d.sealed) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): the market row was not inserted with the site''s limits';
    END IF;
    v_json := public.admin_set_screening_dial('e2e_mig_s2a46_tries', v_code, 3, 'scratch reason');
    IF (SELECT count(*) FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_tries' AND d.country_code = v_code) <> 1
       OR (SELECT d.value FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_tries' AND d.country_code = v_code) <> 3
       OR (SELECT d.value FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_tries' AND d.country_code IS NULL) <> 4
       OR public.screening_dial('e2e_mig_s2a46_tries', v_code) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): the market row was not changed in place';
    END IF;
    -- the pass marks are sealed once, with numbers drawn at run time
    v_json := public.admin_seal_screening_dial('e2e_mig_s2a46_pass_mark', v_mark, v_floor, v_ceil, 'scratch reason');
    IF (SELECT count(*) FROM jsonb_object_keys(v_json)) <> 2 OR (SELECT count(*) FROM public.screening_dials d
         WHERE d.dial = 'e2e_mig_s2a46_pass_mark' AND d.country_code IS NULL AND d.sealed AND d.value = v_mark AND d.floor = v_floor AND d.ceiling = v_ceil) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): the first pass mark was not sealed as given: %', v_json;
    END IF;
    IF pg_temp.s2a4_code(public.admin_seal_screening_dial('e2e_mig_s2a46_pass_mark', v_mark, v_floor, v_ceil, 'scratch reason')) IS DISTINCT FROM 'alreadySealed' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): a pass mark was sealed twice';
    END IF;
    -- a market's private dial: the audit row holds the fact and no number
    v_json := public.admin_set_screening_dial('e2e_mig_s2a46_pass_mark', v_code, v_mark2, 'scratch reason');
    IF (SELECT d.value FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_pass_mark' AND d.country_code = v_code) <> v_mark2
       OR pg_temp.s2a4_code(public.admin_set_screening_dial('e2e_mig_s2a46_pass_mark', v_code, v_ceil + 0.1, 'scratch reason')) IS DISTINCT FROM 'badValue:value' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): a market''s pass mark was not set inside the sealed limits only';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.dial_set' AND a.meta ->> 'dial' = 'e2e_mig_s2a46_pass_mark'
                      AND (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(a.meta) k) = ARRAY['country', 'dial', 'private', 'reason'])
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.dial_seal' AND a.meta ->> 'dial' = 'e2e_mig_s2a46_pass_mark'
                      AND (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(a.meta) k) = ARRAY['dial', 'reason']) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): the audit rows of a private dial are not number-free';
    END IF;
    IF EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action LIKE 'screening.%' AND a.actor_id IN (v_w, v_s)
                  AND (a.meta::text LIKE '%' || v_mark::text || '%' OR a.meta::text LIKE '%' || v_mark2::text || '%'
                       OR a.meta::text LIKE '%' || v_ceil::text || '%' OR (v_floor > 0 AND a.meta::text LIKE '%' || v_floor::text || '%')) ) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (c): an audit row of this area holds a private number';
    END IF;

    -- (d) the policy
    v_json := public.admin_set_screening_policy('e2e_mig_rule', 'fixable', v_code, true, 'scratch reason');
    PERFORM public.admin_set_screening_policy('e2e_mig_rule', 'fixable', v_code, false, 'scratch reason');
    IF NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_rule' AND p.kind = 'fixable' AND p.country_code = v_code AND NOT p.active)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.policy_set' AND a.entity_id = 'e2e_mig_rule') <> 2
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.policy_set' AND a.entity_id = 'e2e_mig_rule'
                         AND NOT (a.meta ? 'old') AND a.meta -> 'new' ->> 'active' = 'true')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.policy_set' AND a.entity_id = 'e2e_mig_rule'
                         AND a.meta -> 'old' ->> 'active' = 'true' AND a.meta -> 'new' ->> 'active' = 'false') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (d): the policy code was not inserted and retired with its old and new row in the audit: %', v_json;
    END IF;
    PERFORM public.admin_set_screening_policy('e2e_mig_severe', 'severe', NULL, true, 'scratch reason');
    PERFORM public.admin_set_screening_policy('e2e_mig_severe', 'rule', NULL, true, 'scratch reason');
    IF (SELECT p.kind FROM public.screening_policy p WHERE p.code = 'e2e_mig_severe') <> 'rule' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (d): a code''s kind was not changed';
    END IF;

    -- (e) the stop: a scratch switch dial (its site row and two scratch markets' rows) on
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'e2e_mig_s2a46_switch';
    -- the two scratch markets' own rows of the real switch, on (the site's own row is never written here)
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code IN (v_code, v_code2);
    IF (SELECT count(*) FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_switch' AND d.value = 1) <> 3
       OR public.screening_dial('auto_decide.listing', v_code) <> 1 OR public.screening_dial('auto_decide.listing', v_code2) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (e): the planted switch rows are not on';
    END IF;
    PERFORM pg_temp.s2a4_as(v_w);
    v_json := public.admin_stop_screening('scratch reason');
    IF (v_json ->> 'closed')::integer < 5
       OR (SELECT count(*) FROM public.screening_dials d WHERE d.dial = 'e2e_mig_s2a46_switch' AND d.value = 0) <> 3
       OR public.screening_dial('auto_decide.listing', v_code) <> 0 OR public.screening_dial('auto_decide.listing', v_code2) <> 0
       OR (SELECT jsonb_array_length(a.meta -> 'closed') FROM public.audit_log a WHERE a.action = 'screening.stop' AND a.actor_id = v_w)
          <> (v_json ->> 'closed')::integer
       OR (SELECT count(*) FROM public.audit_log a, jsonb_array_elements(a.meta -> 'closed') e
            WHERE a.action = 'screening.stop' AND a.actor_id = v_w AND e ->> 'dial' = 'e2e_mig_s2a46_switch') <> 3
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a, jsonb_array_elements(a.meta -> 'closed') e
                       WHERE a.action = 'screening.stop' AND e ->> 'country' IS NULL AND e ->> 'dial' = 'e2e_mig_s2a46_switch')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a, jsonb_array_elements(a.meta -> 'closed') e
                       WHERE a.action = 'screening.stop' AND e ->> 'country' = v_code AND e ->> 'dial' = 'e2e_mig_s2a46_switch')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a, jsonb_array_elements(a.meta -> 'closed') e
                       WHERE a.action = 'screening.stop' AND e ->> 'country' = v_code2 AND e ->> 'dial' = 'e2e_mig_s2a46_switch') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (e): the stop left a switch on or did not list the rows it closed: %', v_json;
    END IF;
    IF (public.admin_stop_screening('scratch reason') ->> 'closed')::integer <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (e): a second stop closed a row';
    END IF;

    -- (f) the open door: it refuses while any dial row is unsealed, so the site's two pass-mark rows are parked sealed (DEC-350: one statement,
    -- a number drawn at run time, never read back); the site's own switch value is read once and expected to stay as it is
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = v_mark, floor = 0, ceiling = 1, sealed = true WHERE dial IN ('first.pass_mark.new', 'second.pass_mark') AND country_code IS NULL; -- park (DEC-350)
    v_site_sw := public.screening_dial('auto_decide.listing');
    PERFORM pg_temp.s2a4_as(v_s);
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'w', 'public.admin_open_screening_market(''XZ'', ''why'')', 'superAdminOnly'),
      (2, 'h', 'public.admin_open_screening_market(''XZ'', ''why'')', 'superAdminOnly'),
      (3, 's', 'public.admin_open_screening_market(''XW'', ''why'')', 'unknownMarket'))
      AS t(n, who, call, want)
    LOOP
      PERFORM pg_temp.s2a4_as(CASE v_case.who WHEN 'w' THEN v_w WHEN 'h' THEN v_sw ELSE v_s END);
      v_before := pg_temp.s2a4_snap();
      IF pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call)) IS DISTINCT FROM v_case.want OR pg_temp.s2a4_snap() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (f): case % answered wrongly or changed a row', v_case.n;
      END IF;
    END LOOP;
    PERFORM pg_temp.s2a4_as(v_s);
    v_json := public.admin_open_screening_market(v_code, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR public.screening_dial('auto_decide.listing', v_code) <> 1
       OR public.screening_dial('auto_decide.listing') IS DISTINCT FROM v_site_sw
       OR (SELECT count(*) FROM public.screening_dials d WHERE d.dial = 'auto_decide.listing' AND d.country_code = v_code AND d.is_switch AND d.sealed
                                                              AND d.floor = 0 AND d.ceiling = 1) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.market_open' AND a.actor_id = v_s AND a.meta ->> 'country' = v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (f): the super admin did not open the market, or the site''s row moved: %', v_json;
    END IF;
    v_before := pg_temp.s2a4_snap();
    IF pg_temp.s2a4_code(pg_temp.s2a4_call('public.admin_open_screening_market(''XZ'', ''why'')')) IS DISTINCT FROM 'alreadyOn'
       OR pg_temp.s2a4_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (f): a market opened twice';
    END IF;
    -- a market whose row is off (the stop closed XY's): opened in place, no second row
    v_json := public.admin_open_screening_market(v_code2, 'scratch reason');
    IF public.screening_dial('auto_decide.listing', v_code2) <> 1
       OR (SELECT count(*) FROM public.screening_dials d WHERE d.dial = 'auto_decide.listing' AND d.country_code = v_code2) <> 1
       OR public.screening_dial('auto_decide.listing') IS DISTINCT FROM v_site_sw THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof (f): a closed market row was not opened in place';
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2a46-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2) OR dial LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR to_regprocedure('pg_temp.s2a4_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 6 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070500') ON CONFLICT DO NOTHING;
