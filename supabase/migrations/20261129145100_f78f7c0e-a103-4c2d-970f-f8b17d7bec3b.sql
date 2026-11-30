-- (no e2e-areas line: three tables' read policies and the public ad readers touch every spec area that reads an ad)

-- Cursor bundle C2b, Part E, file 2 of 5 — EVERY FOREIGN KEY HAS ITS INDEX; ONE READ POLICY PER ROLE AND ACTION; THE RULE FOR WHICH ADS A
-- VISITOR MAY OPEN IS WRITTEN ONCE (INC-1388; brief docs/governance/briefs/cursor-bundle-c2b.md STEP 2 (2)).
--   1. One index per foreign key of schema public that has none whose leading columns are the key's columns (62 on the local stack,
--      read from pg_constraint with a partial index counted only when its predicate is the key column's IS NOT NULL (ai_calls.actor_id): a
--      partial index on another predicate — listing_reports.listing_id, listings.tier — cannot serve a parent's delete for the rows
--      outside it, though the advisor's lint counts it). `CREATE INDEX IF NOT EXISTS <table>_<columns>_idx`, no CONCURRENTLY inside the migration's transaction (the
--      tables are small).
--   2. public.listing_is_public(p_status text, p_sold_at timestamptz): the one rule of which ads a signed-out visitor may open — an
--      active ad, or a sold one inside its shown days. LANGUAGE sql STABLE, SECURITY INVOKER with no SET clause, one expression with no
--      sub-select, so the planner inlines it into a policy (a sub-select in the body would stop that). It calls sold_cutoff() directly:
--      the old wording wrapped the call in (SELECT …) to evaluate it once per statement; inside an inlined function that wrapper cannot
--      stay, so the call is evaluated for the rows that are sold only (an active ad answers before it). The rows are the same.
--   3. listings, listing_photos and listing_locations keep their public read policy for anon only (the rule through the function; the
--      photos keep `exif_stripped AND NOT unscreened` beside it) and each gains ONE policy for authenticated — the public condition OR the
--      owner's — in place of the owner's policy, so no table has two permissive policies for one role and action. The new names are
--      listings_member_read, listing_photos_member_read and listing_locations_member_read; the dropped ones are listings_seller_read,
--      listing_photos_seller_read and listing_locations_owner_read.
--   4. public_listing, sitemap_listing_page and sitemap_listing_count are redeclared WHOLE from their last declarations (live md5 on both
--      databases, read back 29 Nov), the rule replaced by a call of listing_is_public and nothing else changed.
-- Proofs: the rows each of anon, the owner and another member reads, over scratch ads in every status (the sold ad inside and past its
-- window) with their places and photos, before and after, equal; the member's read of listings EXPLAINed with the rule inlined; the
-- function's truth table and flags; the catalog's census of foreign keys without an index and of tables with two permissive policies.

DO $pre$
DECLARE
  v_fn  text;
  v_was text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129180000') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2: the mark 20261129180000 (cursor-bundle-c2b, file 1) must be applied first';
  END IF;
  IF to_regprocedure('public.listing_is_public(text,timestamptz)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2: listing_is_public already exists';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.public_listing(text)', '112498af71045b114b84c61abd3cf0fd'),
    ('public.sitemap_listing_page(uuid,integer)', '7aa5459ff9bedab01fb32bc962b6c8bc'),
    ('public.sitemap_listing_count()', '9340ea633ac4114835cf960e2effddd2')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 2: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM pg_policies WHERE schemaname = 'public'
         AND policyname IN ('listings_public_read', 'listings_seller_read', 'listing_photos_public_read',
                            'listing_photos_seller_read', 'listing_locations_public_read', 'listing_locations_owner_read')) <> 6 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2: the six read policies are not as this file expects';
  END IF;
END $pre$;

-- ------------------------------------------------------------ the census BEFORE the change (rolled back; its result is kept in a session setting)

DO $census$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c2b2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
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
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (before): the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (before): the scratch market has no anchor'; END IF;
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
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof: the scratch currency % already exists', v_cur;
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

    RAISE EXCEPTION 'c2b-census:%', v_sig;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c2b-census%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('c2b.census_before', substr(v_msg, 12), false);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (before): the rollback left the scratch market';
  END IF;
END
$census$;

-- ------------------------------------------------------------ 1. an index for every foreign key
CREATE INDEX IF NOT EXISTS ai_features_updated_by_idx ON public.ai_features (updated_by);
CREATE INDEX IF NOT EXISTS alias_history_home_country_code_idx ON public.alias_history (home_country_code);
CREATE INDEX IF NOT EXISTS contact_reveals_home_country_code_idx ON public.contact_reveals (home_country_code);
CREATE INDEX IF NOT EXISTS contact_reveals_viewer_id_idx ON public.contact_reveals (viewer_id);
CREATE INDEX IF NOT EXISTS country_root_order_category_id_idx ON public.country_root_order (category_id);
CREATE INDEX IF NOT EXISTS entity_translations_lang_code_idx ON public.entity_translations (lang_code);
CREATE INDEX IF NOT EXISTS legal_acceptances_home_country_code_idx ON public.legal_acceptances (home_country_code);
CREATE INDEX IF NOT EXISTS legal_acceptances_language_idx ON public.legal_acceptances (language);
CREATE INDEX IF NOT EXISTS legal_acceptances_version_id_idx ON public.legal_acceptances (version_id);
CREATE INDEX IF NOT EXISTS legal_documents_country_code_idx ON public.legal_documents (country_code);
CREATE INDEX IF NOT EXISTS legal_notices_home_country_code_idx ON public.legal_notices (home_country_code);
CREATE INDEX IF NOT EXISTS legal_notices_user_id_idx ON public.legal_notices (user_id);
CREATE INDEX IF NOT EXISTS legal_notices_version_id_idx ON public.legal_notices (version_id);
CREATE INDEX IF NOT EXISTS legal_reviews_home_country_code_idx ON public.legal_reviews (home_country_code);
CREATE INDEX IF NOT EXISTS legal_reviews_reviewed_by_idx ON public.legal_reviews (reviewed_by);
CREATE INDEX IF NOT EXISTS legal_settings_updated_by_idx ON public.legal_settings (updated_by);
CREATE INDEX IF NOT EXISTS legal_version_texts_language_idx ON public.legal_version_texts (language);
CREATE INDEX IF NOT EXISTS legal_versions_created_by_idx ON public.legal_versions (created_by);
CREATE INDEX IF NOT EXISTS legal_versions_published_by_idx ON public.legal_versions (published_by);
CREATE INDEX IF NOT EXISTS level_overrides_category_id_idx ON public.level_overrides (category_id);
CREATE INDEX IF NOT EXISTS level_overrides_country_code_idx ON public.level_overrides (country_code);
CREATE INDEX IF NOT EXISTS level_overrides_created_by_idx ON public.level_overrides (created_by);
CREATE INDEX IF NOT EXISTS level_overrides_updated_by_idx ON public.level_overrides (updated_by);
CREATE INDEX IF NOT EXISTS listing_certifications_home_country_code_idx ON public.listing_certifications (home_country_code);
CREATE INDEX IF NOT EXISTS listing_certifications_language_idx ON public.listing_certifications (language);
CREATE INDEX IF NOT EXISTS listing_packages_created_by_idx ON public.listing_packages (created_by);
CREATE INDEX IF NOT EXISTS listing_packages_updated_by_idx ON public.listing_packages (updated_by);
CREATE INDEX IF NOT EXISTS listing_reports_closed_by_idx ON public.listing_reports (closed_by);
CREATE INDEX IF NOT EXISTS listing_reports_home_country_code_idx ON public.listing_reports (home_country_code);
CREATE INDEX IF NOT EXISTS listing_reports_listing_id_idx ON public.listing_reports (listing_id);
CREATE INDEX IF NOT EXISTS listing_reports_reporter_id_idx ON public.listing_reports (reporter_id);
CREATE INDEX IF NOT EXISTS listing_revisions_home_country_code_idx ON public.listing_revisions (home_country_code);
CREATE INDEX IF NOT EXISTS listings_reach_idx ON public.listings (reach);
CREATE INDEX IF NOT EXISTS listings_tier_idx ON public.listings (tier);
CREATE INDEX IF NOT EXISTS market_settings_created_by_idx ON public.market_settings (created_by);
CREATE INDEX IF NOT EXISTS market_settings_included_reach_idx ON public.market_settings (included_reach);
CREATE INDEX IF NOT EXISTS market_settings_updated_by_idx ON public.market_settings (updated_by);
CREATE INDEX IF NOT EXISTS package_prices_category_id_idx ON public.package_prices (category_id);
CREATE INDEX IF NOT EXISTS package_prices_country_code_idx ON public.package_prices (country_code);
CREATE INDEX IF NOT EXISTS package_prices_created_by_idx ON public.package_prices (created_by);
CREATE INDEX IF NOT EXISTS package_prices_currency_idx ON public.package_prices (currency);
CREATE INDEX IF NOT EXISTS package_prices_updated_by_idx ON public.package_prices (updated_by);
CREATE INDEX IF NOT EXISTS pause_switches_changed_by_idx ON public.pause_switches (changed_by);
CREATE INDEX IF NOT EXISTS profiles_default_post_location_id_idx ON public.profiles (default_post_location_id);
CREATE INDEX IF NOT EXISTS profiles_home_country_code_idx ON public.profiles (home_country_code);
CREATE INDEX IF NOT EXISTS profiles_preferred_language_idx ON public.profiles (preferred_language);
CREATE INDEX IF NOT EXISTS profiles_viewing_location_id_idx ON public.profiles (viewing_location_id);
CREATE INDEX IF NOT EXISTS protected_handles_am_name_id_idx ON public.protected_handles_am (name_id);
CREATE INDEX IF NOT EXISTS protected_handles_name_id_idx ON public.protected_handles (name_id);
CREATE INDEX IF NOT EXISTS protected_names_country_code_idx ON public.protected_names (country_code);
CREATE INDEX IF NOT EXISTS rate_overrides_action_idx ON public.rate_overrides (action);
CREATE INDEX IF NOT EXISTS reveal_flags_home_country_code_idx ON public.reveal_flags (home_country_code);
CREATE INDEX IF NOT EXISTS role_permissions_permission_id_idx ON public.role_permissions (permission_id);
CREATE INDEX IF NOT EXISTS roles_parent_role_id_idx ON public.roles (parent_role_id);
CREATE INDEX IF NOT EXISTS saved_listings_home_country_code_idx ON public.saved_listings (home_country_code);
CREATE INDEX IF NOT EXISTS seller_notices_home_country_code_idx ON public.seller_notices (home_country_code);
CREATE INDEX IF NOT EXISTS seller_places_home_country_code_idx ON public.seller_places (home_country_code);
CREATE INDEX IF NOT EXISTS seller_places_location_id_idx ON public.seller_places (location_id);
CREATE INDEX IF NOT EXISTS translator_languages_lang_code_idx ON public.translator_languages (lang_code);
CREATE INDEX IF NOT EXISTS user_directory_home_country_code_idx ON public.user_directory (home_country_code);
CREATE INDEX IF NOT EXISTS user_roles_assigned_by_idx ON public.user_roles (assigned_by);
CREATE INDEX IF NOT EXISTS user_roles_role_id_idx ON public.user_roles (role_id);

-- ------------------------------------------------------------ 2. the one rule of which ads a visitor may open
CREATE FUNCTION public.listing_is_public(p_status text, p_sold_at timestamptz)
RETURNS boolean
LANGUAGE sql
STABLE
AS $function$
  SELECT p_status = 'active' OR (p_status = 'sold' AND p_sold_at > public.sold_cutoff())
$function$;
COMMENT ON FUNCTION public.listing_is_public(text, timestamptz) IS
  'The one rule of which ads a signed-out visitor may open: an active ad, or a sold one inside its shown days (sold_cutoff()). Invoker, no SET clause, no sub-select: the planner inlines it into the three public read policies; public_listing and the sitemap readers call it.';
REVOKE ALL ON FUNCTION public.listing_is_public(text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_is_public(text, timestamptz) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 3. one read policy per role: anon keeps the public one, authenticated gets one
ALTER POLICY listings_public_read ON public.listings TO anon
  USING (public.listing_is_public(status, sold_at));
CREATE POLICY listings_member_read ON public.listings FOR SELECT TO authenticated
  USING (public.listing_is_public(status, sold_at) OR (SELECT auth.uid()) = seller_id);
DROP POLICY listings_seller_read ON public.listings;

ALTER POLICY listing_photos_public_read ON public.listing_photos TO anon
  USING (exif_stripped AND NOT unscreened AND EXISTS (
    SELECT 1 FROM public.listings l WHERE l.id = listing_photos.listing_id AND public.listing_is_public(l.status, l.sold_at)));
CREATE POLICY listing_photos_member_read ON public.listing_photos FOR SELECT TO authenticated
  USING ((exif_stripped AND NOT unscreened AND EXISTS (
            SELECT 1 FROM public.listings l WHERE l.id = listing_photos.listing_id AND public.listing_is_public(l.status, l.sold_at)))
         OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_photos.listing_id AND l.seller_id = (SELECT auth.uid())));
DROP POLICY listing_photos_seller_read ON public.listing_photos;

ALTER POLICY listing_locations_public_read ON public.listing_locations TO anon
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_locations.listing_id AND public.listing_is_public(l.status, l.sold_at)));
CREATE POLICY listing_locations_member_read ON public.listing_locations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_locations.listing_id
                   AND (public.listing_is_public(l.status, l.sold_at) OR l.seller_id = (SELECT auth.uid()))));
