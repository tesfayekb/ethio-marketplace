-- (no e2e-areas line: the visible-ad rule is read by three tables' policies and the public ad readers, every spec area that reads an ad)

-- Cursor bundle C2b, Part E, file 6 of 6 — THE VISIBLE-AD RULE TAKES ITS CUT-OFF AS AN ARGUMENT, SO IT IS READ ONCE PER STATEMENT
-- (INC-1400, DEC-526; docs/governance/briefs/cursor-bundle-c2b-ruling-1.md item 2).
--   File 2's listing_is_public(p_status, p_sold_at) called sold_cutoff() in its inlined body, where the call cannot be an InitPlan: the
--   cut-off was evaluated for every sold row a read touched. This file adds listing_is_public(p_status, p_sold_at, p_cutoff), IMMUTABLE,
--   SECURITY INVOKER, no SET clause, no sub-select, reading no table, so the planner inlines it and every caller passes
--   (SELECT public.sold_cutoff()), which the planner evaluates once as an InitPlan.
--   1. the three-argument function; 2. the six read policies (listings_public_read, listings_member_read, listing_photos_public_read,
--   listing_photos_member_read, listing_locations_public_read, listing_locations_member_read) call it, each expression otherwise file 2's;
--   3. public_listing, sitemap_listing_page and sitemap_listing_count redeclared WHOLE from file 2's bodies, the one call changed;
--   4. last, DROP FUNCTION of the two-argument form (no CASCADE: a policy or a body that still used it would make the drop refuse).
-- Proofs: the three readers' md5, flags and grants; the function's flags, grants and truth table with an explicit cut-off, the
-- two-argument form gone; the rows anon, the owner and another member read over scratch ads in every status, before and after, equal;
-- the plans of the three tables as anon and as a member carry an InitPlan and name neither listing_is_public nor sold_cutoff.

DO $pre$
DECLARE
  v_fn  text;
  v_was text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129180400') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6: the mark 20261129180400 (cursor-bundle-c2b, file 5) must be applied first';
  END IF;
  IF to_regprocedure('public.listing_is_public(text,timestamptz,timestamptz)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6: the three-argument listing_is_public already exists';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.listing_is_public(text,timestamptz)', '32663f9dc1b070890d759b917b8d8d3a'),
    ('public.public_listing(text)', 'd6c1ef10457ba3759e0cb661cc33c58b'),
    ('public.sitemap_listing_page(uuid,integer)', '0a13501afdd18d69daeaa51e505f335d'),
    ('public.sitemap_listing_count()', '2d32c5f125cc9882fcf7ea5a8297fd95')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = to_regprocedure(v_fn);
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6: the live % is not file 2''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname = 'public'
         AND policyname IN ('listings_public_read', 'listings_member_read', 'listing_photos_public_read',
                            'listing_photos_member_read', 'listing_locations_public_read', 'listing_locations_member_read')) <> 6 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6: the six read policies are not as file 2 leaves them';
  END IF;
END $pre$;

-- ------------------------------------------------------------ the census BEFORE the change (rolled back; its result is kept in a session setting)

DO $census$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c2b6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_code    character(2) := 'XZ';
  v_o       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_cur     character(3) := 'XTS';
  v_r0      text;
  v_id      uuid;
  v_lab     jsonb := '{}'::jsonb;
  v_ids     uuid[] := ARRAY[]::uuid[];
  v_arr     uuid[];
  v_pid     uuid;
  v_lid     uuid;
  v_pids    uuid[] := ARRAY[]::uuid[];
  v_lids    uuid[] := ARRAY[]::uuid[];
  v_status  text;
  v_who     text;
  v_sig     text := '';
  v_part    text;
  v_msg     text;
  v_old     text;
  v_expect  text;
  v_n       integer := 0;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (before): the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (before): the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_o, v_tag || '-o@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    -- a scratch currency (K4: a recorded proof exception, as earlier proofs' 'XTS'): no real currency is picked
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof: the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free allowance holds every scratch ad (a baseline ad past it is refused)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels)
    VALUES (v_code, 100, v_r0, false);

    -- one ad per status (the sold ad twice: inside and past its shown days), each with a place and three photos
    FOREACH v_status IN ARRAY ARRAY['draft','screening','active','reduced','held','rejected','expired','removed','closed','paused','sold-new','sold-old'] LOOP
      v_id := gen_random_uuid();
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, expires_at, sold_at, price_mode, price_amount, price_currency)
      VALUES (v_id, v_o, v_cat, v_city, v_tag || ' ' || v_status, 'scratch description for the census', v_code,
              CASE WHEN v_status LIKE 'sold-%' THEN 'sold' ELSE v_status END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('active', 'reduced') THEN now() + interval '10 days' ELSE NULL END,
              CASE WHEN v_status = 'sold-new' THEN now()
                   WHEN v_status = 'sold-old' THEN now() - make_interval(days => public.sold_visible_days() + 1)
                   ELSE NULL END,
              'fixed', 100, v_cur);
      v_ids := v_ids || v_id;
      v_lab := v_lab || jsonb_build_object(v_id::text, v_status);
      v_lid := gen_random_uuid();
      INSERT INTO public.listing_locations (id, listing_id, location_id, position) VALUES (v_lid, v_id, v_city, 1);
      v_lids := v_lids || v_lid;
      v_lab := v_lab || jsonb_build_object(v_lid::text, v_status);
      FOREACH v_part IN ARRAY ARRAY['ok', 'raw', 'hold'] LOOP
        v_pid := gen_random_uuid();
        INSERT INTO public.listing_photos (id, listing_id, storage_path, display_order, exif_stripped, unscreened)
        VALUES (v_pid, v_id, v_tag || '/' || v_status || '/' || v_part,
                CASE v_part WHEN 'ok' THEN 1 WHEN 'raw' THEN 2 ELSE 3 END, v_part <> 'raw', v_part = 'hold');
        v_pids := v_pids || v_pid;
        v_lab := v_lab || jsonb_build_object(v_pid::text, v_status || ':' || v_part);
      END LOOP;
    END LOOP;

    -- what each caller reads, as a sorted label list per table
    FOREACH v_who IN ARRAY ARRAY['anon', 'owner', 'member'] LOOP
      IF v_who = 'anon' THEN
        PERFORM set_config('request.jwt.claims', '{}', true);
        SET LOCAL ROLE anon;
      ELSE
        PERFORM set_config('request.jwt.claims', json_build_object('sub', (CASE WHEN v_who = 'owner' THEN v_o ELSE v_m END)::text,
                                                                   'role', 'authenticated')::text, true);
        SET LOCAL ROLE authenticated;
      END IF;
      SELECT array_agg(x.id) INTO v_arr FROM public.listings x WHERE x.id = ANY (v_ids);
      RESET ROLE;
      v_sig := v_sig || v_who || ' listings: '
        || coalesce((SELECT string_agg(v_lab ->> a::text, ',' ORDER BY v_lab ->> a::text) FROM unnest(v_arr) a), '-') || E'\n';
      IF v_who = 'anon' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE authenticated; END IF;
      SELECT array_agg(x.id) INTO v_arr FROM public.listing_photos x WHERE x.id = ANY (v_pids);
      RESET ROLE;
      v_sig := v_sig || v_who || ' photos: '
        || coalesce((SELECT string_agg(v_lab ->> a::text, ',' ORDER BY v_lab ->> a::text) FROM unnest(v_arr) a), '-') || E'\n';
      IF v_who = 'anon' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE authenticated; END IF;
      SELECT array_agg(x.id) INTO v_arr FROM public.listing_locations x WHERE x.id = ANY (v_lids);
      RESET ROLE;
      v_sig := v_sig || v_who || ' locations: '
        || coalesce((SELECT string_agg(v_lab ->> a::text, ',' ORDER BY v_lab ->> a::text) FROM unnest(v_arr) a), '-') || E'\n';
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'c2b6-census:%', v_sig;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c2b6-census%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('c2b6.census_before', substr(v_msg, 13), false);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (before): the rollback left the scratch market';
  END IF;
