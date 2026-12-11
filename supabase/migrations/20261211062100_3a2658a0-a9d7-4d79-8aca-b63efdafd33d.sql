-- Cursor stage 2, b8, file 1 of 5 — THE AD TRANSLATION'S TABLES AND ITS FEATURE, AND THE STANDING PROOF OF THE RULES VERSION (brief
-- docs/governance/briefs/cursor-stage2-b8.md, Part C and Part D; design docs/governance/briefs/cursor-stage2-b8-design.md, sections 1 and 3.1).
--   1. the AI's feature list takes ad_translation (the ads' own translation switch, DEC-149), seeded as translations is (unit character, 20
--      microdollars a character), a day budget of 200 cents, no monthly budget, SWITCHED OFF for staff. No statement of this file reads an
--      ai_features row.
--   2. listing_translations gains sources: for each field the hex sha256 of the text the translation was made from (title, description,
--      answers.<key>). Additive; a row made before this file has {}.
--   3. ad_translation_jobs: one row for each (ad, language), the queue of the ad translation. Born closed (no grant to a visitor or a signed-in
--      user, the service role alone, row security with four deny policies, the timestamp trigger); a row goes with its ad and with its language.
--   4. ad_translation_source(uuid): the one function that says which words of an ad are translated (title, description and every written answer
--      — an answer the ad's attribute types as text with no preset, whose value is a string); ad_translation_fingerprint(uuid): the sha256 of
--      that text, the one fingerprint of the ad translation (not the screening's: a photo's check or a price changes the judge's material and
--      not the words a reader reads).
--   5. the standing proof of screening_policy_version (INC-1573, closed as no defect): the version digests the market's active rulebook and,
--      through the secret's hash, its word list, so the claim's cache by rules version is keyed by everything the rules hold. Scratch markets only.
--   No pass mark, forcing word, test item or expected answer is in this file: the proofs plant their own harmless scratch rows.
-- K4: the proof's scratch codes (XZ, XY, XTS, a scratch language) are the proof's own, recorded here. Chained after cursor-stage2-b7 (the mark
-- 20261210100400). Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_f   text;
  v_msg text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261210100400') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1: the mark 20261210100400 (cursor-stage2-b7, file 5) must be applied first';
  END IF;
  IF to_regclass('public.ad_translation_jobs') IS NOT NULL
     OR to_regprocedure('public.ad_translation_source(uuid)') IS NOT NULL OR to_regprocedure('public.ad_translation_fingerprint(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1: an object of this file already exists';
  END IF;
  IF to_regclass('public.listing_translations') IS NULL OR to_regclass('public.listings') IS NULL OR to_regclass('public.languages') IS NULL
     OR to_regclass('public.attributes') IS NULL OR to_regclass('public.screening_policy') IS NULL OR to_regclass('public.screening_words') IS NULL
     OR to_regprocedure('public.update_updated_at_column()') IS NULL OR to_regprocedure('public.screening_policy_version(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1: the ads, their translations, the languages, the attributes, the policy list, the words and the two functions must exist';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.listing_translations'::regclass AND a.attname = 'sources' AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1: listing_translations already has the column sources';
  END IF;
  -- the feature check is the one cursor-stage2-b7 left, read by what it does: it takes each of the eleven features and refuses ad_translation
  -- (the rows that stand are skipped by ON CONFLICT; the sub-block rolls back whatever it wrote)
  BEGIN
    FOR v_f IN SELECT unnest(ARRAY['photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
                                   'background_removal', 'screening_first', 'screening_second', 'screening_test_first', 'screening_test_second']) LOOP
      -- e2e-mig- scratch feature row: a feature of the list is taken by the check
      INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES (v_f, 1) ON CONFLICT DO NOTHING;
    END LOOP;
    BEGIN
      -- e2e-mig- scratch feature row: the new feature is refused until this file adds it
      INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES ('ad_translation', 1);
      RAISE EXCEPTION 'cursor-stage2-b8 file 1: the feature check of the AI''s list already takes ad_translation';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    RAISE EXCEPTION 'stage2-b8-file-1-features-ok';
  EXCEPTION
    WHEN check_violation THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1: the feature check of the AI''s list is not the one cursor-stage2-b7 left';
    WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg <> 'stage2-b8-file-1-features-ok' THEN RAISE; END IF;
  END;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_version(text)'::regprocedure)
     IS DISTINCT FROM '2e0b957fd550d627473717dc03748532' THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1: the live body of public.screening_policy_version is not the one the standing proof judges';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the feature of the AI
ALTER TABLE public.ai_features DROP CONSTRAINT ai_features_feature_check;
ALTER TABLE public.ai_features ADD CONSTRAINT ai_features_feature_check CHECK (
  feature IN ('photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
              'background_removal', 'screening_first', 'screening_second', 'screening_test_first', 'screening_test_second',
              'ad_translation')
  OR feature ~ '^e2e-[a-z0-9-]{1,40}$');
INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, daily_budget_cents, enabled, off_reason, off_at) VALUES
  ('ad_translation', 'character', 20, 200, false, 'staff', now());

-- ------------------------------------------------------------ 2. what each translation was made from
ALTER TABLE public.listing_translations
  ADD COLUMN sources jsonb NOT NULL DEFAULT '{}'::jsonb CONSTRAINT listing_translations_sources_check CHECK (jsonb_typeof(sources) = 'object');
COMMENT ON COLUMN public.listing_translations.sources IS
  'Cursor stage 2 B8: for each field of the ad the hex sha256 of the text the translation was made from (title, description, answers.<key>); a field whose text is unchanged keeps its translation when the ad is edited. {} for a row made before the column.';

-- ------------------------------------------------------------ 3. the queue of the ad translation
CREATE TABLE public.ad_translation_jobs (
  id           uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  listing_id   uuid NOT NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  language     text NOT NULL REFERENCES public.languages (code) ON DELETE CASCADE,
  state        text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'claimed', 'done', 'same', 'stale', 'failed')),
  tries        smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  last_failure text NULL CHECK (last_failure IS NULL OR last_failure IN ('unavailable', 'timeout', 'unusableAnswer', 'providerBlocked', 'checks')),
  last_codes   jsonb NULL CHECK (last_codes IS NULL OR jsonb_typeof(last_codes) = 'array'),
  run_after    timestamptz NOT NULL DEFAULT now(),
  claim_token  uuid NULL,
  claimed_at   timestamptz NULL,
  lease_until  timestamptz NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (listing_id, language)
);
COMMENT ON TABLE public.ad_translation_jobs IS
  'Cursor stage 2 B8 (DEC-149, DEC-565): the queue of the ad translation, one row for each (ad, language). Born closed; opened by ad_translation_enqueue when an ad becomes live, claimed and closed by ad_translation_claim and ad_translation_record, which are the service role''s alone.';
