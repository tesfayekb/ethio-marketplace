-- e2e-areas: saved
-- Stage 5, lane C5D, file 3 of 3 (ruling 1 on brief docs/governance/briefs/cursor-s5-d.md): TWO FAULTS THE STOP REPORT FOUND.
--   1. saved_news_tell: a person whose only news was an ad since sold or removed was never told and never cleared, and kept one
--      of the 5,000 places of a run; the queue now holds only those with something to tell, and no closed account.
--   2. saved_search_set: a new name sent with alerts that were on already dropped what the next notice owed.
-- Both redeclared whole. Chained after the mark 20261228120100; its own mark is the last line. Proofs on scratch rows only,
-- under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.saved_search_set(uuid,text,boolean)', '679cbddc91b116d00661f263dc89e754'],
    ['public.saved_news_tell(uuid[])', '773dba05fbc8a7addea5c0b21e70df37']];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261228120100') THEN
    RAISE EXCEPTION 'cursor-s5-d file 3: the mark 20261228120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261228120200') THEN
    RAISE EXCEPTION 'cursor-s5-d file 3: this file is already applied (mark 20261228120200)';
  END IF;
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-d file 3: the live % is not its last declaration''s body', v_cases[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE OR REPLACE FUNCTION public.saved_search_set(p_id uuid, p_name text, p_alerts boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid  uuid := auth.uid();
  v_row  public.saved_searches%ROWTYPE;
  v_told boolean;  -- it was telling already
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]+', ' ', 'g'));
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'saved_search');
  PERFORM pg_advisory_xact_lock(hashtextextended('saved_search:' || v_uid::text, 0));
  SELECT * INTO v_row FROM public.saved_searches s WHERE s.id = p_id AND s.user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('notYours'); END IF;
  v_told := v_row.alerts AND v_row.paused_at IS NULL;
  -- a part left out stays as it is
  IF p_name IS NOT NULL AND v_name = '' THEN PERFORM public.door_refuse('nameRequired'); END IF;
  IF char_length(v_name) > 80 THEN PERFORM public.door_refuse('tooLong', '80'); END IF;
  IF p_alerts AND NOT v_row.alerts
     AND (SELECT count(*) FROM public.saved_searches s WHERE s.user_id = v_uid AND s.alerts) >= public.search_number('saved_alerts_max') THEN
    PERFORM public.door_refuse('alertLimit', trim_scale(public.search_number('saved_alerts_max'))::text);
  END IF;
  UPDATE public.saved_searches s
     SET name = CASE WHEN p_name IS NULL THEN s.name ELSE v_name END,
         alerts = coalesce(p_alerts, s.alerts),
         -- turned on, it tells from now on: what came before is counted on the list, never told in a notice
         paused_at = CASE WHEN p_alerts THEN NULL ELSE s.paused_at END,
         opened_at = CASE WHEN p_alerts AND s.paused_at IS NOT NULL THEN now() ELSE s.opened_at END
   WHERE s.id = p_id RETURNING * INTO v_row;
  -- a new name sent with alerts that were on drops nothing found since the last notice
  IF p_alerts AND NOT v_told THEN
    UPDATE public.saved_search_hits h SET told_at = now() WHERE h.search_id = p_id AND h.told_at IS NULL;
  END IF;
  RETURN jsonb_build_object('ok', true, 'name', v_row.name, 'alerts', v_row.alerts, 'pausedAt', v_row.paused_at);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_search_set', 'saved_search', SQLERRM);
END
$function$;

