-- e2e-areas: admin-screening
-- Cursor stage 2, pull request B, part 2, task B6, file 3 of 6 — A PHOTO'S REVIEW MAY BE DECIDED BY THE SECOND AI (brief
-- docs/governance/briefs/cursor-stage2-b6.md, Part A, covered item 5: "its review row decided with decision = 'second_ai', decided_by null";
-- DEC-446, DEC-550). A CENSUS CORRECTION: the brief's list of migrations names no change to the column's own CHECK, and the census (STEP 1,
-- definition) found that listing_photo_reviews.decision is limited to two words by the CHECK written inline at its creation
-- (20261015113334, listing_photo_reviews.decision: allowed, approved_with_ad), no later migration touching it; the apply door of file 5 would
-- be refused by it at its first photo. This file is that CHECK's whole concern:
--   1. the CHECK listing_photo_reviews_decision_check (the name PostgreSQL gave the inline one) is dropped and made again with one more word:
--      `second_ai`, a photo shown because the second AI looked at it and passed it. The CHECK listing_photo_reviews_decided_check (decided_at and
--      decision are null together) is not touched: a decision by the second AI has a time and a word and no person (decided_by stays null).
--   2. No row, no policy, no grant and no reader changes: every reader of the table asks `decided_at IS NULL` (census), none asks the word.
-- K4: the proof's scratch code (XZ), currency (XTS) and partition word are the proof's own, recorded here. Chained after file 2 of this task (the
-- mark 20261209190100); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190100') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3: the mark 20261209190100 (cursor-stage2-b6, file 2) must be applied first';
  END IF;
  IF to_regclass('public.listing_photo_reviews') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3: listing_photo_reviews must exist';
  END IF;
  -- the CHECK this file replaces, read from the catalog's columns (never its deparsed text): a validated CHECK of that name on the decision column alone
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k
                  WHERE k.conrelid = 'public.listing_photo_reviews'::regclass AND k.contype = 'c' AND k.conname = 'listing_photo_reviews_decision_check'
                    AND k.convalidated
                    AND k.conkey = ARRAY[(SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = 'public.listing_photo_reviews'::regclass AND a.attname = 'decision')]) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3: the CHECK listing_photo_reviews_decision_check is missing, not validated, or not on the decision column alone';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.listing_photo_reviews'::regclass AND k.conname = 'listing_photo_reviews_decided_check' AND k.convalidated) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3: the CHECK listing_photo_reviews_decided_check must stand';
  END IF;
END $pre$;

ALTER TABLE public.listing_photo_reviews DROP CONSTRAINT listing_photo_reviews_decision_check;
ALTER TABLE public.listing_photo_reviews
  ADD CONSTRAINT listing_photo_reviews_decision_check CHECK (decision IN ('allowed', 'approved_with_ad', 'second_ai'));

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the CHECK stands, validated, on the decision column alone (read from the catalog's columns; its three words are proven by value in (b));
--       the decided CHECK stands; the table's grants are unchanged in kind (no
--       browser role writes: no INSERT, UPDATE or DELETE for anon, authenticated; the service role holds ALL).
--   (b) by value, on one scratch photo's review row at a time (a refused write leaves the row as it was): each of the three words is accepted with a
--       time; the word second_ai is accepted with decided_by null; a word that is none of the three is refused (23514); a word with no time and a
--       time with no word are refused by the decided CHECK (23514).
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
  v_ad      uuid := gen_random_uuid();
  v_ph      uuid := gen_random_uuid();
  v_word    text;
  v_got     text;
  v_before  text;
