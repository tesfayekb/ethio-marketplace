-- e2e-areas: admin-screening, admin-listings

-- Cursor bundle C5, Part A — THE STAFF PHOTO READ CARRIES EACH PHOTO'S WIDTH AND HEIGHT (INC-1375, the door half; brief
-- docs/governance/briefs/cursor-bundle-c5.md). Every gallery sizes its images from the stored width and height; the public
-- read feeds them, the staff read (door admin_listing_photos, read by readStaffPhotos) did not. The door answers two more
-- columns, `width integer` and `height integer`, read from listing_photos.width and listing_photos.height (null where the
-- strip route stored no size). The return shape changes, so the function is DROPPED and CREATED (rule 30), its COMMENT,
-- REVOKE and GRANTs restated as the latest declaration (20261123020700, file 2 of cursor-bundle-4 part 2) left them. Its
-- gate (door_context staff-reader, listings:view, the ad in the caller's countries; the review for listings:review of the ad's
-- country), every other column and every refusal (listingNotFound) are unchanged.
-- Live on ethio-prod and ethio-staging (read by the supervisor, 30 Nov): md5(replace(prosrc, chr(13), '')) =
-- 730f84c7e0e5350268b04c2cfa0aa52e, provolatile s, prosecdef true, proconfig search_path=public, result
-- TABLE(id uuid, display_order integer, paths jsonb, storage_path text, unscreened boolean, warning jsonb, review jsonb).
-- The new body is byte for byte the live one apart from `, ph.width, ph.height` at the end of its select list. The new
-- body's md5 (carriage returns stripped): 0a86cdcd330f02840e1c17b5da58746d.
-- Proofs: the live md5, header and result before; the new result names width integer and height integer (read from the
-- catalogue by pg_get_function_result); the new body with its two added names removed is the live body (md5); the header
-- and the ACL equal the ones read before; no PUBLIC or anon grant, authenticated and service_role execute; on scratch rows
-- (rolled back) a scratch ad's scratch photos of known size are answered those sizes (and null for a photo with none) to a
-- scratch staff member, the other columns as the ad's rows hold them, and the refusals as before.
-- Law 11, law 12, law 14, CF-SQL-1.

DO $pre$
DECLARE
  v_md5 text;
  v_fn  regprocedure;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261130120000') THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A: the mark 20261130120000 (cursor-bundle-c4) must be applied first';
  END IF;
  v_fn := to_regprocedure('public.admin_listing_photos(uuid)');
  IF v_fn IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A: admin_listing_photos(uuid) is missing';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn;
  IF v_md5 IS DISTINCT FROM '730f84c7e0e5350268b04c2cfa0aa52e' THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A: the live admin_listing_photos is not its last declaration''s body (%)', v_md5;
  END IF;
  IF (SELECT NOT p.prosecdef OR p.provolatile <> 's' OR p.proconfig::text <> '{search_path=public}'
        FROM pg_proc p WHERE p.oid = v_fn)
     OR pg_get_function_result(v_fn) IS DISTINCT FROM
        'TABLE(id uuid, display_order integer, paths jsonb, storage_path text, unscreened boolean, warning jsonb, review jsonb)' THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A: the live admin_listing_photos has a header or a result that differs (%)',
      pg_get_function_result(v_fn);
  END IF;
END $pre$;

-- The header and the ACL as they are before the redeclaration (the result is the one thing that changes). The ACL is read as
-- a sorted set of (grantee, privilege, grantable), so two stacks that list the same grants in another order agree.
DO $shape$
BEGIN
  PERFORM set_config('c5.shape_alp',
    (SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), p.prolang, p.prosecdef, p.provolatile, p.proisstrict,
            p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
            coalesce((SELECT string_agg(a.grantee::text || ':' || a.privilege_type || ':' || a.is_grantable::text, ','
                                        ORDER BY a.grantee, a.privilege_type, a.is_grantable)
                        FROM aclexplode(p.proacl) a), ''))
       FROM pg_proc p WHERE p.oid = 'public.admin_listing_photos(uuid)'::regprocedure), false);
