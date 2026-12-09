-- e2e-areas: admin-screening
-- Cursor stage 2, pull request B, part 2, task B6, file 2 of 6 — THE MATERIAL NAMES THE PHOTOS THE UPLOAD CHECK DOUBTED, AND WHERE THE SECOND JUDGE
-- READS EACH (brief docs/governance/briefs/cursor-stage2-b6.md, Part A, covered item 1; DEC-446, DEC-550).
--   screening_material(text, uuid) is redeclared whole (CREATE OR REPLACE, the same signature, flags, comment and grants), byte for byte the live
--   body (md5 c390f06bd0688e3dee43cd73f82323f4, cursor stage 2 A1 file 2) but for the named changes and nothing else, the new body's md5 being
--   969fd7e39ceb5eb31d0a04e64195e263:
--   1. each photo of the judge part gains `doubted`: true when the photo has a review row with decided_at null and a label other than held (the
--      upload check unsure of it, or it not right for the ad, or it failed one of the stored codes: a person has not yet decided it), else false;
--   2. a DOUBTED photo gains `card`: the `{partition, key}` of its card variant read from listing_photos.paths (only those two keys, each a text,
--      the key not empty), or null when the row holds none; a photo that is not doubted carries no `card` key at all;
--   3. the existing keys (`id`, `order`, `check`) and every other key of the material are unchanged.
--   The claim builds the material only through this function (screening_claim, cursor lane C-1 file 3, reads it at its two places), so its answer
--   carries the two keys with no change of its own; the fingerprint is the material's text, so it moves with them: an ad whose photos are all not
--   doubted still changes its fingerprint once (the new key is in each photo's text), which the rules version this task raises already treats as a
--   new reading of every item.
--   The proof shows the difference is exactly those changes: the new body with them put back has the md5 of the body it replaces.
-- K4: the proof's scratch code (XZ), currency (XTS) and partition word are the proof's own, recorded here. Chained after file 1 of this task (the
-- mark 20261209190000); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190000') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2: the mark 20261209190000 (cursor-stage2-b6, file 1) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_material(text,uuid)') IS NULL OR to_regclass('public.listing_photo_reviews') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2: screening_material and listing_photo_reviews must exist';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure)
     IS DISTINCT FROM 'c390f06bd0688e3dee43cd73f82323f4' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2: the live body of public.screening_material is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.screening_material(p_kind text, p_item uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_row public.listings%ROWTYPE;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = p_kind AND k.built) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_kind = 'listing' THEN
    SELECT * INTO v_row FROM public.listings l WHERE l.id = p_item;
    IF NOT FOUND THEN RETURN NULL; END IF;
    RETURN jsonb_build_object(
      'judge', jsonb_build_object(
        'category', to_jsonb(coalesce(public.catalog_find_path(v_row.category_id, public.language_code('base')), ARRAY[]::text[])),
        'answers', v_row.attributes,
        'title', v_row.title,
        'description', v_row.description,
        'video', v_row.video_url,
        'price', jsonb_build_object(
          'mode', v_row.price_mode, 'amount', v_row.price_amount, 'currency', v_row.price_currency,
          'period', v_row.price_period, 'unit', v_row.price_unit, 'unit_text', v_row.price_unit_text),
        'place', (SELECT jsonb_build_object('name', p.name_en, 'country', p.country_code)
                    FROM public.locations p WHERE p.id = v_row.location_id),
        'photos', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', ph.id, 'order', ph.display_order, 'check', r.label, 'doubted', d.doubted)
                                              || CASE WHEN d.doubted THEN jsonb_build_object('card', CASE WHEN jsonb_typeof(ph.paths #> '{card,partition}') = 'string' AND jsonb_typeof(ph.paths #> '{card,key}') = 'string' AND ph.paths #>> '{card,key}' <> '' THEN jsonb_build_object('partition', ph.paths #> '{card,partition}', 'key', ph.paths #> '{card,key}') END) ELSE '{}'::jsonb END
                                              ORDER BY ph.display_order, ph.id), '[]'::jsonb)
                     FROM public.listing_photos ph
                     LEFT JOIN public.listing_photo_reviews r ON r.photo_id = ph.id
                     CROSS JOIN LATERAL (SELECT (r.photo_id IS NOT NULL AND r.decided_at IS NULL AND r.label <> 'held') AS doubted) d
                    WHERE ph.listing_id = v_row.id)),
      'rules_only', jsonb_build_object('street', v_row.street_address, 'directions', v_row.directions));
  END IF;
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_material(text, uuid) IS
  'Cursor stage 2 A1, B6: everything the pipeline reads of an item, as {judge, rules_only}; each photo carries its check label, whether the upload check still doubts it, and, when it does, its card variant; NULL when the item is gone. Service role only.';