BEGIN
  -- (a) the objects
  IF NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.listing_photo_reviews'::regclass AND k.conname = 'listing_photo_reviews_decision_check'
                    AND k.convalidated AND k.contype = 'c'
                    AND k.conkey = ARRAY[(SELECT a.attnum FROM pg_attribute a WHERE a.attrelid = 'public.listing_photo_reviews'::regclass AND a.attname = 'decision')])
     OR NOT EXISTS (SELECT 1 FROM pg_constraint k WHERE k.conrelid = 'public.listing_photo_reviews'::regclass AND k.conname = 'listing_photo_reviews_decided_check' AND k.convalidated) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof (a): a CHECK of the reviews table is missing, not validated, or the decision CHECK is not on the decision column alone';
  END IF;
  IF has_table_privilege('anon', 'public.listing_photo_reviews', 'INSERT') OR has_table_privilege('anon', 'public.listing_photo_reviews', 'UPDATE')
     OR has_table_privilege('anon', 'public.listing_photo_reviews', 'DELETE')
     OR has_table_privilege('authenticated', 'public.listing_photo_reviews', 'INSERT') OR has_table_privilege('authenticated', 'public.listing_photo_reviews', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.listing_photo_reviews', 'DELETE')
     OR NOT has_table_privilege('service_role', 'public.listing_photo_reviews', 'INSERT') OR NOT has_table_privilege('service_role', 'public.listing_photo_reviews', 'UPDATE') THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof (a): the reviews table''s grants are not as they were';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b6f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof: the scratch market has no anchor'; END IF;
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

    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'screening', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped, unscreened)
    VALUES (v_ph, v_ad, 'e2e-mig-s2b6/' || v_ph::text, '{}'::jsonb, 1, true, true);
    INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label) VALUES (v_ph, v_ad, 'unsure');

    -- (b) each word, by value: the three accepted with a time, a stranger refused, a word and a time only together
    v_before := (SELECT md5(to_jsonb(r)::text) FROM public.listing_photo_reviews r WHERE r.photo_id = v_ph);
    FOREACH v_word IN ARRAY ARRAY['allowed', 'approved_with_ad', 'second_ai'] LOOP
      UPDATE public.listing_photo_reviews SET decided_at = now(), decided_by = NULL, decision = v_word WHERE photo_id = v_ph;
      IF (SELECT r.decision || ':' || (r.decided_at IS NOT NULL)::text || ':' || (r.decided_by IS NULL)::text FROM public.listing_photo_reviews r WHERE r.photo_id = v_ph)
         IS DISTINCT FROM v_word || ':true:true' THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof (b): the word % was not accepted as written', v_word;
      END IF;
      UPDATE public.listing_photo_reviews SET decided_at = NULL, decision = NULL WHERE photo_id = v_ph;
    END LOOP;
    IF (SELECT md5(to_jsonb(r)::text) FROM public.listing_photo_reviews r WHERE r.photo_id = v_ph) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof (b): the row did not return to its open state';
    END IF;
    FOR v_word, v_got IN
      SELECT t.w, t.g FROM (VALUES ('robot'::text, 'now'::text), (''::text, 'now'::text), ('SECOND_AI'::text, 'now'::text),
                                   ('second_ai'::text, 'none'::text), (NULL::text, 'now'::text)) AS t(w, g)
    LOOP
      BEGIN
        UPDATE public.listing_photo_reviews
           SET decided_at = CASE WHEN v_got = 'now' THEN now() END, decision = v_word WHERE photo_id = v_ph;
        v_msg := 'accepted';
      EXCEPTION WHEN check_violation THEN
        v_msg := '23514';
      END;
      IF v_msg IS DISTINCT FROM '23514' THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof (b): the pair (%, %) was not refused (%)', coalesce(v_word, 'null'), v_got, v_msg;
      END IF;
      IF (SELECT md5(to_jsonb(r)::text) FROM public.listing_photo_reviews r WHERE r.photo_id = v_ph) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof (b): a refused write changed the row (%, %)', coalesce(v_word, 'null'), v_got;
      END IF;
    END LOOP;

    RAISE EXCEPTION 'cursor-stage2-b6-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b6-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b6f3-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b6f3-%')
     OR EXISTS (SELECT 1 FROM public.listing_photos WHERE storage_path LIKE 'e2e-mig-s2b6/%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code)) THEN
    RAISE EXCEPTION 'cursor-stage2-b6 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209190200') ON CONFLICT DO NOTHING;
