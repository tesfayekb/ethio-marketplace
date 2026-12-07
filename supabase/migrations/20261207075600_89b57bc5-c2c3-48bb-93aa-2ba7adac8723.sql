-- Cursor stage 2, pull request B, part 2 (second half, first task), file 7 of 9 — THE READINGS' READER AND THE MARK DOOR, WITH THEIR PERMISSION
-- (brief docs/governance/briefs/cursor-stage2-b3.md, Part C; DEC-450, law 16).
--   1. the permission screening:mark: the row born planned and locked (the lane's defaults), made live with requires_step_up true, and given,
--      audited, to every role that holds screening:decide (the form of cursor-stage2-a4 file 1, steps 1 to 3). A database where no role holds the
--      source copies nothing, which is no error. Its two words are locale keys of the app side, not rows.
--   2. admin_screening_readings(p_marked, p_limit, p_offset) (new, STABLE definer): the staff reader of the log's own form (screening:view; the
--      caller's markets): the readings whose mark is null (or, with p_marked, not null), oldest verdict first; total and rows; each row the
--      verdict, the ad, the reason, when the job applied it (null for an unapplied verdict), the mark and who made it; risk only to a holder of
--      screening:dials, the key absent for every other caller.
--   3. admin_mark_reading(p_verdict, p_mark, p_reason) (new, VOLATILE definer): screening:mark with its second factor, the dial staff_moderation,
--      the authority over the ad's market matched; right or wrong, the reason as the decide door's; the verdict must be on the list; a marker
--      never marks a verdict of their own ad; a reading may be marked again (the newest mark stands; every mark has its audit row). It moves no ad.
-- Born closed: each function revokes PUBLIC and anon, then grants signed-in people and the service role (each door gates itself).
-- Chained after 20261207100500; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100500') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: the previous mark 20261207100500 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'mark') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: the permission screening:mark already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
                  WHERE r.name = 'screening' AND p.action = 'decide' AND p.status = 'live') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: the source permission screening:decide is not live';
  END IF;
  IF to_regprocedure('public.admin_screening_readings(boolean,integer,integer)') IS NOT NULL OR to_regprocedure('public.admin_mark_reading(uuid,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: one of the two doors already exists';
  END IF;
  IF to_regclass('public.screening_readings') IS NULL OR NOT EXISTS (SELECT 1 FROM information_schema.columns c
                                                                      WHERE c.table_schema = 'public' AND c.table_name = 'screening_jobs' AND c.column_name = 'applied_verdict_id') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: the readings table and the record of the applied verdict (file 1) must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the permission: born planned and locked, made live, given to the holders of screening:decide
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, 'mark' FROM public.resources r WHERE r.name = 'screening'
ON CONFLICT (resource_id, action) DO NOTHING;

DO $live$
DECLARE
  v_n integer;
BEGIN
  UPDATE public.permissions p
     SET status = 'live', assignable = true, requires_step_up = true
    FROM public.resources r
   WHERE r.id = p.resource_id AND r.name = 'screening' AND p.action = 'mark';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: % row(s) were set live', v_n;
  END IF;
END $live$;

DO $copy$
DECLARE
  v_grant  record;
  v_gone   integer;
  v_added  integer := 0;
  v_audit  integer;
  v_named  text := '';
BEGIN
  FOR v_grant IN
    SELECT rp.role_id, ro.name AS role_name, tp.id AS permission_id
      FROM public.resources sr
      JOIN public.permissions sp ON sp.resource_id = sr.id AND sp.action = 'decide'
      JOIN public.role_permissions rp ON rp.permission_id = sp.id
      JOIN public.roles ro ON ro.id = rp.role_id
      JOIN public.resources tr ON tr.name = 'screening'
      JOIN public.permissions tp ON tp.resource_id = tr.id AND tp.action = 'mark'
     WHERE sr.name = 'screening'
     ORDER BY ro.name
  LOOP
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_grant.role_id, v_grant.permission_id
     WHERE NOT EXISTS (SELECT 1 FROM public.role_permissions x
                        WHERE x.role_id = v_grant.role_id AND x.permission_id = v_grant.permission_id);
    GET DIAGNOSTICS v_gone = ROW_COUNT;
    IF v_gone = 1 THEN
      PERFORM public.log_audit('role.permission_change', 'roles', v_grant.role_id::text,
        jsonb_build_object('role', v_grant.role_name, 'permission', 'screening:mark', 'granted', true,
                           'copied_from', 'screening:decide'));
      v_added := v_added + 1;
      v_named := v_named || CASE WHEN v_named = '' THEN '' ELSE ', ' END || v_grant.role_name;
    END IF;
  END LOOP;
  -- read back, in its own statement: one audit row per copy made here
  SELECT count(*) INTO v_audit FROM public.audit_log a
   WHERE a.action = 'role.permission_change' AND a.entity_type = 'roles' AND a.created_at >= now()
     AND (a.meta ->> 'granted')::boolean IS TRUE AND a.meta ->> 'copied_from' = 'screening:decide'
     AND a.meta ->> 'permission' = 'screening:mark';
  IF v_audit <> v_added THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7: % copy(ies) made but % audit row(s) written', v_added, v_audit;
  END IF;
  RAISE NOTICE 'cursor-stage2-b3 file 7: % copy(ies) with their audit rows read back: %', v_added, v_named;
END $copy$;

-- ------------------------------------------------------------ 2. the reader
CREATE FUNCTION public.admin_screening_readings(p_marked boolean DEFAULT false, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_total  bigint;
  v_rows   jsonb;
BEGIN
  -- Stage 2 (B3), Part C: the list read afterwards (DEC-450): the readings of the ads in the caller's markets, oldest verdict first. The risk
  -- beside a decision is a pass mark's shadow: only a holder of screening:dials reads it (the log's own law).
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_marked IS NULL THEN
    PERFORM public.door_refuse('badValue', 'marked');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  WITH hits AS MATERIALIZED (
    SELECT r.verdict_id, v.created_at
      FROM public.screening_readings r
      JOIN public.screening_verdicts v ON v.id = r.verdict_id
      JOIN public.listings l ON l.id = v.listing_id
     WHERE (r.mark IS NOT NULL) = p_marked AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), page AS (
    SELECT h.verdict_id, h.created_at FROM hits h ORDER BY h.created_at ASC, h.verdict_id ASC LIMIT p_limit OFFSET p_offset
  )
  SELECT (SELECT count(*) FROM hits),
         coalesce((
           SELECT jsonb_agg(
                    jsonb_build_object(
                      'verdict_id', v.id, 'listing_id', l.id, 'title', l.title, 'country', l.home_country_code,
                      'pass', v.pass, 'decision', v.decision, 'codes', v.codes, 'reason', r.reason,
                      'applied_at', aj.applied_at, 'at', v.created_at,
                      'mark', r.mark, 'marked_at', r.marked_at, 'marked_by', r.marked_by)
                    || CASE WHEN v_holder THEN jsonb_build_object('risk', v.risk) ELSE '{}'::jsonb END
                    ORDER BY pg.created_at ASC, pg.verdict_id ASC)
             FROM page pg
             JOIN public.screening_readings r ON r.verdict_id = pg.verdict_id
             JOIN public.screening_verdicts v ON v.id = r.verdict_id
             JOIN public.listings l ON l.id = v.listing_id
             LEFT JOIN LATERAL (SELECT min(j.applied_at) AS applied_at FROM public.screening_jobs j WHERE j.applied_verdict_id = v.id) aj ON true
         ), '[]'::jsonb)
    INTO v_total, v_rows;
  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END $function$;
COMMENT ON FUNCTION public.admin_screening_readings(boolean, integer, integer) IS
  'Cursor stage 2 B3 (Part C): the staff reader of the readings (DEC-450). screening:view; the caller''s markets; the unmarked (or the marked) readings, oldest verdict first, total and rows; risk only to a holder of screening:dials.';
REVOKE ALL ON FUNCTION public.admin_screening_readings(boolean, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_readings(boolean, integer, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the mark door
CREATE FUNCTION public.admin_mark_reading(p_verdict uuid, p_mark text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_scope   character(2);
  v_listing uuid;
  v_seller  uuid;
  v_before  text;
  v_reason  text := btrim(coalesce(p_reason, ''));
BEGIN
  -- Stage 2 (B3), Part C: a person marks a reading right or wrong (DEC-450). screening:mark with its second factor, the dial staff_moderation, the
  -- authority over the ad's market (matched). The first read names the market alone and takes no lock.
  SELECT l.home_country_code INTO v_scope
    FROM public.screening_readings r
    JOIN public.screening_verdicts v ON v.id = r.verdict_id
    JOIN public.listings l ON l.id = v.listing_id
   WHERE r.verdict_id = p_verdict;
  PERFORM public.door_context('staff', 'screening', 'mark', 'staff_moderation', v_scope, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_mark IS NULL OR p_mark NOT IN ('right', 'wrong') THEN PERFORM public.door_refuse('badValue', 'mark'); END IF;
  -- the reading's row is held while its mark changes: two markers of one reading are told apart by the audit rows, the newest mark stands
  SELECT r.mark, l.id, l.seller_id INTO v_before, v_listing, v_seller
    FROM public.screening_readings r
    JOIN public.screening_verdicts v ON v.id = r.verdict_id
    JOIN public.listings l ON l.id = v.listing_id
   WHERE r.verdict_id = p_verdict
     FOR UPDATE OF r;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownReading'); END IF;
  -- DEC-403: a person never marks a verdict of their own ad
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  UPDATE public.screening_readings r SET mark = p_mark, marked_by = v_uid, marked_at = now() WHERE r.verdict_id = p_verdict;
  PERFORM public.log_audit('screening.reading_mark', 'listings', v_listing::text,
    jsonb_build_object('verdict', p_verdict, 'listing', v_listing, 'mark', p_mark, 'was', v_before, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'mark', p_mark);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_mark_reading', 'staff_moderation', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_mark_reading(uuid, text, text) IS
  'Cursor stage 2 B3 (Part C): a person with screening:mark (second factor) marks a reading right or wrong with a reason; the newest mark stands, each mark has its audit row screening.reading_mark; never the verdict of the marker''s own ad; it moves no ad.';
REVOKE ALL ON FUNCTION public.admin_mark_reading(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_mark_reading(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the permission live with its step and its holders; the grants and flags of the two doors.
--   (b) the reader: the unmarked list with its keys; risk to the holder of the dials alone; the marked list; a reader without the permission and
--       the bad values refused; a marked reading leaves the unmarked list; an applied verdict carries when it was applied.
--   (c) the mark door: the refusals (no permission, no second factor, the bad mark, the reason, an unknown reading, the marker's own ad) write
--       nothing; a mark is written with its audit row; a second mark stands over the first with its own audit row; no ad moves.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_u_v     uuid := gen_random_uuid();
  v_r_v     uuid;
  v_u_w     uuid := gen_random_uuid();
  v_r_w     uuid;
  v_u_m     uuid := gen_random_uuid();
  v_r_m     uuid;
  v_u_n     uuid := gen_random_uuid();
  v_r_n     uuid;
  v_fns     text[] := ARRAY['public.admin_screening_readings(boolean,integer,integer)', 'public.admin_mark_reading(uuid,text,text)'];
  v_fn      text;
  v_ad      uuid;
  v_ad2     uuid;
  v_own     uuid;
  v_v1      uuid;
  v_v2      uuid;
  v_v3      uuid;
  v_v4      uuid;
  v_job     uuid;
  v_got     text;
  v_snap    text;
  v_json    jsonb;
  v_row     jsonb;
  v_base_u  integer;
  v_base_m  integer;
  v_applied timestamptz;
BEGIN
  -- (a) the catalog
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
       WHERE r.name = 'screening' AND p.action = 'mark' AND p.status = 'live' AND p.assignable AND p.requires_step_up) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (a): the permission screening:mark is not live with its step';
  END IF;
  IF EXISTS (SELECT 1 FROM public.role_permissions d
               JOIN public.permissions dp ON dp.id = d.permission_id AND dp.action = 'decide'
               JOIN public.resources dr ON dr.id = dp.resource_id AND dr.name = 'screening'
              WHERE NOT EXISTS (SELECT 1 FROM public.role_permissions m
                                  JOIN public.permissions mp ON mp.id = m.permission_id AND mp.action = 'mark'
                                  JOIN public.resources mr ON mr.id = mp.resource_id AND mr.name = 'screening'
                                 WHERE m.role_id = d.role_id)) THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (a): a role that holds screening:decide does not hold screening:mark';
  END IF;

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_screening_readings(boolean,integer,integer)'::regprocedure) <> 's'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_mark_reading(uuid,text,text)'::regprocedure) <> 'v' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (a): a volatility differs';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b37-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u_v, v_tag || '-sv@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_w, v_tag || '-sw@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_m, v_tag || '-sm@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_n, v_tag || '-sn@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_r_w;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-m', v_tag) RETURNING id INTO v_r_m;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-n', v_tag) RETURNING id INTO v_r_n;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'screening', 'view'), (v_r_w, 'screening', 'view'), (v_r_w, 'screening', 'dials'), (v_r_m, 'screening', 'mark'), (v_r_n, 'screening', 'decide')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_r_v, v_r_w, v_r_m, v_r_n)) <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_v, v_r_v, 'global'), (v_u_w, v_r_w, 'global'), (v_u_m, v_r_m, 'global'), (v_u_n, v_r_n, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, a, 1000 FROM unnest(ARRAY[v_u_v, v_u_w, v_u_m, v_u_n]) u, unnest(ARRAY['staff_moderation', 'staff_config']) a;
    -- every staff person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_w, v_u_m, v_u_n]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_w, v_u_m, v_u_n]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_w, v_u_m, v_u_n]) u;

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b3_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b3%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b3_ad(text, text, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_rules text DEFAULT 'scratch-rules') RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', p_rules, now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.b3_verdict(uuid, text, text, interval, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.b3_appeal(uuid, uuid, smallint) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.b3_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN v_state || ':' || v_text;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b3_try(text) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.b3_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    CREATE FUNCTION pg_temp.b3_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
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
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.b3_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b3_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_service() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_code(jsonb) FROM PUBLIC;

    -- one state of the readings and of the mark's audit rows
    CREATE FUNCTION pg_temp.b3_snap() RETURNS text LANGUAGE sql AS $sn$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(r)::text, ',' ORDER BY r.verdict_id) FROM public.screening_readings r), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.reading_mark')::text || '|'
                 || coalesce((SELECT string_agg(l.status, ',' ORDER BY l.id) FROM public.listings l WHERE l.home_country_code = 'XZ'), ''))
    $sn$;
    REVOKE ALL ON FUNCTION pg_temp.b3_snap() FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_totals(p_marked boolean) RETURNS integer LANGUAGE sql AS $tt$
      SELECT (public.admin_screening_readings(p_marked, 1, 0) ->> 'total')::integer
    $tt$;
    REVOKE ALL ON FUNCTION pg_temp.b3_totals(boolean) FROM PUBLIC;
    -- the scratch verdicts are the oldest of all (the list is oldest first, so the first page holds them)
    PERFORM pg_temp.b3_service();
    PERFORM pg_temp.b3_as(v_u_v);
    v_base_u := pg_temp.b3_totals(false);
    v_base_m := pg_temp.b3_totals(true);
    PERFORM pg_temp.b3_service();
    v_ad := pg_temp.b3_ad('one', 'active', v_seller);
    v_ad2 := pg_temp.b3_ad('two', 'rejected', v_other);
    v_own := pg_temp.b3_ad('own', 'active', v_u_m);
    v_v1 := pg_temp.b3_verdict(v_ad, 'first', 'pass', interval '3000 days');
    v_v2 := pg_temp.b3_verdict(v_ad2, 'first', 'refuse', interval '2999 days');
    v_v3 := pg_temp.b3_verdict(v_own, 'first', 'pass', interval '2998 days');
    v_v4 := pg_temp.b3_verdict(v_ad, 'second', 'pass', interval '2997 days');
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_v1, 'sample'), (v_v2, 'refusal'), (v_v3, 'sample');
    -- an applied verdict carries when its job applied it
    v_job := public.screening_enqueue('listing', v_ad);
    v_applied := now() - interval '5 days';
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied', lease_until = NULL, applied_verdict_id = v_v1, applied_at = v_applied WHERE id = v_job;

    -- (b) the reader
    PERFORM pg_temp.b3_as(v_u_v);
    IF pg_temp.b3_totals(false) <> v_base_u + 3 OR pg_temp.b3_totals(true) <> v_base_m THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): the unmarked total is not the three planted readings';
    END IF;
    v_json := public.admin_screening_readings(false, 3, 0);
    IF jsonb_array_length(v_json -> 'rows') <> 3
       OR (SELECT string_agg(e ->> 'verdict_id', ',' ORDER BY o) FROM jsonb_array_elements(v_json -> 'rows') WITH ORDINALITY AS t(e, o))
          IS DISTINCT FROM v_v1::text || ',' || v_v2::text || ',' || v_v3::text THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): the first page is not the planted readings, oldest first: %', v_json;
    END IF;
    v_row := (v_json -> 'rows') -> 0;
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_row) k)
       IS DISTINCT FROM ARRAY['applied_at', 'at', 'codes', 'country', 'decision', 'listing_id', 'mark', 'marked_at', 'marked_by', 'pass', 'reason', 'title', 'verdict_id']
       OR v_row ->> 'listing_id' <> v_ad::text OR v_row ->> 'country' <> v_code OR v_row ->> 'pass' <> 'first' OR v_row ->> 'decision' <> 'pass'
       OR v_row ->> 'reason' <> 'sample' OR (v_row ->> 'applied_at')::timestamptz IS DISTINCT FROM v_applied
       OR jsonb_typeof(v_row -> 'mark') <> 'null' OR jsonb_typeof(v_row -> 'marked_by') <> 'null' OR jsonb_typeof(v_row -> 'marked_at') <> 'null' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): the first row is not as declared: %', v_row;
    END IF;
    IF jsonb_typeof((v_json -> 'rows') -> 1 -> 'applied_at') <> 'null' OR ((v_json -> 'rows') -> 1 ->> 'reason') <> 'refusal' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): an unapplied verdict carries an application time, or the reason is wrong';
    END IF;
    -- the risk: the holder of the dials alone
    IF (SELECT bool_or(e ? 'risk') FROM jsonb_array_elements(v_json -> 'rows') e) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): a reader without screening:dials was given the risk';
    END IF;
    PERFORM pg_temp.b3_as(v_u_w);
    v_json := public.admin_screening_readings(false, 3, 0);
    IF NOT (SELECT bool_and(e ? 'risk') FROM jsonb_array_elements(v_json -> 'rows') e) OR ((v_json -> 'rows') -> 0 ->> 'risk')::numeric <> 0.123 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): the holder of screening:dials was not given the risk';
    END IF;
    -- refusals: no permission, bad values
    PERFORM pg_temp.b3_as(v_u_m);
    IF pg_temp.b3_code(pg_temp.b3_call('public.admin_screening_readings(false, 3, 0)')) NOT LIKE '%permissionDenied%' THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): a person without screening:view read the list';
    END IF;
    PERFORM pg_temp.b3_as(v_u_v);
    FOR v_got IN SELECT pg_temp.b3_code(pg_temp.b3_call(s)) FROM unnest(ARRAY[
        'public.admin_screening_readings(NULL, 3, 0)', 'public.admin_screening_readings(false, 0, 0)',
        'public.admin_screening_readings(false, 51, 0)', 'public.admin_screening_readings(false, 3, -1)']) s LOOP
      IF v_got NOT LIKE '%badValue%' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): a bad value answered %', v_got; END IF;
    END LOOP;

    -- (c) the mark door
    PERFORM pg_temp.b3_as(v_u_n);
    v_snap := pg_temp.b3_snap();
    IF pg_temp.b3_code(pg_temp.b3_call(format('public.admin_mark_reading(%L, ''right'', ''scratch reason'')', v_v1))) NOT LIKE '%permissionDenied%'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): a holder of screening:decide without screening:mark marked a reading, or wrote a row';
    END IF;
    -- a session that has not used its second factor
    PERFORM pg_temp.b3_as(v_u_m, gen_random_uuid());
    IF pg_temp.b3_code(pg_temp.b3_call(format('public.admin_mark_reading(%L, ''right'', ''scratch reason'')', v_v1))) IS DISTINCT FROM 'P0009'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): a session without the second factor was not asked for it, or wrote a row';
    END IF;
    PERFORM pg_temp.b3_as(v_u_m);
    v_row := NULL;
    FOR v_got IN SELECT pg_temp.b3_code(pg_temp.b3_call(s)) FROM unnest(ARRAY[
        format('public.admin_mark_reading(%L, ''maybe'', ''scratch reason'')', v_v1),
        format('public.admin_mark_reading(%L, NULL, ''scratch reason'')', v_v1),
        format('public.admin_mark_reading(%L, ''right'', NULL)', v_v1),
        format('public.admin_mark_reading(%L, ''right'', ''   '')', v_v1),
        format('public.admin_mark_reading(%L, ''right'', %L)', v_v1, repeat('x', 501)),
        format('public.admin_mark_reading(%L, ''right'', ''scratch reason'')', gen_random_uuid()),
        format('public.admin_mark_reading(%L, ''right'', ''scratch reason'')', v_v4),
        format('public.admin_mark_reading(%L, ''right'', ''scratch reason'')', v_v3)]) s LOOP
      v_row := coalesce(v_row, '[]'::jsonb) || to_jsonb(v_got);
    END LOOP;
    IF (SELECT array_agg(x ORDER BY o) FROM jsonb_array_elements_text(v_row) WITH ORDINALITY AS t(x, o)) IS DISTINCT FROM ARRAY[
         'badValue:mark', 'badValue:mark', 'noteRequired', 'noteRequired', 'noteTooLong', 'unknownReading', 'unknownReading', 'ownListing'] THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): the refusals answered %', v_row;
    END IF;
    IF v_snap IS DISTINCT FROM pg_temp.b3_snap() THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): a refused mark wrote a row';
    END IF;
    -- a mark: written with its audit row, no ad moves
    v_snap := md5((SELECT string_agg(l.status, ',' ORDER BY l.id) FROM public.listings l WHERE l.home_country_code = v_code));
    v_json := public.admin_mark_reading(v_v1, 'right', 'scratch reason one');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_v1 AND r.mark = 'right' AND r.marked_by = v_u_m AND r.marked_at IS NOT NULL)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.reading_mark' AND a.entity_id = v_ad::text AND a.actor_id = v_u_m
              AND a.meta ->> 'verdict' = v_v1::text AND a.meta ->> 'mark' = 'right' AND a.meta ->> 'reason' = 'scratch reason one' AND jsonb_typeof(a.meta -> 'was') = 'null') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): the first mark was not written with its audit row: %', v_json;
    END IF;
    -- marked again: the newest mark stands, two audit rows
    v_json := public.admin_mark_reading(v_v1, 'wrong', 'scratch reason two');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = v_v1 AND r.mark = 'wrong' AND r.marked_by = v_u_m)
       OR (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.reading_mark' AND a.entity_id = v_ad::text) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.reading_mark' AND a.entity_id = v_ad::text
                         AND a.meta ->> 'mark' = 'wrong' AND a.meta ->> 'was' = 'right') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): the second mark did not stand over the first with its own audit row: %', v_json;
    END IF;
    IF v_snap IS DISTINCT FROM md5((SELECT string_agg(l.status, ',' ORDER BY l.id) FROM public.listings l WHERE l.home_country_code = v_code)) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (c): a mark moved an ad';
    END IF;
    -- the marked reading leaves the unmarked list and joins the marked one
    PERFORM pg_temp.b3_as(v_u_v);
    IF pg_temp.b3_totals(false) <> v_base_u + 2 OR pg_temp.b3_totals(true) <> v_base_m + 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): a marked reading did not move to the marked list';
    END IF;
    v_row := (public.admin_screening_readings(true, 50, 0) -> 'rows') -> 0;
    IF v_row ->> 'verdict_id' IS DISTINCT FROM v_v1::text OR v_row ->> 'mark' <> 'wrong' OR v_row ->> 'marked_by' <> v_u_m::text THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof (b): the marked list does not show the mark and its person: %', v_row;
    END IF;

    RAISE EXCEPTION 'stage2-b3-file-7-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-7-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b37-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_u_v, v_u_w, v_u_m, v_u_n) OR email LIKE 'e2e-mig-s2b37-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b37-%')
     OR EXISTS (SELECT 1 FROM public.screening_readings WHERE verdict_id IN (SELECT v.id FROM public.screening_verdicts v WHERE v.model = 'scratch-model'))
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action = 'screening.reading_mark' AND actor_id IN (v_u_m))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 7 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100600') ON CONFLICT DO NOTHING;