END
$census$;

-- ------------------------------------------------------------ 1. the rule with its cut-off as an argument
CREATE FUNCTION public.listing_is_public(p_status text, p_sold_at timestamptz, p_cutoff timestamptz)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $function$
  SELECT p_status = 'active' OR (p_status = 'sold' AND p_sold_at > p_cutoff)
$function$;
COMMENT ON FUNCTION public.listing_is_public(text, timestamptz, timestamptz) IS
  'The one rule of which ads a signed-out visitor may open: an active ad, or a sold one newer than the cut-off its caller passes. Every caller passes (SELECT public.sold_cutoff()), read once per statement. Invoker, IMMUTABLE, no SET clause, no sub-select, reads no table: the planner inlines it into the read policies.';
REVOKE ALL ON FUNCTION public.listing_is_public(text, timestamptz, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_is_public(text, timestamptz, timestamptz) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 2. the six read policies, the cut-off passed once
ALTER POLICY listings_public_read ON public.listings
  USING (public.listing_is_public(status, sold_at, (SELECT public.sold_cutoff())));
ALTER POLICY listings_member_read ON public.listings
  USING (public.listing_is_public(status, sold_at, (SELECT public.sold_cutoff())) OR (SELECT auth.uid()) = seller_id);

ALTER POLICY listing_photos_public_read ON public.listing_photos
  USING (exif_stripped AND NOT unscreened AND EXISTS (
    SELECT 1 FROM public.listings l WHERE l.id = listing_photos.listing_id AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))));
