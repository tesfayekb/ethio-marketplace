-- Cursor stage 2, pull request A, part 1, file 7 of 7 — THE PIN DOOR TAKES A CLEARED LINE (DEC-554; ruling 1 of the brief docs/governance/briefs/cursor-stage2-a1.md,
--   item 7). File 6 refused every street or directions line of an ad that is not a draft when it differed from the stored one, so the Edit's Remove pin,
--   which sends the street empty beside the stored directions, was refused on every live ad that has a street. A cleared place line is not typed text.
--   set_listing_pin, redeclared whole (md5 before 735db2d566104270b501ca0ae884b408, after 26c05421b6dab6a982099e304ff667e4): the two conditions of the block read `IS NOT NULL AND ... IS DISTINCT FROM`;
--   the comment above them says so; nothing else in the body changes. Grants as they stand. The manifest's codes cell does not change.
-- Chained after file 6 (the mark 20261203170500); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203170500') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 7: the mark 20261203170500 (cursor-stage2-a1, file 6) must be applied first';
  END IF;
  -- the body this file redeclares is the one file 6 left (read back on ethio-staging)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = to_regprocedure('public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)')) IS DISTINCT FROM '735db2d566104270b501ca0ae884b408' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 7: set_listing_pin is not the body file 6 left';
  END IF;
END $pre$;