CREATE OR REPLACE FUNCTION public.saved_news_tell(p_only uuid[] DEFAULT NULL::uuid[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_hour   integer := extract(hour FROM now() AT TIME ZONE 'utc');
  v_cause  text := 'saved-news:' || to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD');
  v_usual  integer := public.search_number('saved_news_hour');
  v_rest   integer := public.search_number('saved_rest_days');
  v_user   uuid;
  v_ads    integer;
  v_drops  integer;
  v_told   integer := 0;
  v_failed integer := 0;
  v_rested integer;
BEGIN
  -- a search nobody has opened for a season stops looking, and says so on the list
  UPDATE public.saved_searches s SET paused_at = now() WHERE s.paused_at IS NULL AND s.opened_at < now() - make_interval(days => v_rest)
    AND (p_only IS NULL OR s.user_id = ANY (p_only));
  GET DIAGNOSTICS v_rested = ROW_COUNT;
  -- only a person with something to tell stands in the queue: news of an ad since sold or removed holds no place in it
  FOR v_user IN
    SELECT w.user_id
      FROM (SELECT s.user_id, s.home_country_code FROM public.saved_searches s
             WHERE s.alerts AND s.paused_at IS NULL AND EXISTS (
               SELECT 1 FROM public.saved_search_hits h JOIN public.listings l ON l.id = h.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
                WHERE h.search_id = s.id AND h.told_at IS NULL)
            UNION
            SELECT d.user_id, d.home_country_code FROM public.saved_listings d JOIN public.listings l ON l.id = d.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
             WHERE d.dropped_at IS NOT NULL) w
      -- a closed account is told nothing
      JOIN public.profiles f ON f.user_id = w.user_id AND f.account_status = 'active'
      LEFT JOIN public.countries c ON c.code = w.home_country_code
     -- a market's own hour, or the usual one; a missed hour is made up in the next
     WHERE v_hour >= coalesce(c.saved_news_hour, v_usual) AND (p_only IS NULL OR w.user_id = ANY (p_only))
       AND NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.event = 'ads.saved_news' AND n.cause = v_cause AND n.user_id = w.user_id)
     GROUP BY w.user_id ORDER BY w.user_id LIMIT 5000
  LOOP
    -- each person in their own block (INC-1760): a failure tells nothing, is counted, and the next hour tries again
    BEGIN
      SELECT count(DISTINCT h.listing_id) INTO v_ads
        FROM public.saved_searches s JOIN public.saved_search_hits h ON h.search_id = s.id AND h.told_at IS NULL
        JOIN public.listings l ON l.id = h.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
       WHERE s.user_id = v_user AND s.alerts AND s.paused_at IS NULL;
      SELECT count(*) INTO v_drops
        FROM public.saved_listings d JOIN public.listings l ON l.id = d.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
       WHERE d.user_id = v_user AND d.dropped_at IS NOT NULL;
      CONTINUE WHEN v_ads + v_drops = 0;
      -- counts alone: no title, price or word of an ad or of a search is copied into a notice or an e-mail
      CONTINUE WHEN public.notify_emit('ads.saved_news', v_user, NULL, v_cause,
        jsonb_build_object('count', (v_ads + v_drops)::text, 'ads', v_ads::text, 'drops', v_drops::text)) IS NULL;
      UPDATE public.saved_search_hits h SET told_at = now()
        FROM public.saved_searches s, public.listings l
       WHERE s.id = h.search_id AND s.user_id = v_user AND s.alerts AND s.paused_at IS NULL AND h.told_at IS NULL
         AND l.id = h.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()));
      UPDATE public.saved_listings d SET dropped_at = NULL, known_amount = l.price_amount
        FROM public.listings l WHERE l.id = d.listing_id AND d.user_id = v_user AND d.dropped_at IS NOT NULL
         AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()));
      v_told := v_told + 1;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'saved_news_tell: a person was not told (%)', SQLSTATE;
    END;
  END LOOP;
  RETURN jsonb_build_object('told', v_told, 'rested', v_rested, 'failed', v_failed);
END
$function$;