END $shape$;

-- ------------------------------------------------------------ 1. admin_listing_photos (whole from 20261123020700; two columns more)
DROP FUNCTION public.admin_listing_photos(uuid);

CREATE FUNCTION public.admin_listing_photos(p_listing_id uuid)
RETURNS TABLE (
  id uuid, display_order integer, paths jsonb, storage_path text, unscreened boolean,
  warning jsonb, review jsonb, width integer, height integer)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_ctx    public.door_ctx;
  v_home   character(2);
  v_review boolean;
BEGIN
  v_ctx := public.door_context('staff-reader', 'listings', 'view', NULL, NULL, 'filter');
  SELECT l.home_country_code INTO v_home FROM public.listings l WHERE l.id = p_listing_id;
  IF NOT FOUND OR NOT (v_ctx.countries IS NULL OR v_home = ANY (v_ctx.countries)) THEN
    PERFORM public.door_refuse('listingNotFound');
  END IF;
  -- The review is read by a holder of listings:review for this ad's country (the match scope: a global grant or a grant
  -- of this country); a holder of listings:view alone reads null.
  v_review := v_ctx.role = 'service_role' OR (SELECT s.allowed FROM public.has_permission_scoped(v_ctx.uid, 'listings', 'review', v_home, 'match') s);
  RETURN QUERY
  SELECT ph.id, ph.display_order, ph.paths, ph.storage_path, ph.unscreened,
         (SELECT jsonb_build_object('codes', to_jsonb(w.codes))
            FROM public.listing_photo_warnings w WHERE w.photo_id = ph.id),
         CASE WHEN v_review THEN
           (SELECT jsonb_build_object('label', r.label, 'code', r.code, 'evidence', r.evidence,
                                      'decided_at', r.decided_at)
              FROM public.listing_photo_reviews r WHERE r.photo_id = ph.id)
         END, ph.width, ph.height
    FROM public.listing_photos ph
   WHERE ph.listing_id = p_listing_id
   ORDER BY ph.display_order ASC;
END $$;

COMMENT ON FUNCTION public.admin_listing_photos(uuid) IS
  'cursor-bundle-4 (INC-1242): a staff reader on door_context (listings:view, filter) — one ad''s photos with the screen''s warning and, for a holder of listings:review for the ad''s country, the review; an ad missing or out of reach is listingNotFound. cursor-bundle-c5 (INC-1375): each photo''s stored width and height too.';
