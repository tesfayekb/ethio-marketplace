-- e2e-areas: admin-screening

-- Cursor stage 2, b15, file 1 of 1 — THE SAFETY LOG'S DOOR ANSWERS EACH ROW'S AD TITLE (brief docs/governance/briefs/cursor-stage2-b15.md; INC-1582, the door half).
-- The safety log draws each verdict's ad as its id because the door's rows carry no title; admin_screening_exceptions already answers the ad's title in both of
-- its lists, so the three screening list doors differ only here.
--   admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) is redeclared WHOLE from its live definition (md5 42467297adddbf5909782de1615ad6fa,
--   DEC-383; its newest body is in the file of the mark 20261209070400): the body is byte for byte the live one apart from two named changes.
--     1. the row's object gains 'title', l.title, read from the ad the verdict names (placed beside 'listing_id', as the exceptions door places it).
--     2. the final read joins that ad: a plain JOIN on listings by its primary key through the verdict's listing_id. The page's own read of the ids already makes this
--        join (its market filter), the column is NOT NULL and a foreign key, so the join drops no row and no row is added: a verdict's ad always exists.
--   The door, its gate (door_context, screening:view), its market filter, its filters, its order, its paging, its refusals, the risk beside a decision (only a holder
--   of screening:dials with a fresh second factor), its header attributes, its comment and its grants are the live ones, restated. No column, key or refusal is removed.
--   The screen's cell (the title beside the id) and its census belong to the screen's own lane, not to this file.
-- The proof calls the door as a scratch staff member scoped to a scratch market and as callers it refuses, on scratch ads and verdicts: every row carries exactly
-- the old keys and the title, each the ad's own; an ad outside the caller's markets answers no row, as before. The risk beside a decision is the live body's own text
-- (the put-back check below), and its holder's read is SCD-3's.
-- K4: the proof's scratch codes (XZ, XY, XTS) are the proof's own, recorded here. Chained after the previous file (the mark 20261213100000). Its own mark is the
-- last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261213100000') THEN
    RAISE EXCEPTION 'cursor-stage2-b15: the previous file (mark 20261213100000) must be applied first';
  END IF;
  IF to_regprocedure('public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b15: admin_screening_log is missing';
  END IF;
  -- the live body is the one this file redeclares, with its header attributes
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM '42467297adddbf5909782de1615ad6fa'
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
               FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
              WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b15: the live admin_screening_log is not the body or the header this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.admin_screening_log(
  p_listing uuid DEFAULT NULL, p_decision text DEFAULT NULL, p_from timestamptz DEFAULT NULL, p_to timestamptz DEFAULT NULL,
  p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_ids    uuid[];
  v_more   boolean;
  v_rows   jsonb;
BEGIN
  -- Stage 2 (A4), Part B: the verdicts, shadow ones included. Newest first; one ad's verdicts (p_listing) in the order they were made.
  -- The risk beside a decision is a pass mark's shadow: only a holder of screening:dials reads it.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_decision IS NOT NULL AND p_decision NOT IN ('pass', 'reduce', 'refuse', 'hold') THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  IF p_from IS NOT NULL AND p_to IS NOT NULL AND p_from > p_to THEN
    PERFORM public.door_refuse('badValue', 'range');
  END IF;
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  IF v_holder THEN
    -- INC-1540: the private numbers follow their permission's second factor on the read side as on the write side; a factor that is stale
    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal
    BEGIN
      PERFORM public.require_step_up_if_needed('screening', 'dials');
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_holder := false;
    END;
  END IF;
  -- one more than a page is read, to say whether another page follows (no total: the log is the longest list)
  IF p_listing IS NULL THEN
    SELECT coalesce(array_agg(s.id ORDER BY s.o), ARRAY[]::uuid[]) INTO v_ids
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at DESC, v.id DESC) AS o
              FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
             WHERE (p_decision IS NULL OR v.decision = p_decision) AND (p_from IS NULL OR v.created_at >= p_from)
               AND (p_to IS NULL OR v.created_at < p_to) AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
             ORDER BY v.created_at DESC, v.id DESC LIMIT p_limit + 1 OFFSET p_offset) s;
  ELSE
    SELECT coalesce(array_agg(s.id ORDER BY s.o), ARRAY[]::uuid[]) INTO v_ids
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at ASC, v.id ASC) AS o
              FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
             WHERE v.item_kind = 'listing' AND v.item_id = p_listing
               AND (p_decision IS NULL OR v.decision = p_decision) AND (p_from IS NULL OR v.created_at >= p_from)
               AND (p_to IS NULL OR v.created_at < p_to) AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
             ORDER BY v.created_at ASC, v.id ASC LIMIT p_limit + 1 OFFSET p_offset) s;
  END IF;
  v_more := coalesce(array_length(v_ids, 1), 0) > p_limit;
  SELECT coalesce(jsonb_agg(
           jsonb_build_object(
             'id', v.id, 'listing_id', v.item_id, 'title', l.title, 'pass', v.pass, 'decision', v.decision, 'codes', v.codes, 'language', v.language,
             'blocked', v.blocked, 'rules_version', v.rules_version, 'model', v.model, 'at', v.created_at,
             'job_outcome', CASE WHEN j.outcome IN ('applied', 'shadow') THEN j.outcome ELSE 'none' END)
           || CASE WHEN v_holder THEN jsonb_build_object('risk', v.risk) ELSE '{}'::jsonb END
           ORDER BY t.o), '[]'::jsonb)
    INTO v_rows
    FROM unnest(v_ids[1:p_limit]) WITH ORDINALITY AS t(id, o)
    JOIN public.screening_verdicts v ON v.id = t.id
    JOIN public.listings l ON l.id = v.listing_id
    LEFT JOIN public.screening_jobs j ON j.id = v.job_id;
  RETURN jsonb_build_object('rows', v_rows, 'more', v_more);
