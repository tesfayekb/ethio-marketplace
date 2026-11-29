-- e2e-areas: ad-page

-- Cursor bundle C2a, Part E, file 5 of 5 — THE SITEMAP CAN NAME EVERY AD A SIGNED-OUT VISITOR MAY OPEN (INC-848; brief
-- docs/governance/briefs/cursor-bundle-c2a.md STEP 3 (5); file 4 is applied first).
--   1. public.sitemap_listing_page(p_after uuid, p_limit integer) (new, public reader): id, public_id, title and updated_at of the
--      ads the public ad page opens — the listings_public_read predicate (a live ad, or a sold one inside its sold window,
--      `sold_cutoff()`), in keyset order by id after p_after, at most 5000 rows (a missing or out-of-range limit is read as the
--      nearest bound, 1 to 5000). The keyset walks listings_pkey.
--   2. public.sitemap_listing_count() (new, public reader): how many ads that predicate holds — the sitemap index names one file
--      per 50,000 addresses from it.
--   THE BRIEF NAMES SECURITY INVOKER; the listings table cannot be read as a visitor by that name: the browser roles hold column
--   grants on listings since 20261003215007 and `public_id` is not among them (the ad page reaches it only through the definer
--   function public_listing). Both readers therefore run as SECURITY DEFINER and restate the predicate, the form public_listing and
--   pause_state take; they return nothing public_listing's answer does not already carry.
-- Proofs on scratch rows under a sentinel rollback.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129100300') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 5: the mark 20261129100300 (file 4) must be applied first';
  END IF;
  IF to_regprocedure('public.sitemap_listing_page(uuid,integer)') IS NOT NULL
     OR to_regprocedure('public.sitemap_listing_count()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 5: a sitemap reader already exists';
  END IF;
  IF to_regclass('public.listings_pkey') IS NULL OR to_regprocedure('public.sold_cutoff()') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 5: listings_pkey or sold_cutoff() is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the readers
CREATE FUNCTION public.sitemap_listing_page(p_after uuid, p_limit integer)
RETURNS TABLE (id uuid, public_id text, title text, updated_at timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $reader$
  -- listings_public_read (20261019223105), restated: a live ad, or a sold one inside its window.
  SELECT l.id, l.public_id, l.title, l.updated_at
    FROM public.listings l
   WHERE (p_after IS NULL OR l.id > p_after)
     AND (l.status = 'active' OR (l.status = 'sold' AND l.sold_at > (SELECT public.sold_cutoff())))
   ORDER BY l.id
   LIMIT greatest(1, least(coalesce(p_limit, 5000), 5000))
$reader$;
COMMENT ON FUNCTION public.sitemap_listing_page(uuid, integer) IS
  'Cursor bundle C2a, Part E: the ads a signed-out visitor can open — id, public_id, title, updated_at — keyset by id after p_after, at most 5000 a call. Feeds the ads'' sitemap file.';
REVOKE ALL ON FUNCTION public.sitemap_listing_page(uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_page(uuid, integer) TO anon, authenticated, service_role;

CREATE FUNCTION public.sitemap_listing_count()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $reader$
  SELECT count(*)::integer
    FROM public.listings l
   WHERE l.status = 'active' OR (l.status = 'sold' AND l.sold_at > (SELECT public.sold_cutoff()))
$reader$;
COMMENT ON FUNCTION public.sitemap_listing_count() IS
  'Cursor bundle C2a, Part E: how many ads a signed-out visitor can open (one number); the sitemap index names a file per 50,000 from it.';
REVOKE ALL ON FUNCTION public.sitemap_listing_count() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_count() TO anon, authenticated, service_role;

-- Proof: catalog facts, then the calls as a visitor on scratch rows under a sentinel rollback.
DO $proof$
DECLARE
  v_stem    text := translate(substr(md5(gen_random_uuid()::text), 1, 10), '0123456789', 'ghijkmnopr');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_seller  uuid := gen_random_uuid();
  v_al      uuid := gen_random_uuid();
  v_dl      uuid := gen_random_uuid();
  v_sl      uuid := gen_random_uuid();
  v_ol      uuid := gen_random_uuid();
  v_first   uuid;
  v_next    uuid;
  v_ids     uuid[];
  v_n       integer;
  v_plan    text;
  v_line    text;
  v_fn      text;
  v_msg     text;
BEGIN
  -- (a) the headers and grants
  FOREACH v_fn IN ARRAY ARRAY['public.sitemap_listing_page(uuid,integer)', 'public.sitemap_listing_count()'] LOOP
    IF (SELECT NOT prosecdef OR proconfig::text <> '{search_path=public}' OR provolatile <> 's' FROM pg_proc WHERE oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR NOT has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-c2a5-' || v_stem;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof: scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
     AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof: the scratch market has no anchor'; END IF;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at)
    VALUES (v_al, v_seller, v_cat, v_city, v_tag || ' active', 'scratch', v_code, 'active', now(), now(),
            now() + interval '10 days');
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status)
    VALUES (v_dl, v_seller, v_cat, v_city, v_tag || ' draft', 'scratch', v_code, 'draft');
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, sold_at)
    VALUES (v_sl, v_seller, v_cat, v_city, v_tag || ' sold', 'scratch', v_code, 'sold', now() - interval '3 days',
            now() - interval '3 days', now() + interval '10 days', now() - interval '1 day');
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, sold_at)
    VALUES (v_ol, v_seller, v_cat, v_city, v_tag || ' oldsold', 'scratch', v_code, 'sold', now() - interval '400 days',
            now() - interval '400 days', now() + interval '10 days', now() - interval '399 days');

    -- (b) as a signed-out visitor: the open ads are in, the draft and the long-sold ad are not, in id order
    SET LOCAL ROLE anon;
    SELECT array_agg(r.id ORDER BY r.id) INTO v_ids FROM public.sitemap_listing_page(NULL, 5000) r;
    v_n := public.sitemap_listing_count();
    RESET ROLE;
    IF NOT (v_al = ANY (v_ids)) OR NOT (v_sl = ANY (v_ids)) OR v_dl = ANY (v_ids) OR v_ol = ANY (v_ids) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (b): the open ads, the draft or the long-sold ad are wrong in the page';
    END IF;
    IF v_ids IS DISTINCT FROM (SELECT array_agg(l.id ORDER BY l.id) FROM
         (SELECT x.id FROM public.listings x
           WHERE x.status = 'active' OR (x.status = 'sold' AND x.sold_at > (SELECT public.sold_cutoff()))
           ORDER BY x.id LIMIT 5000) l) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (b): the page is not the public predicate in id order';
    END IF;
    IF v_n IS DISTINCT FROM (SELECT count(*)::integer FROM public.listings x
                              WHERE x.status = 'active' OR (x.status = 'sold' AND x.sold_at > (SELECT public.sold_cutoff()))) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (b): the count % is not the predicate''s count', v_n;
    END IF;
    IF EXISTS (SELECT 1 FROM public.sitemap_listing_page(NULL, 5000) r
                WHERE r.id IN (v_al, v_sl) AND (r.public_id IS NULL OR r.title NOT LIKE v_tag || '%' OR r.updated_at IS NULL)) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (b): a row lacks its public_id, title or updated_at';
    END IF;

    -- (c) the keyset: after an id, only larger ids, the next one first; the limit is read at its bounds
    v_first := v_ids[1];
    SET LOCAL ROLE anon;
    SELECT r.id INTO v_next FROM public.sitemap_listing_page(v_first, 1) r;
    RESET ROLE;
    IF v_next IS DISTINCT FROM v_ids[2] OR (SELECT count(*) FROM public.sitemap_listing_page(v_first, 5000) r
                                             WHERE r.id <= v_first) <> 0 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (c): the keyset after % did not continue in id order', v_first;
    END IF;
    IF (SELECT count(*) FROM public.sitemap_listing_page(NULL, 0)) <> 1
       OR (SELECT count(*) FROM public.sitemap_listing_page(NULL, -5)) <> 1
       OR (SELECT count(*) FROM public.sitemap_listing_page(NULL, NULL)) <> least(v_n, 5000)
       OR (SELECT count(*) FROM public.sitemap_listing_page(NULL, 100000)) <> least(v_n, 5000) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (c): the limit is not read at its bounds';
    END IF;

    -- (d) the keyset walks the primary key (the reader's own query, planned with a sequential scan disallowed)
    SET LOCAL enable_seqscan = off;
    v_plan := '';
    FOR v_line IN EXECUTE format(
      'EXPLAIN SELECT l.id, l.public_id, l.title, l.updated_at FROM public.listings l WHERE l.id > %L AND (l.status = ''active'' OR (l.status = ''sold'' AND l.sold_at > (SELECT public.sold_cutoff()))) ORDER BY l.id LIMIT 5000',
      v_first)
    LOOP
      v_plan := v_plan || v_line || E'\n';
    END LOOP;
    SET LOCAL enable_seqscan = on;
    IF v_plan NOT LIKE '%listings_pkey%' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof (d): the keyset query does not walk listings_pkey: %', v_plan;
    END IF;

    RAISE EXCEPTION 'c2a-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2a-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.listings WHERE id IN (v_al, v_dl, v_sl, v_ol))
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 5 proof: the rollback left a scratch row';
  END IF;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129100400') ON CONFLICT DO NOTHING;