REVOKE ALL ON FUNCTION public.admin_listing_photos(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_listing_photos(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. PROOFS (scratch rows only, rolled back by the sentinel)
-- (a) catalogue: the result names width integer and height integer, read from pg_get_function_result (a later redeclaration
--     that drops them fails its own apply); the header and the ACL are the ones read before; no PUBLIC or anon grant,
--     authenticated and service_role execute; the body's md5 is this file's, and with its two added names removed it is the
--     live body (730f84c7...), so nothing else in it moved.
-- (b) a scratch ad's scratch photos of known size, read as a scratch staff member (a global holder of listings:view and
--     listings:review): the answered sizes are the stored ones, a photo with none answers null, and the other columns are
--     the rows' own (path, screen flag, warning, review).
-- (c) the gate and the refusals as before: a holder of listings:view alone reads the sizes and a null review; a holder of
--     listings:view for the ad's country alone reads that ad and is answered listingNotFound for an ad of another country;
--     a signed-in person with no permission → permissionDenied; no caller → notSignedIn; the service role reads.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ' and 'XY': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_fn      regprocedure := 'public.admin_listing_photos(uuid)'::regprocedure;
  v_src     text;
  v_shape   text;
  v_a       uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_vo      uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_role_b  uuid;
  v_role_v  uuid;
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_l1      uuid := gen_random_uuid();
  v_l2      uuid := gen_random_uuid();
  v_p1      uuid := gen_random_uuid();
  v_p2      uuid := gen_random_uuid();
  v_p3      uuid := gen_random_uuid();
  v_who     uuid;
  v_ad      uuid;
  v_claims  text;
  v_sess_s  uuid := gen_random_uuid();
  v_sess_v  uuid := gen_random_uuid();
  v_sess_c  uuid := gen_random_uuid();
  v_want    text;
  v_got     text;
  v_lang    text := public.language_code('base');
  v_msg     text;
  v_state   text;
  v_row     record;
BEGIN
  -- (a) the catalogue
  IF position('width integer' IN pg_get_function_result(v_fn)) = 0 OR position('height integer' IN pg_get_function_result(v_fn)) = 0
     OR pg_get_function_result(v_fn) IS DISTINCT FROM
        'TABLE(id uuid, display_order integer, paths jsonb, storage_path text, unscreened boolean, warning jsonb, review jsonb, width integer, height integer)' THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A proof (a): admin_listing_photos does not answer width integer and height integer (%)',
      pg_get_function_result(v_fn);
  END IF;
  SELECT concat_ws('|', p.pronargs, pg_get_function_arguments(p.oid), p.prolang, p.prosecdef, p.provolatile, p.proisstrict,
            p.proleakproof, p.proparallel, p.proowner, coalesce(p.proconfig::text, ''),
            coalesce((SELECT string_agg(a.grantee::text || ':' || a.privilege_type || ':' || a.is_grantable::text, ','
                                        ORDER BY a.grantee, a.privilege_type, a.is_grantable)
                        FROM aclexplode(p.proacl) a), ''))
    INTO v_shape FROM pg_proc p WHERE p.oid = v_fn;
  IF v_shape IS DISTINCT FROM current_setting('c5.shape_alp', true) THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A proof (a): the header or the ACL of admin_listing_photos changed (% / %)',
      current_setting('c5.shape_alp', true), v_shape;
  END IF;
  IF (SELECT NOT prosecdef OR provolatile <> 's' OR proconfig::text <> '{search_path=public}' FROM pg_proc WHERE oid = v_fn)
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', v_fn, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A proof (a): admin_listing_photos has a header or a grant that differs';
  END IF;
  SELECT p.prosrc INTO v_src FROM pg_proc p WHERE p.oid = v_fn;
  IF md5(replace(v_src, chr(13), '')) IS DISTINCT FROM '0a86cdcd330f02840e1c17b5da58746d' THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A proof (a): the body of admin_listing_photos differs from this file (%)',
      md5(replace(v_src, chr(13), ''));
  END IF;
  IF md5(replace(replace(v_src, chr(13), ''), ', ph.width, ph.height', '')) IS DISTINCT FROM '730f84c7e0e5350268b04c2cfa0aa52e' THEN
    RAISE EXCEPTION 'cursor-bundle-c5 part A proof (a): the body moved beyond its two added names';
  END IF;

  v_tag := 'e2e-mig-c5a-' || translate(substr(v_hex, 1, 8), '0123456789', 'ghijklmnop');
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof: a scratch code (% or %) already exists', v_code, v_code2;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || '-2', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
     AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country'
     AND a.name_en = v_tag || '-2' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c5 part A proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-c5a-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region 2', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city 2', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_vo, v_tag || '-v@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_c, v_tag || '-c@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_s, v_vo, v_c, v_plain]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    -- roles: -both (listings:view and listings:review) global for v_s; -view (listings:view) global for v_vo and for XZ only for v_c
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-both', v_tag) RETURNING id INTO v_role_b;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_b, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'listings' AND p.action IN ('view', 'review');
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role_b) <> 2 THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof: listings:view or listings:review is not declared';
    END IF;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-view', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role_v, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'listings' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role_b, 'global'), (v_vo, v_role_v, 'global');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_c, v_role_v, 'country', v_code);
    -- the staff readers sit behind a second-factor session: a verified totp factor, an aal2 session, a totp amr claim
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-fs', 'totp', 'verified', now(), now()),
           (gen_random_uuid(), v_vo, v_tag || '-fv', 'totp', 'verified', now(), now()),
           (gen_random_uuid(), v_c, v_tag || '-fc', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    VALUES (v_sess_s, v_s, now(), now(), 'aal2'), (v_sess_v, v_vo, now(), now(), 'aal2'), (v_sess_c, v_c, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess_s, now(), now(), 'totp'), (gen_random_uuid(), v_sess_v, now(), now(), 'totp'),
           (gen_random_uuid(), v_sess_c, now(), now(), 'totp');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    -- l1: a live ad of XZ (two photos: 640 x 480, and one whose file's size was never stored); l2: a live ad of XY (one photo,
    -- 800 x 600). Both the seller v_a's.
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, price_mode,
                                 status, published_at, published_first_at, expires_at)
    VALUES (v_l1, v_a, v_cat, v_city, v_tag || ' one', 'A scratch ad for the staff photo read proof.', v_code, 'free', 'active',
            now(), now(), now() + interval '10 days'),
           (v_l2, v_a, v_cat, v_city2, v_tag || ' two', 'A scratch ad for the staff photo read proof.', v_code2, 'free', 'active',
            now(), now(), now() + interval '10 days');
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened, width, height)
    VALUES (v_p1, v_l1, v_tag || '/p1', '{"original": "a"}'::jsonb, 0, true, false, 640, 480),
           (v_p2, v_l1, v_tag || '/p2', '{}'::jsonb, 1, false, true, NULL, NULL),
           (v_p3, v_l2, v_tag || '/p3', '{}'::jsonb, 0, true, false, 800, 600);
    INSERT INTO public.listing_photo_warnings (photo_id, listing_id, codes) VALUES (v_p1, v_l1, ARRAY['not_relevant']);
    INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label, code, evidence, created_at)
    VALUES (v_p1, v_l1, 'unsure', NULL, 'scratch evidence', timestamptz '1970-01-01 00:00:01+00');

    -- (b) the global reviewer reads the sizes and the rest as the rows hold them
    v_claims := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_s::text)::text;
    PERFORM set_config('request.jwt.claims', v_claims, true);
    PERFORM set_config('door.outer', '', true);
    SELECT string_agg(f.id::text || ':' || coalesce(f.width::text, 'null') || 'x' || coalesce(f.height::text, 'null'), ','
                      ORDER BY f.display_order)
      INTO v_got FROM public.admin_listing_photos(v_l1) f;
    IF v_got IS DISTINCT FROM v_p1::text || ':640x480,' || v_p2::text || ':nullxnull' THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof (b): the sizes of the XZ ad''s photos were answered %', v_got;
    END IF;
    SELECT string_agg(f.id::text || ':' || coalesce(f.width::text, 'null') || 'x' || coalesce(f.height::text, 'null'), ',')
      INTO v_got FROM public.admin_listing_photos(v_l2) f;
    IF v_got IS DISTINCT FROM v_p3::text || ':800x600' THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof (b): the size of the XY ad''s photo was answered %', v_got;
    END IF;
    SELECT * INTO v_row FROM public.admin_listing_photos(v_l1) f WHERE f.id = v_p1;
    IF v_row.paths ->> 'original' IS DISTINCT FROM 'a' OR v_row.storage_path IS DISTINCT FROM v_tag || '/p1'
       OR v_row.unscreened IS DISTINCT FROM false OR v_row.display_order IS DISTINCT FROM 0
       OR v_row.warning ->> 'codes' IS DISTINCT FROM '["not_relevant"]'
       OR v_row.review ->> 'label' IS DISTINCT FROM 'unsure' OR v_row.review ->> 'evidence' IS DISTINCT FROM 'scratch evidence' THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof (b): a column other than the sizes differs from the row''s own (%)', v_row;
    END IF;
    SELECT * INTO v_row FROM public.admin_listing_photos(v_l1) f WHERE f.id = v_p2;
    IF v_row.unscreened IS DISTINCT FROM true OR v_row.warning IS NOT NULL OR v_row.review IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof (b): the second photo''s columns differ from the row''s own (%)', v_row;
    END IF;

    -- (c) the gate and the refusals: who, which ad, what is answered (a count of photos, or the refusal's code)
    FOR v_who, v_ad, v_want IN VALUES
      (v_vo, v_l1, '2'),
      (v_vo, v_l2, '1'),
      (v_c, v_l1, '2'),
      (v_c, v_l2, 'listingNotFound'),
      (v_plain, v_l1, 'permissionDenied'),
      (NULL::uuid, v_l1, 'notSignedIn'),
      (v_s, gen_random_uuid(), 'listingNotFound')
    LOOP
      -- a staff caller carries a second-factor session (its verified factor and totp claim are seeded below)
      PERFORM set_config('request.jwt.claims',
        CASE WHEN v_who IS NULL THEN '{}'
             ELSE json_build_object('sub', v_who::text, 'role', 'authenticated', 'aal', 'aal2',
                    'session_id', CASE v_who WHEN v_vo THEN v_sess_v WHEN v_c THEN v_sess_c ELSE v_sess_s END)::text END, true);
      PERFORM set_config('door.outer', '', true);
      v_msg := NULL; v_state := NULL; v_got := NULL;
      BEGIN
        SELECT count(*)::text INTO v_got FROM public.admin_listing_photos(v_ad);
      EXCEPTION WHEN OTHERS THEN
        GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_state = RETURNED_SQLSTATE;
      END;
      IF v_want ~ '^[0-9]+$' THEN
        IF v_msg IS NOT NULL OR v_got IS DISTINCT FROM v_want THEN
          RAISE EXCEPTION 'cursor-bundle-c5 part A proof (c): % was answered % (% %), not % photos',
            coalesce(v_who::text, 'no caller'), v_got, v_state, v_msg, v_want;
        END IF;
      ELSIF v_msg IS NULL OR v_msg !~ v_want OR v_state NOT IN ('P0D01', 'PGRST') THEN
        RAISE EXCEPTION 'cursor-bundle-c5 part A proof (c): % was answered % (%), not %',
          coalesce(v_who::text, 'no caller'), coalesce(v_msg, v_got), v_state, v_want;
      END IF;
    END LOOP;
    -- a holder of listings:view alone reads the sizes and no review
    v_claims := json_build_object('sub', v_vo::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess_v::text)::text;
    PERFORM set_config('request.jwt.claims', v_claims, true);
    PERFORM set_config('door.outer', '', true);
    SELECT * INTO v_row FROM public.admin_listing_photos(v_l1) f WHERE f.id = v_p1;
    IF v_row.width IS DISTINCT FROM 640 OR v_row.height IS DISTINCT FROM 480 OR v_row.review IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof (c): the view-only holder read % x %, review %', v_row.width, v_row.height, v_row.review;
    END IF;
    -- the service role reads the sizes
    PERFORM set_config('request.jwt.claims', json_build_object('role', 'service_role')::text, true);
    PERFORM set_config('door.outer', '', true);
    SELECT * INTO v_row FROM public.admin_listing_photos(v_l2) f WHERE f.id = v_p3;
    IF v_row.width IS DISTINCT FROM 800 OR v_row.height IS DISTINCT FROM 600 THEN
      RAISE EXCEPTION 'cursor-bundle-c5 part A proof (c): the service role read % x %', v_row.width, v_row.height;
    END IF;

    RAISE EXCEPTION 'c5a-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c5a-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261130180000') ON CONFLICT DO NOTHING;