END $function$;

COMMENT ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) IS
  'Cursor stage 2 A4, cursor lane C-1: the verdicts, newest first; the risk only for a holder of screening:dials whose second factor is fresh.';
REVOKE ALL ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) TO authenticated, service_role;

DO $post$
DECLARE
  v_src  text;
  v_new1 text := '''listing_id'', v.item_id, ''title'', l.title, ''pass'', v.pass';
  v_old1 text := '''listing_id'', v.item_id, ''pass'', v.pass';
  v_new2 text := '    JOIN public.screening_verdicts v ON v.id = t.id' || chr(10) || '    JOIN public.listings l ON l.id = v.listing_id' || chr(10) || '    LEFT JOIN public.screening_jobs j ON j.id = v.job_id;';
  v_old2 text := '    JOIN public.screening_verdicts v ON v.id = t.id' || chr(10) || '    LEFT JOIN public.screening_jobs j ON j.id = v.job_id;';
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'af30bc2c85ab33aeafd7c2597f43ce00' THEN
    RAISE EXCEPTION 'cursor-stage2-b15 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, v_new1, ''))) / length(v_new1) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b15 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, v_new2, ''))) / length(v_new2) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b15 post: change 2 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, v_new1, v_old1);
  v_src := replace(v_src, v_new2, v_old2);
  IF md5(v_src) IS DISTINCT FROM '42467297adddbf5909782de1615ad6fa' THEN
    RAISE EXCEPTION 'cursor-stage2-b15 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the door is as it was: definer, stable, the search path pinned, plpgsql, closed to PUBLIC and to anon, open to the signed-in and the service role,