REVOKE ALL ON FUNCTION public.screening_material(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_material(text, uuid) TO service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '969fd7e39ceb5eb31d0a04e64195e263' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '''check'', r.label, ''doubted'', d.doubted)', ''))) <> 1 * length('''check'', r.label, ''doubted'', d.doubted)') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                                              || CASE WHEN d.doubted THEN jsonb_build_object(''card'', CASE WHEN jsonb_typeof(ph.paths #> ''{card,partition}'') = ''string'' AND jsonb_typeof(ph.paths #> ''{card,key}'') = ''string'' AND ph.paths #>> ''{card,key}'' <> '''' THEN jsonb_build_object(''partition'', ph.paths #> ''{card,partition}'', ''key'', ph.paths #> ''{card,key}'') END) ELSE ''{}''::jsonb END' || chr(10), ''))) <> 1 * length('                                              || CASE WHEN d.doubted THEN jsonb_build_object(''card'', CASE WHEN jsonb_typeof(ph.paths #> ''{card,partition}'') = ''string'' AND jsonb_typeof(ph.paths #> ''{card,key}'') = ''string'' AND ph.paths #>> ''{card,key}'' <> '''' THEN jsonb_build_object(''partition'', ph.paths #> ''{card,partition}'', ''key'', ph.paths #> ''{card,key}'') END) ELSE ''{}''::jsonb END' || chr(10)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 post: change 2 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                     CROSS JOIN LATERAL (SELECT (r.photo_id IS NOT NULL AND r.decided_at IS NULL AND r.label <> ''held'') AS doubted) d' || chr(10), ''))) <> 1 * length('                     CROSS JOIN LATERAL (SELECT (r.photo_id IS NOT NULL AND r.decided_at IS NULL AND r.label <> ''held'') AS doubted) d' || chr(10)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 post: change 1 (the join) is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '''check'', r.label, ''doubted'', d.doubted)', '''check'', r.label)');
  v_src := replace(v_src, '                                              || CASE WHEN d.doubted THEN jsonb_build_object(''card'', CASE WHEN jsonb_typeof(ph.paths #> ''{card,partition}'') = ''string'' AND jsonb_typeof(ph.paths #> ''{card,key}'') = ''string'' AND ph.paths #>> ''{card,key}'' <> '''' THEN jsonb_build_object(''partition'', ph.paths #> ''{card,partition}'', ''key'', ph.paths #> ''{card,key}'') END) ELSE ''{}''::jsonb END' || chr(10), '');
  v_src := replace(v_src, '                     CROSS JOIN LATERAL (SELECT (r.photo_id IS NOT NULL AND r.decided_at IS NULL AND r.label <> ''held'') AS doubted) d' || chr(10), '');
  IF md5(v_src) IS DISTINCT FROM 'c390f06bd0688e3dee43cd73f82323f4' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the object: closed to the browser roles, definer, stable, the search path pinned, its body the one declared.
--   (b) one scratch ad with seven photos, by display order: 1 doubted (unsure) with a card (extra keys in the stored card are not carried); 2 doubted
--       (not_right) with no card in its paths; 3 held (an open review of label held: not doubted); 4 a decided review (unsure, allowed: not doubted,
--       its label still the check); 5 no review row (check null, not doubted); 6 doubted (fail, a stored code) with a card; 7 doubted with a card
--       whose key is not a text (card null). Each photo's object is compared with the one written out here, key for key; a photo that is not doubted
--       carries no `card` key; the judge part keeps its eight keys and the material its two; an ad with no photo holds an empty list.
--   (c) the fingerprint moves when a review is decided (the photo stops being doubted) and is stable between two reads; the claim's material (stage
--       rules) carries the same photos list.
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
  v_ad2     uuid;
  v_job     uuid;
  v_p1      uuid;
  v_p2      uuid;
  v_p3      uuid;
  v_p4      uuid;
  v_p5      uuid;
  v_p6      uuid;
  v_p7      uuid;
  v_mat     jsonb;
  v_photos  jsonb;
  v_want    jsonb;
  v_fp1     text;
  v_fp2     text;
  v_ans     jsonb;
BEGIN
  -- (a) the object
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_material(text,uuid)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_material(text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_material(text,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_material(text,uuid)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure)
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure) IS DISTINCT FROM '969fd7e39ceb5eb31d0a04e64195e263' THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (a): the material function is not closed to the browser roles, or its flags or body differ';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b6f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof: the scratch market has no anchor'; END IF;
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

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b6_ad(p_name text) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b6f2-%'),
              (SELECT c.id FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b6f2-%' AND c.name_en LIKE '% leaf'),
              (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'),
              'e2e-mig-s2b6f2 ' || p_name, 'scratch description of ' || p_name, 'XZ', 'screening', 'fixed', 100, 'XTS');
      INSERT INTO public.listing_locations (listing_id, location_id, position)
      VALUES (v_id, (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'), 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b6_ad(text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b6_photo(p_ad uuid, p_order integer, p_paths jsonb, p_label text DEFAULT NULL, p_decided boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql AS $ph$
    DECLARE v_id uuid := gen_random_uuid();
    BEGIN
      INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
      VALUES (v_id, p_ad, 'e2e-mig-s2b6/' || v_id::text, p_paths, p_order, true, true);
      IF p_label IS NOT NULL THEN
        INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label, code, evidence, decided_at, decision)
        VALUES (v_id, p_ad, p_label, CASE WHEN p_label = 'fail' THEN 'violence' END, NULL,
                CASE WHEN p_decided THEN now() END, CASE WHEN p_decided THEN 'allowed' END);
      END IF;
      RETURN v_id;
    END
    $ph$;
    REVOKE ALL ON FUNCTION pg_temp.b6_photo(uuid, integer, jsonb, text, boolean) FROM PUBLIC;

    -- (b) the photos
    v_ad := pg_temp.b6_ad('one');
    v_p1 := pg_temp.b6_photo(v_ad, 1, '{"card":{"partition":"xz-media","key":"xz-media/u/l/p1/card.webp","bytes":123},"thumb":{"partition":"xz-media","key":"xz-media/u/l/p1/thumb.webp"}}'::jsonb, 'unsure');
    v_p2 := pg_temp.b6_photo(v_ad, 2, '{}'::jsonb, 'not_right');
    v_p3 := pg_temp.b6_photo(v_ad, 3, '{"card":{"partition":"xz-media","key":"xz-media/u/l/p3/card.webp"}}'::jsonb, 'held');
    v_p4 := pg_temp.b6_photo(v_ad, 4, '{"card":{"partition":"xz-media","key":"xz-media/u/l/p4/card.webp"}}'::jsonb, 'unsure', true);
    v_p5 := pg_temp.b6_photo(v_ad, 5, '{"card":{"partition":"xz-media","key":"xz-media/u/l/p5/card.webp"}}'::jsonb);
    v_p6 := pg_temp.b6_photo(v_ad, 6, '{"card":{"partition":"xz-media","key":"xz-media/u/l/p6/card.webp"}}'::jsonb, 'fail');
    v_p7 := pg_temp.b6_photo(v_ad, 7, '{"card":{"partition":"xz-media","key":7}}'::jsonb, 'unsure');
    v_mat := public.screening_material('listing', v_ad);
    v_photos := v_mat -> 'judge' -> 'photos';
    v_want := jsonb_build_array(
      jsonb_build_object('id', v_p1, 'order', 1, 'check', 'unsure', 'doubted', true, 'card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/l/p1/card.webp')),
      jsonb_build_object('id', v_p2, 'order', 2, 'check', 'not_right', 'doubted', true, 'card', NULL),
      jsonb_build_object('id', v_p3, 'order', 3, 'check', 'held', 'doubted', false),
      jsonb_build_object('id', v_p4, 'order', 4, 'check', 'unsure', 'doubted', false),
      jsonb_build_object('id', v_p5, 'order', 5, 'check', NULL, 'doubted', false),
      jsonb_build_object('id', v_p6, 'order', 6, 'check', 'fail', 'doubted', true, 'card', jsonb_build_object('partition', 'xz-media', 'key', 'xz-media/u/l/p6/card.webp')),
      jsonb_build_object('id', v_p7, 'order', 7, 'check', 'unsure', 'doubted', true, 'card', NULL));
    IF v_photos IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (b): the photos are % (wanted %)', v_photos, v_want;
    END IF;
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_mat -> 'judge') k) IS DISTINCT FROM ARRAY['answers', 'category', 'description', 'photos', 'place', 'price', 'title', 'video']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_mat) k) IS DISTINCT FROM ARRAY['judge', 'rules_only']
       OR (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_mat -> 'rules_only') k) IS DISTINCT FROM ARRAY['directions', 'street']
       OR v_mat -> 'judge' ->> 'title' IS DISTINCT FROM 'e2e-mig-s2b6f2 one' THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (b): a key of the material that this change does not touch moved';
    END IF;
    -- a photo that is not doubted carries no card key at all (an absent key, not a null one)
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_photos) ph WHERE NOT (ph ->> 'doubted')::boolean AND ph ? 'card')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_photos) ph WHERE (ph ->> 'doubted')::boolean AND NOT ph ? 'card') THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (b): a card key stands on a photo that is not doubted, or is missing on one that is';
    END IF;
    -- an ad with no photo holds an empty list, and no item is a null material
    v_ad2 := pg_temp.b6_ad('two');
    IF public.screening_material('listing', v_ad2) -> 'judge' -> 'photos' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (b): an ad with no photo does not hold an empty list';
    END IF;
    IF public.screening_material('listing', gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (b): a missing item is not a null material';
    END IF;

    -- (c) the fingerprint and the claim
    v_fp1 := public.screening_fingerprint('listing', v_ad);
    IF v_fp1 IS DISTINCT FROM public.screening_fingerprint('listing', v_ad) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (c): the fingerprint is not stable between two reads';
    END IF;
    UPDATE public.listing_photo_reviews SET decided_at = now(), decision = 'allowed' WHERE photo_id = v_p1;
    v_fp2 := public.screening_fingerprint('listing', v_ad);
    IF v_fp2 IS NOT DISTINCT FROM v_fp1 THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (c): a photo that stopped being doubted did not move the fingerprint';
    END IF;
    IF (public.screening_material('listing', v_ad) -> 'judge' -> 'photos' -> 0) IS DISTINCT FROM jsonb_build_object('id', v_p1, 'order', 1, 'check', 'unsure', 'doubted', false) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (c): a decided photo still reads as doubted, or still carries a card';
    END IF;
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (c): the scratch ad holds no job'; END IF;
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    IF (v_ans -> 'jobs' -> 0 ->> 'stage') IS DISTINCT FROM 'rules'
       OR (v_ans -> 'jobs' -> 0 -> 'material' -> 'judge' -> 'photos') IS DISTINCT FROM (public.screening_material('listing', v_ad) -> 'judge' -> 'photos')
       OR (v_ans -> 'jobs' -> 0 ->> 'fingerprint') IS DISTINCT FROM v_fp2 THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof (c): the claim does not carry the material''s photos and fingerprint: %', v_ans;
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b6-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b6-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b6f2-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b6f2-%')
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-s2b6/%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b6_ad(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209190100') ON CONFLICT DO NOTHING;
