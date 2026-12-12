-- Cursor stage 2 b10, file 4 of 5 — THE DOORS THAT READ THE NOTICES (brief docs/governance/briefs/cursor-stage2-b10.md, contract 8; DEC-490, REQ-038).
--   1. rate_dials: the dial notice_seen, 300 in 3600 seconds (it rations marking a list read, which a person honestly does a few dozen times an hour).
--   2. notices_staff_scope(uuid): the ONE reading of which staff notices a person may read: for each staff event, the countries (null: every country)
--      in which the person holds the event's permission, asked of has_permission_scoped in the mode `filter`; a notice with no country is read by a holder
--      with no country scope alone (as the emit chose its recipients). Both staff doors use it; it is the service role's, never a browser role's.
--   3. my_notices(p_limit, p_before), class signed-in-reader: the caller's own member notices, newest first by (created_at, id), keyset by p_before, with
--      `seen` (created_at at or before the caller's notice_seen row for member), `listing` ({id, public_id, title} of an ad of the caller's that the fact
--      listing names, else null; the title is read, never stored) and the count `unseen`.
--   4. my_notices_unseen(), class signed-in-reader: {member: at most 100, staff: at most 100, or null when the caller does not hold screening:view}.
--   5. my_notices_seen(p_audience), class owner, dial notice_seen: writes the caller's own notice_seen row with clock_timestamp().
--   6. admin_screening_notices(p_limit, p_before), class staff-reader, screening:view, scope mode filter: the staff notices the caller may read.
--   A bad p_limit (outside 1 to 50), a p_before that is not a notice the caller may read, and a p_audience that is not member or staff answer badValue.
--   Chained after file 3 (the mark 20261212030200). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261212030200') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 4: the mark 20261212030200 (file 3) must be applied first';
  END IF;
  IF to_regclass('public.notices') IS NULL OR to_regclass('public.notice_seen') IS NULL OR to_regclass('public.notice_events') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 4: the tables of file 1 are missing';
  END IF;
  IF to_regprocedure('public.my_notices(integer,uuid)') IS NOT NULL OR to_regprocedure('public.my_notices_unseen()') IS NOT NULL
     OR to_regprocedure('public.my_notices_seen(text)') IS NOT NULL OR to_regprocedure('public.admin_screening_notices(integer,uuid)') IS NOT NULL
     OR to_regprocedure('public.notices_staff_scope(uuid)') IS NOT NULL OR EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'notice_seen') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 4: a notice door, its helper or its dial already exists';
  END IF;
  IF to_regprocedure('public.has_permission_scoped(uuid,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 4: the door shell this file calls is missing';
  END IF;
END $pre$;

INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('notice_seen', 300, 3600);

CREATE FUNCTION public.notices_staff_scope(p_user uuid)
RETURNS TABLE(event text, countries character(2)[])
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT e.event, s.countries
    FROM public.notice_events e
   CROSS JOIN LATERAL public.has_permission_scoped(p_user, e.resource, e.action, NULL, 'filter') s
   WHERE e.audience = 'staff' AND s.allowed
$function$;
COMMENT ON FUNCTION public.notices_staff_scope(uuid) IS
  'Cursor stage 2 b10 (contract 8): the one reading of which staff notices a person may read — each staff event with the countries (null: all) where the person holds its permission. Read by the two staff doors; the service role''s alone.';

CREATE FUNCTION public.my_notices(p_limit integer DEFAULT 20, p_before uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx := public.door_context('reader');
  v_uid    uuid := v_ctx.uid;
  v_seen   timestamptz;
  v_at     timestamptz;
  v_items  jsonb;
  v_more   boolean;
  v_last   uuid;
  v_unseen bigint;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a position that is not one of the caller's own notices is refused: one answer for "not yours" and "not there"
  IF p_before IS NOT NULL THEN
    SELECT n.created_at INTO v_at FROM public.notices n WHERE n.id = p_before AND n.user_id = v_uid;
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
  END IF;
  SELECT s.seen_at INTO v_seen FROM public.notice_seen s WHERE s.user_id = v_uid AND s.audience = 'member';
  SELECT coalesce(jsonb_agg(jsonb_build_object(
             'id', x.id, 'event', x.event, 'facts', x.facts, 'created_at', x.created_at,
             'seen', v_seen IS NOT NULL AND x.created_at <= v_seen,
             'listing', (SELECT jsonb_build_object('id', l.id, 'public_id', l.public_id, 'title', l.title)
                           FROM public.listings l
                          WHERE l.id = CASE WHEN x.facts ->> 'listing' ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                                            THEN (x.facts ->> 'listing')::uuid END
                            AND l.seller_id = v_uid))
           ORDER BY x.created_at DESC, x.id DESC) FILTER (WHERE x.rn <= p_limit), '[]'::jsonb),
         coalesce(bool_or(x.rn > p_limit), false),
         (array_agg(x.id ORDER BY x.created_at DESC, x.id DESC) FILTER (WHERE x.rn <= p_limit))[p_limit]
    INTO v_items, v_more, v_last
    FROM (SELECT n.id, n.event, n.facts, n.created_at, row_number() OVER (ORDER BY n.created_at DESC, n.id DESC) AS rn
            FROM public.notices n
           WHERE n.user_id = v_uid AND (p_before IS NULL OR (n.created_at, n.id) < (v_at, p_before))
           ORDER BY n.created_at DESC, n.id DESC
           LIMIT p_limit + 1) x;
  SELECT count(*) INTO v_unseen FROM public.notices n WHERE n.user_id = v_uid AND (v_seen IS NULL OR n.created_at > v_seen);
  RETURN jsonb_build_object('items', v_items, 'next', CASE WHEN v_more THEN to_jsonb(v_last) END, 'unseen', v_unseen);
END
$function$;
COMMENT ON FUNCTION public.my_notices(integer, uuid) IS
  'Cursor stage 2 b10 (contract 8): the caller''s own notices, newest first, keyset by the last id, with seen, the caller''s own ad when a fact names one, and the count unseen. Reads only.';

CREATE FUNCTION public.my_notices_unseen()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx := public.door_context('reader');
  v_uid    uuid := v_ctx.uid;
  v_seen_m timestamptz;
  v_seen_s timestamptz;
  v_member bigint;
  v_staff  bigint;
  v_holds  boolean;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT s.seen_at INTO v_seen_m FROM public.notice_seen s WHERE s.user_id = v_uid AND s.audience = 'member';
  SELECT s.seen_at INTO v_seen_s FROM public.notice_seen s WHERE s.user_id = v_uid AND s.audience = 'staff';
  SELECT count(*) INTO v_member FROM (
    SELECT 1 FROM public.notices n WHERE n.user_id = v_uid AND (v_seen_m IS NULL OR n.created_at > v_seen_m) LIMIT 100) c;
  -- the staff count is of the rows the staff reader would answer: its holders alone, in their countries
  SELECT coalesce(bool_or(s.allowed), false) INTO v_holds FROM public.has_permission_scoped(v_uid, 'screening', 'view', NULL, 'filter') s;
  IF v_holds THEN
    SELECT count(*) INTO v_staff FROM (
      SELECT 1 FROM public.notices n
        JOIN public.notices_staff_scope(v_uid) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
       WHERE n.user_id IS NULL AND (v_seen_s IS NULL OR n.created_at > v_seen_s) LIMIT 100) c;
  END IF;
  RETURN jsonb_build_object('member', v_member, 'staff', CASE WHEN v_holds THEN to_jsonb(v_staff) END);
END
$function$;
COMMENT ON FUNCTION public.my_notices_unseen() IS
  'Cursor stage 2 b10 (contract 8): how many notices the caller has not seen, at most 100 for each audience; the staff count is null for a caller who does not hold screening:view. Reads only.';

CREATE FUNCTION public.my_notices_seen(p_audience text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx public.door_ctx;
  v_at  timestamptz := clock_timestamp();
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'notice_seen');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_audience IS NULL OR p_audience NOT IN ('member', 'staff') THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the caller's own row only: the update names the caller's key; the insert (the first mark) and the race of two first marks fall to the upsert
  UPDATE public.notice_seen SET seen_at = v_at WHERE user_id = v_ctx.uid AND audience = p_audience;
  IF NOT FOUND THEN
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_ctx.uid, p_audience, v_at)
    ON CONFLICT (user_id, audience) DO UPDATE SET seen_at = EXCLUDED.seen_at;
  END IF;
  RETURN jsonb_build_object('seen_at', v_at);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('my_notices_seen', 'notice_seen', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.my_notices_seen(text) IS
  'Cursor stage 2 b10 (contract 8): marks the caller''s own member or staff list read now; writes only the caller''s own notice_seen row, which holds no person''s text.';

CREATE FUNCTION public.admin_screening_notices(p_limit integer DEFAULT 20, p_before uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_uid    uuid;
  v_seen   timestamptz;
  v_at     timestamptz;
  v_items  jsonb;
  v_more   boolean;
  v_last   uuid;
  v_unseen bigint;
BEGIN
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a position that is not a staff notice the caller may read is refused: one answer for "not yours" and "not there"
  IF p_before IS NOT NULL THEN
    SELECT n.created_at INTO v_at
      FROM public.notices n
      JOIN public.notices_staff_scope(v_uid) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
     WHERE n.id = p_before AND n.user_id IS NULL;
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
  END IF;
  SELECT s.seen_at INTO v_seen FROM public.notice_seen s WHERE s.user_id = v_uid AND s.audience = 'staff';
  SELECT coalesce(jsonb_agg(jsonb_build_object(
             'id', x.id, 'event', x.event, 'facts', x.facts, 'country', x.country_code, 'created_at', x.created_at,
             'seen', v_seen IS NOT NULL AND x.created_at <= v_seen)
           ORDER BY x.created_at DESC, x.id DESC) FILTER (WHERE x.rn <= p_limit), '[]'::jsonb),
         coalesce(bool_or(x.rn > p_limit), false),
         (array_agg(x.id ORDER BY x.created_at DESC, x.id DESC) FILTER (WHERE x.rn <= p_limit))[p_limit]
    INTO v_items, v_more, v_last
    FROM (SELECT n.id, n.event, n.facts, n.country_code, n.created_at, row_number() OVER (ORDER BY n.created_at DESC, n.id DESC) AS rn
            FROM public.notices n
            JOIN public.notices_staff_scope(v_uid) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
           WHERE n.user_id IS NULL AND (p_before IS NULL OR (n.created_at, n.id) < (v_at, p_before))
           ORDER BY n.created_at DESC, n.id DESC
           LIMIT p_limit + 1) x;
  SELECT count(*) INTO v_unseen
    FROM public.notices n
    JOIN public.notices_staff_scope(v_uid) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
   WHERE n.user_id IS NULL AND (v_seen IS NULL OR n.created_at > v_seen);
  RETURN jsonb_build_object('items', v_items, 'next', CASE WHEN v_more THEN to_jsonb(v_last) END, 'unseen', v_unseen);
END
$function$;
COMMENT ON FUNCTION public.admin_screening_notices(integer, uuid) IS
  'Cursor stage 2 b10 (contract 8): the staff notices the caller may read — for each event, the holders of its permission in the notice''s country (a notice with no country: holders with no country scope) — newest first, keyset by the last id. Reads only.';

REVOKE ALL ON FUNCTION public.notices_staff_scope(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notices_staff_scope(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.my_notices(integer, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notices(integer, uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_notices_unseen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notices_unseen() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_notices_seen(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_notices_seen(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_screening_notices(integer, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_notices(integer, uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the helper is the service role's alone; each door is executable by authenticated and the service role and by neither anon nor PUBLIC;
--       flags as declared (the three readers stable, the owner door volatile); the bodies this file declares; the dial's row.
--   (b) the member's list: an empty list for a person with none; the answer's keys; order, paging by the last id and the end of the list; a notice
--       that names the caller's own ad carries its id, public id and title, one that names another's ad, no ad, or a fact that is no id carries null;
--       another person's notices never appear; every bad limit and every position that is not the caller's refuses badValue; unseen before and
--       after marking the list read, and a newer notice after it; marking an audience of no name, and marking past the dial, refuse.
--   (c) the unseen door: its member count stops at 100; its staff count is null for a member and counts what the staff reader reads for a holder.
--   (d) the staff reader: a holder with no country scope reads every staff notice of the events it holds; a holder of one permission reads that
--       event's notices alone; a holder scoped to one country reads that country's notices of its events and none with no country; a member and a
--       person with no permission are refused; a position that is not readable refuses; staff notices are never in the member's list and a person's
--       notices never in the staff reader; marking the staff list read clears its unseen count.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_s       uuid := gen_random_uuid();
  v_o       uuid := gen_random_uuid();
  v_t       uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_rl      uuid := gen_random_uuid();
  v_g       uuid := gen_random_uuid();
  v_v       uuid := gen_random_uuid();
  v_x       uuid := gen_random_uuid();
  v_nn      uuid := gen_random_uuid();
  v_role_a  uuid;
  v_role_v  uuid;
  v_role_x  uuid;
  v_ad_s    uuid;
  v_ad_o    uuid;
  v_n1      uuid;
  v_n2      uuid;
  v_n3      uuid;
  v_n4      uuid;
  v_n5      uuid;
  v_o1      uuid;
  v_s1      uuid;
  v_s2      uuid;
  v_s3      uuid;
  v_s4      uuid;
  v_s5      uuid;
  v_s6      uuid;
  v_json    jsonb;
  v_json2   jsonb;
  v_base_g  bigint;
  v_base_v  bigint;
  v_base_x  bigint;
  v_msg     text;
  v_fn      text;
  v_i       integer;
  v_fns     text[] := ARRAY['notices_staff_scope(uuid)', 'my_notices(integer,uuid)', 'my_notices_unseen()', 'my_notices_seen(text)', 'admin_screening_notices(integer,uuid)'];
  v_md5s    text[] := ARRAY['8ab430c5c9aad0bf3ebd9e7ac9413075', 'b0babd6647343837f40afaa5163c1652', 'fc66b68a44d94e05515eb887991e842e', '2a3b983a2e6485b5e2240a09cace9d64', 'dffb859d1ecbc34d7b515daedd61be66'];
  v_vol     text[] := ARRAY['s', 's', 's', 'v', 's'];
BEGIN
  -- (a) the catalog
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_i > 1) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM public.rate_dials WHERE action = 'notice_seen' AND max_count = 300 AND window_seconds = 3600) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (a): the dial notice_seen is not 300 in 3600 seconds';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b10f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_s, v_o, v_t, v_w, v_rl, v_g, v_v, v_x, v_nn]) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- two ads: the caller's and another person's
    v_ad_s := gen_random_uuid();
    v_ad_o := gen_random_uuid();
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad_s, v_s, v_cat, v_city, v_tag || ' the callers ad', 'scratch description of the first ad', v_code, 'draft', 'fixed', 100, v_cur),
           (v_ad_o, v_o, v_cat, v_city, v_tag || ' the others ad', 'scratch description of the second ad', v_code, 'draft', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad_s, v_city, 1), (v_ad_o, v_city, 1);
    -- the staff callers: three roles (all three screening permissions; view alone; all three for one country), each with a verified factor and a session
    -- that used it just now (the session's id is the person's own id); a person with a role that holds nothing; the scratch callers' own ceilings
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-a', v_tag) RETURNING id INTO v_role_a;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-x', v_tag) RETURNING id INTO v_role_x;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_a, 'view'), (v_role_a, 'decide'), (v_role_a, 'switch'), (v_role_v, 'view'), (v_role_x, 'view'), (v_role_x, 'decide'), (v_role_x, 'switch')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'screening' JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_a, v_role_v, v_role_x)) <> 7 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_g, v_role_a, 'global'), (v_v, v_role_v, 'global');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_x, v_role_x, 'country', v_code);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_g, v_v, v_x]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_g, v_v, v_x]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_g, v_v, v_x]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'notice_seen', 1000 FROM unnest(ARRAY[v_s, v_o, v_t, v_w, v_g, v_v, v_x]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_rl, 'notice_seen', 1);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b10_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    -- the refusal a statement answers (the code before its colon), or none: a door raises P0D01, a reader (which has no shell) the PGRST body of its code
    CREATE FUNCTION pg_temp.b10_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    BEGIN
      EXECUTE p_sql;
      RETURN 'none';
    EXCEPTION
      WHEN SQLSTATE 'P0D01' THEN RETURN split_part(SQLERRM, ':', 1);
      WHEN SQLSTATE 'PGRST' THEN RETURN split_part(SQLERRM::jsonb ->> 'message', ':', 1);
    END $r$;
    REVOKE ALL ON FUNCTION pg_temp.b10_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b10_refusal(text) FROM PUBLIC;

    -- the member's notices (newest first n1 .. n5, a minute apart), another person's one, and a person with a hundred and one
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES
      ('listing.held', v_s, 'e2e-m1', jsonb_build_object('listing', v_ad_s::text), now() - interval '1 minute'),
      ('listing.refused', v_s, 'e2e-m2', jsonb_build_object('listing', v_ad_o::text), now() - interval '2 minutes'),
      ('listing.needs_edits', v_s, 'e2e-m3', '{}'::jsonb, now() - interval '3 minutes'),
      ('listing.person_decision', v_s, 'e2e-m4', jsonb_build_object('listing', 'a-1', 'decision', 'refuse'), now() - interval '4 minutes'),
      ('appeal.result', v_s, 'e2e-m5', jsonb_build_object('appeal', 'a-2', 'level', '1', 'state', 'overturned', 'listing', v_ad_s::text), now() - interval '5 minutes'),
      ('listing.held', v_o, 'e2e-m6', '{}'::jsonb, now() - interval '1 minute');
    INSERT INTO public.notices (event, user_id, cause, facts, created_at)
    SELECT 'listing.held', v_w, 'e2e-w' || g, '{}'::jsonb, now() - make_interval(mins => g) FROM generate_series(1, 101) g;
    SELECT n.id INTO v_n1 FROM public.notices n WHERE n.cause = 'e2e-m1';
    SELECT n.id INTO v_n2 FROM public.notices n WHERE n.cause = 'e2e-m2';
    SELECT n.id INTO v_n3 FROM public.notices n WHERE n.cause = 'e2e-m3';
    SELECT n.id INTO v_n4 FROM public.notices n WHERE n.cause = 'e2e-m4';
    SELECT n.id INTO v_n5 FROM public.notices n WHERE n.cause = 'e2e-m5';
    SELECT n.id INTO v_o1 FROM public.notices n WHERE n.cause = 'e2e-m6';

    -- (b) the member's list
    PERFORM pg_temp.b10_as(v_t);
    IF public.my_notices() IS DISTINCT FROM jsonb_build_object('items', '[]'::jsonb, 'next', NULL, 'unseen', 0) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): a person with no notice does not read an empty list: %', public.my_notices();
    END IF;
    PERFORM pg_temp.b10_as(v_s);
    v_json := public.my_notices();
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['items', 'next', 'unseen']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'items' -> 0) k) IS DISTINCT FROM ARRAY['created_at', 'event', 'facts', 'id', 'listing', 'seen']
       OR (SELECT array_agg(i ->> 'id' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_n1::text, v_n2::text, v_n3::text, v_n4::text, v_n5::text]
       OR v_json -> 'next' IS DISTINCT FROM 'null'::jsonb OR (v_json ->> 'unseen')::integer <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): the list is not the five notices newest first with its keys and five unseen: %', v_json;
    END IF;
    IF v_json -> 'items' -> 0 -> 'listing' IS DISTINCT FROM jsonb_build_object('id', v_ad_s, 'public_id', (SELECT l.public_id FROM public.listings l WHERE l.id = v_ad_s), 'title', v_tag || ' the callers ad')
       OR v_json -> 'items' -> 4 -> 'listing' -> 'id' IS DISTINCT FROM to_jsonb(v_ad_s)
       OR jsonb_typeof(v_json -> 'items' -> 1 -> 'listing') <> 'null' OR jsonb_typeof(v_json -> 'items' -> 2 -> 'listing') <> 'null'
       OR jsonb_typeof(v_json -> 'items' -> 3 -> 'listing') <> 'null' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): the ad is told for the caller''s own ad alone: %', v_json;
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE (i ->> 'id')::uuid = v_o1) OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE (i ->> 'seen')::boolean) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): another person''s notice is in the list, or a notice is seen before the list is marked';
    END IF;
    -- paging by the last id
    v_json := public.my_notices(2);
    IF (SELECT array_agg(i ->> 'id' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_n1::text, v_n2::text]
       OR v_json ->> 'next' IS DISTINCT FROM v_n2::text THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): the first page of two is not n1, n2 with n2 as the next: %', v_json;
    END IF;
    v_json := public.my_notices(2, v_n2);
    IF (SELECT array_agg(i ->> 'id' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_n3::text, v_n4::text]
       OR v_json ->> 'next' IS DISTINCT FROM v_n4::text THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): the second page is not n3, n4 with n4 as the next: %', v_json;
    END IF;
    v_json := public.my_notices(2, v_n4);
    IF (SELECT array_agg(i ->> 'id' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_n5::text]
       OR v_json -> 'next' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): the last page is not n5 with no next: %', v_json;
    END IF;
    v_json := public.my_notices(5);
    IF v_json -> 'next' IS DISTINCT FROM 'null'::jsonb OR jsonb_array_length(v_json -> 'items') <> 5 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): a page exactly the size of the list has a next';
    END IF;
    -- the refusals
    IF pg_temp.b10_refusal('SELECT public.my_notices(0)') <> 'badValue' OR pg_temp.b10_refusal('SELECT public.my_notices(51)') <> 'badValue'
       OR pg_temp.b10_refusal('SELECT public.my_notices(NULL)') <> 'badValue'
       OR pg_temp.b10_refusal(format('SELECT public.my_notices(20, %L)', v_o1)) <> 'badValue'
       OR pg_temp.b10_refusal(format('SELECT public.my_notices(20, %L)', gen_random_uuid())) <> 'badValue'
       OR pg_temp.b10_refusal('SELECT public.my_notices(50)') <> 'none' OR pg_temp.b10_refusal('SELECT public.my_notices(1)') <> 'none' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): a bad limit or position is not refused badValue, or a good one is';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_json := public.my_notices_seen('member');
    IF pg_temp.b10_refusal('SELECT public.my_notices()') <> 'notSignedIn' OR pg_temp.b10_refusal('SELECT public.my_notices_unseen()') <> 'notSignedIn'
       OR (v_json ->> 'message') IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): a caller with no session is not refused notSignedIn: %', v_json;
    END IF;
    -- marking the list read
    PERFORM pg_temp.b10_as(v_s);
    v_json := public.my_notices_seen('member');
    IF (SELECT array_agg(k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['seen_at']
       OR (SELECT s.seen_at FROM public.notice_seen s WHERE s.user_id = v_s AND s.audience = 'member') IS DISTINCT FROM (v_json ->> 'seen_at')::timestamptz THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): marking the list read does not answer the time it stored: %', v_json;
    END IF;
    v_json := public.my_notices();
    IF (v_json ->> 'unseen')::integer <> 0 OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE NOT (i ->> 'seen')::boolean) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): a list marked read still has an unseen notice: %', v_json;
    END IF;
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES ('listing.refused', v_s, 'e2e-m7', '{}'::jsonb, now() + interval '1 hour');
    v_json := public.my_notices(1);
    IF (v_json ->> 'unseen')::integer <> 1 OR (v_json -> 'items' -> 0 ->> 'seen')::boolean THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): a notice newer than the mark is not unseen: %', v_json;
    END IF;
    v_json := public.my_notices_seen('nobody');
    v_json2 := public.my_notices_seen(NULL);
    IF (v_json ->> 'message') IS DISTINCT FROM 'badValue' OR (v_json ->> 'ok') IS DISTINCT FROM 'false' OR (v_json2 ->> 'message') IS DISTINCT FROM 'badValue' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): an audience of no name is not refused badValue: % and %', v_json, v_json2;
    END IF;
    IF (SELECT count(*) FROM public.notice_seen WHERE user_id = v_s) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): marking wrote a row for an audience of no name';
    END IF;
    -- past the dial: the caller whose ceiling is one
    PERFORM pg_temp.b10_as(v_rl);
    v_json := public.my_notices_seen('member');
    v_json2 := public.my_notices_seen('member');
    IF (v_json ->> 'seen_at') IS NULL OR split_part(v_json2 ->> 'message', ':', 1) IS DISTINCT FROM 'rateLimited' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (b): the second mark past the dial is not refused rateLimited: % then %', v_json, v_json2;
    END IF;

    -- (c) the unseen door
    PERFORM pg_temp.b10_as(v_w);
    v_json := public.my_notices_unseen();
    IF (v_json ->> 'member')::integer <> 100 OR jsonb_typeof(v_json -> 'staff') <> 'null' OR (SELECT count(*) FROM jsonb_object_keys(v_json)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (c): a hundred and one notices do not count 100, or a member has a staff count: %', v_json;
    END IF;
    PERFORM pg_temp.b10_as(v_t);
    IF public.my_notices_unseen() IS DISTINCT FROM jsonb_build_object('member', 0, 'staff', NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (c): a person with no notice does not count 0 and no staff';
    END IF;
    -- the staff callers' counts before the staff notices stand (nothing here rests on what a real table holds)
    PERFORM pg_temp.b10_as(v_g);
    v_base_g := (public.my_notices_unseen() ->> 'staff')::bigint;
    PERFORM pg_temp.b10_as(v_v);
    v_base_v := (public.my_notices_unseen() ->> 'staff')::bigint;
    PERFORM pg_temp.b10_as(v_x);
    v_base_x := (public.my_notices_unseen() ->> 'staff')::bigint;
    IF v_base_g IS NULL OR v_base_v IS NULL OR v_base_x IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (c): a holder of screening:view has no staff count';
    END IF;

    -- (d) the staff notices, forty years back so that they sort after any real one, a minute apart:
    --   s1 severe_hold XZ (decide)  s2 item_failed XZ (view)  s3 item_failed XY (view)  s4 setting_changed no country (switch)
    --   s5 severe_hold XY (decide)  s6 item_failed no country (view)
    INSERT INTO public.notices (event, country_code, cause, facts, created_at) VALUES
      ('staff.severe_hold', v_code, 'e2e-s1', jsonb_build_object('listing', v_ad_s::text), now() - interval '40 years'),
      ('staff.item_failed', v_code, 'e2e-s2', jsonb_build_object('job', 'j-2', 'kind', 'listing'), now() - interval '40 years' - interval '1 minute'),
      ('staff.item_failed', v_code2, 'e2e-s3', jsonb_build_object('job', 'j-3', 'kind', 'listing'), now() - interval '40 years' - interval '2 minutes'),
      ('staff.setting_changed', NULL, 'e2e-s4', jsonb_build_object('action', 'screening.dial_set'), now() - interval '40 years' - interval '3 minutes'),
      ('staff.severe_hold', v_code2, 'e2e-s5', jsonb_build_object('listing', v_ad_o::text), now() - interval '40 years' - interval '4 minutes'),
      ('staff.item_failed', NULL, 'e2e-s6', jsonb_build_object('job', 'j-6', 'kind', 'message'), now() - interval '40 years' - interval '5 minutes');
    SELECT n.id INTO v_s1 FROM public.notices n WHERE n.cause = 'e2e-s1';
    SELECT n.id INTO v_s2 FROM public.notices n WHERE n.cause = 'e2e-s2';
    SELECT n.id INTO v_s3 FROM public.notices n WHERE n.cause = 'e2e-s3';
    SELECT n.id INTO v_s4 FROM public.notices n WHERE n.cause = 'e2e-s4';
    SELECT n.id INTO v_s5 FROM public.notices n WHERE n.cause = 'e2e-s5';
    SELECT n.id INTO v_s6 FROM public.notices n WHERE n.cause = 'e2e-s6';
    -- the global holder of all three reads all six, in order from n1 on (the first page starts the list; the scratch ones are its oldest)
    PERFORM pg_temp.b10_as(v_g);
    v_json := public.admin_screening_notices(50);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['items', 'next', 'unseen']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'items' -> 0) k) IS DISTINCT FROM ARRAY['country', 'created_at', 'event', 'facts', 'id', 'seen']
       OR (SELECT array_agg(i ->> 'id' ORDER BY ord) FILTER (WHERE (i ->> 'id')::uuid IN (v_s1, v_s2, v_s3, v_s4, v_s5, v_s6))
             FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_s1::text, v_s2::text, v_s3::text, v_s4::text, v_s5::text, v_s6::text]
       OR (v_json ->> 'unseen')::bigint <> v_base_g + 6 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): the holder of all three does not read the six staff notices in order with its keys: %', v_json;
    END IF;
    IF (SELECT i ->> 'country' FROM jsonb_array_elements(v_json -> 'items') i WHERE (i ->> 'id')::uuid = v_s2) IS DISTINCT FROM v_code::text
       OR jsonb_typeof((SELECT i -> 'country' FROM jsonb_array_elements(v_json -> 'items') i WHERE (i ->> 'id')::uuid = v_s4)) <> 'null'
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE (i ->> 'id')::uuid IN (v_n1, v_n2, v_n3, v_n4, v_n5, v_o1)) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): a staff notice''s country is wrong, or a person''s notice is in the staff reader';
    END IF;
    -- paging from the newest scratch notice: the five after it, two at a time
    v_json := public.admin_screening_notices(2, v_s1);
    v_json2 := public.admin_screening_notices(2, v_s3);
    IF (SELECT array_agg(i ->> 'id' ORDER BY ord) FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_s2::text, v_s3::text]
       OR v_json ->> 'next' IS DISTINCT FROM v_s3::text
       OR (SELECT array_agg(i ->> 'id' ORDER BY ord) FROM jsonb_array_elements(v_json2 -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_s4::text, v_s5::text]
       OR v_json2 ->> 'next' IS DISTINCT FROM v_s5::text
       OR (public.admin_screening_notices(2, v_s5) -> 'next') IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): the staff reader''s pages are not the next two after the position';
    END IF;
    -- the holder of view alone reads the failures (s2, s3, s6) and no other event's
    PERFORM pg_temp.b10_as(v_v);
    v_json := public.admin_screening_notices(50);
    IF (SELECT array_agg(i ->> 'id' ORDER BY ord) FILTER (WHERE (i ->> 'id')::uuid IN (v_s1, v_s2, v_s3, v_s4, v_s5, v_s6))
          FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_s2::text, v_s3::text, v_s6::text]
       OR (v_json ->> 'unseen')::bigint <> v_base_v + 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): a holder of view alone does not read the failures alone: %', v_json;
    END IF;
    IF pg_temp.b10_refusal(format('SELECT public.admin_screening_notices(20, %L)', v_s1)) <> 'badValue'
       OR pg_temp.b10_refusal(format('SELECT public.admin_screening_notices(20, %L)', v_n1)) <> 'badValue'
       OR pg_temp.b10_refusal('SELECT public.admin_screening_notices(0)') <> 'badValue' OR pg_temp.b10_refusal('SELECT public.admin_screening_notices(51)') <> 'badValue'
       OR pg_temp.b10_refusal(format('SELECT public.admin_screening_notices(20, %L)', v_s2)) <> 'none' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): a position the caller cannot read, or a bad limit, is not refused badValue';
    END IF;
    -- the holder scoped to the first country reads its notices of its events (s1, s2) and none of another country or with no country
    PERFORM pg_temp.b10_as(v_x);
    v_json := public.admin_screening_notices(50);
    IF (SELECT array_agg(i ->> 'id' ORDER BY ord) FILTER (WHERE (i ->> 'id')::uuid IN (v_s1, v_s2, v_s3, v_s4, v_s5, v_s6))
          FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord)) IS DISTINCT FROM ARRAY[v_s1::text, v_s2::text]
       OR (v_json ->> 'unseen')::bigint <> v_base_x + 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): a holder scoped to one country does not read that country''s notices alone: %', v_json;
    END IF;
    IF (public.my_notices_unseen() ->> 'staff')::bigint <> v_base_x + 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): the unseen door''s staff count is not what the staff reader answers';
    END IF;
    -- a person with no permission, a member, and a caller with a role that holds nothing are refused
    PERFORM pg_temp.b10_as(v_s);
    IF pg_temp.b10_refusal('SELECT public.admin_screening_notices()') <> 'permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): a member is not refused permissionDenied';
    END IF;
    PERFORM pg_temp.b10_as(v_nn);
    IF pg_temp.b10_refusal('SELECT public.admin_screening_notices()') <> 'permissionDenied' OR public.my_notices_unseen() -> 'staff' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): a person with no permission is not refused, or has a staff count';
    END IF;
    -- marking the staff list read clears the holder's staff count, and leaves the member audience alone
    PERFORM pg_temp.b10_as(v_v);
    PERFORM public.my_notices_seen('staff');
    v_json := public.admin_screening_notices(50);
    IF (v_json ->> 'unseen')::bigint <> 0 OR (public.my_notices_unseen() ->> 'staff')::bigint <> 0
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE NOT (i ->> 'seen')::boolean)
       OR EXISTS (SELECT 1 FROM public.notice_seen s WHERE s.user_id = v_v AND s.audience = 'member') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof (d): marking the staff list read does not clear its count, or touched the member audience: %', v_json;
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b10-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b10-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_s, v_o, v_t, v_w, v_rl, v_g, v_v, v_x, v_nn))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b10f4-%')
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE title LIKE 'e2e-mig-s2b10f4-%') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261212030300') ON CONFLICT DO NOTHING;
