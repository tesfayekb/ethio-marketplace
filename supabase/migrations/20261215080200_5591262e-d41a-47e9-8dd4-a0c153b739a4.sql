-- Cursor stage 3 a1, file 2 of 4 — THE PANEL DOORS (brief docs/governance/briefs/cursor-stage3-a1.md, contract 4; DEC-659).
--   Each panel (Account, Seller, Admin) reads and marks its own notices; a panel's list is read by group; one call answers every panel's count.
--   1. notice_seen.audience takes member, staff (the audience doors' words, which stay) and account, selling, admin (the panels').
--   2. notice_panel_unseen(p_user, p_panel) — the ONE counting of a panel's unseen notices, the service role's alone: a member panel counts the person's
--      notices whose event's panel it is, the admin panel the staff notices notices_staff_scope reaches (NULL when it reaches none for the person), each
--      newer than the LATER of the person's notice_seen rows for the panel and for the older audience (member for a member panel, staff for admin), at
--      most 100. my_unseen and my_panel_notices both ask it, so the two never differ.
--   3. my_unseen(), class signed-in-reader: {"panels": {"account": {"notices": n}, "selling": {"notices": n}, "admin": {"notices": n} or null}}.
--   4. my_panel_notices(p_panel, p_group, p_limit, p_before), class signed-in-reader: the panel's list, newest first by (created_at, id), keyset by
--      p_before, with each notice's group and priority (the event's), seen, and listing as my_notices answers it (the member panels; null for admin).
--   5. my_panel_seen(p_panel), class owner, the dial notice_seen: writes the caller's own notice_seen row of the panel's word with clock_timestamp().
--   A panel, a group, a limit or a position the call would not answer is badValue. The audience doors (my_notices, my_notices_unseen, my_notices_seen)
--   are untouched and stay until the screens have moved (the brief's LEFT). Chained after file 1 (the mark 20261215100000). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261215100000') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2: the mark 20261215100000 (file 1) must be applied first';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c
                  WHERE c.table_schema = 'public' AND c.table_name = 'notice_events' AND c.column_name IN ('grp', 'priority', 'panel', 'enabled')
                  GROUP BY c.table_name HAVING count(*) = 4) THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2: the control columns of file 1 are missing';
  END IF;
  IF to_regclass('public.notices') IS NULL OR to_regclass('public.notice_seen') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2: the notice tables are missing';
  END IF;
  IF to_regprocedure('public.my_unseen()') IS NOT NULL OR to_regprocedure('public.my_panel_notices(text,text,integer,uuid)') IS NOT NULL
     OR to_regprocedure('public.my_panel_seen(text)') IS NOT NULL OR to_regprocedure('public.notice_panel_unseen(uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2: a panel door or its helper already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.notice_seen'::regclass AND k.contype = 'c' AND k.conname = 'notice_seen_audience_check') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2: the CHECK notice_seen_audience_check is not there to widen';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'notice_seen')
     OR to_regprocedure('public.notices_staff_scope(uuid)') IS NULL
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2: the dial, the staff scope or the door shell this file calls is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the wider words of a seen mark
ALTER TABLE public.notice_seen
  DROP CONSTRAINT notice_seen_audience_check,
  ADD CONSTRAINT notice_seen_audience_check CHECK (audience IN ('member', 'staff', 'account', 'selling', 'admin'));

-- ------------------------------------------------------------ 2. the one counting of a panel's unseen notices
CREATE FUNCTION public.notice_panel_unseen(p_user uuid, p_panel text)
RETURNS bigint
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_seen timestamptz;
  v_n    bigint;
BEGIN
  -- the later of the panel's own mark and the audience's older one (member for a member panel, staff for admin)
  SELECT max(s.seen_at) INTO v_seen
    FROM public.notice_seen s
   WHERE s.user_id = p_user AND s.audience IN (p_panel, CASE WHEN p_panel = 'admin' THEN 'staff' ELSE 'member' END);
  IF p_panel = 'admin' THEN
    -- no staff notice reachable for the person: the panel is not theirs (NULL), as my_notices_unseen's staff count is null
    IF NOT EXISTS (SELECT 1 FROM public.notices_staff_scope(p_user)) THEN
      RETURN NULL;
    END IF;
    SELECT count(*) INTO v_n FROM (
      SELECT 1 FROM public.notices n
        JOIN public.notices_staff_scope(p_user) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
       WHERE n.user_id IS NULL AND (v_seen IS NULL OR n.created_at > v_seen) LIMIT 100) c;
  ELSE
    SELECT count(*) INTO v_n FROM (
      SELECT 1 FROM public.notices n
        JOIN public.notice_events e ON e.event = n.event
       WHERE n.user_id = p_user AND e.panel = p_panel AND (v_seen IS NULL OR n.created_at > v_seen) LIMIT 100) c;
  END IF;
  RETURN v_n;
END
$function$;
COMMENT ON FUNCTION public.notice_panel_unseen(uuid, text) IS
  'Cursor stage 3 a1 (contract 4): the one counting of a panel''s unseen notices for a person, at most 100: a member panel counts the person''s notices of the panel''s events, the admin panel the staff notices notices_staff_scope reaches (NULL when it reaches none), each newer than the later of the person''s notice_seen rows for the panel and for the older audience. Read by my_unseen and my_panel_notices; the service role''s alone.';

-- ------------------------------------------------------------ 3. every panel's count in one call
CREATE FUNCTION public.my_unseen()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx   public.door_ctx := public.door_context('reader');
  v_uid   uuid := v_ctx.uid;
  v_admin bigint;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_admin := public.notice_panel_unseen(v_uid, 'admin');
  RETURN jsonb_build_object('panels', jsonb_build_object(
    'account', jsonb_build_object('notices', public.notice_panel_unseen(v_uid, 'account')),
    'selling', jsonb_build_object('notices', public.notice_panel_unseen(v_uid, 'selling')),
    'admin', CASE WHEN v_admin IS NOT NULL THEN jsonb_build_object('notices', v_admin) END));
