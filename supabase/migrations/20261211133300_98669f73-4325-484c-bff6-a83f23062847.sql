-- Cursor stage 2, b9, file 3 of 3 — THE STAFF COUNT OF TRANSLATION JOBS (brief docs/governance/briefs/cursor-stage2-b9.md, Part C, contract 4).
-- admin_ad_translation_jobs() → jsonb, a staff reader on the door shell with the permission of the Quality page's own reads (screening:view, class
-- staff-reader, the ads' home country as the filter), answering how many translation jobs wait, run, are done and have failed:
--   {"by_state": {queued, claimed, done, same, stale, failed: a count each, 0 when none}, "failed_by_language": {<language code>: <count>}}
-- Counts only: no ad id, no text, no code of a person. A holder scoped to countries counts the jobs of the ads of those countries alone, as the
-- screening overview does. The six states are the job table's closed list (ad_translation_jobs_state_check); a new state joins the answer by its
-- row in the VALUES list, and the proof fails until it does (the counts must add up to the table's own).
-- The screen that reads it is Lovable's close-out (C2). No new action: screening:view stands.
-- Chained after file 2 of this task (the mark 20261211150100). Its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. K4: the proof's scratch codes (XZ, XY, XTS and the languages that begin with q) are the proof's own, recorded here. Law 11, law 12,
-- law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211150100') THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3: the mark 20261211150100 (file 2 of this task) must be applied first';
  END IF;
  IF to_regprocedure('public.admin_ad_translation_jobs()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3: the door already exists';
  END IF;
  IF to_regclass('public.ad_translation_jobs') IS NULL OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regtype('public.door_ctx') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3: the job table or the door shell is missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'view') THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3: the permission screening:view is not declared';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the door
CREATE FUNCTION public.admin_ad_translation_jobs()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (b9): the translation queue's counts, screening:view, scoped by the ads' home country; counts only, never an ad, a text or a person.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  WITH jobs AS (
    SELECT j.state, j.language
      FROM public.ad_translation_jobs j JOIN public.listings l ON l.id = j.listing_id
     WHERE v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries)
  )
  SELECT jsonb_build_object(
    'by_state', (SELECT jsonb_object_agg(s.state, (SELECT count(*) FROM jobs x WHERE x.state = s.state))
                   FROM (VALUES ('queued'), ('claimed'), ('done'), ('same'), ('stale'), ('failed')) AS s(state)),
    'failed_by_language', coalesce((SELECT jsonb_object_agg(f.language, f.n)
                                      FROM (SELECT x.language, count(*) AS n FROM jobs x WHERE x.state = 'failed' GROUP BY x.language) f), '{}'::jsonb))
    INTO v_answer;
  RETURN v_answer;
END
$function$;
COMMENT ON FUNCTION public.admin_ad_translation_jobs() IS
  'Cursor stage 2 b9: how many ad translation jobs are queued, claimed, done, same, stale and failed, and how many failed in each language, for screening:view; counts only, scoped by the ads'' home country.';
REVOKE ALL ON FUNCTION public.admin_ad_translation_jobs() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ad_translation_jobs() TO authenticated, service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the door is executable by authenticated and the service role and by no one else, stable, definer, search path pinned, the body
--       this file declares.
--   (b) the answer on scratch jobs, key by key: two scratch ads in a scratch market with jobs in every state (queued, claimed, done, same, stale and
--       three failed in two languages); a holder scoped to the market reads exactly those counts and the two languages' failures; a holder scoped
--       to another market reads six zeros and no language; a holder with no scope reads the table's own counts, which add up to its rows; the
--       answer holds no ad, no text and no person.
--   (c) the refusals: a member with no role is refused permissionDenied, a caller with no session notSignedIn.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY, XTS: scratch codes no market or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_ts      text[] := ARRAY[]::text[];
  v_seller  uuid := gen_random_uuid();
  v_g       uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_x       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_role    uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_ada     uuid := gen_random_uuid();
  v_adb     uuid := gen_random_uuid();
  v_i       integer;
  v_fn      text := 'public.admin_ad_translation_jobs()';
  v_got     jsonb;
  v_expect  jsonb;
  v_recount jsonb;
  v_state   text;
  v_sum     bigint;
  v_msg     text;
