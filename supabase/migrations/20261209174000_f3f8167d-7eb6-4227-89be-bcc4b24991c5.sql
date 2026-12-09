-- e2e-areas: admin-screening
-- Cursor stage 2, pull request B, part 2, task B6, file 1 of 6 — A FIT MAY CARRY WHAT THE SECOND JUDGE SAYS OF THE PHOTOS (brief
-- docs/governance/briefs/cursor-stage2-b6.md, Part A, covered item 3; DEC-446, the work pack's design point 5).
--   screening_fit_ok(jsonb) is redeclared whole (CREATE OR REPLACE, the same signature, flags, comment and grants), byte for byte the live body
--   (md5 19e1d03f4e705e93a71feff2d4c20d42, cursor lane C-1 file 1) but for the named changes and nothing else, the new body's md5 being
--   7d0f890338915028dff0cb6515c83b5a:
--   1. the keys a fit may hold are category and photos (category stays required);
--   2. photos, when present, is yes, no or unsure (a string, as category is), counted in the same 256 octets.
--   The CHECK screening_verdicts_fit_shape (cursor lane C-1 file 1) is `fit IS NULL OR screening_fit_ok(fit)`: it reads this function, so it takes
--   the same optional key with no statement of its own, and every row it already holds (a fit of category alone) still satisfies it. The record
--   door reads the same function (file 4 of this task adds the photos check). A fit of photos alone, a photos value of another word, a null, an
--   array or a number, and any other key are refused as before.
--   The proof shows the difference is exactly those changes: the new body with them put back has the md5 of the body it replaces.
-- K4: the proof's scratch code (XZ) and currency (XTS) are the proof's own, recorded here. Chained after cursor lane C-1's last file (the mark
-- 20261209070600); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209070600') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1: the mark 20261209070600 (cursor lane C-1, file 7) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_fit_ok(jsonb)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1: public.screening_fit_ok(jsonb) must exist';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_fit_ok(jsonb)'::regprocedure)
     IS DISTINCT FROM '19e1d03f4e705e93a71feff2d4c20d42' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1: the live body of public.screening_fit_ok is not the one this file redeclares';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.screening_verdicts'::regclass AND k.conname = 'screening_verdicts_fit_shape' AND k.convalidated) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1: the CHECK screening_verdicts_fit_shape must exist and be validated';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_fit_ok(p_fit jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT coalesce(CASE WHEN jsonb_typeof(p_fit) = 'object' THEN
    NOT EXISTS (SELECT 1 FROM jsonb_object_keys(p_fit) k WHERE k NOT IN ('category', 'photos'))
    AND (p_fit ->> 'category') IN ('yes', 'no', 'unsure')
    AND (NOT (p_fit ? 'photos') OR (p_fit ->> 'photos') IN ('yes', 'no', 'unsure'))
    AND octet_length(p_fit::text) <= 256 END, false)
$function$;
COMMENT ON FUNCTION public.screening_fit_ok(jsonb) IS
  'Cursor lane C-1 (INC-1543), stage 2 B6: the one rule of a fit — category (yes, no or unsure) and, optionally, photos (yes, no or unsure) — read by the record door and by the CHECK on screening_verdicts.';