REVOKE ALL ON FUNCTION public.saved_search_set(uuid,text,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_search_set(uuid,text,boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_news_tell(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_news_tell(uuid[]) TO service_role;

-- >>> BEGIN PROOF cursor-s5-d-file-3
-- (a) the two bodies and their grants; (b) a buyer whose only news is an ad since removed is not told, a buyer with a live drop is,
-- a closed account is not; (c) a new name sent with alerts that are on keeps what is owed, and
-- alerts turned on drop what came before
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.saved_search_set(uuid,text,boolean)', 'd6568a766a0d77f57500286e1f45d1d1'],
    ['public.saved_news_tell(uuid[])', '7daacd3d8b47c5838ad204ada8ab3d83']];
  v_hex  text := replace(gen_random_uuid()::text, '-', '');
  v_tag  text;
  v_u uuid := gen_random_uuid(); v_b uuid := gen_random_uuid(); v_o uuid := gen_random_uuid(); v_c uuid := gen_random_uuid();
  v_code char(2) := 'QX';
  v_cur  text := 'XTS';
  v_anc uuid; v_region uuid; v_city uuid; v_cat uuid; v_s uuid; v_reach text;
  a uuid[] := ARRAY(SELECT gen_random_uuid() FROM generate_series(1, 2));
  v_j jsonb; v_got text; v_state text; v_msg text;
BEGIN
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-d file 3 proof (a): % is not the body this file declares', v_cases[i][1];
    END IF;
  END LOOP;
  IF has_function_privilege('anon', 'public.saved_news_tell(uuid[])', 'EXECUTE') OR has_function_privilege('authenticated', 'public.saved_news_tell(uuid[])', 'EXECUTE')
     OR has_function_privilege('anon', 'public.saved_search_set(uuid,text,boolean)', 'EXECUTE') OR NOT has_function_privilege('authenticated', 'public.saved_search_set(uuid,text,boolean)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s5-d file 3 proof (a): a grant is not the declared one';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s5d3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT x.id, v_tag || x.n || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM (VALUES (v_u, 'u'), (v_b, 'b'), (v_o, 'o'), (v_c, 'c')) x(id, n);
    INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES (v_cur, v_tag, 2, 901);
    INSERT INTO public.countries (code, name_en, is_active, currency_code, saved_news_hour) VALUES (v_code, v_tag, true, v_cur, 0);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT l.id INTO v_anc FROM public.locations l WHERE l.country_code = v_code AND l.level = 'country' AND l.name_en = v_tag AND l.name_en LIKE 'e2e-mig-%';
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id) VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng) VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_reach := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_reach, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_reach);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT a[x.i], v_u, v_cat, v_city, v_tag || ' lamp ' || x.i, 'dependable', v_code, 'active', now() - interval '1 hour', now() - interval '1 hour', now() + interval '10 days', 'fixed', 50, v_cur
      FROM generate_series(1, 2) x(i);
    INSERT INTO public.saved_listings (user_id, listing_id, home_country_code, known_amount, dropped_at)
    VALUES (v_b, a[1], v_code, 90, now()), (v_o, a[2], v_code, 90, now()), (v_c, a[2], v_code, 90, now());
    UPDATE public.listings SET status = 'removed' WHERE id = a[1] AND title LIKE v_tag || '%';
    UPDATE public.profiles SET account_status = 'deactivated' WHERE user_id = v_c AND user_id IN (SELECT x.id FROM auth.users x WHERE x.email LIKE 'e2e-mig-s5d3-%');
    -- (b)
    v_j := public.saved_news_tell(ARRAY[v_b, v_o, v_c]);
    v_got := (v_j ->> 'told') || ',' || (v_j ->> 'failed') || ',' || (SELECT string_agg(CASE n.user_id WHEN v_b THEN 'b' WHEN v_o THEN 'o' ELSE 'c' END, '') FROM public.notices n WHERE n.event = 'ads.saved_news' AND n.user_id IN (v_b, v_o, v_c));
    IF v_got IS DISTINCT FROM '1,0,o' THEN RAISE EXCEPTION 'cursor-s5-d file 3 proof (b): %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_o, 'role', 'authenticated')::text, true);
    v_s := (public.save_search('Lamps', v_cat, NULL, '{}', true) ->> 'id')::uuid;
    INSERT INTO public.saved_search_hits (search_id, listing_id, cause) VALUES (v_s, a[2], 'new');
    v_got := (public.saved_search_set(v_s, 'Lights', true) ->> 'name') || ',' || (SELECT count(*) FROM public.saved_search_hits h WHERE h.search_id = v_s AND h.told_at IS NULL);
    v_j := public.saved_search_set(v_s, NULL, false);
    v_j := public.saved_search_set(v_s, NULL, true);
    v_got := v_got || ',' || (SELECT count(*) FROM public.saved_search_hits h WHERE h.search_id = v_s AND h.told_at IS NULL);
    IF v_got IS DISTINCT FROM 'Lights,1,0' THEN RAISE EXCEPTION 'cursor-s5-d file 3 proof (c): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s5-d-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-d-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5d3-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5d3-%') THEN
    RAISE EXCEPTION 'cursor-s5-d file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-d-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261228120200') ON CONFLICT DO NOTHING;
