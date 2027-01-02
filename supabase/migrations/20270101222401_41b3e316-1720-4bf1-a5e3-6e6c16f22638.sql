-- cursor-s2f1, file 9 — THE ADS FOLLOW THE ACCOUNT, through the one state machine (brief docs/governance/briefs/cursor-s2f1.md,
-- contracts 8 and 12; ruling 1, item 4; INC-1975).
--   listings.stopped_by: the action that paused an ad. transition_listing_core takes the account's move for the one ad its caller names
--   (account.move): a live ad paused, any ad but a held or refused one removed, a paused ad back to review or to the place it held; and
--   no move by anybody makes an ad of a stopped account live. screening_claim and screening_apply read no ad of a stopped account, and
--   screening_unread_core leaves it out, so it is not queued again while the account is stopped.
-- e2e-areas: admin-users, admin-listings, my-listings, posting

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040000') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the mark 20270102040000 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'listings' AND c.column_name = 'stopped_by') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.screening_unread_core(character,integer,boolean)'))
     IS DISTINCT FROM '48ce50043e4ee1b4b7d8716c885104e8' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the live screening_unread_core is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. how an ad carries the action that paused it
ALTER TABLE public.listings ADD COLUMN stopped_by uuid NULL REFERENCES public.account_actions (id) ON DELETE SET NULL;
COMMENT ON COLUMN public.listings.stopped_by IS 'cursor-s2f1 (contract 12): the account action that paused this ad; its end brings the ad back.';
CREATE INDEX listings_stopped_by_idx ON public.listings (stopped_by) WHERE stopped_by IS NOT NULL;