REVOKE ALL ON FUNCTION public.screening_fit_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_fit_ok(jsonb) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_fit_ok(jsonb)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '7d0f890338915028dff0cb6515c83b5a' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, 'k NOT IN (''category'', ''photos'')', ''))) <> 1 * length('k NOT IN (''category'', ''photos'')') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    AND (NOT (p_fit ? ''photos'') OR (p_fit ->> ''photos'') IN (''yes'', ''no'', ''unsure''))' || chr(10), ''))) <> 1 * length('    AND (NOT (p_fit ? ''photos'') OR (p_fit ->> ''photos'') IN (''yes'', ''no'', ''unsure''))' || chr(10)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 post: change 2 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'k NOT IN (''category'', ''photos'')', 'k <> ''category''');
  v_src := replace(v_src, '    AND (NOT (p_fit ? ''photos'') OR (p_fit ->> ''photos'') IN (''yes'', ''no'', ''unsure''))' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM '19e1d03f4e705e93a71feff2d4c20d42' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: the function closed to the browser roles, immutable, the search path pinned, its body the one declared; the CHECK stands and
--       is validated.
--   (b) the rule by what it accepts and refuses: category alone (the three words), category with photos (each of the three words), and refused —
--       a photos word that is not one of the three, photos null, an array, a number or a boolean, photos with no category, an extra key, an empty
--       object, an array, a string, a number and a null value of category; a fit past 256 octets.
--   (c) the CHECK agrees with the function on a scratch verdict, row by row: an accepted fit is written, a refused one (23514) writes nothing.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: a scratch country code and currency no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_ad      uuid;
  v_fp      text;
  v_sql     text;
  v_want    text;
  v_got     text;
  v_n       integer := 0;
BEGIN
  -- (a) the object
  IF has_function_privilege('anon', 'public.screening_fit_ok(jsonb)'::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', 'public.screening_fit_ok(jsonb)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_fit_ok(jsonb)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('service_role', 'public.screening_fit_ok(jsonb)'::regprocedure, 'EXECUTE')
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_fit_ok(jsonb)'::regprocedure) IS DISTINCT FROM 'i'
     OR (SELECT p.proconfig::text FROM pg_proc p WHERE p.oid = 'public.screening_fit_ok(jsonb)'::regprocedure) IS DISTINCT FROM '{search_path=public}'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_fit_ok(jsonb)'::regprocedure) IS DISTINCT FROM '7d0f890338915028dff0cb6515c83b5a' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (a): the fit function is not closed to the browser roles, is not immutable, or its body is not the one declared';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.screening_verdicts'::regclass AND k.conname = 'screening_verdicts_fit_shape' AND k.convalidated) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (a): the fit CHECK is missing or not validated';
  END IF;

  -- (b) the rule, by value
  FOR v_sql, v_want IN VALUES
    ('{"category":"yes"}', 'accepted'), ('{"category":"no"}', 'accepted'), ('{"category":"unsure"}', 'accepted'),
    ('{"category":"yes","photos":"yes"}', 'accepted'), ('{"category":"no","photos":"no"}', 'accepted'), ('{"category":"unsure","photos":"unsure"}', 'accepted'),
    ('{"category":"yes","photos":"maybe"}', 'refused'), ('{"category":"yes","photos":"YES"}', 'refused'), ('{"category":"yes","photos":null}', 'refused'),
    ('{"category":"yes","photos":["yes"]}', 'refused'), ('{"category":"yes","photos":1}', 'refused'), ('{"category":"yes","photos":true}', 'refused'),
    ('{"photos":"yes"}', 'refused'), ('{"category":"yes","photos":"yes","extra":"yes"}', 'refused'), ('{"category":"yes","extra":1}', 'refused'),
    ('{"category":"maybe"}', 'refused'), ('{"category":null}', 'refused'), ('{}', 'refused'), ('[]', 'refused'), ('"yes"', 'refused'), ('1', 'refused'),
    ('null', 'refused')
  LOOP
    IF public.screening_fit_ok(v_sql::jsonb) IS DISTINCT FROM (v_want = 'accepted') THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (b): screening_fit_ok(%) did not answer % ', v_sql, v_want;
    END IF;
  END LOOP;
  IF public.screening_fit_ok(NULL) IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (b): a missing fit is not refused by the rule';
  END IF;
  -- past 256 octets: a good fit padded by an over-long value is refused for its size alone
  IF public.screening_fit_ok(jsonb_build_object('category', 'yes', 'photos', 'yes')) IS NOT TRUE
     OR public.screening_fit_ok(jsonb_build_object('category', 'yes', 'photos', 'yes', 'pad', repeat('x', 300))) IS NOT FALSE THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (b): the size or the key rule differs';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b6f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);

    -- one scratch ad in review
    v_ad := gen_random_uuid();
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'screening', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    v_fp := public.screening_fingerprint('listing', v_ad);
    IF v_fp IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof: the scratch ad has no fingerprint'; END IF;

    -- (c) the CHECK, row by row, agreeing with the function
    FOR v_sql, v_want IN VALUES
      ('{"category":"yes"}', 'accepted'), ('{"category":"yes","photos":"yes"}', 'accepted'), ('{"category":"no","photos":"unsure"}', 'accepted'),
      ('{"category":"yes","photos":"maybe"}', '23514'), ('{"category":"yes","photos":null}', '23514'), ('{"photos":"yes"}', '23514'),
      ('{"category":"yes","photos":["yes"]}', '23514'), ('{"category":"yes","photos":"yes","extra":"yes"}', '23514')
    LOOP
      BEGIN
        INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, rules_version, fit)
        VALUES ('listing', v_ad, v_ad, 'second', v_fp, 'e2e-rules', v_sql::jsonb);
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE;
      END;
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (c): the fit % answered % (wanted %)', v_sql, v_got, v_want;
      END IF;
      IF public.screening_fit_ok(v_sql::jsonb) IS DISTINCT FROM (v_want = 'accepted') THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (c): screening_fit_ok(%) disagrees with the CHECK', v_sql;
      END IF;
      v_n := v_n + 1;
    END LOOP;
    IF v_n <> 8 OR (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = v_ad) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (c): a refused fit was written, or an accepted one was not';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad AND v.fit = '{"category":"yes","photos":"yes"}'::jsonb)
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_ad AND v.fit = '{"category":"no","photos":"unsure"}'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof (c): a fit with photos was not stored as written';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b6-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b6-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b6f1-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b6f1-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209190000') ON CONFLICT DO NOTHING;