-- ------------------------------------------------------------ the pin door, whole
CREATE OR REPLACE FUNCTION public.set_listing_pin(p_listing_id uuid, p_lat numeric DEFAULT NULL::numeric, p_lng numeric DEFAULT NULL::numeric, p_precision text DEFAULT NULL::text, p_street text DEFAULT NULL::text, p_zoom smallint DEFAULT NULL::smallint, p_directions text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_row    public.listings%ROWTYPE;
  v_lat    numeric;
  v_lng    numeric;
  v_prec   text;
  v_street text;
  v_dirs   text;
  v_zoom   smallint;
  v_before jsonb;
  v_after  jsonb;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');

  SELECT * INTO v_row FROM public.listings
   WHERE id = p_listing_id AND seller_id = v_uid;
  IF v_row.id IS NULL THEN PERFORM public.door_refuse('notYourListing'); END IF;

  -- Bundle 16 turn E2a (INC-631's rule) — a closed ad is edited like a live one. Stage 2 — a held ad is kept as evidence, out of its
  -- seller's hands (DEC-455).
  IF v_row.status NOT IN ('draft','active','reduced','closed','paused','rejected','expired') THEN
    PERFORM public.door_refuse('pinNotEditable', v_row.status);
  END IF;

  v_street := nullif(btrim(regexp_replace(
                regexp_replace(coalesce(p_street, ''), '[[:cntrl:]<>]', ' ', 'g'),
                '\s+', ' ', 'g')), '');
  IF v_street IS NOT NULL AND char_length(v_street) > 200 THEN
    PERFORM public.door_refuse('streetTooLong', char_length(v_street)::text);
  END IF;
  IF v_street IS NOT NULL AND public.attr_contact_like(v_street) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;

  -- step 5 / step 10 — the directions line is sanitised as the note is and
  -- refused with contactInNote under the same rule.
  v_dirs := nullif(btrim(regexp_replace(
              regexp_replace(coalesce(p_directions, ''), '[[:cntrl:]<>]', ' ', 'g'),
              '\s+', ' ', 'g')), '');
  IF v_dirs IS NOT NULL AND char_length(v_dirs) > 200 THEN
    PERFORM public.door_refuse('directionsTooLong', char_length(v_dirs)::text);
  END IF;
  IF v_dirs IS NOT NULL AND public.attr_contact_like(v_dirs) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;

  -- INC-1468 — the typed place lines of an ad that is not a draft change only through edit_my_listing, which sends them to review; the
  -- pin itself still moves here. Refused before any write, with the edit door's own code. DEC-554 — a cleared line is not typed text: a line
  -- sent empty clears it here (the Edit's Remove pin), and only a typed line that differs from the stored one is refused.
  IF v_row.status <> 'draft' THEN
    IF v_street IS NOT NULL AND v_street IS DISTINCT FROM v_row.street_address THEN
      PERFORM public.door_refuse('notEditable', 'street_address');
    END IF;
    IF v_dirs IS NOT NULL AND v_dirs IS DISTINCT FROM v_row.directions THEN
      PERFORM public.door_refuse('notEditable', 'directions');
    END IF;
  END IF;

  IF p_lat IS NULL OR p_lng IS NULL THEN
    v_lat := NULL; v_lng := NULL; v_prec := NULL; v_zoom := NULL;
  ELSE
    IF p_lat < -90 OR p_lat > 90 THEN
      PERFORM public.door_refuse('badLatitude', p_lat::text);
    END IF;
    IF p_lng < -180 OR p_lng > 180 THEN
      PERFORM public.door_refuse('badLongitude', p_lng::text);
    END IF;
    -- INC-963 — a pin's precision is known before it is stored: none sent is refused.
    IF p_precision IS NULL OR btrim(p_precision) = '' THEN
      PERFORM public.door_refuse('badPrecision', 'missing');
    END IF;
    v_prec := lower(btrim(p_precision));
    IF v_prec NOT IN ('exact','approx') THEN
      PERFORM public.door_refuse('badPrecision', v_prec);
    END IF;
    IF p_zoom IS NOT NULL AND (p_zoom < 3 OR p_zoom > 20) THEN
      PERFORM public.door_refuse('badZoom', p_zoom::text);
    END IF;
    v_lat := round(p_lat, 6);
    v_lng := round(p_lng, 6);
    -- A re-sent pin without a zoom keeps the zoom it was saved at.
    v_zoom := coalesce(p_zoom, CASE WHEN v_row.pin_lat IS NOT NULL THEN v_row.pin_zoom END);
  END IF;

  v_before := jsonb_build_object('pin_lat', v_row.pin_lat, 'pin_lng', v_row.pin_lng,
                                 'pin_precision', v_row.pin_precision, 'pin_zoom', v_row.pin_zoom,
                                 'street_address', v_row.street_address,
                                 'directions', v_row.directions);
  v_after  := jsonb_build_object('pin_lat', v_lat, 'pin_lng', v_lng,
                                 'pin_precision', v_prec, 'pin_zoom', v_zoom,
                                 'street_address', v_street,
                                 'directions', v_dirs);

  UPDATE public.listings
     SET pin_lat = v_lat, pin_lng = v_lng, pin_precision = v_prec, pin_zoom = v_zoom,
         street_address = v_street, directions = v_dirs,
         pin_show_lat = CASE WHEN v_lat IS NULL THEN NULL
                             WHEN v_prec = 'approx' THEN round(v_lat, 2)
                             ELSE v_lat END,
         pin_show_lng = CASE WHEN v_lng IS NULL THEN NULL
                             WHEN v_prec = 'approx' THEN round(v_lng, 2)
                             ELSE v_lng END,
         updated_at = now()
   WHERE id = p_listing_id;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
  VALUES (p_listing_id, v_uid, 'edit', v_before, v_after, v_uid);

  RETURN jsonb_build_object('ok', true) || v_after;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('set_listing_pin', 'revise', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.set_listing_pin(uuid, numeric, numeric, text, text, smallint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_listing_pin(uuid, numeric, numeric, text, text, smallint, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the body is the one this file names (md5); the flags and grants are as before.
--   (b) on a live scratch ad that holds a street and directions: each line sent NULL alone, an empty street, and both sent NULL answer ok and the row holds NULL
--       there, the other line kept, one 'edit' revision; a typed line that differs is still refused notEditable:street_address or notEditable:directions,
--       nothing written, counted once each by the door shell; the same lines with a moved pin move the pin.
--   (c) a draft still takes new lines; a held ad is still refused pinNotEditable:held.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_r0      text;
  v_a       uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_ad      uuid;
  v_all     uuid[] := ARRAY[]::uuid[];
  v_before  text;
  v_after   text;
  v_n       bigint;
  v_refused integer := 0;
  v_case    record;
  v_answer  jsonb;
  v_msg     text;
  v_fn      text := 'public.set_listing_pin(uuid,numeric,numeric,text,text,smallint,text)';
BEGIN
  -- (a)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM '26c05421b6dab6a982099e304ff667e4'
     OR (SELECT p.proconfig::text FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM '{search_path=public}'
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
     OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof (a): set_listing_pin is not the body this file names, or its flags, search path or grants differ';
  END IF;

  v_tag := 'e2e-mig-s2a7-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_a, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_a, d, 1000 FROM unnest(ARRAY['post', 'revise']) d;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;

    -- (b) a live ad that holds a street and directions, one fresh ad per case
    SELECT coalesce(sum(d.count), 0) INTO v_n FROM public.door_refusals d WHERE d.door = 'set_listing_pin' AND d.day = current_date;
    FOR v_case IN SELECT * FROM (VALUES
      ('cleared street',   NULL,         'Old directions', 'active', 'ok',  NULL,         'Old directions'),
      ('empty street',     '',           'Old directions', 'active', 'ok',  NULL,         'Old directions'),
      ('cleared dirs',     'Old street', NULL,             'active', 'ok',  'Old street', NULL),
      ('both cleared',     NULL,         NULL,             'active', 'ok',  NULL,         NULL),
      ('same lines',       'Old street', 'Old directions', 'active', 'ok',  'Old street', 'Old directions'),
      ('reduced cleared',  NULL,         NULL,             'reduced', 'ok', NULL,         NULL),
      ('new street',       'New street', 'Old directions', 'active', 'notEditable:street_address', 'Old street', 'Old directions'),
      ('new directions',   'Old street', 'New directions', 'active', 'notEditable:directions',     'Old street', 'Old directions'),
      ('new street, no dirs', 'New street', NULL,          'active', 'notEditable:street_address', 'Old street', 'Old directions'),
      ('no street, new dirs', NULL,      'New directions', 'active', 'notEditable:directions',     'Old street', 'Old directions'),
      ('closed new street', 'New street', 'Old directions', 'closed', 'notEditable:street_address', 'Old street', 'Old directions'),
      ('held',             NULL,         'Old directions', 'held',   'pinNotEditable:held',         'Old street', 'Old directions'))
      AS t(name, street, dirs, status, want, want_street, want_dirs)
    LOOP
      v_ad := gen_random_uuid();
      v_all := v_all || v_ad;
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                   published_first_at, expires_at, price_mode, street_address, directions)
      VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ' || v_case.name, 'scratch description of ' || v_case.name, v_code, v_case.status,
              CASE WHEN v_case.status IN ('active', 'reduced') THEN now() END, CASE WHEN v_case.status IN ('active', 'reduced') THEN now() END,
              CASE WHEN v_case.status IN ('active', 'reduced') THEN now() + interval '10 days' END, 'free', 'Old street', 'Old directions');
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_ad)::text) INTO v_before;
      PERFORM set_config('request.jwt.claims', v_ca, true);
      v_answer := public.set_listing_pin(v_ad, 9.05, 38.75, 'exact', v_case.street, NULL, v_case.dirs);
      PERFORM set_config('request.jwt.claims', '{}', true);
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = v_ad), '') || '|'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_ad)::text) INTO v_after;
      IF v_case.want = 'ok' THEN
        IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
           OR (SELECT (l.pin_lat, l.pin_lng, l.street_address, l.directions) FROM public.listings l WHERE l.id = v_ad)::text
              IS DISTINCT FROM format('(9.050000,38.750000,%s,%s)',
                                      CASE WHEN v_case.want_street IS NULL THEN '' ELSE '"' || v_case.want_street || '"' END,
                                      CASE WHEN v_case.want_dirs IS NULL THEN '' ELSE '"' || v_case.want_dirs || '"' END)
           OR (SELECT count(*) FROM public.listing_revisions r WHERE r.listing_id = v_ad AND r.kind = 'edit') <> 1 THEN
          RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof (b): the pin of the % ad answered % or left the wrong row', v_case.name, v_answer;
        END IF;
      ELSE
        v_refused := v_refused + 1;
        IF (v_answer ->> 'ok') IS DISTINCT FROM 'false' OR (v_answer ->> 'message') IS DISTINCT FROM v_case.want OR v_after IS DISTINCT FROM v_before THEN
          RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof (b): the pin of the % ad answered % (wanted %) or changed a row', v_case.name, v_answer, v_case.want;
        END IF;
      END IF;
    END LOOP;
    IF (SELECT coalesce(sum(d.count), 0) FROM public.door_refusals d WHERE d.door = 'set_listing_pin' AND d.day = current_date) <> v_n + v_refused THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof (b): the door shell did not count the % refusals once each', v_refused;
    END IF;

    -- (c) a draft: the lines change as they did, and clear
    v_ad := gen_random_uuid();
    v_all := v_all || v_ad;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, street_address, directions)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' draft', 'scratch description of draft', v_code, 'draft', 'free', 'Old street', 'Old directions');
    PERFORM set_config('request.jwt.claims', v_ca, true);
    v_answer := public.set_listing_pin(v_ad, 9.05, 38.75, 'approx', 'New street', 12::smallint, 'New directions');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
       OR (SELECT (l.street_address, l.directions, l.pin_precision) FROM public.listings l WHERE l.id = v_ad)::text
          IS DISTINCT FROM '("New street","New directions",approx)' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof (c): the pin of a draft with new lines answered %', v_answer;
    END IF;

    RAISE EXCEPTION 'stage2-a1-file-7-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-7-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listings l WHERE l.id = ANY (v_all)) THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 7 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203220000') ON CONFLICT DO NOTHING;