DROP POLICY listing_locations_owner_read ON public.listing_locations;

-- ------------------------------------------------------------ 4. the three readers, whole, the rule through the function
-- public_listing (whole from 20261117040800 :25)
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
     AND public.listing_is_public(l.status, l.sold_at);
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  RETURN public.public_listing_json(v_row, auth.uid());
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('public_listing', 'listing_read', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.public_listing(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_listing(text) TO anon, authenticated, service_role;

-- sitemap_listing_page (whole from 20261129081400 :32)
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
     AND public.listing_is_public(l.status, l.sold_at)
   ORDER BY l.id
   LIMIT greatest(1, least(coalesce(p_limit, 5000), 5000))
$function$;
REVOKE ALL ON FUNCTION public.sitemap_listing_page(uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_page(uuid, integer) TO anon, authenticated, service_role;

-- sitemap_listing_count (whole from 20261129081400 :51)
CREATE OR REPLACE FUNCTION public.sitemap_listing_count()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT count(*)::integer
    FROM public.listings l
   WHERE public.listing_is_public(l.status, l.sold_at)
$function$;
REVOKE ALL ON FUNCTION public.sitemap_listing_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_count() TO anon, authenticated, service_role;

-- ------------------------------------------------------------ the census AFTER the change: the same rows, read by the same callers

DO $census$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text := 'e2e-mig-c2b2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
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
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (after): the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (after): the scratch market has no anchor'; END IF;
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
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof: the scratch currency % already exists', v_cur;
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

    v_old := current_setting('c2b.census_before', true);
    IF v_old IS NULL OR v_old = '' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (after): the census before the change was not kept';
    END IF;
    IF v_sig IS DISTINCT FROM v_old THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (after): the rows a caller reads changed. before: % after: %', v_old, v_sig;
    END IF;
    RAISE EXCEPTION 'c2b-census-ok:%', v_sig;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c2b-census%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('c2b.census_after', substr(v_msg, 15), false);
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 census (after): the rollback left the scratch market';
  END IF;
END
$census$;

-- ------------------------------------------------------------ PROOFS (catalog, plan and truth table)
DO $proof$
DECLARE
  v_fn     text;
  v_want   text;
  v_n      integer;
  v_plan   text;
  v_line   text;
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_msg    text;
  v_names  text;
BEGIN
  -- (a) the three readers are the bodies this file names; each keeps its flags and grants
  FOR v_fn, v_want IN VALUES
    ('public.public_listing(text)', 'd6c1ef10457ba3759e0cb661cc33c58b'),
    ('public.sitemap_listing_page(uuid,integer)', '0a13501afdd18d69daeaa51e505f335d'),
    ('public.sitemap_listing_count()', '2d32c5f125cc9882fcf7ea5a8297fd95')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_want
       OR position('sold_cutoff' IN (SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure)) > 0
       OR position('public.listing_is_public(l.status, l.sold_at)' IN (SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure)) = 0
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (a): % is not the body this file names, still writes the rule, or its grants differ', v_fn;
    END IF;
  END LOOP;

  -- (b) listing_is_public: the flags that let the planner inline it, its grants, its truth table
  IF NOT EXISTS (SELECT 1 FROM pg_proc p JOIN pg_language g ON g.oid = p.prolang
                  WHERE p.oid = 'public.listing_is_public(text,timestamptz)'::regprocedure
                    AND g.lanname = 'sql' AND p.provolatile = 's' AND NOT p.prosecdef AND p.proconfig IS NULL
                    AND NOT p.proisstrict AND p.prorettype = 'boolean'::regtype)
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.listing_is_public(text,timestamptz)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('anon', 'public.listing_is_public(text,timestamptz)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.listing_is_public(text,timestamptz)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.listing_is_public(text,timestamptz)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (b): listing_is_public is not a stable invoker sql function with no SET clause, or its grants differ';
  END IF;
  IF public.listing_is_public('active', NULL) IS NOT TRUE
     OR public.listing_is_public('sold', now()) IS NOT TRUE
     OR public.listing_is_public('sold', public.sold_cutoff() - interval '1 second') IS TRUE
     OR public.listing_is_public('sold', NULL) IS TRUE
     OR public.listing_is_public('draft', now()) IS TRUE
     OR public.listing_is_public('removed', now()) IS TRUE
     OR public.listing_is_public(NULL, now()) IS TRUE
     OR public.listing_is_public('screening', NULL) IS TRUE THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (b): listing_is_public answers differently from the rule it replaces';
  END IF;

  -- (c) the catalog: no foreign key of public without an index on its columns, no two permissive policies for a role and action
  SELECT count(*), string_agg(c.conname, ', ') INTO v_n, v_names
    FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace AND n.nspname = 'public'
   WHERE c.contype = 'f'
     AND NOT EXISTS (SELECT 1 FROM pg_index i
                      WHERE i.indrelid = c.conrelid AND i.indisvalid
                        AND (i.indkey::int2[])[0:cardinality(c.conkey) - 1] @> c.conkey
                        AND (i.indkey::int2[])[0:cardinality(c.conkey) - 1] <@ c.conkey
                        AND (i.indpred IS NULL
                             OR (cardinality(c.conkey) = 1
                                 AND pg_get_expr(i.indpred, i.indrelid) = format('(%I IS NOT NULL)',
                                       (SELECT a.attname FROM pg_attribute a WHERE a.attrelid = c.conrelid AND a.attnum = c.conkey[1])))));
  IF v_n <> 0 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (c): % foreign keys of public have no index: %', v_n, v_names;
  END IF;
  SELECT count(*) INTO v_n FROM (
    SELECT p.tablename, r, c
      FROM pg_policies p, unnest(p.roles) r, unnest(CASE WHEN p.cmd = 'ALL' THEN ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE'] ELSE ARRAY[p.cmd] END) c
     WHERE p.schemaname = 'public' AND p.permissive = 'PERMISSIVE' AND p.tablename IN ('listings', 'listing_photos', 'listing_locations')
     GROUP BY p.tablename, r, c HAVING count(*) > 1) d;
  IF v_n <> 0 THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (c): % table, role and action sets have two permissive policies on the three ad tables', v_n;
  END IF;
  IF (SELECT string_agg(tablename || '.' || policyname || ':' || array_to_string(roles, '+') || ':' || cmd, ' | ' ORDER BY tablename, policyname)
        FROM pg_policies WHERE schemaname = 'public' AND tablename IN ('listings', 'listing_photos', 'listing_locations')
         AND cmd = 'SELECT' AND (policyname LIKE '%\_public\_read' OR policyname LIKE '%\_member\_read' OR policyname LIKE '%seller\_read' OR policyname LIKE '%owner\_read'))
     IS DISTINCT FROM 'listing_locations.listing_locations_member_read:authenticated:SELECT | listing_locations.listing_locations_public_read:anon:SELECT | listing_photos.listing_photos_member_read:authenticated:SELECT | listing_photos.listing_photos_public_read:anon:SELECT | listings.listings_member_read:authenticated:SELECT | listings.listings_public_read:anon:SELECT' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (c): the read policies of the three ad tables are not one for anon and one for authenticated each';
  END IF;

  -- (d) the member's read of listings: the rule is inlined into the plan (no call of listing_is_public), the rows' rule is in its filter
  BEGIN
    PERFORM set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid()::text, 'role', 'authenticated')::text, true);
    SET LOCAL ROLE authenticated;
    v_plan := '';
    FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) SELECT id FROM public.listings' LOOP
      v_plan := v_plan || v_line || E'\n';
    END LOOP;
    RESET ROLE;
    IF position('listing_is_public' IN v_plan) > 0 OR position('''active''::text' IN v_plan) = 0 OR position('sold_cutoff' IN v_plan) = 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 2 proof (d): the member''s plan is not the rule inlined: %', v_plan;
    END IF;
    RAISE EXCEPTION 'c2b-plan-ok:%', v_plan;
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg NOT LIKE 'c2b-plan-ok:%' THEN RAISE; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129180100') ON CONFLICT DO NOTHING;