CREATE INDEX ad_translation_jobs_queue_idx ON public.ad_translation_jobs (state, run_after);
CREATE INDEX ad_translation_jobs_language_idx ON public.ad_translation_jobs (language);
CREATE TRIGGER ad_translation_jobs_updated_at BEFORE UPDATE ON public.ad_translation_jobs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.ad_translation_jobs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ad_translation_jobs TO service_role;
ALTER TABLE public.ad_translation_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY ad_translation_jobs_deny_select ON public.ad_translation_jobs FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY ad_translation_jobs_deny_insert ON public.ad_translation_jobs FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY ad_translation_jobs_deny_update ON public.ad_translation_jobs FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY ad_translation_jobs_deny_delete ON public.ad_translation_jobs FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 4. the words of an ad that are translated, and their fingerprint
CREATE FUNCTION public.ad_translation_source(p_listing uuid)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT jsonb_build_object(
           'title', l.title,
           'description', l.description,
           'answers', coalesce((
             SELECT jsonb_object_agg(e.key, e.value)
               FROM jsonb_each(CASE WHEN jsonb_typeof(l.attributes) = 'object' THEN l.attributes ELSE '{}'::jsonb END) e
               JOIN public.attributes a ON a.attr_key = e.key
              WHERE jsonb_typeof(e.value) = 'string' AND a.attr_type = 'text' AND a.preset IS NULL), '{}'::jsonb))
    FROM public.listings l
   WHERE l.id = p_listing
