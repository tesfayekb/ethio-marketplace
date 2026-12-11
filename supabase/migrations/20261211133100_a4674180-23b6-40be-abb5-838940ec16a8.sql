-- Cursor stage 2, b9, file 1 of 3 — THE AD PAGE'S ONE PUBLIC READ ANSWERS A CHECKED TRANSLATION IN THE READER'S LANGUAGE (brief
-- docs/governance/briefs/cursor-stage2-b9.md, Part A, contracts 1 and 2; DEC-149 (1) and (4)). The reader sees the ad's own words, and beside them the
-- ad's checked translation into the language that was asked for, or none.
--   1. public_listing_translation(p_row listings, p_language text, p_on boolean) → jsonb (new; service role only; STABLE SECURITY DEFINER): the one
--      rule. It answers NULL unless every condition holds: p_on; p_language has the shape of a language code; the ad's status is active; a language
--      of that code is public with AI approval; a translation of (the ad, the language) is checked and its fingerprint is the fingerprint of the ad's
--      present words (ad_translation_fingerprint). Then it answers {language, title, description, answers}. The switch is passed in, so a proof can
--      drive every branch with no real switch read and no real row written.
--   2. public_listing(p_public_id text, p_language text DEFAULT NULL) → jsonb (the argument list changes, so the old public_listing(text) is dropped
--      and the new one created; its REVOKE and GRANT are the old ones): the body is the live body (md5 ef6990e551107c36a5694125d592f405) written out
--      whole, with one change — the answer is the public document with the key `translation`, null or the helper's object, the helper called with the
--      language lower-cased and the switch (ai_features.enabled of the row ad_translation, read once, and only when a language is asked). A malformed
--      language answers no translation, never an error; every answer of the door carries the key.
-- With the switch off (it ships off) nothing changes for a reader. The screen that draws the translation is Lovable's close-out (C2).
-- No pass mark, word of the forcing list, test item or expected answer is in this file. K4: the proof's scratch codes (XZ, XTS and the languages that
-- begin with q) are the proof's own, recorded here. Chained after cursor-stage2-b8 (the mark 20261211090400). Its own mark is the last line. Proofs on
-- scratch rows only, under a sentinel rollback; no proof reads or writes ai_features. Law 11, law 12, law 13, CF-SQL-1.
-- (no e2e-areas line: the redeclared door is read by every spec area that opens an ad's public page, so the change selects every area)

DO $pre$
DECLARE
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211090400') THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1: the mark 20261211090400 (cursor-stage2-b8, file 5) must be applied first';
  END IF;
  IF to_regprocedure('public.public_listing_translation(public.listings,text,boolean)') IS NOT NULL
     OR to_regprocedure('public.public_listing(text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1: an object of this file already exists';
  END IF;
  IF to_regprocedure('public.public_listing(text)') IS NULL OR to_regprocedure('public.public_listing_json(public.listings,uuid)') IS NULL
     OR to_regprocedure('public.ad_translation_fingerprint(uuid)') IS NULL OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_refused(text,text,text)') IS NULL OR to_regclass('public.listing_translations') IS NULL
     OR to_regclass('public.languages') IS NULL OR to_regclass('public.ai_features') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1: the old door, the document, the fingerprint, the door shell, the translations, the languages and the features must exist';
  END IF;
  SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = to_regprocedure('public.public_listing(text)');
  IF v_md5 IS DISTINCT FROM 'ef6990e551107c36a5694125d592f405' THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1: the live public_listing(text) is not the body this file redeclares (%)', v_md5;
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the rule of the reader's translation (service role only)
CREATE FUNCTION public.public_listing_translation(p_row public.listings, p_language text, p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_t public.listing_translations%ROWTYPE;
BEGIN
  -- the switch, the language's shape and the ad's status first: nothing is read for a reader who is not owed a translation
  IF p_row.id IS NULL OR p_on IS NOT TRUE OR p_language IS NULL OR p_language !~ '^[a-z]{2,8}(-[a-z]{2,8})?$'
     OR p_row.status IS DISTINCT FROM 'active' THEN
    RETURN NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = p_language AND g.enabled_public AND g.ai_approval) THEN
    RETURN NULL;
  END IF;
  -- one read of the translation by its key; it is shown only when checked and made from the ad's present words
  SELECT * INTO v_t FROM public.listing_translations t WHERE t.listing_id = p_row.id AND t.language = p_language AND t.checked;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  IF v_t.fingerprint IS DISTINCT FROM public.ad_translation_fingerprint(p_row.id) THEN
    RETURN NULL;
  END IF;
  RETURN jsonb_build_object('language', v_t.language, 'title', v_t.title, 'description', v_t.description, 'answers', v_t.answers);
END
$function$;
COMMENT ON FUNCTION public.public_listing_translation(public.listings, text, boolean) IS
  'Cursor stage 2 b9: the rule of the reader''s translation — NULL unless the switch is on, the language has the shape of a code and is public with AI approval, the ad is active and its translation into the language is checked and made from its present words; then {language, title, description, answers}. Called by public_listing with the live switch; a proof passes the switch. Service role only.';
REVOKE ALL ON FUNCTION public.public_listing_translation(public.listings, text, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_listing_translation(public.listings, text, boolean) TO service_role;

-- ------------------------------------------------------------ 2. the ad page's one public read, whole, with the one change
DROP FUNCTION public.public_listing(text);
CREATE FUNCTION public.public_listing(p_public_id text, p_language text DEFAULT NULL)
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
  RETURN public.public_listing_json(v_row, auth.uid())
         || jsonb_build_object('translation', public.public_listing_translation(v_row, lower(p_language),
              CASE WHEN p_language IS NULL THEN false
                   ELSE coalesce((SELECT f.enabled FROM public.ai_features f WHERE f.feature = 'ad_translation'), false) END));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('public_listing', 'listing_read', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.public_listing(text, text) IS
  'The ad page''s one public read by public id: the public document of an ad that is live or sold within the window, with the key translation (Cursor stage 2 b9) — the ad''s checked translation into the language asked for when the translation switch is on, else null; null for anything not public.';
REVOKE ALL ON FUNCTION public.public_listing(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_listing(text, text) TO anon, authenticated, service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the old signature is gone; the door is executable by anon, authenticated and the service role and by no one else, as the old one
--       was, volatile, definer, search path pinned, language defaulting to NULL; the helper is the service role's alone, stable, definer; both bodies
--       are the ones this file declares.
--   (b) the helper, each condition false alone answers NULL on a scratch ad with a checked, current translation (the switch off or none, a language
--       that is none or malformed, an ad not active in any other status, a language that is not public, one without AI approval or no row, an ad
--       with no translation into the language, one that is not checked, one made from earlier words); all true answers the object, key by key.
--   (c) the door: every answer carries the key translation, null with no language; the rest of the answer is exactly the public document; a
--       malformed or upper-case language never errors; anon and a signed-in caller both read it.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: scratch codes no market or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_t1      text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_t2      text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_t3      text := 'q' || translate(substr(v_hex, 17, 7), '0123456789', 'ghijklmnop');
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_ad      uuid := gen_random_uuid();
  v_pid     text;
  v_fp      text;
  v_row     public.listings%ROWTYPE;
  v_alt     public.listings%ROWTYPE;
  v_fns     text[] := ARRAY['public.public_listing_translation(public.listings,text,boolean)', 'public.public_listing(text,text)'];
  v_md5s    text[] := ARRAY['6fc4807cf60dde4649938d17fbb9613b', '015d43ef4b389201fe07083c04f5330f'];
  v_vols    text[] := ARRAY['s', 'v'];
  v_fn      text;
  v_i       integer;
  v_s       text;
  v_ans     jsonb;
  v_exp     jsonb;
  v_doc     jsonb;
  v_own     jsonb;
  v_msg     text;
BEGIN
  -- (a) the catalog
  IF to_regprocedure('public.public_listing(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): the old public_listing(text) is still there';
  END IF;
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): PUBLIC may execute %', v_fn;
    END IF;
    IF NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): the service role may not execute %', v_fn;
    END IF;
    IF (has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE'))
       IS DISTINCT FROM (v_i = 2) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): the browser roles'' right to execute % is not the one declared', v_fn;
    END IF;
    IF v_i = 2 AND NOT (has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') AND has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): anon or authenticated may not execute the door';
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vols[v_i] AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
              FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  IF (SELECT pg_get_function_arguments(p.oid) FROM pg_proc p WHERE p.oid = 'public.public_listing(text,text)'::regprocedure)
     IS DISTINCT FROM 'p_public_id text, p_language text DEFAULT NULL::text' THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (a): the door''s arguments are not (p_public_id text, p_language text DEFAULT NULL)';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b9f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2, v_t3)) THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof: a scratch code already exists';
    END IF;

    -- the proof's own helper (rolled back with the rest): the helper's answer must be SQL NULL
    CREATE FUNCTION pg_temp.s9r_none(p_ans jsonb, p_what text) RETURNS void LANGUAGE plpgsql AS $none$
    BEGIN
      IF p_ans IS NOT NULL THEN
        RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (b): % answered % where NULL was expected', p_what, p_ans;
      END IF;
    END
    $none$;
    REVOKE ALL ON FUNCTION pg_temp.s9r_none(jsonb, text) FROM PUBLIC;

    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- two scratch languages public with approval (the second keeps no translation), the third is never made
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_t1, v_tag || ' one', v_tag || ' one', false, true), (v_t2, v_tag || ' two', v_tag || ' two', false, true);
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["scratch"]'::jsonb WHERE code IN (v_t1, v_t2);

    -- the scratch ad, live
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' title', 'scratch description of the ad', v_code, 'draft', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    SELECT l.public_id INTO v_pid FROM public.listings l WHERE l.id = v_ad;
    IF v_pid IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof: the scratch ad has no public id'; END IF;
    v_fp := public.ad_translation_fingerprint(v_ad);
    IF v_fp IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof: the scratch ad has no fingerprint'; END IF;
    -- a checked translation into the first language, made from the ad's present words
    INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description, answers, checked)
    VALUES (v_ad, v_t1, v_fp, 'tr title', 'tr description', jsonb_build_object('e2e_mig_k', 'tr answer'), true);
    SELECT * INTO v_row FROM public.listings l WHERE l.id = v_ad;
    v_exp := jsonb_build_object('language', v_t1, 'title', 'tr title', 'description', 'tr description',
                                'answers', jsonb_build_object('e2e_mig_k', 'tr answer'));

    -- (b) the helper: all conditions true answers the object, key by key
    v_ans := public.public_listing_translation(v_row, v_t1, true);
    IF v_ans IS DISTINCT FROM v_exp
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k) IS DISTINCT FROM 'answers,description,language,title' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (b): the helper did not answer the object of the checked translation: %', v_ans;
    END IF;
    -- the switch: off, and none
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t1, false), 'the switch off');
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t1, NULL), 'no switch');
    -- the language: none, and every malformed shape
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, NULL, true), 'no language');
    FOREACH v_s IN ARRAY ARRAY[upper(v_t1), 'q', '', 'abcdefghi', 'ab_cd', 'ab-', '-ab', 'ab--cd', 'ab-cdefghijk', 'ab-cd-ef', 'ab cd', v_t1 || ' ',
                               v_t1 || E'\n', E'\n' || v_t1, v_t1 || '''', '1' || v_t1] LOOP
      PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_s, true), 'the language ' || quote_literal(v_s));
    END LOOP;
    -- the ad's status: every status but active
    FOREACH v_s IN ARRAY ARRAY['draft', 'screening', 'reduced', 'rejected', 'held', 'expired', 'sold', 'removed', 'closed', 'paused'] LOOP
      v_alt := v_row;
      v_alt.status := v_s;
      PERFORM pg_temp.s9r_none(public.public_listing_translation(v_alt, v_t1, true), 'the status ' || v_s);
    END LOOP;
    v_alt := v_row;
    v_alt.status := NULL;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_alt, v_t1, true), 'no status');
    v_alt := NULL;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_alt, v_t1, true), 'no ad');
    -- the language: not public, without approval, never made
    UPDATE public.languages SET enabled_public = false WHERE code = v_t1;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t1, true), 'a language that is not public');
    UPDATE public.languages SET enabled_public = true WHERE code = v_t1;
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL WHERE code = v_t1;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t1, true), 'a language without AI approval');
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["scratch"]'::jsonb WHERE code = v_t1;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t3, true), 'a code that is no language');
    -- the translation: none into the language, not checked, made from earlier words
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t2, true), 'an ad with no translation into the language');
    UPDATE public.listing_translations SET checked = false WHERE listing_id = v_ad AND language = v_t1;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_row, v_t1, true), 'a translation that is not checked');
    UPDATE public.listing_translations SET checked = true WHERE listing_id = v_ad AND language = v_t1;
    UPDATE public.listings SET title = v_tag || ' title edited' WHERE id = v_ad;
    SELECT * INTO v_alt FROM public.listings l WHERE l.id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) = v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (b): the new title left the fingerprint';
    END IF;
    PERFORM pg_temp.s9r_none(public.public_listing_translation(v_alt, v_t1, true), 'a translation made from earlier words');
    UPDATE public.listings SET title = v_tag || ' title' WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS DISTINCT FROM v_fp
       OR public.public_listing_translation(v_row, v_t1, true) IS DISTINCT FROM v_exp THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (b): the words restored did not bring the translation back';
    END IF;

    -- (c) the door: as anon, every answer carries the key translation (a JSON null is not an SQL NULL); the rest is exactly the public document
    SELECT * INTO v_row FROM public.listings l WHERE l.id = v_ad;
    v_doc := public.public_listing_json(v_row, NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    SET LOCAL ROLE anon;
    v_ans := public.public_listing(v_pid);
    RESET ROLE;
    IF (v_ans -> 'translation') IS NULL OR jsonb_typeof(v_ans -> 'translation') IS DISTINCT FROM 'null' OR (v_ans - 'translation') IS DISTINCT FROM v_doc THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (c): with no language the door did not answer the document and a null translation: %', v_ans;
    END IF;
    SET LOCAL ROLE anon;
    v_ans := public.public_listing(v_pid, v_t1);
    RESET ROLE;
    -- the real switch ships off, so the answer is null; were it on, it is the object (the proof reads no switch and never asserts which)
    IF (v_ans -> 'translation') IS NULL OR (v_ans - 'translation') IS DISTINCT FROM v_doc
       OR (v_ans -> 'translation') IS DISTINCT FROM 'null'::jsonb AND (v_ans -> 'translation') IS DISTINCT FROM v_exp THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (c): with a language the door did not answer the document and a null or checked translation: %', v_ans;
    END IF;
    v_own := v_ans -> 'translation';
    SET LOCAL ROLE anon;
    v_ans := public.public_listing(v_pid, upper(v_t1));
    RESET ROLE;
    IF (v_ans -> 'translation') IS NULL OR (v_ans -> 'translation') IS DISTINCT FROM v_own OR (v_ans - 'translation') IS DISTINCT FROM v_doc THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (c): an upper-case language did not read as its lower-case one: %', v_ans;
    END IF;
    -- a language that is malformed, absurdly long or not a language answers the document and no translation, never an error
    FOREACH v_s IN ARRAY ARRAY['am''; drop', '', 'q', repeat('x', 100000), v_t3, v_t2] LOOP
      SET LOCAL ROLE anon;
      v_ans := public.public_listing(v_pid, v_s);
      RESET ROLE;
      IF (v_ans -> 'translation') IS NULL OR jsonb_typeof(v_ans -> 'translation') IS DISTINCT FROM 'null' OR (v_ans - 'translation') IS DISTINCT FROM v_doc THEN
        RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (c): a language that gets no translation did not answer the document and a null translation';
      END IF;
    END LOOP;
    -- a signed-in caller (the seller) reads the same key, and his own flag in the document
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_seller::text, 'role', 'authenticated')::text, true);
    SET LOCAL ROLE authenticated;
    v_ans := public.public_listing(v_pid, v_t1);
    RESET ROLE;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (v_ans -> 'translation') IS NULL OR (v_ans - 'translation') IS DISTINCT FROM public.public_listing_json(v_row, v_seller)
       OR (v_ans -> 'viewer' ->> 'owner') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (c): a signed-in caller did not read the key translation and his own document: %', v_ans;
    END IF;
    -- a malformed id still answers NULL, with or without a language
    IF public.public_listing('x', v_t1) IS NOT NULL OR public.public_listing(NULL, v_t1) IS NOT NULL OR public.public_listing(NULL) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof (c): a malformed id did not answer NULL';
    END IF;

    RAISE EXCEPTION 'stage2-b9-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b9-file-1-proof-ok' THEN RAISE; END IF;
  END;
  RESET ROLE;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b9f1-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2, v_t3))
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR EXISTS (SELECT 1 FROM public.listing_translations WHERE listing_id = v_ad) THEN
    RAISE EXCEPTION 'cursor-stage2-b9 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211150000') ON CONFLICT DO NOTHING;