-- ------------------------------------------------------------ 2. the state machine: the account's move, and no ad of a stopped account live
DO $cut_transition_listing_core$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'  v_appeal   uuid;\nBEGIN\n',
      E'  v_appeal   uuid;\n  -- cursor-s2f1 (contract 12): the move the account''s action asks, for the one ad its caller names\n  v_account  boolean := coalesce(current_setting(''account.move'', true), '''') = p_listing_id::text;\nBEGIN\n'],
    ARRAY[E'    IF NOT (v_owner OR v_reviewer OR v_enforcer OR v_decider) THEN\n',
      E'    IF NOT (v_owner OR v_reviewer OR v_enforcer OR v_decider OR v_account) THEN\n'],
    ARRAY[E'  IF v_row.status IN (''closed'',''paused'') AND p_new_status IN (''active'',''reduced'') THEN\n    IF NOT v_owner THEN\n',
      E'  IF v_row.status IN (''closed'',''paused'') AND p_new_status IN (''active'',''reduced'') THEN\n    IF NOT (v_owner OR v_account) THEN\n'],
    ARRAY[E'      v_ok := v_row.status IN (''draft'',''active'',''reduced'',''rejected'',''expired'',''sold'');\n',
      E'      -- cursor-s2f1 (contract 12): and an ad the account''s action paused, back to review\n      v_ok := v_row.status IN (''draft'',''active'',''reduced'',''rejected'',''expired'',''sold'')\n              OR (v_account AND v_row.status = ''paused'');\n'],
    ARRAY[E'      IF v_ok AND NOT v_service THEN\n',
      E'      IF v_ok AND NOT v_service AND NOT v_account THEN\n'],
    ARRAY[E'    IF NOT v_service THEN\n      PERFORM public.door_refuse(''serviceOnly'', v_row.status || ''-paused'');\n',
      E'    IF NOT (v_service OR v_account) THEN\n      PERFORM public.door_refuse(''serviceOnly'', v_row.status || ''-paused'');\n'],
    ARRAY[E'    IF v_owner AND NOT v_service THEN\n      -- Stage 2 — a held ad',
      E'    -- cursor-s2f1 (contract 12): a ban removes; a held or a refused ad stays as evidence\n    IF v_account AND v_row.status NOT IN (''held'',''rejected'') THEN\n      v_ok := true;\n    ELSIF v_owner AND NOT v_service THEN\n      -- Stage 2 — a held ad'],
    ARRAY[E'  IF NOT v_ok THEN\n    PERFORM public.door_refuse(''illegalTransition'', v_row.status || ''-'' || p_new_status);\n  END IF;\n',
      E'  IF NOT v_ok THEN\n    PERFORM public.door_refuse(''illegalTransition'', v_row.status || ''-'' || p_new_status);\n  END IF;\n  -- cursor-s2f1 (contract 12): no road makes an ad of a stopped account live\n  IF p_new_status IN (''active'',''reduced'') AND public.account_is_deactivated(v_row.seller_id) THEN\n    PERFORM public.door_refuse(''illegalTransition'', v_row.status || ''-'' || p_new_status);\n  END IF;\n']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid, text)'::regprocedure)
     IS DISTINCT FROM 'f15b9cb089e27a3fa32ccfa44dab6a9f' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the live transition_listing_core is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.transition_listing_core(uuid, text)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 9: the part % of transition_listing_core to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.transition_listing_core(uuid, text)'::regprocedure)
     IS DISTINCT FROM '7d00d963577cc3e8b5c9d9549a39749b' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the new transition_listing_core is not the body this file names';
  END IF;
END
$cut_transition_listing_core$;
REVOKE ALL ON FUNCTION public.transition_listing_core(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.transition_listing_core(uuid, text) TO service_role;

-- ------------------------------------------------------------ 3. no judge reads an ad of a stopped account
DO $cut_screening_claim$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'    IF NOT v_alive THEN\n      -- the item is gone or no longer waits: nothing to judge\n',
      E'    -- cursor-s2f1 (contract 12): the ad of a stopped account is read by no judge, as an ad that is gone\n    IF v_alive AND v_job.item_kind = ''listing''\n       AND EXISTS (SELECT 1 FROM public.listings l WHERE l.id = v_job.item_id AND public.account_is_deactivated(l.seller_id)) THEN\n      v_alive := false;\n    END IF;\n    IF NOT v_alive THEN\n      -- the item is gone or no longer waits: nothing to judge\n']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer, text, uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '0bd9a1806ab8bae8f1c873fe62c467d4' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the live screening_claim is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.screening_claim(integer, text, uuid, uuid)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 9: the part % of screening_claim to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer, text, uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '63750a69becabcd10ee2d2b553a89d7a' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the new screening_claim is not the body this file names';
  END IF;
END
$cut_screening_claim$;
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

DO $cut_screening_apply$
DECLARE
  v_def   text;
  v_pairs text[] := ARRAY[
    ARRAY[E'  IF NOT FOUND OR (NOT v_live AND v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN ''screening'' ELSE ''rejected'' END)) THEN\n',
      E'  -- cursor-s2f1 (contract 12): and no verdict moves an ad of a stopped account\n  IF NOT FOUND OR (NOT v_live AND v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN ''screening'' ELSE ''rejected'' END))\n     OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = v_job.item_id AND public.account_is_deactivated(l.seller_id)) THEN\n']];
  v_i     integer;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '2136952439ed977421f881a2abd147dd' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the live screening_apply is not the body this file was built from';
  END IF;
  v_def := replace(pg_get_functiondef('public.screening_apply(uuid, uuid)'::regprocedure), chr(13), '');
  FOR v_i IN 1 .. array_length(v_pairs, 1) LOOP
    IF length(v_def) - length(replace(v_def, v_pairs[v_i][1], '')) <> length(v_pairs[v_i][1]) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 9: the part % of screening_apply to change is not there once', v_i;
    END IF;
    v_def := replace(v_def, v_pairs[v_i][1], v_pairs[v_i][2]);
  END LOOP;
  EXECUTE v_def;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '02f31985236b91948c06b7c61a5a6d97' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the new screening_apply is not the body this file names';
  END IF;
END
$cut_screening_apply$;
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

-- ------------------------------------------------------------ 4. and the run that finds ads with no job leaves it out
CREATE OR REPLACE FUNCTION public.screening_unread_core(p_country character, p_limit integer, p_tell boolean)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $unreadcore$
DECLARE
  v_ad record;
  v_n  integer := 0;
BEGIN
  -- the ads' rows are taken first and never waited for: one another hand holds is the next run's
  FOR v_ad IN
    SELECT l.id, l.home_country_code FROM public.listings l
     WHERE l.status = 'screening' AND (p_country IS NULL OR l.home_country_code = p_country)
       AND public.dial_in_market('auto_decide.listing', l.home_country_code) = 1
       -- cursor-s2f1 (ruling 1, item 4): an ad of a stopped account is not queued; its claim would end it again
       AND NOT public.account_is_deactivated(l.seller_id)
       AND NOT EXISTS (SELECT 1 FROM public.screening_jobs j
                        WHERE j.item_kind = 'listing' AND j.item_id = l.id AND j.state IN ('queued', 'claimed'))
       AND coalesce((SELECT j.state <> 'failed' FROM public.screening_jobs j
                      WHERE j.item_kind = 'listing' AND j.item_id = l.id AND j.appeal_id IS NULL
                      ORDER BY j.created_at DESC, j.id DESC LIMIT 1), true)
     ORDER BY l.updated_at, l.id
     LIMIT p_limit
       FOR NO KEY UPDATE OF l SKIP LOCKED
  LOOP
    PERFORM public.screening_enqueue('listing', v_ad.id);
    IF p_tell THEN
      PERFORM public.notify_emit('staff.item_unread', NULL, v_ad.home_country_code, v_ad.id::text,
                                 jsonb_build_object('listing', v_ad.id::text, 'kind', 'listing'));
    END IF;
    v_n := v_n + 1;
  END LOOP;
  RETURN v_n;
END
$unreadcore$;
REVOKE ALL ON FUNCTION public.screening_unread_core(character, integer, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_unread_core(character, integer, boolean) TO service_role;
DO $cut_unread$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_unread_core(character,integer,boolean)'::regprocedure)
     IS DISTINCT FROM '7dd6395a77844ce876038d289e007ce3' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9: the new screening_unread_core is not the body this file names';
  END IF;
END
$cut_unread$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the column, and the state machine still closed to the browser.
--   (b) ruling 1, item 4: with a scratch seller stopped and an ad in review, a claim ends its job and two runs of the unread core queue
--       nothing and tell nobody; after the account is given back one run queues it once.
--   (c) the account's move: the caller without it is refused; with it a live ad is paused with its time kept, no move makes an ad of a
--       stopped account live, and once given back the ad goes to review or to the place it held; a removal keeps a refused ad.
--   (d) a verdict's apply for an ad of a stopped account closes its job as stale.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_job    uuid;
  v_token  uuid := gen_random_uuid();
  v_got    text := '';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'listings' AND c.column_name = 'stopped_by')
     OR has_function_privilege('authenticated', 'public.transition_listing_core(uuid,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_apply(uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_unread_core(character,integer,boolean)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9 proof (a): the column or the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1i-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 9 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_sl, v_s]) u;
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
    SELECT v_ads[g], v_sl, v_cat, v_city, v_tag || ' ad ' || g, 'scratch description ' || g, v_code,
           CASE g WHEN 1 THEN 'screening' WHEN 4 THEN 'rejected' ELSE 'active' END, now(), now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 4) g;

    -- (b) the ad's own job of entering review is the one the claim takes
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_kind = 'listing' AND j.item_id = v_ads[1] AND j.state = 'queued';
    PERFORM public.account_status_set(v_sl, 'deactivated', 'scratch stop');
    PERFORM public.screening_claim(1, 'e2e-mig', v_job, NULL);
    v_got := (SELECT j.state || ':' || j.outcome FROM public.screening_jobs j WHERE j.id = v_job);
    v_got := v_got || ' ' || public.screening_unread_core(v_code, NULL, true)::text;
    v_got := v_got || ' ' || public.screening_unread_core(v_code, NULL, true)::text;
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'staff.item_unread' AND n.cause = v_ads[1]::text);
    PERFORM public.account_status_set(v_sl, 'active', NULL);
    v_got := v_got || ' ' || public.screening_unread_core(v_code, NULL, true)::text;
    v_got := v_got || ' ' || public.screening_unread_core(v_code, NULL, true)::text;
    IF v_got IS DISTINCT FROM 'done:stale 0 0 0 1 0' THEN RAISE EXCEPTION 'cursor-s2f1 file 9 proof (b): %', v_got; END IF;

    -- (c) a caller with no staff right on the seller's ads
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated')::text, true);
    v_got := '';
    BEGIN
      PERFORM public.transition_listing_core(v_ads[2], 'paused');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := SQLERRM;
    END;
    PERFORM set_config('account.move', v_ads[2]::text, true);
    PERFORM public.transition_listing_core(v_ads[2], 'paused');
    v_got := v_got || ' ' || (SELECT l.status || ':' || l.resume_status || ':' || (l.kept_remaining IS NOT NULL)::text
                                FROM public.listings l WHERE l.id = v_ads[2]);
    PERFORM public.account_status_set(v_sl, 'deactivated', 'scratch stop');
    BEGIN
      PERFORM public.transition_listing_core(v_ads[2], 'active');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
    END;
    PERFORM public.account_status_set(v_sl, 'active', NULL);
    PERFORM public.transition_listing_core(v_ads[2], 'active');
    v_got := v_got || ' ' || (SELECT l.status || ':' || (l.expires_at > now() + interval '9 days')::text FROM public.listings l WHERE l.id = v_ads[2]);
    PERFORM set_config('account.move', v_ads[3]::text, true);
    PERFORM public.transition_listing_core(v_ads[3], 'paused');
    PERFORM public.transition_listing_core(v_ads[3], 'screening');
    v_got := v_got || ' ' || (SELECT l.status || ':' || l.clock_kept::text FROM public.listings l WHERE l.id = v_ads[3])
             || ':' || (SELECT count(*)::text FROM public.screening_jobs j WHERE j.item_id = v_ads[3] AND j.state = 'queued');
    PERFORM set_config('account.move', v_ads[4]::text, true);
    BEGIN
      PERFORM public.transition_listing_core(v_ads[4], 'removed');
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
    END;
    PERFORM set_config('account.move', '', true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'notYourListing paused:active:true illegalTransition:paused-active active:true screening:true:1 enforcementOnly:rejected-removed' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 9 proof (c): %', v_got;
    END IF;

    -- (d) a claimed job at its apply, the account stopped meanwhile
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_kind = 'listing' AND j.item_id = v_ads[3] AND j.state = 'queued';
    UPDATE public.screening_jobs j SET state = 'claimed', stage = 'apply', claim_token = v_token, claimed_at = now(), lease_until = now() + interval '5 minutes'
     WHERE j.id = v_job;
    PERFORM public.account_status_set(v_sl, 'deactivated', 'scratch stop');
    v_got := public.screening_apply(v_job, v_token) ->> 'reason';
    v_got := v_got || ' ' || (SELECT l.status || ':' || j.outcome FROM public.listings l, public.screening_jobs j WHERE l.id = v_ads[3] AND j.id = v_job);
    IF v_got IS DISTINCT FROM 'stale screening:stale' THEN RAISE EXCEPTION 'cursor-s2f1 file 9 proof (d): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 9 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040100') ON CONFLICT DO NOTHING;