ALTER POLICY listing_photos_member_read ON public.listing_photos
  USING ((exif_stripped AND NOT unscreened AND EXISTS (
            SELECT 1 FROM public.listings l WHERE l.id = listing_photos.listing_id AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))))
         OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_photos.listing_id AND l.seller_id = (SELECT auth.uid())));

ALTER POLICY listing_locations_public_read ON public.listing_locations
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_locations.listing_id AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))));
ALTER POLICY listing_locations_member_read ON public.listing_locations
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_locations.listing_id
                   AND (public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) OR l.seller_id = (SELECT auth.uid()))));

-- ------------------------------------------------------------ 3. the three readers, whole, the cut-off passed once
-- public_listing (whole from file 2)
CREATE OR REPLACE FUNCTION public.public_listing(p_public_id text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_row  public.listings%ROWTYPE;
BEGIN
  -- A signed-in caller is counted here; an anonymous caller is counted by the route, by hashed address.
  PERFORM public.door_context('public', NULL, NULL, 'listing_read');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    RETURN NULL;
  END IF;
  -- listings_public_read (20261015023155), restated: live, or sold within 30 days. Anything else is "not there".
  SELECT * INTO v_row FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()));
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  RETURN public.public_listing_json(v_row, auth.uid());
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('public_listing', 'listing_read', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.public_listing(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_listing(text) TO anon, authenticated, service_role;

-- sitemap_listing_page (whole from file 2)
CREATE OR REPLACE FUNCTION public.sitemap_listing_page(p_after uuid, p_limit integer)
RETURNS TABLE (id uuid, public_id text, title text, updated_at timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  -- listings_public_read (20261019223105), restated: a live ad, or a sold one inside its window.
  SELECT l.id, l.public_id, l.title, l.updated_at
    FROM public.listings l
   WHERE (p_after IS NULL OR l.id > p_after)
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
   ORDER BY l.id
   LIMIT greatest(1, least(coalesce(p_limit, 5000), 5000))
$function$;
REVOKE ALL ON FUNCTION public.sitemap_listing_page(uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_page(uuid, integer) TO anon, authenticated, service_role;

-- sitemap_listing_count (whole from file 2)
CREATE OR REPLACE FUNCTION public.sitemap_listing_count()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT count(*)::integer
    FROM public.listings l
   WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
$function$;
REVOKE ALL ON FUNCTION public.sitemap_listing_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_count() TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 4. the two-argument form goes (no CASCADE: a user left behind makes it refuse)
DROP FUNCTION public.listing_is_public(text, timestamptz);

-- ------------------------------------------------------------ the census AFTER the change: the same rows, read by the same callers

DO $census$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c2b6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_code    character(2) := 'XZ';
  v_o       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_cur     character(3) := 'XTS';
  v_r0      text;
  v_id      uuid;
  v_lab     jsonb := '{}'::jsonb;
  v_ids     uuid[] := ARRAY[]::uuid[];
  v_arr     uuid[];
  v_pid     uuid;
  v_lid     uuid;
  v_pids    uuid[] := ARRAY[]::uuid[];
  v_lids    uuid[] := ARRAY[]::uuid[];
  v_status  text;
  v_who     text;
  v_sig     text := '';
  v_part    text;
  v_msg     text;
  v_old     text;
  v_expect  text;
  v_n       integer := 0;
BEGIN
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (after): the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (after): the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_o, v_tag || '-o@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_m, v_tag || '-m@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    -- a scratch currency (K4: a recorded proof exception, as earlier proofs' 'XTS'): no real currency is picked
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof: the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free allowance holds every scratch ad (a baseline ad past it is refused)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels)
    VALUES (v_code, 100, v_r0, false);

    -- one ad per status (the sold ad twice: inside and past its shown days), each with a place and three photos
    FOREACH v_status IN ARRAY ARRAY['draft','screening','active','reduced','held','rejected','expired','removed','closed','paused','sold-new','sold-old'] LOOP
      v_id := gen_random_uuid();
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                   published_at, published_first_at, expires_at, sold_at, price_mode, price_amount, price_currency)
      VALUES (v_id, v_o, v_cat, v_city, v_tag || ' ' || v_status, 'scratch description for the census', v_code,
              CASE WHEN v_status LIKE 'sold-%' THEN 'sold' ELSE v_status END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('draft', 'screening', 'removed', 'rejected', 'held') THEN NULL ELSE now() END,
              CASE WHEN v_status IN ('active', 'reduced') THEN now() + interval '10 days' ELSE NULL END,
              CASE WHEN v_status = 'sold-new' THEN now()
                   WHEN v_status = 'sold-old' THEN now() - make_interval(days => public.sold_visible_days() + 1)
                   ELSE NULL END,
              'fixed', 100, v_cur);
      v_ids := v_ids || v_id;
      v_lab := v_lab || jsonb_build_object(v_id::text, v_status);
      v_lid := gen_random_uuid();
      INSERT INTO public.listing_locations (id, listing_id, location_id, position) VALUES (v_lid, v_id, v_city, 1);
      v_lids := v_lids || v_lid;
      v_lab := v_lab || jsonb_build_object(v_lid::text, v_status);
      FOREACH v_part IN ARRAY ARRAY['ok', 'raw', 'hold'] LOOP
        v_pid := gen_random_uuid();
        INSERT INTO public.listing_photos (id, listing_id, storage_path, display_order, exif_stripped, unscreened)
        VALUES (v_pid, v_id, v_tag || '/' || v_status || '/' || v_part,
                CASE v_part WHEN 'ok' THEN 1 WHEN 'raw' THEN 2 ELSE 3 END, v_part <> 'raw', v_part = 'hold');
        v_pids := v_pids || v_pid;
        v_lab := v_lab || jsonb_build_object(v_pid::text, v_status || ':' || v_part);
      END LOOP;
    END LOOP;

    -- what each caller reads, as a sorted label list per table
    FOREACH v_who IN ARRAY ARRAY['anon', 'owner', 'member'] LOOP
      IF v_who = 'anon' THEN
        PERFORM set_config('request.jwt.claims', '{}', true);
        SET LOCAL ROLE anon;
      ELSE
        PERFORM set_config('request.jwt.claims', json_build_object('sub', (CASE WHEN v_who = 'owner' THEN v_o ELSE v_m END)::text,
                                                                   'role', 'authenticated')::text, true);
        SET LOCAL ROLE authenticated;
      END IF;
      SELECT array_agg(x.id) INTO v_arr FROM public.listings x WHERE x.id = ANY (v_ids);
      RESET ROLE;
      v_sig := v_sig || v_who || ' listings: '
        || coalesce((SELECT string_agg(v_lab ->> a::text, ',' ORDER BY v_lab ->> a::text) FROM unnest(v_arr) a), '-') || E'\n';
      IF v_who = 'anon' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE authenticated; END IF;
      SELECT array_agg(x.id) INTO v_arr FROM public.listing_photos x WHERE x.id = ANY (v_pids);
      RESET ROLE;
      v_sig := v_sig || v_who || ' photos: '
        || coalesce((SELECT string_agg(v_lab ->> a::text, ',' ORDER BY v_lab ->> a::text) FROM unnest(v_arr) a), '-') || E'\n';
      IF v_who = 'anon' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE authenticated; END IF;
      SELECT array_agg(x.id) INTO v_arr FROM public.listing_locations x WHERE x.id = ANY (v_lids);
      RESET ROLE;
      v_sig := v_sig || v_who || ' locations: '
        || coalesce((SELECT string_agg(v_lab ->> a::text, ',' ORDER BY v_lab ->> a::text) FROM unnest(v_arr) a), '-') || E'\n';
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);

    v_old := current_setting('c2b6.census_before', true);
    IF v_old IS NULL OR v_old = '' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (after): the census before the change was not kept';
    END IF;
    IF v_sig IS DISTINCT FROM v_old THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (after): the rows a caller reads changed. before: % after: %', v_old, v_sig;
    END IF;
    RAISE EXCEPTION 'c2b6-census-ok:%', v_sig;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c2b6-census%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('c2b6.census_after', substr(v_msg, 16), false);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6 census (after): the rollback left the scratch market';
  END IF;
END
$census$;

-- ------------------------------------------------------------ PROOFS (catalog, truth table and plans)
DO $proof$
DECLARE
  v_fn     text;
  v_want   text;
  v_vol    text;
  v_plan   text;
  v_line   text;
  v_tbl    text;
  v_who    text;
  v_msg    text;
  v_cut    timestamptz := now() - interval '30 days';
BEGIN
  -- (a) the three readers are the bodies this file names; each keeps its flags and grants and passes the cut-off once
  FOR v_fn, v_want, v_vol IN VALUES
    ('public.public_listing(text)', 'ef6990e551107c36a5694125d592f405', 'v'),
    ('public.sitemap_listing_page(uuid,integer)', '8a3f75733a2e2245a9938a253e006d00', 's'),
    ('public.sitemap_listing_count()', '1c8c4f0782ac72552f11840ae9a4fab1', 's')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_want
       OR position('public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))'
                   IN (SELECT replace(p.prosrc, chr(13), '') FROM pg_proc p WHERE p.oid = v_fn::regprocedure)) = 0
       OR position('public.listing_is_public(l.status, l.sold_at)'
                   IN (SELECT replace(p.prosrc, chr(13), '') FROM pg_proc p WHERE p.oid = v_fn::regprocedure)) > 0
       OR NOT (SELECT p.prosecdef AND p.provolatile = v_vol AND p.proconfig::text = '{search_path=public}'
                 FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof (a): % is not the body this file names, or its flags or grants differ', v_fn;
    END IF;
  END LOOP;

  -- (b) listing_is_public: the flags that let the planner inline it, its grants, its truth table with an explicit cut-off
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_language g ON g.oid = p.prolang
                  WHERE p.oid = 'public.listing_is_public(text,timestamptz,timestamptz)'::regprocedure
                    AND g.lanname = 'sql' AND p.provolatile = 'i' AND NOT p.prosecdef AND p.proconfig IS NULL
                    AND NOT p.proisstrict AND p.prorettype = 'boolean'::regtype
                    AND position('sold_cutoff' IN p.prosrc) = 0 AND position('SELECT' IN replace(p.prosrc, 'SELECT p_status', '')) = 0)
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.listing_is_public(text,timestamptz,timestamptz)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('anon', 'public.listing_is_public(text,timestamptz,timestamptz)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.listing_is_public(text,timestamptz,timestamptz)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.listing_is_public(text,timestamptz,timestamptz)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof (b): listing_is_public is not an immutable invoker sql function with no SET clause, no sub-select and no call, or its grants differ';
  END IF;
  IF to_regprocedure('public.listing_is_public(text,timestamptz)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof (b): the two-argument listing_is_public is still there';
  END IF;
  IF public.listing_is_public('active', NULL, v_cut) IS NOT TRUE
     OR public.listing_is_public('active', now(), NULL) IS NOT TRUE
     OR public.listing_is_public('sold', v_cut + interval '1 second', v_cut) IS NOT TRUE
     OR public.listing_is_public('sold', v_cut, v_cut) IS TRUE
     OR public.listing_is_public('sold', v_cut - interval '1 second', v_cut) IS TRUE
     OR public.listing_is_public('sold', NULL, v_cut) IS TRUE
     OR public.listing_is_public('sold', now(), NULL) IS TRUE
     OR public.listing_is_public('draft', now(), v_cut) IS TRUE
     OR public.listing_is_public('removed', now(), v_cut) IS TRUE
     OR public.listing_is_public(NULL, now(), v_cut) IS TRUE
     OR public.listing_is_public('screening', NULL, v_cut) IS TRUE THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof (b): listing_is_public answers differently from the rule it replaces';
  END IF;

  -- (d) the plans of the three tables, as anon and as a member: the rule is inlined (neither name appears) and the cut-off is an InitPlan
  FOREACH v_who IN ARRAY ARRAY['anon', 'member'] LOOP
    FOREACH v_tbl IN ARRAY ARRAY['listings', 'listing_photos', 'listing_locations'] LOOP
      BEGIN
        PERFORM set_config('request.jwt.claims', CASE WHEN v_who = 'anon' THEN '{}'
                           ELSE json_build_object('sub', gen_random_uuid()::text, 'role', 'authenticated')::text END, true);
        IF v_who = 'anon' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE authenticated; END IF;
        v_plan := '';
        FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) SELECT id FROM public.' || v_tbl LOOP
          v_plan := v_plan || v_line || E'\n';
        END LOOP;
        RESET ROLE;
        IF position('listing_is_public' IN v_plan) > 0 OR position('sold_cutoff' IN v_plan) > 0 OR position('InitPlan' IN v_plan) = 0 THEN
          RAISE EXCEPTION 'cursor-bundle-c2b file 6 proof (d): the plan of % as % is not the rule inlined with an InitPlan: %', v_tbl, v_who, v_plan;
        END IF;
        RAISE EXCEPTION 'c2b6-plan-ok';
      EXCEPTION WHEN raise_exception THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
        IF v_msg <> 'c2b6-plan-ok' THEN RAISE; END IF;
        PERFORM set_config('request.jwt.claims', '{}', true);
      END;
    END LOOP;
  END LOOP;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261130000000') ON CONFLICT DO NOTHING;