BEGIN
  -- (a) the catalog
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (a): the grants of % differ', v_fn;
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
            FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (a): the flags of % differ', v_fn;
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM 'c85665f4a55cee9fbad5645c6cf787a8' THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (a): the body of % is not the one this file declares', v_fn;
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b9f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- seven scratch languages, distinct by their second letter, all derived from the one draw
    FOR v_i IN 1..7 LOOP
      v_ts := v_ts || ('q' || chr(96 + v_i) || translate(substr(v_hex, v_i, 6), '0123456789', 'ghijklmnop'));
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code = ANY (v_ts)) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof: a scratch code already exists';
    END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- a person's session: the claims of a signed-in caller
    CREATE FUNCTION pg_temp.s9k_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', p_user::text)::text, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.s9k_as(uuid) FROM PUBLIC;
    -- the door's answer, or the refusal it raised
    CREATE FUNCTION pg_temp.s9k_call() RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_text  text;
      v_state text;
    BEGIN
      v_out := public.admin_ad_translation_jobs();
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      -- the shell's refusal comes as an envelope {"code", "message"}; the code a caller reads is its message
      RETURN jsonb_build_object('refused', CASE WHEN v_state = 'PGRST' THEN ((v_text::jsonb) ->> 'message') ELSE v_text END, 'state', v_state);
    END
    $call$;
    REVOKE ALL ON FUNCTION pg_temp.s9k_call() FROM PUBLIC;

    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_seller, v_g, v_c, v_x, v_m]) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    SELECT c, v_tag || ' ' || c, v_tag || ' ' || c, false, true FROM unnest(v_ts) c;
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["scratch"]'::jsonb WHERE code = ANY (v_ts);

    -- the staff: a role that holds screening:view alone; one holder with no scope, one scoped to the scratch market, one scoped to the other; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-view', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening' AND p.action = 'view';
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof: the scratch role does not hold the one permission';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_g, v_role, 'global');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_c, v_role, 'country', v_code), (v_x, v_role, 'country', v_code2);
    -- the staff area asks a verified factor: every person has one and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_g, v_c, v_x, v_m]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_g, v_c, v_x, v_m]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_g, v_c, v_x, v_m]) u;

    -- two scratch ads, live (the move into active makes a job for every language public with approval; the scratch ones are kept, the others removed)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ada, v_seller, v_cat, v_city, v_tag || ' title a', 'scratch description a', v_code, 'draft', 'fixed', 100, v_cur),
           (v_adb, v_seller, v_cat, v_city, v_tag || ' title b', 'scratch description b', v_code, 'draft', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ada, v_city, 1), (v_adb, v_city, 1);
    UPDATE public.listings SET status = 'screening' WHERE id IN (v_ada, v_adb);
    UPDATE public.listings SET status = 'active' WHERE id IN (v_ada, v_adb);
    DELETE FROM public.ad_translation_jobs WHERE listing_id IN (v_ada, v_adb) AND NOT (language = ANY (v_ts));
    DELETE FROM public.ad_translation_jobs WHERE listing_id = v_adb AND language = ANY (ARRAY[v_ts[3], v_ts[4], v_ts[5], v_ts[7]]);
    IF (SELECT count(*) FROM public.ad_translation_jobs WHERE listing_id = v_ada) <> 7 OR (SELECT count(*) FROM public.ad_translation_jobs WHERE listing_id = v_adb) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof: the scratch ads do not hold the seven and the three scratch jobs';
    END IF;
    -- the states: the first ad one of each and two failed; the second ad two done and one failed
    UPDATE public.ad_translation_jobs j
       SET state = s.state, tries = s.tries, last_failure = s.fail
      FROM (VALUES (v_ada, v_ts[1], 'queued', 0::smallint, NULL::text), (v_ada, v_ts[2], 'claimed', 0::smallint, NULL::text),
                   (v_ada, v_ts[3], 'done', 0::smallint, NULL::text), (v_ada, v_ts[4], 'same', 0::smallint, NULL::text),
                   (v_ada, v_ts[5], 'stale', 0::smallint, NULL::text), (v_ada, v_ts[6], 'failed', 3::smallint, 'timeout'),
                   (v_ada, v_ts[7], 'failed', 3::smallint, 'lease'),
                   (v_adb, v_ts[1], 'done', 0::smallint, NULL::text), (v_adb, v_ts[2], 'done', 0::smallint, NULL::text),
                   (v_adb, v_ts[6], 'failed', 3::smallint, 'checks')) AS s(ad, lang, state, tries, fail)
     WHERE j.listing_id = s.ad AND j.language = s.lang;

    -- (b) the answer, key by key
    v_expect := jsonb_build_object(
      'by_state', jsonb_build_object('queued', 1, 'claimed', 1, 'done', 3, 'same', 1, 'stale', 1, 'failed', 3),
      'failed_by_language', jsonb_build_object(v_ts[6], 2, v_ts[7], 1));
    PERFORM pg_temp.s9k_as(v_c);
    v_got := pg_temp.s9k_call();
    IF v_got IS DISTINCT FROM v_expect
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_got) k) IS DISTINCT FROM 'by_state,failed_by_language'
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_got -> 'by_state') k) IS DISTINCT FROM 'claimed,done,failed,queued,same,stale'
       OR EXISTS (SELECT 1 FROM jsonb_each(v_got -> 'by_state') e WHERE jsonb_typeof(e.value) <> 'number')
       OR EXISTS (SELECT 1 FROM jsonb_each(v_got -> 'failed_by_language') e WHERE jsonb_typeof(e.value) <> 'number') THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (b): the holder scoped to the scratch market did not read the counts of the scratch jobs: % (expected %)', v_got, v_expect;
    END IF;
    -- an answer holds no ad, no text and no person
    IF position(v_ada::text IN v_got::text) > 0 OR position(v_adb::text IN v_got::text) > 0 OR position(v_tag IN v_got::text) > 0
       OR position(v_seller::text IN v_got::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (b): the answer names an ad, a text or a person: %', v_got;
    END IF;
    -- a holder scoped to another market counts none of them
    PERFORM pg_temp.s9k_as(v_x);
    v_got := pg_temp.s9k_call();
    IF v_got IS DISTINCT FROM jsonb_build_object(
         'by_state', jsonb_build_object('queued', 0, 'claimed', 0, 'done', 0, 'same', 0, 'stale', 0, 'failed', 0),
         'failed_by_language', '{}'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (b): the holder scoped to another market read a count: %', v_got;
    END IF;
    -- a holder with no scope reads the table's own counts, and they add up to its rows. The door and the recount are ONE statement, so both read
    -- one snapshot (a live database may claim or queue a job while this proof runs).
    PERFORM pg_temp.s9k_as(v_g);
    SELECT d.a, jsonb_build_object('by_state', t.by_state, 'failed_by_language', coalesce(f.by_language, '{}'::jsonb)), t.total
      INTO v_got, v_recount, v_sum
      FROM (SELECT public.admin_ad_translation_jobs() AS a) d,
           (SELECT jsonb_object_agg(s.state, (SELECT count(*) FROM public.ad_translation_jobs j WHERE j.state = s.state)) AS by_state,
                   (SELECT count(*) FROM public.ad_translation_jobs) AS total
              FROM (VALUES ('queued'), ('claimed'), ('done'), ('same'), ('stale'), ('failed')) AS s(state)) t,
           (SELECT jsonb_object_agg(x.language, x.n) AS by_language
              FROM (SELECT j.language, count(*) AS n FROM public.ad_translation_jobs j WHERE j.state = 'failed' GROUP BY j.language) x) f;
    IF v_got IS DISTINCT FROM v_recount THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (b): the answer of the holder with no scope is not the table''s own: % (recount %)', v_got, v_recount;
    END IF;
    FOREACH v_state IN ARRAY ARRAY['queued', 'claimed', 'done', 'same', 'stale', 'failed'] LOOP
      IF (v_got -> 'by_state' ->> v_state)::bigint < (v_expect -> 'by_state' ->> v_state)::bigint THEN
        RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (b): the holder with no scope counts fewer % jobs than the scratch ones: %', v_state, v_got;
      END IF;
    END LOOP;
    IF (SELECT sum(e.value::text::bigint) FROM jsonb_each(v_got -> 'by_state') e) IS DISTINCT FROM v_sum THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (b): the counts do not add up to the rows of the table (a state is not in the answer): %', v_got;
    END IF;

    -- (c) the refusals: a member with no role, a caller with no session
    PERFORM pg_temp.s9k_as(v_m);
    v_got := pg_temp.s9k_call();
    IF v_got ->> 'refused' IS DISTINCT FROM 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (c): a member with no role was not refused permissionDenied: %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := pg_temp.s9k_call();
    IF v_got ->> 'refused' IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof (c): a caller with no session was not refused notSignedIn: %', v_got;
    END IF;

    RAISE EXCEPTION 'stage2-b9-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b9-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b9f3-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code = ANY (v_ts))
     OR EXISTS (SELECT 1 FROM public.listings WHERE id IN (v_ada, v_adb))
     OR EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id IN (v_ada, v_adb))
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_g, v_c, v_x, v_m)) THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211150200') ON CONFLICT DO NOTHING;