$function$;
COMMENT ON FUNCTION public.ad_translation_source(uuid) IS
  'Cursor stage 2 B8: the words of an ad that are translated, as {title, description, answers}: answers holds each key of the ad''s attributes whose value is a string and whose attribute is typed text with no preset; NULL when the ad is gone. The one definition of the text that is translated. Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_source(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_source(uuid) TO service_role;

CREATE FUNCTION public.ad_translation_fingerprint(p_listing uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT encode(sha256(convert_to(s.v::text, 'UTF8')), 'hex')
    FROM (SELECT public.ad_translation_source(p_listing) AS v) s
   WHERE s.v IS NOT NULL
$function$;
COMMENT ON FUNCTION public.ad_translation_fingerprint(uuid) IS
  'Cursor stage 2 B8: the sha256 (hex) of the text ad_translation_source gives; NULL when the ad is gone. The one fingerprint of the ad translation. Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_fingerprint(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_fingerprint(uuid) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the queue closed (the privileges of both browser roles and of PUBLIC, the service role's four rights, row security, the four
--       denials), its columns, key, indexes and timestamp trigger; the two functions declared as written (kind, volatility, search path, the service
--       role's alone, the bodies pinned by md5); the feature list's check holds the new feature and the old ones, an unknown feature is refused and
--       the feature's own row stands (its key is taken); listing_translations.sources is an object, {} by default.
--   (b) the queue's rules: its defaults, the closed lists of state, failure and codes, tries between 0 and 3, one row for each (ad, language),
--       the id unique, a foreign key to the ad and to the language, and a row goes with its ad and with its language.
--   (c) the words of an ad: title, description and each answer typed text with no preset and a string value, and nothing else; NULL for an ad
--       that is gone; the fingerprint is the sha256 of that text, moves with a word of it, stays when only a price, a number, a preset answer or a
--       key with no attribute changes, and is the same for two ads of the same words.
--   (d) the rules version (INC-1573): two scratch markets with the same active policies and different word lists answer different versions; a
--       market's version moves with one of its policy rows' refuses and allows and moves back when the change is undone; a retired word leaves
--       it; no real market's row is read or written.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY, XTS: scratch codes no market, country or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_lang    text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_ad      uuid := gen_random_uuid();
  v_ad2     uuid := gen_random_uuid();
  v_ad3     uuid := gen_random_uuid();
  v_job     uuid;
  v_k_text  text := 'e2e-mig-s2b8f1-' || substr(v_hex, 1, 8) || '-text';
  v_k_pre   text := 'e2e-mig-s2b8f1-' || substr(v_hex, 1, 8) || '-pre';
  v_k_num   text := 'e2e-mig-s2b8f1-' || substr(v_hex, 1, 8) || '-num';
  v_k_none  text := 'e2e-mig-s2b8f1-' || substr(v_hex, 1, 8) || '-none';
  v_title   text;
  v_desc    text := 'scratch description alpha';
  v_src     jsonb;
  v_fp      text;
  v_fp2     text;
  v_got     text;
  v_role    text;
  v_priv    text;
  v_state   text;
  v_fns     text[] := ARRAY['public.ad_translation_source(uuid)', 'public.ad_translation_fingerprint(uuid)'];
  v_md5s    text[] := ARRAY['dba1f96bf69cb04fa9c6c222c4dd5049', '0c9a4c8f7ebc48e26eebd25a541dd43f'];
  v_fn      text;
  v_i       integer;
  v_pol     text := 'e2e_mig_s2b8_' || substr(v_hex, 1, 8);
  v_wa      text := 'e2e-mig-s2b8a-' || substr(v_hex, 11, 10);
  v_wb      text := 'e2e-mig-s2b8b-' || substr(v_hex, 21, 10);
  v_ba      text;
  v_bb      text;
  v_va      text;
  v_vb      text;
  v_vp      text;
  v_msg     text;
BEGIN
  -- (a) the objects: the queue
  FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    FOREACH v_priv IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'] LOOP
      IF has_table_privilege(v_role, 'public.ad_translation_jobs', v_priv) THEN
        RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): % holds % on ad_translation_jobs', v_role, v_priv;
      END IF;
    END LOOP;
  END LOOP;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT relacl FROM pg_class WHERE oid = 'public.ad_translation_jobs'::regclass)) a WHERE a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): PUBLIC holds a right on ad_translation_jobs';
  END IF;
  FOREACH v_priv IN ARRAY ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE'] LOOP
    IF NOT has_table_privilege('service_role', 'public.ad_translation_jobs', v_priv) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the service role lacks % on ad_translation_jobs', v_priv;
    END IF;
  END LOOP;
  IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.ad_translation_jobs'::regclass) THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): row security is off on ad_translation_jobs';
  END IF;
  SELECT string_agg(p.policyname || ':' || p.cmd || ':' || p.roles::text, ',' ORDER BY p.policyname) INTO v_got
    FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'ad_translation_jobs';
  IF v_got IS DISTINCT FROM 'ad_translation_jobs_deny_delete:DELETE:{anon,authenticated},ad_translation_jobs_deny_insert:INSERT:{anon,authenticated},ad_translation_jobs_deny_select:SELECT:{anon,authenticated},ad_translation_jobs_deny_update:UPDATE:{anon,authenticated}' THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the four denials are not as written (%)', v_got;
  END IF;
  SELECT string_agg(c.column_name || ':' || c.data_type || ':' || c.is_nullable, ',' ORDER BY c.ordinal_position) INTO v_got
    FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'ad_translation_jobs';
  IF v_got IS DISTINCT FROM 'id:uuid:NO,listing_id:uuid:NO,language:text:NO,state:text:NO,tries:smallint:NO,last_failure:text:YES,last_codes:jsonb:YES,run_after:timestamp with time zone:NO,claim_token:uuid:YES,claimed_at:timestamp with time zone:YES,lease_until:timestamp with time zone:YES,created_at:timestamp with time zone:NO,updated_at:timestamp with time zone:NO' THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the columns of ad_translation_jobs are not as written (%)', v_got;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_index x WHERE x.indrelid = 'public.ad_translation_jobs'::regclass AND x.indisprimary
                    AND (SELECT array_agg(a.attname::text ORDER BY k.ord) FROM unnest(x.indkey) WITH ORDINALITY AS k(attnum, ord)
                           JOIN pg_attribute a ON a.attrelid = x.indrelid AND a.attnum = k.attnum) = ARRAY['listing_id', 'language']) THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the key of ad_translation_jobs is not (listing_id, language)';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_indexes i WHERE i.schemaname = 'public' AND i.tablename = 'ad_translation_jobs' AND i.indexname = 'ad_translation_jobs_queue_idx'
                    AND replace(i.indexdef, '  ', ' ') LIKE '%(state, run_after)%') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the queue index on (state, run_after) is missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger g WHERE g.tgrelid = 'public.ad_translation_jobs'::regclass AND NOT g.tgisinternal AND g.tgname = 'ad_translation_jobs_updated_at') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the updated_at trigger is missing';
  END IF;
  -- (a) the objects: the two functions
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'sql'
              FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  -- (a) the objects: the feature list and the sources column
  -- the check takes each of the twelve features (the rows that stand are skipped by ON CONFLICT; the sub-block rolls back whatever it wrote)
  BEGIN
    FOR v_got IN SELECT unnest(ARRAY['photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
                                     'background_removal', 'screening_first', 'screening_second', 'screening_test_first', 'screening_test_second',
                                     'ad_translation']) LOOP
      -- e2e-mig- scratch feature row: a feature of the list is taken by the check
      INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES (v_got, 1) ON CONFLICT DO NOTHING;
    END LOOP;
    RAISE EXCEPTION 'stage2-b8-file-1-features-ok';
  EXCEPTION
    WHEN check_violation THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the feature check does not hold the new feature and the old ones';
    WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
      IF v_msg <> 'stage2-b8-file-1-features-ok' THEN RAISE; END IF;
  END;
  BEGIN
    -- e2e-mig- scratch feature row: a feature the list does not hold is refused
    INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES ('ad_translation_x', 1);
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): an unknown feature was accepted';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;
  BEGIN
    -- e2e-mig- scratch feature row: the feature's own row stands, so its key is taken
    INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES ('ad_translation', 1);
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): the row of the feature ad_translation is missing';
  EXCEPTION WHEN unique_violation THEN
    NULL;
  END;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'listing_translations' AND c.column_name = 'sources'
                    AND c.data_type = 'jsonb' AND c.is_nullable = 'NO' AND replace(c.column_default, ' ', '') = '''{}''::jsonb') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): listing_translations.sources is not jsonb, not null, {} by default';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b8f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_title := v_tag || ' title alpha';
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag || ' one', v_tag || ' one', false, false), (v_lang2, v_tag || ' two', v_tag || ' two', false, false);
    -- four scratch attributes: a text answer, a text answer with a preset, a number; the fourth key has no attribute
    INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_k_text, v_tag || ' text', 'text'), (v_k_num, v_tag || ' number', 'number');
    INSERT INTO public.attributes (attr_key, name_en, attr_type, preset) VALUES (v_k_pre, v_tag || ' preset', 'text', 'free:40');

    -- the proof's own helpers (rolled back with the rest)
    -- a statement tried: 'ok', or the state it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.s8_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE v_state text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE;
      RETURN v_state;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.s8_try(text) FROM PUBLIC;
    -- a scratch ad of the words given and a status draft (no screening job, no slot counted)
    CREATE FUNCTION pg_temp.s8_ad(p_id uuid, p_title text, p_desc text, p_attributes jsonb) RETURNS uuid LANGUAGE plpgsql AS $ad$
    BEGIN
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, attributes)
      VALUES (p_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b8f1-%'),
              (SELECT c.id FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b8f1-%' AND c.name_en LIKE '% leaf'),
              (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'),
              p_title, p_desc, 'XZ', 'draft', 'fixed', 100, 'XTS', p_attributes);
      INSERT INTO public.listing_locations (listing_id, location_id, position)
      VALUES (p_id, (SELECT l.id FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%'), 1);
      RETURN p_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.s8_ad(uuid, text, text, jsonb) FROM PUBLIC;

    -- (c) the words of an ad
    PERFORM pg_temp.s8_ad(v_ad, v_title, v_desc,
      jsonb_build_object(v_k_text, 'alpha answer', v_k_pre, 'preset answer', v_k_num, 5, v_k_none, 'orphan answer'));
    v_src := public.ad_translation_source(v_ad);
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_src) k) IS DISTINCT FROM ARRAY['answers', 'description', 'title'] THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): the source does not hold title, description and answers alone (%)', v_src;
    END IF;
    IF v_src ->> 'title' IS DISTINCT FROM v_title OR v_src ->> 'description' IS DISTINCT FROM v_desc THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): the source''s title or description is not the ad''s';
    END IF;
    IF v_src -> 'answers' IS DISTINCT FROM jsonb_build_object(v_k_text, 'alpha answer') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): the source''s answers are not the one answer typed text with no preset (%)', v_src -> 'answers';
    END IF;
    IF public.ad_translation_source(gen_random_uuid()) IS NOT NULL OR public.ad_translation_fingerprint(gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): an ad that is gone has a source or a fingerprint';
    END IF;
    v_fp := public.ad_translation_fingerprint(v_ad);
    IF v_fp IS NULL OR v_fp !~ '^[0-9a-f]{64}$' OR v_fp IS DISTINCT FROM encode(sha256(convert_to(v_src::text, 'UTF8')), 'hex') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): the fingerprint is not the sha256 of the source';
    END IF;
    -- what does not move it: a price, a number, an answer with a preset, a key with no attribute
    UPDATE public.listings SET price_amount = 250 WHERE id = v_ad;
    UPDATE public.listings SET attributes = jsonb_set(attributes, ARRAY[v_k_num], '6'::jsonb) WHERE id = v_ad;
    UPDATE public.listings SET attributes = jsonb_set(attributes, ARRAY[v_k_pre], '"other preset answer"'::jsonb) WHERE id = v_ad;
    UPDATE public.listings SET attributes = jsonb_set(attributes, ARRAY[v_k_none], '"other orphan answer"'::jsonb) WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): a price, a number, a preset answer or an orphan key moved the fingerprint';
    END IF;
    -- what moves it, and back
    UPDATE public.listings SET title = v_title || ' changed' WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS NOT DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): a new title left the fingerprint';
    END IF;
    UPDATE public.listings SET title = v_title WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): the title put back did not put the fingerprint back';
    END IF;
    UPDATE public.listings SET description = v_desc || ' changed' WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS NOT DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): a new description left the fingerprint';
    END IF;
    UPDATE public.listings SET description = v_desc WHERE id = v_ad;
    UPDATE public.listings SET attributes = jsonb_set(attributes, ARRAY[v_k_text], '"changed answer"'::jsonb) WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS NOT DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): a new written answer left the fingerprint';
    END IF;
    UPDATE public.listings SET attributes = jsonb_set(attributes, ARRAY[v_k_text], '7'::jsonb) WHERE id = v_ad;
    IF public.ad_translation_source(v_ad) -> 'answers' IS DISTINCT FROM '{}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): an answer whose value is not a string was carried';
    END IF;
    UPDATE public.listings SET attributes = jsonb_set(attributes, ARRAY[v_k_text], '"alpha answer"'::jsonb) WHERE id = v_ad;
    IF public.ad_translation_fingerprint(v_ad) IS DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): the answer put back did not put the fingerprint back';
    END IF;
    -- two ads of the same words have the same fingerprint (it holds no id, no price, no place)
    PERFORM pg_temp.s8_ad(v_ad2, v_title, v_desc, jsonb_build_object(v_k_text, 'alpha answer'));
    IF public.ad_translation_fingerprint(v_ad2) IS DISTINCT FROM v_fp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (c): two ads of the same words have two fingerprints';
    END IF;

    -- (b) the queue's rules
    INSERT INTO public.ad_translation_jobs (listing_id, language) VALUES (v_ad, v_lang) RETURNING id INTO v_job;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j
                    WHERE j.id = v_job AND j.state = 'queued' AND j.tries = 0 AND j.last_failure IS NULL AND j.last_codes IS NULL AND j.run_after <= now()
                      AND j.claim_token IS NULL AND j.claimed_at IS NULL AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (b): a new row is not queued, with no try, no failure, no token and no lease';
    END IF;
    FOR v_msg, v_state IN
      SELECT * FROM (VALUES
        (format('UPDATE public.ad_translation_jobs SET state = %L WHERE id = %L', 'finished', v_job), '23514'),
        (format('UPDATE public.ad_translation_jobs SET tries = 4 WHERE id = %L', v_job), '23514'),
        (format('UPDATE public.ad_translation_jobs SET tries = -1 WHERE id = %L', v_job), '23514'),
        (format('UPDATE public.ad_translation_jobs SET last_failure = %L WHERE id = %L', 'other', v_job), '23514'),
        (format('UPDATE public.ad_translation_jobs SET last_codes = %L::jsonb WHERE id = %L', '{"a":1}', v_job), '23514'),
        (format('INSERT INTO public.ad_translation_jobs (listing_id, language) VALUES (%L, %L)', v_ad, v_lang), '23505'),
        (format('INSERT INTO public.ad_translation_jobs (id, listing_id, language) VALUES (%L, %L, %L)', v_job, v_ad2, v_lang), '23505'),
        (format('INSERT INTO public.ad_translation_jobs (listing_id, language) VALUES (%L, %L)', v_ad2, 'zzzzzzzz'), '23503'),
        (format('INSERT INTO public.ad_translation_jobs (listing_id, language) VALUES (%L, %L)', gen_random_uuid(), v_lang), '23503')
      ) AS t(sql, expect)
    LOOP
      IF pg_temp.s8_try(v_msg) IS DISTINCT FROM v_state THEN
        RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (b): the statement was not refused with % (%)', v_state, v_msg;
      END IF;
    END LOOP;
    FOREACH v_msg IN ARRAY ARRAY['queued', 'claimed', 'done', 'same', 'stale', 'failed'] LOOP
      UPDATE public.ad_translation_jobs SET state = v_msg WHERE id = v_job;
    END LOOP;
    FOREACH v_msg IN ARRAY ARRAY['unavailable', 'timeout', 'unusableAnswer', 'providerBlocked', 'checks'] LOOP
      UPDATE public.ad_translation_jobs SET last_failure = v_msg, tries = 3, last_codes = '["unchanged"]'::jsonb WHERE id = v_job;
    END LOOP;
    UPDATE public.ad_translation_jobs SET state = 'queued', tries = 0, last_failure = NULL, last_codes = '[]'::jsonb WHERE id = v_job;
    -- a row goes with its ad (an ad with no verdict) and with its language
    PERFORM pg_temp.s8_ad(v_ad3, v_title || ' third', v_desc, '{}'::jsonb);
    INSERT INTO public.ad_translation_jobs (listing_id, language) VALUES (v_ad3, v_lang), (v_ad3, v_lang2);
    DELETE FROM public.listing_locations WHERE listing_id = v_ad3;
    DELETE FROM public.listings WHERE id = v_ad3 AND title LIKE 'e2e-mig-%';
    IF EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id = v_ad3) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (b): the rows of a deleted ad stand';
    END IF;
    INSERT INTO public.ad_translation_jobs (listing_id, language) VALUES (v_ad2, v_lang2);
    DELETE FROM public.languages WHERE code = v_lang2 AND name_en LIKE 'e2e-mig-%';
    IF EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE language = v_lang2) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (b): the rows of a deleted language stand';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE id = v_job) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (b): the cascades took a row they should not have';
    END IF;
    -- the sources column: {} by default, an object always
    INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description) VALUES (v_ad, v_lang, v_fp, 'scratch title', 'scratch description');
    IF (SELECT t.sources FROM public.listing_translations t WHERE t.listing_id = v_ad AND t.language = v_lang) IS DISTINCT FROM '{}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): sources is not {} by default';
    END IF;
    UPDATE public.listing_translations SET sources = jsonb_build_object('title', repeat('a', 64), 'answers.' || v_k_text, repeat('b', 64))
     WHERE listing_id = v_ad AND language = v_lang;
    FOREACH v_msg IN ARRAY ARRAY['[]', '"x"', '1', 'null'] LOOP
      IF pg_temp.s8_try(format('UPDATE public.listing_translations SET sources = %L::jsonb WHERE listing_id = %L', v_msg, v_ad)) IS DISTINCT FROM '23514' THEN
        RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): sources took % (not an object)', v_msg;
      END IF;
    END LOOP;
    IF pg_temp.s8_try(format('UPDATE public.listing_translations SET sources = NULL WHERE listing_id = %L', v_ad)) IS DISTINCT FROM '23502' THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (a): sources took NULL';
    END IF;

    -- (d) the rules version: scratch markets XZ and XY alone
    IF EXISTS (SELECT 1 FROM public.screening_policy WHERE country_code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a scratch market holds a policy row';
    END IF;
    v_ba := public.screening_policy_version(v_code::text);
    v_bb := public.screening_policy_version(v_code2::text);
    IF v_ba IS NULL OR v_ba !~ '^[0-9a-f]{12}$' OR v_ba IS DISTINCT FROM v_bb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): two markets with no rows of their own do not answer one version (% %)', v_ba, v_bb;
    END IF;
    -- the same active policies, different word lists
    INSERT INTO public.screening_words (word, country_code) VALUES (v_wa, v_code); -- e2e-mig- scratch word of the first market
    INSERT INTO public.screening_words (word, country_code) VALUES (v_wb, v_code2); -- e2e-mig- scratch word of the second market
    v_va := public.screening_policy_version(v_code::text);
    v_vb := public.screening_policy_version(v_code2::text);
    IF v_va IS NOT DISTINCT FROM v_vb OR v_va IS NOT DISTINCT FROM v_ba OR v_vb IS NOT DISTINCT FROM v_bb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): different word lists with the same policies did not answer different versions';
    END IF;
    -- the same list in the other market, the same version: the version belongs to the rules, not to the market
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_wb AND country_code = v_code2 AND word LIKE 'e2e-mig-%';
    INSERT INTO public.screening_words (word, country_code) VALUES (v_wa, v_code2); -- e2e-mig- the first market's scratch word, in the second
    IF public.screening_policy_version(v_code2::text) IS DISTINCT FROM v_va THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): two markets holding the same rules answer two versions';
    END IF;
    -- a retired word leaves the version
    UPDATE public.screening_words SET active = false, retired_at = now() WHERE word = v_wa AND country_code = v_code AND word LIKE 'e2e-mig-%';
    IF public.screening_policy_version(v_code::text) IS DISTINCT FROM v_ba THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a retired word stayed in the version';
    END IF;
    -- a policy row of one market: its refuses and its allows move the version, undone they move it back, the other market's version stays
    v_vb := public.screening_policy_version(v_code2::text);
    INSERT INTO public.screening_policy (code, kind, country_code, refuses, allows) VALUES (v_pol, 'rule', v_code, 'scratch refusal', 'scratch allowance');
    v_vp := public.screening_policy_version(v_code::text);
    IF v_vp IS NOT DISTINCT FROM v_ba THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a new policy row left the version';
    END IF;
    IF public.screening_policy_version(v_code2::text) IS DISTINCT FROM v_vb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a policy row of one market moved another market''s version';
    END IF;
    UPDATE public.screening_policy SET refuses = 'scratch refusal changed' WHERE code = v_pol AND country_code = v_code;
    IF public.screening_policy_version(v_code::text) IS NOT DISTINCT FROM v_vp OR public.screening_policy_version(v_code::text) IS NOT DISTINCT FROM v_ba THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a changed refuses did not move the version';
    END IF;
    UPDATE public.screening_policy SET refuses = 'scratch refusal' WHERE code = v_pol AND country_code = v_code;
    IF public.screening_policy_version(v_code::text) IS DISTINCT FROM v_vp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): the refuses put back did not put the version back';
    END IF;
    UPDATE public.screening_policy SET allows = 'scratch allowance changed' WHERE code = v_pol AND country_code = v_code;
    IF public.screening_policy_version(v_code::text) IS NOT DISTINCT FROM v_vp THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a changed allows did not move the version';
    END IF;
    UPDATE public.screening_policy SET allows = 'scratch allowance', active = false WHERE code = v_pol AND country_code = v_code;
    IF public.screening_policy_version(v_code::text) IS DISTINCT FROM v_ba THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof (d): a policy row made inactive stayed in the version';
    END IF;

    RAISE EXCEPTION 'stage2-b8-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b8-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b8f1-%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key IN (v_k_text, v_k_pre, v_k_num))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code = v_pol)
     OR EXISTS (SELECT 1 FROM public.screening_words WHERE word IN (v_wa, v_wb))
     OR EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE language IN (v_lang, v_lang2))
     OR to_regprocedure('pg_temp.s8_ad(uuid,text,text,jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211090000') ON CONFLICT DO NOTHING;