END
$function$;
COMMENT ON FUNCTION public.my_unseen() IS
  'Cursor stage 3 a1 (contract 4): how many notices the caller has not seen in each panel, at most 100 each; the admin count is null for a caller whom notices_staff_scope reaches no staff notice for. Reads only.';

-- ------------------------------------------------------------ 4. a panel's list
CREATE FUNCTION public.my_panel_notices(p_panel text, p_group text DEFAULT NULL, p_limit integer DEFAULT 20, p_before uuid DEFAULT NULL)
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
  v_ids    uuid[];
  v_more   boolean;
  v_items  jsonb;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_panel IS NULL OR p_panel NOT IN ('account', 'selling', 'admin') THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_group IS NOT NULL AND p_group NOT IN ('messages', 'ads', 'account', 'community', 'staff') THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a position that is not a notice this call would answer (the panel's, in the group asked for) is refused: one answer for "not yours" and "not there"
  IF p_before IS NOT NULL THEN
    IF p_panel = 'admin' THEN
      SELECT n.created_at INTO v_at
        FROM public.notices n
        JOIN public.notice_events e ON e.event = n.event
        JOIN public.notices_staff_scope(v_uid) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
       WHERE n.id = p_before AND n.user_id IS NULL AND (p_group IS NULL OR e.grp = p_group);
    ELSE
      SELECT n.created_at INTO v_at
        FROM public.notices n
        JOIN public.notice_events e ON e.event = n.event
       WHERE n.id = p_before AND n.user_id = v_uid AND e.panel = p_panel AND (p_group IS NULL OR e.grp = p_group);
    END IF;
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue'); END IF;
  END IF;
  -- the later of the panel's mark and the audience's older one
  SELECT max(s.seen_at) INTO v_seen
    FROM public.notice_seen s
   WHERE s.user_id = v_uid AND s.audience IN (p_panel, CASE WHEN p_panel = 'admin' THEN 'staff' ELSE 'member' END);
  -- one more than the page, keyset on the table's own two indexes: the member's by (user_id, created_at, id), the staff's by (created_at, id)
  IF p_panel = 'admin' THEN
    SELECT array_agg(y.id ORDER BY y.created_at DESC, y.id DESC) INTO v_ids
      FROM (SELECT n.id, n.created_at
              FROM public.notices n
              JOIN public.notice_events e ON e.event = n.event
              JOIN public.notices_staff_scope(v_uid) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries))
             WHERE n.user_id IS NULL AND (p_group IS NULL OR e.grp = p_group) AND (p_before IS NULL OR (n.created_at, n.id) < (v_at, p_before))
             ORDER BY n.created_at DESC, n.id DESC
             LIMIT p_limit + 1) y;
  ELSE
    SELECT array_agg(y.id ORDER BY y.created_at DESC, y.id DESC) INTO v_ids
      FROM (SELECT n.id, n.created_at
              FROM public.notices n
              JOIN public.notice_events e ON e.event = n.event
             WHERE n.user_id = v_uid AND e.panel = p_panel AND (p_group IS NULL OR e.grp = p_group)
               AND (p_before IS NULL OR (n.created_at, n.id) < (v_at, p_before))
             ORDER BY n.created_at DESC, n.id DESC
             LIMIT p_limit + 1) y;
  END IF;
  v_more := coalesce(array_length(v_ids, 1), 0) > p_limit;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
             'id', x.id, 'event', x.event, 'group', e.grp, 'priority', e.priority, 'facts', x.facts,
             'country', x.country_code, 'created_at', x.created_at,
             'seen', v_seen IS NOT NULL AND x.created_at <= v_seen,
             'listing', CASE WHEN p_panel <> 'admin' THEN
                          (SELECT jsonb_build_object('id', l.id, 'public_id', l.public_id, 'title', l.title)
                             FROM public.listings l
                            WHERE l.id = CASE WHEN x.facts ->> 'listing' ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                                              THEN (x.facts ->> 'listing')::uuid END
                              AND l.seller_id = v_uid) END)
           ORDER BY t.ord), '[]'::jsonb)
    INTO v_items
    FROM unnest(v_ids[1:p_limit]) WITH ORDINALITY t(id, ord)
    JOIN public.notices x ON x.id = t.id
    JOIN public.notice_events e ON e.event = x.event;
  RETURN jsonb_build_object('items', v_items, 'next', CASE WHEN v_more THEN to_jsonb(v_ids[p_limit]) END,
                            'unseen', coalesce(public.notice_panel_unseen(v_uid, p_panel), 0));
END
$function$;
COMMENT ON FUNCTION public.my_panel_notices(text, text, integer, uuid) IS
  'Cursor stage 3 a1 (contract 4): a panel''s notices for the caller, newest first, keyset by the last id, optionally of one group, with each notice''s group, priority, seen, the caller''s own ad when a fact names one (member panels), and the panel''s unseen count. The admin panel is the staff notices notices_staff_scope reaches for the caller. Reads only.';

