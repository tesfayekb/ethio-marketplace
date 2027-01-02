-- cursor-s2f1, file 18 — A LIFT ENDS ITS ACTION ALONE WHILE THE UNDER-18 CLOSE STANDS, AND AN APPEAL CLOSES WITH ITS ACTION
-- (brief docs/governance/briefs/cursor-s2f1.md, contracts 10 to 14; ruling 2, item 3).
--   account_action_apply: (a) a lift that ends an open action of an account the under-18 rule closed ends the record, its appeal's
--   case, a ban's marks and the Auth service's ban, and nothing else: the account stays deactivated, its ads stay paused with
--   their mark, nobody is told account.restored, one account.lift audit row is written and no ad is answered as moved. The close
--   stands while the person waits in the erasure queue for it, so an account staff have given back is suspended and lifted as any
--   other. A lift with no open action gives the account back and brings every ad still paused with the mark of an ended action.
--   (b) the appeal's case closes at every lift and every ban, whoever names it.
-- e2e-areas: admin-users, admin-standing

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040900') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 18: the mark 20270102040900 must be applied first';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = to_regprocedure('public.account_action_apply(uuid,text,integer,text,uuid,uuid)'))
     IS DISTINCT FROM '73d2f716ccbd4306c945bba21edcb4ea' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 18: the live account_action_apply is not the body this file redeclares';
  END IF;
END
$precheck$;