--       its comment the live one, its body the one this file declares.
--   (b) a scratch staff member holding screening:view, scoped to a scratch market, reads the log with no filter: the market's two verdicts of one ad,
--       newest first, each row's keys exactly the old keys and title, each title the ad's own; the page of one says another follows; the same member reads
--       that ad's verdicts (oldest first, the same titles); an ad of another scratch market answers no row.
--   (c) the door still refuses a decision, a limit, an offset and a range that are not its own, and a caller with no staff right.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY, XTS: scratch codes no market or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_scoped  uuid := gen_random_uuid();
  v_none    uuid := gen_random_uuid();
  v_role_v  uuid;
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_r0      text;
  v_ad1     uuid := gen_random_uuid();
  v_ad2     uuid := gen_random_uuid();
  v_va      uuid;
  v_vb      uuid;
  v_vc      uuid;
  v_json    jsonb;
  v_row     jsonb;
  v_keys    text;
  v_stored  text;
  v_msg     text;
  v_got     text;
  v_i       integer;
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-b15 proof (a): the grants of public.admin_screening_log differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
            FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang
           WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b15 proof (a): the flags of public.admin_screening_log differ';
  END IF;
  IF obj_description('public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure, 'pg_proc')
     IS DISTINCT FROM 'Cursor stage 2 A4, cursor lane C-1: the verdicts, newest first; the risk only for a holder of screening:dials whose second factor is fresh.' THEN
    RAISE EXCEPTION 'cursor-stage2-b15 proof (a): the comment of public.admin_screening_log differs';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM 'af30bc2c85ab33aeafd7c2597f43ce00' THEN
    RAISE EXCEPTION 'cursor-stage2-b15 proof (a): the body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b15-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b15 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_scoped, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_none, v_tag || '-n@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch markets' free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false), (v_code2, 50, v_r0, false);

    -- a staff role holding screening:view, given to one scratch member for the first scratch market alone
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_v, p.id FROM public.resources r JOIN public.permissions p ON p.resource_id = r.id AND p.action = 'view' WHERE r.name = 'screening';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role_v) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof: the permission screening:view is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_scoped, v_role_v, 'country', v_code);
    -- both scratch callers have a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_scoped, v_none]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_scoped, v_none]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_scoped, v_none]) u;

    -- one ad in each scratch market; the first has two verdicts (an hour apart), the second one
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad1, v_seller, v_cat, v_city, v_tag || ' ad one', 'scratch description of the first ad', v_code, 'held', 'fixed', 100, v_cur),
           (v_ad2, v_seller, v_cat, v_city2, v_tag || ' ad two', 'scratch description of the second ad', v_code2, 'held', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad1, v_city, 1), (v_ad2, v_city2, 1);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
    VALUES ('listing', v_ad1, v_ad1, 'first', repeat('a', 64), 0.123, 'hold', 'scratch-model', 'scratch-rules', now() - interval '2 hours') RETURNING id INTO v_va;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
    VALUES ('listing', v_ad1, v_ad1, 'second', repeat('b', 64), 0.456, 'refuse', 'scratch-model', 'scratch-rules', now() - interval '1 hour') RETURNING id INTO v_vb;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
    VALUES ('listing', v_ad2, v_ad2, 'first', repeat('c', 64), 0.789, 'hold', 'scratch-model', 'scratch-rules', now()) RETURNING id INTO v_vc;

    -- (b) the scoped member's reads
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    SELECT l.title INTO v_stored FROM public.listings l WHERE l.id = v_ad1;
    IF v_stored IS DISTINCT FROM v_tag || ' ad one' THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): the scratch ad''s own title is not the one the proof wrote (%)', v_stored;
    END IF;
    v_json := public.admin_screening_log();
    IF jsonb_array_length(v_json -> 'rows') IS DISTINCT FROM 2 OR (v_json -> 'more') IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): the scoped list is not the first market''s two verdicts and no more (%)', v_json;
    END IF;
    IF (v_json -> 'rows' -> 0 ->> 'id') IS DISTINCT FROM v_vb::text OR (v_json -> 'rows' -> 1 ->> 'id') IS DISTINCT FROM v_va::text THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): the scoped list is not newest first (%)', v_json;
    END IF;
    FOR v_i IN 0..1 LOOP
      v_row := v_json -> 'rows' -> v_i;
      SELECT string_agg(k, ',' ORDER BY k) INTO v_keys FROM jsonb_object_keys(v_row) k;
      IF v_keys IS DISTINCT FROM 'at,blocked,codes,decision,id,job_outcome,language,listing_id,model,pass,rules_version,title' THEN
        RAISE EXCEPTION 'cursor-stage2-b15 proof (b): a row''s keys are not the old keys and the title (%)', v_keys;
      END IF;
      IF v_row ->> 'listing_id' IS DISTINCT FROM v_ad1::text OR v_row ->> 'title' IS DISTINCT FROM v_stored OR v_row ->> 'title' IS DISTINCT FROM v_tag || ' ad one' THEN
        RAISE EXCEPTION 'cursor-stage2-b15 proof (b): a row does not name the first ad and its own title (%)', v_row;
      END IF;
      IF v_row ->> 'model' IS DISTINCT FROM 'scratch-model' OR v_row ->> 'rules_version' IS DISTINCT FROM 'scratch-rules' OR v_row ->> 'job_outcome' IS DISTINCT FROM 'none'
         OR jsonb_typeof(v_row -> 'at') IS DISTINCT FROM 'string' OR v_row ? 'risk' THEN
        RAISE EXCEPTION 'cursor-stage2-b15 proof (b): a row''s other values are not the verdict''s, or a viewer read a risk (%)', v_row;
      END IF;
    END LOOP;
    IF v_json -> 'rows' -> 0 ->> 'pass' IS DISTINCT FROM 'second' OR v_json -> 'rows' -> 0 ->> 'decision' IS DISTINCT FROM 'refuse'
       OR v_json -> 'rows' -> 1 ->> 'pass' IS DISTINCT FROM 'first' OR v_json -> 'rows' -> 1 ->> 'decision' IS DISTINCT FROM 'hold' THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): a row''s pass and decision are not its verdict''s (%)', v_json;
    END IF;
    -- a page of one: the newest verdict, with its title, and the word that another follows
    v_json := public.admin_screening_log(p_limit => 1);
    IF jsonb_array_length(v_json -> 'rows') IS DISTINCT FROM 1 OR (v_json -> 'more') IS DISTINCT FROM 'true'::jsonb
       OR (v_json -> 'rows' -> 0 ->> 'id') IS DISTINCT FROM v_vb::text OR (v_json -> 'rows' -> 0 ->> 'title') IS DISTINCT FROM v_tag || ' ad one' THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): the page of one is not the newest verdict with its title and a word that more follows (%)', v_json;
    END IF;
    -- one ad's verdicts, in the order they were made
    v_json := public.admin_screening_log(p_listing => v_ad1);
    IF jsonb_array_length(v_json -> 'rows') IS DISTINCT FROM 2 OR (v_json -> 'rows' -> 0 ->> 'id') IS DISTINCT FROM v_va::text OR (v_json -> 'rows' -> 1 ->> 'id') IS DISTINCT FROM v_vb::text
       OR (v_json -> 'rows' -> 0 ->> 'title') IS DISTINCT FROM v_tag || ' ad one' OR (v_json -> 'rows' -> 1 ->> 'title') IS DISTINCT FROM v_tag || ' ad one' THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): one ad''s verdicts are not in the order they were made, each with its ad''s title (%)', v_json;
    END IF;
    -- an ad of another market answers no row (the same answer as before the title)
    v_json := public.admin_screening_log(p_listing => v_ad2);
    IF (v_json -> 'rows') IS DISTINCT FROM '[]'::jsonb OR (v_json -> 'more') IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (b): an ad outside the caller''s markets answered a row (%)', v_json;
    END IF;

    -- (c) the refusals and the caller with no staff right: a reader refuses with an envelope in the message (code P0D01, message the refusal's key)
    CREATE FUNCTION pg_temp.b15_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $ref$
    DECLARE
      v_text text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'answered';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_text = MESSAGE_TEXT;
      RETURN coalesce((v_text::jsonb) ->> 'message', v_text);
    END
    $ref$;
    REVOKE ALL ON FUNCTION pg_temp.b15_refusal(text) FROM PUBLIC;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_scoped::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_scoped::text)::text, true);
    FOR v_msg, v_got IN
      SELECT * FROM (VALUES
        ('SELECT public.admin_screening_log(p_decision => ''x'')', 'badValue:decision'),
        ('SELECT public.admin_screening_log(p_limit => 51)', 'badValue:limit'),
        ('SELECT public.admin_screening_log(p_limit => 0)', 'badValue:limit'),
        ('SELECT public.admin_screening_log(p_offset => -1)', 'badValue:offset'),
        ('SELECT public.admin_screening_log(p_from => now(), p_to => now() - interval ''1 day'')', 'badValue:range')
      ) AS t(sql, expect)
    LOOP
      IF pg_temp.b15_refusal(v_msg) IS DISTINCT FROM v_got THEN
        RAISE EXCEPTION 'cursor-stage2-b15 proof (c): the call was not refused with % (%)', v_got, v_msg;
      END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_none::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_none::text)::text, true);
    IF pg_temp.b15_refusal('SELECT public.admin_screening_log()') IS DISTINCT FROM 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage2-b15 proof (c): a caller with no staff right was not refused with permissionDenied';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'stage2-b15-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b15-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b15-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.listings WHERE id IN (v_ad1, v_ad2))
     OR EXISTS (SELECT 1 FROM public.screening_verdicts WHERE id IN (v_va, v_vb, v_vc))
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_scoped, v_none) OR email LIKE 'e2e-mig-s2b15-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b15-%') THEN
    RAISE EXCEPTION 'cursor-stage2-b15 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261214020000') ON CONFLICT DO NOTHING;