-- ------------------------------------------------------------ 5. marking a panel read
CREATE FUNCTION public.my_panel_seen(p_panel text)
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
  IF p_panel IS NULL OR p_panel NOT IN ('account', 'selling', 'admin') THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the caller's own row only: the update names the caller's key; the first mark and the race of two first marks fall to the upsert
  UPDATE public.notice_seen SET seen_at = v_at WHERE user_id = v_ctx.uid AND audience = p_panel;
  IF NOT FOUND THEN
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_ctx.uid, p_panel, v_at)
    ON CONFLICT (user_id, audience) DO UPDATE SET seen_at = EXCLUDED.seen_at;
  END IF;
  RETURN jsonb_build_object('seen_at', v_at);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('my_panel_seen', 'notice_seen', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.my_panel_seen(text) IS
  'Cursor stage 3 a1 (contract 4): marks the caller''s own account, selling or admin notice list read now; writes only the caller''s own notice_seen row of that word, which holds no person''s text.';

REVOKE ALL ON FUNCTION public.notice_panel_unseen(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_panel_unseen(uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.my_unseen() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_unseen() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_panel_notices(text, text, integer, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_panel_notices(text, text, integer, uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_panel_seen(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_panel_seen(text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the helper is the service role's alone; each door is executable by authenticated and the service role and by neither anon nor
--       PUBLIC; flags as declared; the bodies this file declares; the widened CHECK takes the five words and refuses another.
--   (b) the counts, key by key, as a scratch member with notices in each member panel, with none, with a hundred and one, and with the member mark.
--   (c) the list, key by key: order, paging, the group filter that keeps and one that drops, the listing, never another person's notice; every badValue.
--   (d) marking: a panel marked read leaves the other panel's count and the member row alone; the dial; no session; the older audience words.
--   (e) the admin panel as a scratch staff holder scoped to one country, and as a member: its own country's notices of its events alone, the group
--       filter, the position outside its reach, marking it read, and the older staff mark.
--   (f) the reads' plans use the notices' own indexes.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_pre     text := 'q' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_ev_acc  text;
  v_ev_sel  text;
  v_ev_com  text;
  v_ev_adm  text;
  v_ev_dec  text;
  v_s       uuid := gen_random_uuid();
  v_o       uuid := gen_random_uuid();
  v_t       uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_p       uuid := gen_random_uuid();
  v_rl      uuid := gen_random_uuid();
  v_x       uuid := gen_random_uuid();
  v_y       uuid := gen_random_uuid();
  v_nn      uuid := gen_random_uuid();
  v_role_x  uuid;
  v_role_y  uuid;
  v_role_n  uuid;
  v_ad_s    uuid := gen_random_uuid();
  v_ad_o    uuid := gen_random_uuid();
  v_ad_x    uuid := gen_random_uuid();
  v_n1      uuid;
  v_n2      uuid;
  v_n3      uuid;
  v_n4      uuid;
  v_n5      uuid;
  v_n6      uuid;
  v_o1      uuid;
  v_p1      uuid;
  v_p2      uuid;
  v_p3      uuid;
  v_a1      uuid;
  v_a2      uuid;
  v_a3      uuid;
  v_a4      uuid;
  v_json    jsonb;
  v_json2   jsonb;
  v_before  timestamptz;
  v_plan    text;
  v_state   text;
  v_msg     text;
  v_fn      text;
  v_i       integer;
  v_fns     text[] := ARRAY['notice_panel_unseen(uuid,text)', 'my_unseen()', 'my_panel_notices(text,text,integer,uuid)', 'my_panel_seen(text)'];
  v_md5s    text[] := ARRAY['43406e47fbd8fcfbadea7cc120377d37', '5f0d4caa26890424a6a9449219bc311f', '6846ed50b5f61c8b1ac81d5bbc5218bc', 'ac66b4e2927f7a1233cbc1b7b8f3089d'];
  v_vol     text[] := ARRAY['s', 's', 's', 'v'];
BEGIN
  -- (a) the catalog
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_i > 1) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3a1f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_ev_acc := v_pre || '.acc';
    v_ev_sel := v_pre || '.sel';
    v_ev_com := v_pre || '.com';
    v_ev_adm := v_pre || '.adm';
    v_ev_dec := v_pre || '.dec';
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the CHECK: the five words are taken, another is refused
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_s, v_o, v_t, v_w, v_p, v_rl, v_x, v_y, v_nn]) u;
    INSERT INTO public.notice_seen (user_id, audience, seen_at)
    SELECT v_t, a, now() FROM unnest(ARRAY['member', 'staff', 'account', 'selling', 'admin']) a;
    IF (SELECT count(*) FROM public.notice_seen WHERE user_id = v_t) <> 5 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (a): the five words of a seen mark are not all taken';
    END IF;
    DELETE FROM public.notice_seen WHERE user_id = v_t;
    BEGIN
      INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_t, 'nobody', now());
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (a): a seen mark of a word of no panel was taken';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    -- the scene: a scratch market and three ads (the caller's, another person's, a staff holder's own)
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad_s, v_s, v_cat, v_city, v_tag || ' the callers ad', 'scratch description of the first ad', v_code, 'draft', 'fixed', 100, v_cur),
           (v_ad_o, v_o, v_cat, v_city, v_tag || ' the others ad', 'scratch description of the second ad', v_code, 'draft', 'fixed', 100, v_cur),
           (v_ad_x, v_x, v_cat, v_city, v_tag || ' the holders ad', 'scratch description of the third ad', v_code, 'draft', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad_s, v_city, 1), (v_ad_o, v_city, 1), (v_ad_x, v_city, 1);
    -- the staff holders: x (view and decide) scoped to the first country, y (view alone) scoped to the second, nn (a role that holds nothing); each
    -- holder has a verified factor and a session that used it just now (the session's id is the person's own id); the callers' own ceilings
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-x', v_tag) RETURNING id INTO v_role_x;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-y', v_tag) RETURNING id INTO v_role_y;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-n', v_tag) RETURNING id INTO v_role_n;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_x, 'view'), (v_role_x, 'decide'), (v_role_y, 'view')) AS t(role_id, act)
      JOIN public.resources r ON r.name = 'screening' JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_x, v_role_y)) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_x, v_role_x, 'country', v_code), (v_y, v_role_y, 'country', v_code2);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_nn, v_role_n, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_x, v_y]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_x, v_y]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_x, v_y]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'notice_seen', 1000 FROM unnest(ARRAY[v_s, v_o, v_t, v_w, v_p, v_x, v_y, v_nn]) u;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_rl, 'notice_seen', 1);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s3a1p_as(p_user uuid) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', p_user::text)::text, true)
    $as$;
    -- the refusal a statement answers (the code before its colon), or none: a reader raises the PGRST body of its code, a door answers ok false
    CREATE FUNCTION pg_temp.s3a1p_refusal(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    DECLARE v_j jsonb;
    BEGIN
      EXECUTE p_sql INTO v_j;
      IF jsonb_typeof(v_j) = 'object' AND v_j ->> 'ok' = 'false' THEN RETURN split_part(v_j ->> 'message', ':', 1); END IF;
      RETURN 'none';
    EXCEPTION
      WHEN SQLSTATE 'P0D01' THEN RETURN split_part(SQLERRM, ':', 1);
      WHEN SQLSTATE 'PGRST' THEN RETURN split_part(SQLERRM::jsonb ->> 'message', ':', 1);
    END $r$;
    CREATE FUNCTION pg_temp.s3a1p_ids(p_json jsonb) RETURNS text[] LANGUAGE sql AS $i$
      SELECT coalesce(array_agg(i ->> 'id' ORDER BY ord), ARRAY[]::text[]) FROM jsonb_array_elements(p_json -> 'items') WITH ORDINALITY t(i, ord)
    $i$;
    REVOKE ALL ON FUNCTION pg_temp.s3a1p_as(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1p_refusal(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3a1p_ids(jsonb) FROM PUBLIC;

    -- the scratch events: an account event, two selling events of two groups, two staff events (view, decide) of two groups
    INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel) VALUES
      (v_ev_acc, 'member', NULL, NULL, 500, 'account', 'routine', 'account'),
      (v_ev_sel, 'member', NULL, NULL, 500, 'ads', 'important', 'selling'),
      (v_ev_com, 'member', NULL, NULL, 500, 'community', 'urgent', 'selling'),
      (v_ev_adm, 'staff', 'screening', 'view', 500, 'staff', 'important', 'admin'),
      (v_ev_dec, 'staff', 'screening', 'decide', 500, 'community', 'routine', 'admin');
    -- the member's notices, newest first n1 .. n5, a minute apart: selling n1 (the caller's ad), n3 (the other group), n4 (another person's ad); account n2, n5
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES
      (v_ev_sel, v_s, 'e2e-m1', jsonb_build_object('listing', v_ad_s::text), now() - interval '1 minute'),
      (v_ev_acc, v_s, 'e2e-m2', '{}'::jsonb, now() - interval '2 minutes'),
      (v_ev_com, v_s, 'e2e-m3', '{}'::jsonb, now() - interval '3 minutes'),
      (v_ev_sel, v_s, 'e2e-m4', jsonb_build_object('listing', v_ad_o::text), now() - interval '4 minutes'),
      (v_ev_acc, v_s, 'e2e-m5', jsonb_build_object('conversation', 'c-1'), now() - interval '5 minutes'),
      (v_ev_sel, v_o, 'e2e-m6', '{}'::jsonb, now() - interval '1 minute');
    INSERT INTO public.notices (event, user_id, cause, facts, created_at)
    SELECT v_ev_acc, v_w, 'e2e-w' || g, '{}'::jsonb, now() - make_interval(mins => g) FROM generate_series(1, 101) g;
    SELECT n.id INTO v_n1 FROM public.notices n WHERE n.cause = 'e2e-m1';
    SELECT n.id INTO v_n2 FROM public.notices n WHERE n.cause = 'e2e-m2';
    SELECT n.id INTO v_n3 FROM public.notices n WHERE n.cause = 'e2e-m3';
    SELECT n.id INTO v_n4 FROM public.notices n WHERE n.cause = 'e2e-m4';
    SELECT n.id INTO v_n5 FROM public.notices n WHERE n.cause = 'e2e-m5';
    SELECT n.id INTO v_o1 FROM public.notices n WHERE n.cause = 'e2e-m6';

    -- (b) the counts
    PERFORM pg_temp.s3a1p_as(v_t);
    IF public.my_unseen() IS DISTINCT FROM jsonb_build_object('panels', jsonb_build_object(
         'account', jsonb_build_object('notices', 0), 'selling', jsonb_build_object('notices', 0), 'admin', NULL)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): a person with no notice does not count 0 and 0 and no admin: %', public.my_unseen();
    END IF;
    PERFORM pg_temp.s3a1p_as(v_s);
    v_json := public.my_unseen();
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['panels']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'panels') k) IS DISTINCT FROM ARRAY['account', 'admin', 'selling']
       OR (SELECT array_agg(k) FROM jsonb_object_keys(v_json -> 'panels' -> 'account') k) IS DISTINCT FROM ARRAY['notices']
       OR (v_json -> 'panels' -> 'account' ->> 'notices')::integer <> 2 OR (v_json -> 'panels' -> 'selling' ->> 'notices')::integer <> 3
       OR jsonb_typeof(v_json -> 'panels' -> 'admin') <> 'null' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): the member''s counts are not 2 account, 3 selling and no admin, with their keys: %', v_json;
    END IF;
    PERFORM pg_temp.s3a1p_as(v_w);
    v_json := public.my_unseen();
    IF (v_json -> 'panels' -> 'account' ->> 'notices')::integer <> 100 OR (v_json -> 'panels' -> 'selling' ->> 'notices')::integer <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): a hundred and one notices do not count 100: %', v_json;
    END IF;
    -- the member mark of the older audience words: p1 (account, 1 minute), p2 (account, 10 minutes), p3 (selling, 10 minutes) and a mark 5 minutes back
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES
      (v_ev_acc, v_p, 'e2e-p1', '{}'::jsonb, now() - interval '1 minute'),
      (v_ev_acc, v_p, 'e2e-p2', '{}'::jsonb, now() - interval '10 minutes'),
      (v_ev_sel, v_p, 'e2e-p3', '{}'::jsonb, now() - interval '10 minutes');
    SELECT n.id INTO v_p1 FROM public.notices n WHERE n.cause = 'e2e-p1';
    SELECT n.id INTO v_p2 FROM public.notices n WHERE n.cause = 'e2e-p2';
    SELECT n.id INTO v_p3 FROM public.notices n WHERE n.cause = 'e2e-p3';
    PERFORM pg_temp.s3a1p_as(v_p);
    IF (public.my_unseen() -> 'panels' -> 'account' ->> 'notices')::integer <> 2 OR (public.my_unseen() -> 'panels' -> 'selling' ->> 'notices')::integer <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): before any mark the counts are not 2 and 1';
    END IF;
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_p, 'member', now() - interval '5 minutes');
    v_json := public.my_unseen();
    IF (v_json -> 'panels' -> 'account' ->> 'notices')::integer <> 1 OR (v_json -> 'panels' -> 'selling' ->> 'notices')::integer <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): a notice older than the member mark is not seen in its panel: %', v_json;
    END IF;
    v_json := public.my_panel_notices('account');
    IF (SELECT array_agg((i ->> 'id') || ':' || (i ->> 'seen') ORDER BY ord) FROM jsonb_array_elements(v_json -> 'items') WITH ORDINALITY t(i, ord))
         IS DISTINCT FROM ARRAY[v_p1::text || ':false', v_p2::text || ':true'] OR (v_json ->> 'unseen')::integer <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): the list does not read p1 unseen and p2 seen under the member mark: %', v_json;
    END IF;
    -- a panel mark older than the member mark changes nothing (the later of the two rules); a newer one clears the panel
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_p, 'account', now() - interval '8 minutes');
    IF (public.my_unseen() -> 'panels' -> 'account' ->> 'notices')::integer <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): a panel mark older than the member mark made the panel more seen or less';
    END IF;
    UPDATE public.notice_seen SET seen_at = now() - interval '30 seconds' WHERE user_id = v_p AND audience = 'account';
    v_json := public.my_panel_notices('account');
    IF (public.my_unseen() -> 'panels' -> 'account' ->> 'notices')::integer <> 0 OR (v_json ->> 'unseen')::integer <> 0
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE NOT (i ->> 'seen')::boolean) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (b): a panel mark newer than both does not clear the panel: %', v_json;
    END IF;

    -- (c) the list
    PERFORM pg_temp.s3a1p_as(v_t);
    IF public.my_panel_notices('selling') IS DISTINCT FROM jsonb_build_object('items', '[]'::jsonb, 'next', NULL, 'unseen', 0)
       OR public.my_panel_notices('admin') IS DISTINCT FROM jsonb_build_object('items', '[]'::jsonb, 'next', NULL, 'unseen', 0) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): a person with no notice does not read an empty list in selling and in admin';
    END IF;
    PERFORM pg_temp.s3a1p_as(v_s);
    v_json := public.my_panel_notices('selling');
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['items', 'next', 'unseen']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'items' -> 0) k)
          IS DISTINCT FROM ARRAY['country', 'created_at', 'event', 'facts', 'group', 'id', 'listing', 'priority', 'seen']
       OR pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_n1::text, v_n3::text, v_n4::text]
       OR v_json -> 'next' IS DISTINCT FROM 'null'::jsonb OR (v_json ->> 'unseen')::integer <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): the selling list is not n1, n3, n4 with its keys and 3 unseen: %', v_json;
    END IF;
    IF (v_json -> 'items' -> 0 ->> 'group') IS DISTINCT FROM 'ads' OR (v_json -> 'items' -> 0 ->> 'priority') IS DISTINCT FROM 'important'
       OR (v_json -> 'items' -> 1 ->> 'group') IS DISTINCT FROM 'community' OR (v_json -> 'items' -> 1 ->> 'priority') IS DISTINCT FROM 'urgent'
       OR jsonb_typeof(v_json -> 'items' -> 0 -> 'country') <> 'null' OR (v_json -> 'items' -> 0 ->> 'event') IS DISTINCT FROM v_ev_sel
       OR (v_json -> 'items' -> 0 -> 'facts') IS DISTINCT FROM jsonb_build_object('listing', v_ad_s::text)
       OR (v_json -> 'items' -> 0 ->> 'created_at')::timestamptz IS DISTINCT FROM (SELECT n.created_at FROM public.notices n WHERE n.id = v_n1) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): an item''s group, priority, country, event, facts or time is not the notice''s: %', v_json;
    END IF;
    IF v_json -> 'items' -> 0 -> 'listing' IS DISTINCT FROM jsonb_build_object('id', v_ad_s, 'public_id', (SELECT l.public_id FROM public.listings l WHERE l.id = v_ad_s), 'title', v_tag || ' the callers ad')
       OR jsonb_typeof(v_json -> 'items' -> 1 -> 'listing') <> 'null' OR jsonb_typeof(v_json -> 'items' -> 2 -> 'listing') <> 'null' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): the ad is told for the caller''s own ad alone: %', v_json;
    END IF;
    v_json := public.my_panel_notices('account');
    IF pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_n2::text, v_n5::text] OR (v_json ->> 'unseen')::integer <> 2
       OR (v_json -> 'items' -> 0 ->> 'group') IS DISTINCT FROM 'account' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): the account list is not n2, n5 of the group account with 2 unseen: %', v_json;
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(public.my_panel_notices('selling') -> 'items') i WHERE (i ->> 'id')::uuid IN (v_o1, v_n2, v_n5))
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(public.my_panel_notices('account') -> 'items') i WHERE (i ->> 'id')::uuid IN (v_o1, v_n1, v_n3, v_n4)) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): another person''s notice, or the other panel''s, is in a list';
    END IF;
    -- paging by the last id
    v_json := public.my_panel_notices('selling', NULL, 2);
    IF pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_n1::text, v_n3::text] OR v_json ->> 'next' IS DISTINCT FROM v_n3::text THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): the first page of two is not n1, n3 with n3 as the next: %', v_json;
    END IF;
    v_json := public.my_panel_notices('selling', NULL, 2, v_n3);
    IF pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_n4::text] OR v_json -> 'next' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): the last page is not n4 with no next: %', v_json;
    END IF;
    v_json := public.my_panel_notices('selling', NULL, 3);
    IF v_json -> 'next' IS DISTINCT FROM 'null'::jsonb OR jsonb_array_length(v_json -> 'items') <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): a page exactly the size of the list has a next';
    END IF;
    -- the group filter: one that keeps, one that drops, one of another panel's group, and a position outside the group
    v_json := public.my_panel_notices('selling', 'ads');
    v_json2 := public.my_panel_notices('selling', 'community');
    IF pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_n1::text, v_n4::text] OR pg_temp.s3a1p_ids(v_json2) IS DISTINCT FROM ARRAY[v_n3::text]
       OR jsonb_array_length(public.my_panel_notices('selling', 'account') -> 'items') <> 0
       OR pg_temp.s3a1p_ids(public.my_panel_notices('account', 'account')) IS DISTINCT FROM ARRAY[v_n2::text, v_n5::text]
       OR jsonb_array_length(public.my_panel_notices('account', 'ads') -> 'items') <> 0 OR (v_json ->> 'unseen')::integer <> 3 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): the group filter does not keep its group and drop the others (the count stays the panel''s)';
    END IF;
    v_json := public.my_panel_notices('selling', 'ads', 1);
    IF pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_n1::text] OR v_json ->> 'next' IS DISTINCT FROM v_n1::text
       OR pg_temp.s3a1p_ids(public.my_panel_notices('selling', 'ads', 1, v_n1)) IS DISTINCT FROM ARRAY[v_n4::text] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): paging inside a group is not the group''s own order';
    END IF;
    -- the refusals
    IF pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('nobody')$q$) <> 'badValue' OR pg_temp.s3a1p_refusal('SELECT public.my_panel_notices(NULL)') <> 'badValue'
       OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling', 'nobody')$q$) <> 'badValue'
       OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling', NULL, 0)$q$) <> 'badValue'
       OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling', NULL, 51)$q$) <> 'badValue'
       OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling', NULL, NULL)$q$) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'selling', v_o1)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'selling', gen_random_uuid())) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'selling', v_n2)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, %L, 20, %L)', 'selling', 'community', v_n1)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'admin', v_n1)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'selling', v_n3)) <> 'none'
       OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling', NULL, 50)$q$) <> 'none'
       OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling', NULL, 1)$q$) <> 'none' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (c): a bad panel, group, limit or position is not refused badValue, or a good one is';
    END IF;

    -- (d) marking
    v_json := public.my_panel_seen('selling');
    IF (SELECT array_agg(k) FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['seen_at']
       OR (SELECT s.seen_at FROM public.notice_seen s WHERE s.user_id = v_s AND s.audience = 'selling') IS DISTINCT FROM (v_json ->> 'seen_at')::timestamptz
       OR EXISTS (SELECT 1 FROM public.notice_seen s WHERE s.user_id = v_s AND s.audience <> 'selling') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): marking selling does not write the one row of that word and no other: %', v_json;
    END IF;
    v_json := public.my_unseen();
    IF (v_json -> 'panels' -> 'selling' ->> 'notices')::integer <> 0 OR (v_json -> 'panels' -> 'account' ->> 'notices')::integer <> 2
       OR (public.my_panel_notices('selling') ->> 'unseen')::integer <> 0 OR (public.my_panel_notices('account') ->> 'unseen')::integer <> 2
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(public.my_panel_notices('selling') -> 'items') i WHERE NOT (i ->> 'seen')::boolean)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(public.my_panel_notices('account') -> 'items') i WHERE NOT (i ->> 'seen')::boolean) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): marking selling does not clear selling alone: %', v_json;
    END IF;
    -- a second mark moves the same row; a newer notice after it is unseen
    PERFORM public.my_panel_seen('selling');
    IF (SELECT count(*) FROM public.notice_seen WHERE user_id = v_s) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): a second mark of one panel wrote a second row';
    END IF;
    INSERT INTO public.notices (event, user_id, cause, facts, created_at) VALUES (v_ev_sel, v_s, 'e2e-m7', '{}'::jsonb, now() + interval '1 hour');
    SELECT n.id INTO v_n6 FROM public.notices n WHERE n.cause = 'e2e-m7';
    v_json := public.my_panel_notices('selling', NULL, 1);
    IF (v_json ->> 'unseen')::integer <> 1 OR (v_json -> 'items' -> 0 ->> 'seen')::boolean OR (v_json -> 'items' -> 0 ->> 'id') IS DISTINCT FROM v_n6::text THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): a notice newer than the mark is not unseen: %', v_json;
    END IF;
    -- a panel of no name, a null panel, no session, and the second mark past the dial
    v_json := public.my_panel_seen('nobody');
    v_json2 := public.my_panel_seen(NULL);
    IF (v_json ->> 'message') IS DISTINCT FROM 'badValue' OR (v_json ->> 'ok') IS DISTINCT FROM 'false' OR (v_json2 ->> 'message') IS DISTINCT FROM 'badValue'
       OR (SELECT count(*) FROM public.notice_seen WHERE user_id = v_s) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): a panel of no name is not refused badValue, or wrote a row: % and %', v_json, v_json2;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_json := public.my_panel_seen('selling');
    IF pg_temp.s3a1p_refusal('SELECT public.my_unseen()') <> 'notSignedIn' OR pg_temp.s3a1p_refusal($q$SELECT public.my_panel_notices('selling')$q$) <> 'notSignedIn'
       OR (v_json ->> 'message') IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): a caller with no session is not refused notSignedIn: %', v_json;
    END IF;
    PERFORM pg_temp.s3a1p_as(v_rl);
    v_json := public.my_panel_seen('account');
    v_json2 := public.my_panel_seen('account');
    IF (v_json ->> 'seen_at') IS NULL OR split_part(v_json2 ->> 'message', ':', 1) IS DISTINCT FROM 'rateLimited' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (d): the second mark past the dial is not refused rateLimited: % then %', v_json, v_json2;
    END IF;
    -- the older audience words keep reading: a staff-word mark is the admin panel's older mark (e below); a member mark was read in (b)

    -- (e) the admin panel. Staff notices: a1 (view event, first country, 1 min), a2 (decide event, first country, 2 min), a3 (view event, second
    -- country, 3 min), a4 (view event, no country, 4 min). x (first country, view and decide) reads a1 and a2; y (second country, view alone) reads a3.
    INSERT INTO public.notices (event, country_code, cause, facts, created_at) VALUES
      (v_ev_adm, v_code, 'e2e-a1', jsonb_build_object('listing', v_ad_x::text), now() - interval '1 minute'),
      (v_ev_dec, v_code, 'e2e-a2', jsonb_build_object('job', 'j-2'), now() - interval '2 minutes'),
      (v_ev_adm, v_code2, 'e2e-a3', jsonb_build_object('job', 'j-3'), now() - interval '3 minutes'),
      (v_ev_adm, NULL, 'e2e-a4', '{}'::jsonb, now() - interval '4 minutes');
    SELECT n.id INTO v_a1 FROM public.notices n WHERE n.cause = 'e2e-a1';
    SELECT n.id INTO v_a2 FROM public.notices n WHERE n.cause = 'e2e-a2';
    SELECT n.id INTO v_a3 FROM public.notices n WHERE n.cause = 'e2e-a3';
    SELECT n.id INTO v_a4 FROM public.notices n WHERE n.cause = 'e2e-a4';
    PERFORM pg_temp.s3a1p_as(v_x);
    v_json := public.my_unseen();
    IF (v_json -> 'panels' -> 'admin' ->> 'notices')::integer <> 2 OR (v_json -> 'panels' -> 'account' ->> 'notices')::integer <> 0
       OR (SELECT array_agg(k) FROM jsonb_object_keys(v_json -> 'panels' -> 'admin') k) IS DISTINCT FROM ARRAY['notices'] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): the holder scoped to one country does not count its two staff notices under admin: %', v_json;
    END IF;
    v_json := public.my_panel_notices('admin');
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json -> 'items' -> 0) k)
         IS DISTINCT FROM ARRAY['country', 'created_at', 'event', 'facts', 'group', 'id', 'listing', 'priority', 'seen']
       OR pg_temp.s3a1p_ids(v_json) IS DISTINCT FROM ARRAY[v_a1::text, v_a2::text] OR v_json -> 'next' IS DISTINCT FROM 'null'::jsonb
       OR (v_json ->> 'unseen')::integer <> 2 OR (v_json -> 'items' -> 0 ->> 'country') IS DISTINCT FROM v_code::text
       OR (v_json -> 'items' -> 0 ->> 'group') IS DISTINCT FROM 'staff' OR (v_json -> 'items' -> 0 ->> 'priority') IS DISTINCT FROM 'important'
       OR (v_json -> 'items' -> 1 ->> 'group') IS DISTINCT FROM 'community' OR (v_json -> 'items' -> 1 ->> 'priority') IS DISTINCT FROM 'routine'
       OR jsonb_typeof(v_json -> 'items' -> 0 -> 'listing') <> 'null' OR (v_json -> 'items' -> 0 -> 'facts') IS DISTINCT FROM jsonb_build_object('listing', v_ad_x::text) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): the admin list is not a1, a2 with their country, group, priority and no listing (not even the holder''s own ad): %', v_json;
    END IF;
    IF pg_temp.s3a1p_ids(public.my_panel_notices('admin', 'staff')) IS DISTINCT FROM ARRAY[v_a1::text]
       OR pg_temp.s3a1p_ids(public.my_panel_notices('admin', 'community')) IS DISTINCT FROM ARRAY[v_a2::text]
       OR jsonb_array_length(public.my_panel_notices('admin', 'messages') -> 'items') <> 0
       OR pg_temp.s3a1p_ids(public.my_panel_notices('admin', NULL, 1)) IS DISTINCT FROM ARRAY[v_a1::text]
       OR public.my_panel_notices('admin', NULL, 1) ->> 'next' IS DISTINCT FROM v_a1::text
       OR pg_temp.s3a1p_ids(public.my_panel_notices('admin', NULL, 1, v_a1)) IS DISTINCT FROM ARRAY[v_a2::text] THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): the admin list''s group filter or paging is not the group''s own';
    END IF;
    IF pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'admin', v_a3)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'admin', v_a4)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, %L, 20, %L)', 'admin', 'community', v_a1)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'admin', v_n1)) <> 'badValue'
       OR pg_temp.s3a1p_refusal(format('SELECT public.my_panel_notices(%L, NULL, 20, %L)', 'admin', v_a2)) <> 'none' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): a staff notice outside the holder''s reach, or a person''s notice, is a position of the admin list';
    END IF;
    -- the holder's own selling and account lists are its own notices (none)
    IF jsonb_array_length(public.my_panel_notices('selling') -> 'items') <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): a staff notice is in a member panel';
    END IF;
    -- y reads the other country's notice of the permission it holds; a person with a role that holds nothing, and a member, have no admin panel
    PERFORM pg_temp.s3a1p_as(v_y);
    IF pg_temp.s3a1p_ids(public.my_panel_notices('admin')) IS DISTINCT FROM ARRAY[v_a3::text]
       OR (public.my_unseen() -> 'panels' -> 'admin' ->> 'notices')::integer <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): the holder of the second country and of view alone does not read a3 alone';
    END IF;
    PERFORM pg_temp.s3a1p_as(v_nn);
    IF public.my_unseen() -> 'panels' -> 'admin' IS DISTINCT FROM 'null'::jsonb OR jsonb_array_length(public.my_panel_notices('admin') -> 'items') <> 0
       OR (public.my_panel_notices('admin') ->> 'unseen')::integer <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): a person with a role that holds nothing has an admin panel';
    END IF;
    PERFORM pg_temp.s3a1p_as(v_s);
    IF public.my_unseen() -> 'panels' -> 'admin' IS DISTINCT FROM 'null'::jsonb OR public.my_panel_notices('admin') IS DISTINCT FROM jsonb_build_object('items', '[]'::jsonb, 'next', NULL, 'unseen', 0) THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): a member has an admin panel';
    END IF;
    -- marking the admin panel read clears it, and leaves the member panels alone
    PERFORM pg_temp.s3a1p_as(v_x);
    PERFORM public.my_panel_seen('admin');
    v_json := public.my_panel_notices('admin');
    IF (public.my_unseen() -> 'panels' -> 'admin' ->> 'notices')::integer <> 0 OR (v_json ->> 'unseen')::integer <> 0
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'items') i WHERE NOT (i ->> 'seen')::boolean)
       OR EXISTS (SELECT 1 FROM public.notice_seen s WHERE s.user_id = v_x AND s.audience <> 'admin') THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): marking admin read does not clear it, or wrote another row: %', v_json;
    END IF;
    -- the older staff mark is read with the admin one: y's staff mark (now) clears a3
    PERFORM pg_temp.s3a1p_as(v_y);
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_y, 'staff', now() + interval '1 minute');
    v_json := public.my_panel_notices('admin');
    IF (public.my_unseen() -> 'panels' -> 'admin' ->> 'notices')::integer <> 0 OR (v_json -> 'items' -> 0 ->> 'seen')::boolean IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (e): the older staff mark is not read with the admin one: %', v_json;
    END IF;

    -- (f) the plans: the member's page and count on the member index, the staff page on a notices index, no sequential read of the table
    PERFORM set_config('request.jwt.claims', '{}', true);
    SET LOCAL enable_seqscan = off;
    v_plan := '';
    FOR v_state IN EXECUTE format('EXPLAIN SELECT n.id, n.created_at FROM public.notices n JOIN public.notice_events e ON e.event = n.event WHERE n.user_id = %L AND e.panel = ''selling'' AND (n.created_at, n.id) < (%L, %L) ORDER BY n.created_at DESC, n.id DESC LIMIT 21', v_s, now(), v_n3) LOOP
      v_plan := v_plan || v_state || ' | ';
    END LOOP;
    IF v_plan NOT LIKE '%notices_member_idx%' OR v_plan LIKE '%Seq Scan on notices %' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (f): the member page does not read the member index: %', v_plan;
    END IF;
    v_plan := '';
    FOR v_state IN EXECUTE format('EXPLAIN SELECT 1 FROM public.notices n JOIN public.notice_events e ON e.event = n.event WHERE n.user_id = %L AND e.panel = ''account'' AND n.created_at > %L LIMIT 100', v_s, now()) LOOP
      v_plan := v_plan || v_state || ' | ';
    END LOOP;
    IF v_plan NOT LIKE '%notices_member_idx%' OR v_plan LIKE '%Seq Scan on notices %' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (f): the member count does not read the member index: %', v_plan;
    END IF;
    v_plan := '';
    FOR v_state IN EXECUTE format('EXPLAIN SELECT n.id, n.created_at FROM public.notices n JOIN public.notice_events e ON e.event = n.event JOIN public.notices_staff_scope(%L) sc ON sc.event = n.event AND (sc.countries IS NULL OR n.country_code = ANY (sc.countries)) WHERE n.user_id IS NULL ORDER BY n.created_at DESC, n.id DESC LIMIT 21', v_x) LOOP
      v_plan := v_plan || v_state || ' | ';
    END LOOP;
    IF v_plan NOT LIKE '%notices_staff_idx%' OR v_plan LIKE '%Seq Scan on notices %' THEN
      RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof (f): the staff page does not read the staff index: %', v_plan;
    END IF;
    SET LOCAL enable_seqscan = on;

    RAISE EXCEPTION 'cursor-stage3-a1-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage3-a1-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_s, v_o, v_t, v_w, v_p, v_rl, v_x, v_y, v_nn))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s3a1f2-%')
     OR EXISTS (SELECT 1 FROM public.notice_events WHERE event LIKE v_pre || '.%')
     OR EXISTS (SELECT 1 FROM public.notices WHERE cause LIKE 'e2e-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE title LIKE 'e2e-mig-s3a1f2-%') THEN
    RAISE EXCEPTION 'cursor-stage3-a1 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261215100100') ON CONFLICT DO NOTHING;