CREATE OR REPLACE FUNCTION public.account_action_apply(p_person uuid, p_action text, p_days integer, p_reason text, p_case uuid, p_by uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $apply$
DECLARE
  v_open   public.account_actions%ROWTYPE;
  v_reason text := btrim(coalesce(p_reason, ''));
  v_status text;
  v_closed boolean;
  v_end    timestamptz;
  v_id     uuid;
  v_ad     record;
  v_n      integer := 0;
BEGIN
  IF p_action IS NULL OR p_action NOT IN ('suspend', 'ban', 'lift') THEN PERFORM public.door_refuse('badValue', 'action'); END IF;
  IF char_length(v_reason) NOT BETWEEN 1 AND 500 THEN PERFORM public.door_refuse('badValue', 'reason'); END IF;
  -- the ads, then the person, then the action (THE LOCK ORDER)
  PERFORM 1 FROM public.listings l WHERE l.seller_id = p_person ORDER BY l.id FOR UPDATE;
  SELECT p.account_status INTO v_status FROM public.profiles p WHERE p.user_id = p_person FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownUser'); END IF;
  IF p_by = p_person THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  IF public.is_super_admin(p_person) THEN PERFORM public.door_refuse('badValue', 'person'); END IF;
  -- an open appeal's case before the action (THE LOCK ORDER): only the appeal writes it, under the person's row
  PERFORM 1 FROM public.staff_cases c
    WHERE c.id = (SELECT a.appeal_case_id FROM public.account_actions a WHERE a.person_id = p_person AND a.ended_at IS NULL)
    FOR UPDATE;
  SELECT * INTO v_open FROM public.account_actions a WHERE a.person_id = p_person AND a.ended_at IS NULL FOR UPDATE;
  -- closed by the under-18 rule: its own record, which no end of an action gives back. The close stands while the person waits in
  -- the erasure queue for it: staff who give the account back take them out of it (account_status_set)
  v_closed := EXISTS (SELECT 1 FROM public.minor_pauses m WHERE m.person_id = p_person AND m.ended_at IS NULL AND m.closed_at IS NOT NULL)
              AND EXISTS (SELECT 1 FROM public.erasure_queue q WHERE q.person_id = p_person AND q.reason = 'minor');

  IF p_action = 'lift' THEN
    IF v_open.id IS NULL AND v_status <> 'deactivated' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    IF v_open.id IS NOT NULL THEN
      UPDATE public.account_actions a SET ended_at = now(), ended_by = p_by, ended_reason = v_reason WHERE a.id = v_open.id;
    END IF;
    -- an appeal closes with its action, whoever ends it; a closed case is left as it is
    PERFORM public.standing_case_close(v_open.appeal_case_id, 'decided', 'lift', p_by, v_reason);
    IF v_open.kind = 'ban' THEN
      DELETE FROM public.account_bans b WHERE b.action_id = v_open.id;
      UPDATE auth.users u SET banned_until = NULL WHERE u.id = p_person;
    END IF;
    v_id := v_open.id;
    -- while the under-18 close stands, a lift that ends an action ends that action alone; with no open action, staff give the
    -- account back
    IF v_open.id IS NULL OR NOT v_closed THEN
      IF v_status = 'deactivated' THEN PERFORM public.account_status_set(p_person, 'active', NULL); END IF;
      -- every ad still paused with the mark of an ended action comes back: to review where the market decides by itself, else to the
      -- place it held. A lifted ban brings no ad back by itself
      IF v_open.kind IS DISTINCT FROM 'ban' THEN
        FOR v_ad IN SELECT l.id, l.resume_status, l.home_country_code FROM public.listings l
                     JOIN public.account_actions a ON a.id = l.stopped_by AND a.ended_at IS NOT NULL
                     WHERE l.seller_id = p_person AND l.status = 'paused' AND l.resume_status IS NOT NULL ORDER BY l.id LOOP
          PERFORM set_config('account.move', v_ad.id::text, true);
          BEGIN
            PERFORM public.transition_listing_core(v_ad.id, CASE WHEN public.dial_in_market('auto_decide.listing', v_ad.home_country_code) = 1
                                                                 THEN 'screening' ELSE v_ad.resume_status END);
            v_n := v_n + 1;
          EXCEPTION WHEN raise_exception THEN
            -- the free places were taken meanwhile: the ad stays paused, and its seller opens it again
            IF SQLERRM <> 'noFreeSlot' THEN RAISE; END IF;
          END;
          PERFORM set_config('account.move', '', true);
        END LOOP;
        UPDATE public.listings l SET stopped_by = NULL
         WHERE l.seller_id = p_person
           AND EXISTS (SELECT 1 FROM public.account_actions a WHERE a.id = l.stopped_by AND a.ended_at IS NOT NULL);
      END IF;
      -- a lift with no open action has no record to name: a fresh key, within the cause's own length
      PERFORM public.notify_emit('account.restored', p_person, NULL, 'restored:' || coalesce(v_open.id, gen_random_uuid())::text,
                                 '{}'::jsonb);
    END IF;
  ELSE
    IF p_action = 'suspend' THEN
      IF v_open.id IS NOT NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
      IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 90 THEN PERFORM public.door_refuse('badValue', 'days'); END IF;
      v_end := now() + make_interval(days => p_days);
    ELSE
      IF v_open.kind = 'ban' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
      IF v_open.id IS NOT NULL THEN
        -- a suspension becomes a ban: the one open row is the ban
        UPDATE public.account_actions a SET ended_at = now(), ended_by = p_by, ended_reason = v_reason WHERE a.id = v_open.id;
        -- its appeal is answered too: the person stays stopped
        PERFORM public.standing_case_close(v_open.appeal_case_id, 'decided', 'keep', p_by, v_reason);
      END IF;
    END IF;
    INSERT INTO public.account_actions (person_id, kind, reason, ends_at, created_by, case_id, home_country_code)
    VALUES (p_person, p_action, v_reason, v_end, p_by, p_case,
            (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = p_person))
    RETURNING id INTO v_id;
    -- an account the under-18 rule closed keeps that reason
    IF NOT v_closed THEN PERFORM public.account_status_set(p_person, 'deactivated', v_reason); END IF;
    IF p_action = 'ban' THEN
      -- the Auth service refuses the sign-in from now on, and every session ends with it
      UPDATE auth.users u SET banned_until = timestamptz '2999-12-31 00:00:00+00' WHERE u.id = p_person;
      DELETE FROM auth.sessions s WHERE s.user_id = p_person;
      -- the ban list (contract 16): a mark of each detail, from the account, its profile and every ad
      INSERT INTO public.account_bans (action_id, kind, mark)
      SELECT DISTINCT v_id, d.kind, public.ban_mark(d.kind, d.value)
        FROM (SELECT 'email' AS kind, u.email::text AS value FROM auth.users u WHERE u.id = p_person
              UNION ALL SELECT 'email', i.identity_data ->> 'email' FROM auth.identities i WHERE i.user_id = p_person
              UNION ALL SELECT 'phone', u.phone::text FROM auth.users u WHERE u.id = p_person
              UNION ALL SELECT 'google', i.provider_id FROM auth.identities i WHERE i.user_id = p_person AND i.provider = 'google'
              UNION ALL SELECT 'telegram', t.chat_id::text FROM public.telegram_links t WHERE t.user_id = p_person
              UNION ALL SELECT 'contact', c.value FROM public.profiles p, LATERAL (VALUES (p.contact_phone), (p.contact_telegram)) c(value)
                         WHERE p.user_id = p_person
              UNION ALL SELECT 'contact', l.contact_pref -> k.key ->> 'value'
                          FROM public.listings l, unnest(ARRAY['phone', 'phone2', 'telegram', 'whatsapp']) k(key)
                         WHERE l.seller_id = p_person) d
       WHERE public.ban_mark(d.kind, d.value) IS NOT NULL
      ON CONFLICT (action_id, kind, mark) DO NOTHING;
    END IF;
    -- the ads follow: a suspension pauses the live ones; a ban removes all but the held and the refused, which stay as evidence
    FOR v_ad IN SELECT l.id FROM public.listings l
                 WHERE l.seller_id = p_person
                   AND l.status = ANY (CASE WHEN p_action = 'suspend' THEN ARRAY['active', 'reduced']
                                            ELSE ARRAY['screening', 'active', 'reduced', 'paused', 'closed', 'sold', 'expired'] END)
                 ORDER BY l.id LOOP
      PERFORM set_config('account.move', v_ad.id::text, true);
      PERFORM public.transition_listing_core(v_ad.id, CASE WHEN p_action = 'suspend' THEN 'paused' ELSE 'removed' END);
      IF p_action = 'suspend' THEN
        UPDATE public.listings l SET stopped_by = v_id WHERE l.id = v_ad.id;
      END IF;
      PERFORM set_config('account.move', '', true);
      v_n := v_n + 1;
    END LOOP;
    IF p_action = 'suspend' THEN
      PERFORM public.notify_emit('account.suspended', p_person, NULL, 'suspended:' || v_id::text,
                                 jsonb_build_object('action', v_id::text, 'state', to_char(v_end AT TIME ZONE 'utc', 'YYYY-MM-DD')));
    END IF;
  END IF;
  PERFORM public.log_audit('account.' || p_action, 'profiles', p_person::text,
                           jsonb_build_object('action', v_id, 'days', p_days, 'reason', v_reason, 'ads', v_n));
  RETURN jsonb_build_object('action', p_action, 'id', v_id, 'ads', v_n);
END
$apply$;
REVOKE ALL ON FUNCTION public.account_action_apply(uuid, text, integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_action_apply(uuid, text, integer, text, uuid, uuid) TO service_role;
DO $cut_core$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.account_action_apply(uuid,text,integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '90af499d6253b2dae1a899cb49e6b1c3' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 18: the new account_action_apply is not the body this file names';
  END IF;
END
$cut_core$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the core stays the service's alone.
--   (b) an account suspended and then closed by the under-18 rule, lifted by staff: the action ended, still deactivated, the ad still
--       paused and marked, no account.restored notice, one account.lift audit row; a second lift gives it back and the ad goes to
--       review.
--   (c) given back, it is suspended and lifted as any other account.
--   (d) an appeal's case closes at a lift that names it and at a ban that names it, and the next suspension is appealed.
--   (e) a closed account's suspension ending by time leaves it closed; its ban lifted ends the Auth ban and the marks and leaves
--       it closed.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  -- suspended and closed; appealing; ending by time; banned and closed
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_s      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_who    uuid;
  v_check  uuid;
  v_case   uuid;
  v_staff  text;
  v_self   text;
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.account_action_apply(uuid,text,integer,text,uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.account_action_apply(uuid,text,integer,text,uuid,uuid)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 18 proof (a): the core is open to a browser role';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1q-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 18 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || ARRAY[v_s]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_sl[1], v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(),
            now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-mod', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-mod' AND (r.name, p.action) IN (('profiles', 'update'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    SELECT v_s, o.id, 'global' FROM public.roles o WHERE o.name = v_tag || '-mod';
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_s, 'staff_moderation', 1000) ON CONFLICT DO NOTHING;
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;

    -- the first, third and fourth are stopped, then closed by the under-18 rule: its pause and its place in the erasure queue,
    -- as minor_close_core leaves them
    PERFORM public.account_action_apply(v_sl[1], 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    PERFORM public.account_action_apply(v_sl[3], 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    PERFORM public.account_action_apply(v_sl[4], 'ban', NULL, 'scratch reason of a ban', NULL, NULL);
    FOREACH v_who IN ARRAY ARRAY[v_sl[1], v_sl[3], v_sl[4]] LOOP
      INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code)
      VALUES ('words', v_who, 'listing', v_ad, md5(v_who::text) || md5(v_who::text), v_code) RETURNING id INTO v_check;
      INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code)
      VALUES (v_who, v_check, 'e2e scratch words', true, v_code);
      UPDATE public.minor_pauses p SET closed_at = now() WHERE p.person_id = v_who AND p.check_id = v_check;
      PERFORM public.erasure_queue_add(v_who, 'minor');
    END LOOP;

    -- (b)
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_account_action(v_sl[1], 'lift', NULL, 'scratch reason of a lift');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (v_ans ->> 'ok') || ':' || (v_ans ->> 'ads');
    v_got := v_got || ' ' || public.account_is_deactivated(v_sl[1])::text;
    v_got := v_got || ' ' || (SELECT l.status || ':' || (l.stopped_by IS NOT NULL)::text FROM public.listings l WHERE l.id = v_ad);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.account_actions a WHERE a.person_id = v_sl[1] AND a.ended_at IS NOT NULL);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'account.restored' AND n.user_id = v_sl[1]);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.audit_log a
                               WHERE a.action = 'account.lift' AND a.actor_id = v_s AND a.entity_id = v_sl[1]::text);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_account_action(v_sl[1], 'lift', NULL, 'scratch reason of a second lift');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (v_ans ->> 'ok') || ':' || (v_ans ->> 'ads');
    v_got := v_got || ' ' || public.account_is_deactivated(v_sl[1])::text;
    v_got := v_got || ' ' || (SELECT l.status || ':' || (l.stopped_by IS NOT NULL)::text FROM public.listings l WHERE l.id = v_ad);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'account.restored' AND n.user_id = v_sl[1]);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.erasure_queue q WHERE q.person_id = v_sl[1]);
    IF v_got IS DISTINCT FROM 'true:0 true paused:true 1 0 1 true:1 false screening:false 1 0' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 18 proof (b): %', v_got;
    END IF;

    -- (c) the close's record still stands on its pause; the account was given back
    PERFORM public.account_action_apply(v_sl[1], 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    v_got := public.account_is_deactivated(v_sl[1])::text;
    PERFORM public.account_action_apply(v_sl[1], 'lift', NULL, 'scratch reason of a lift', NULL, v_s);
    v_got := v_got || ' ' || public.account_is_deactivated(v_sl[1])::text;
    IF v_got IS DISTINCT FROM 'true false' THEN RAISE EXCEPTION 'cursor-s2f1 file 18 proof (c): %', v_got; END IF;

    -- (d)
    v_self := json_build_object('sub', v_sl[2]::text, 'role', 'authenticated')::text;
    PERFORM public.account_action_apply(v_sl[2], 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    PERFORM set_config('request.jwt.claims', v_self, true);
    v_got := public.my_account_appeal('scratch words') ->> 'ok';
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT a.appeal_case_id INTO v_case FROM public.account_actions a WHERE a.person_id = v_sl[2] AND a.ended_at IS NULL;
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_account_action(v_sl[2], 'lift', NULL, 'scratch reason of a lift', v_case) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT c.state || ':' || c.decision FROM public.staff_cases c WHERE c.id = v_case);
    PERFORM public.account_action_apply(v_sl[2], 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    PERFORM set_config('request.jwt.claims', v_self, true);
    v_got := v_got || ' ' || (public.my_account_appeal('scratch words again') ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT a.appeal_case_id INTO v_case FROM public.account_actions a WHERE a.person_id = v_sl[2] AND a.ended_at IS NULL;
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_account_action(v_sl[2], 'ban', NULL, 'scratch reason of a ban', v_case) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT c.state || ':' || c.decision FROM public.staff_cases c WHERE c.id = v_case);
    IF v_got IS DISTINCT FROM 'true true closed:lift true true closed:keep' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 18 proof (d): %', v_got;
    END IF;

    -- (e)
    UPDATE public.account_actions a SET ends_at = now() - interval '1 minute' WHERE a.person_id = v_sl[3] AND a.ended_at IS NULL;
    v_got := public.account_action_expire_core(
               ARRAY(SELECT a.id FROM public.account_actions a WHERE a.person_id = v_sl[3])) ->> 'ended';
    v_got := v_got || ' ' || public.account_is_deactivated(v_sl[3])::text;
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.account_actions a WHERE a.person_id = v_sl[3] AND a.ended_at IS NOT NULL);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.audit_log a WHERE a.action = 'account.lift' AND a.entity_id = v_sl[3]::text);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'account.restored' AND n.user_id = v_sl[3]);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_account_action(v_sl[4], 'lift', NULL, 'scratch reason of a lift');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (v_ans ->> 'ok') || ':' || (v_ans ->> 'ads');
    v_got := v_got || ' ' || public.account_is_deactivated(v_sl[4])::text || ' ' || (SELECT (u.banned_until IS NULL)::text
                                FROM auth.users u WHERE u.id = v_sl[4] AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.account_bans b JOIN public.account_actions a ON a.id = b.action_id
                               WHERE a.person_id = v_sl[4]);
    IF v_got IS DISTINCT FROM '1 true 1 1 0 true:0 true true 0' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 18 proof (e): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 18 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102060000') ON CONFLICT DO NOTHING;
