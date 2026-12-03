-- Cursor stage 2, pull request A, part 1, file 2 of 5 — THE FINGERPRINT OF EVERYTHING THE JUDGE READS, AND A JOB FOR EVERY AD THAT ENTERS
-- REVIEW (brief docs/governance/briefs/cursor-stage2-a1.md, Part B, the first half).
--   1. screening_material(kind, item) → jsonb (service role only): two keys. `judge` holds what a model may be given — the category's path by
--      name in the base language, the answers, the title, the description, the video link, the price, the primary place by name and country,
--      the photos in display order each with its id and the photo check's label. `rules_only` holds the street and the directions lines: the
--      rules check reads them and no model is given them. Never a name, a phone number, an e-mail, a contact preference, an account id, a staff
--      note, a standing or a dial. A kind that is not built refuses badValue:kind.
--   2. screening_fingerprint_of(jsonb) and screening_fingerprint(kind, item): the sha256, in hex, of the material's text — ONE function
--      defines the text the judge reads and its fingerprint, so the fingerprint is of everything the pipeline reads by construction.
--   3. screening_enqueue(kind, item) → uuid (the hook): the item's open job is reset to queued at stage rules with no fingerprint, no lease and
--      no tries, or a new job is inserted. One trigger on listings calls it for a row that ENTERS screening: an insert with that status, or an
--      update that changes the status to it (an update that restates an unchanged status is no entry). The job is born in the same transaction as
--      the save, whichever function wrote the status, and no door's body changes for it. This file enqueues every ad that stands in screening.
--   4. screening_language_proven(text) (false for every language: none is proven until the judge's part gives it its store), and the two
--      mappings between a decision and the state it moves an ad to.
-- Chained after file 1 (the mark 20261203170000); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203170000') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 2: the mark 20261203170000 (cursor-stage2-a1, file 1) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_material(text,uuid)') IS NOT NULL OR to_regprocedure('public.screening_fingerprint(text,uuid)') IS NOT NULL
     OR to_regprocedure('public.screening_enqueue(text,uuid)') IS NOT NULL OR to_regprocedure('public.screening_listing_entry()') IS NOT NULL
     OR to_regprocedure('public.screening_language_proven(text)') IS NOT NULL OR to_regprocedure('public.screening_fingerprint_of(jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 2: the material and enqueue functions already exist';
  END IF;
  IF to_regprocedure('public.catalog_find_path(uuid,text)') IS NULL OR to_regprocedure('public.language_code(text)') IS NULL
     OR to_regclass('public.listing_photo_reviews') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 2: catalog_find_path, language_code and listing_photo_reviews must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the material
CREATE FUNCTION public.screening_material(p_kind text, p_item uuid)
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
        'photos', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', ph.id, 'order', ph.display_order, 'check', r.label)
                                              ORDER BY ph.display_order, ph.id), '[]'::jsonb)
                     FROM public.listing_photos ph
                     LEFT JOIN public.listing_photo_reviews r ON r.photo_id = ph.id
                    WHERE ph.listing_id = v_row.id)),
      'rules_only', jsonb_build_object('street', v_row.street_address, 'directions', v_row.directions));
  END IF;
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_material(text, uuid) IS
  'Cursor stage 2 A1: everything the pipeline reads of an item, as {judge, rules_only}; NULL when the item is gone. Service role only.';
REVOKE ALL ON FUNCTION public.screening_material(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_material(text, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the fingerprint
CREATE FUNCTION public.screening_fingerprint_of(p_material jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT encode(sha256(convert_to(p_material::text, 'UTF8')), 'hex')
$function$;
REVOKE ALL ON FUNCTION public.screening_fingerprint_of(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_fingerprint_of(jsonb) TO service_role;

CREATE FUNCTION public.screening_fingerprint(p_kind text, p_item uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_material jsonb := public.screening_material(p_kind, p_item);
BEGIN
  IF v_material IS NULL THEN RETURN NULL; END IF;
  RETURN public.screening_fingerprint_of(v_material);
END
$function$;
COMMENT ON FUNCTION public.screening_fingerprint(text, uuid) IS
  'Cursor stage 2 A1: the sha256 (hex) of the item''s material text; NULL when the item is gone. Service role only.';
REVOKE ALL ON FUNCTION public.screening_fingerprint(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_fingerprint(text, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the job, and the entry into review
CREATE FUNCTION public.screening_enqueue(p_kind text, p_item uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = p_kind AND k.built) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, tries = 0, outcome = NULL,
         last_failure = NULL, run_after = now(), claimed_at = NULL, lease_until = NULL, heartbeat_at = NULL
   WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state IN ('queued', 'claimed')
  RETURNING j.id INTO v_job;
  IF v_job IS NOT NULL THEN RETURN v_job; END IF;
  INSERT INTO public.screening_jobs (item_kind, item_id, listing_id)
  VALUES (p_kind, p_item, CASE WHEN p_kind = 'listing' THEN p_item END)
  RETURNING id INTO v_job;
  RETURN v_job;
END
$function$;
COMMENT ON FUNCTION public.screening_enqueue(text, uuid) IS
  'Cursor stage 2 A1: the screening hook — resets the item''s open job to queued at stage rules, or inserts one. Service role only.';
REVOKE ALL ON FUNCTION public.screening_enqueue(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_enqueue(text, uuid) TO service_role;

CREATE FUNCTION public.screening_listing_entry()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF TG_OP = 'INSERT' OR OLD.status IS DISTINCT FROM NEW.status THEN
    PERFORM public.screening_enqueue('listing', NEW.id);
  END IF;
  RETURN NULL;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_listing_entry() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER screening_entry AFTER INSERT OR UPDATE OF status ON public.listings
  FOR EACH ROW WHEN (NEW.status = 'screening')
  EXECUTE FUNCTION public.screening_listing_entry();

-- every ad that stands in review today gets its job (the ones the trigger never saw)
DO $backfill$
BEGIN
  PERFORM public.screening_enqueue('listing', l.id) FROM public.listings l WHERE l.status = 'screening';
END $backfill$;

-- ------------------------------------------------------------ 4. the language store's stand-in, and the two mappings
CREATE FUNCTION public.screening_language_proven(p_language text)
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $function$
  SELECT false
$function$;
COMMENT ON FUNCTION public.screening_language_proven(text) IS
  'Cursor stage 2 A1: false for every language — none is proven until the judge''s part gives it its store (DEC-149); an unproven language always goes to the second AI.';
REVOKE ALL ON FUNCTION public.screening_language_proven(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_language_proven(text) TO service_role;

CREATE FUNCTION public.screening_decision_status(p_decision text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT CASE p_decision WHEN 'pass' THEN 'active' WHEN 'reduce' THEN 'reduced' WHEN 'refuse' THEN 'rejected' WHEN 'hold' THEN 'held' END
$function$;
REVOKE ALL ON FUNCTION public.screening_decision_status(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_decision_status(text) TO service_role;

CREATE FUNCTION public.screening_status_decision(p_status text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT CASE p_status WHEN 'active' THEN 'pass' WHEN 'reduced' THEN 'reduce' WHEN 'rejected' THEN 'refuse' WHEN 'held' THEN 'hold' END
$function$;
REVOKE ALL ON FUNCTION public.screening_status_decision(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_status_decision(text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the functions are the service role's alone, flags as declared; the trigger is an AFTER row trigger on insert and on update of status.
--   (b) the material: its two keys; the street and the directions sit only in rules_only; no seller id, e-mail or contact preference anywhere;
--       the photos in display order with the photo check's label; a kind not built, an unknown kind refuse badValue:kind; a gone item answers NULL.
--   (c) the fingerprint: 64 hex, the same twice, changed by the title, the street and a photo, unchanged by the screening column, the
--       contact preference and the clock.
--   (d) the entry: an insert with the status, a move into it, one job each; a second entry while open resets the same job; an update that
--       restates the status, a move out of it and a move between two other states make none; a closed job makes room for a new one; the enqueue
--       of an unbuilt kind refuses; the backfill statement enqueues an ad the trigger never saw.
--   (e) the helpers: no language is proven; the two mappings are each other's inverse.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_a       uuid := gen_random_uuid();
  v_l1      uuid := gen_random_uuid();
  v_l2      uuid := gen_random_uuid();
  v_l3      uuid := gen_random_uuid();
  v_ph1     uuid := gen_random_uuid();
  v_ph2     uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_mat     jsonb;
  v_fp1     text;
  v_fp2     text;
  v_job     uuid;
  v_job2    uuid;
  v_n       bigint;
  v_got     text;
  v_msg     text;
  v_s       text;
  v_st      text;
BEGIN
  -- (a)
  FOR v_s IN SELECT unnest(ARRAY[
      'public.screening_material(text,uuid)', 'public.screening_fingerprint_of(jsonb)', 'public.screening_fingerprint(text,uuid)',
      'public.screening_enqueue(text,uuid)', 'public.screening_listing_entry()', 'public.screening_language_proven(text)',
      'public.screening_decision_status(text)', 'public.screening_status_decision(text)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_s::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_s::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_s::regprocedure, 'EXECUTE')
       OR (v_s <> 'public.screening_listing_entry()' AND NOT has_function_privilege('service_role', v_s::regprocedure, 'EXECUTE')) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (a): the grants of % differ', v_s;
    END IF;
  END LOOP;
  FOR v_s IN SELECT unnest(ARRAY['public.screening_material(text,uuid)', 'public.screening_fingerprint(text,uuid)',
                                 'public.screening_enqueue(text,uuid)', 'public.screening_listing_entry()'])
  LOOP
    IF NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_s::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (a): % is not definer with search_path public', v_s;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'screening_entry' AND t.tgenabled = 'O'
                    AND (t.tgtype & 1) = 1 AND (t.tgtype & 2) = 0 AND (t.tgtype & 4) = 4 AND (t.tgtype & 16) = 16
                    AND t.tgqual IS NOT NULL) THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (a): the entry trigger is not an AFTER row trigger on insert and update, with its WHEN';
  END IF;

  v_tag := 'e2e-mig-s2a2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);

    -- (d) an insert with the status screening makes its job at once
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                 price_currency, street_address, directions, contact_pref)
    VALUES (v_l1, v_a, v_cat, v_city, v_tag || ' one', 'scratch description of the first ad', v_code, 'screening', 'fixed', 100, v_cur,
            'scratch-street-' || v_hex, 'scratch-directions-' || v_hex, '{"phone": true}'::jsonb);
    SELECT count(*), min(j.id::text)::uuid INTO v_n, v_job FROM public.screening_jobs j WHERE j.item_id = v_l1;
    IF v_n <> 1 OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'rules'
                                  AND j.fingerprint IS NULL AND j.tries = 0 AND j.item_kind = 'listing' AND j.listing_id = v_l1) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): an insert into screening made % jobs', v_n;
    END IF;

    -- (b) the material
    v_mat := public.screening_material('listing', v_l1);
    IF (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_mat) k) IS DISTINCT FROM 'judge,rules_only'
       OR (v_mat -> 'rules_only' ->> 'street') IS DISTINCT FROM 'scratch-street-' || v_hex
       OR (v_mat -> 'rules_only' ->> 'directions') IS DISTINCT FROM 'scratch-directions-' || v_hex
       OR (v_mat -> 'judge' ->> 'title') IS DISTINCT FROM v_tag || ' one'
       OR (v_mat -> 'judge' -> 'place' ->> 'country') IS DISTINCT FROM v_code
       OR (v_mat -> 'judge' -> 'category' ->> 0) IS DISTINCT FROM v_tag || ' leaf' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (b): the material is % ', v_mat;
    END IF;
    IF (v_mat -> 'judge')::text LIKE '%scratch-street-%' OR (v_mat -> 'judge')::text LIKE '%scratch-directions-%'
       OR v_mat::text LIKE '%' || v_a::text || '%' OR v_mat::text LIKE '%example.invalid%' OR v_mat::text LIKE '%phone%' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (b): the material holds an address, an account id, an e-mail or a contact preference';
    END IF;
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order)
    VALUES (v_ph2, v_l1, v_tag || '/2', '{}'::jsonb, 2), (v_ph1, v_l1, v_tag || '/1', '{}'::jsonb, 1);
    INSERT INTO public.listing_photo_reviews (photo_id, listing_id, label) VALUES (v_ph1, v_l1, 'unsure');
    v_mat := public.screening_material('listing', v_l1);
    IF (SELECT string_agg((p ->> 'id') || ':' || (p ->> 'order') || ':' || coalesce(p ->> 'check', '-'), ',' ORDER BY (p ->> 'order')::integer)
          FROM jsonb_array_elements(v_mat -> 'judge' -> 'photos') p)
       IS DISTINCT FROM v_ph1::text || ':1:unsure,' || v_ph2::text || ':2:-'
       OR (v_mat -> 'judge' -> 'photos' -> 0 ->> 'id') IS DISTINCT FROM v_ph1::text THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (b): the photos are not in display order with their check: %', v_mat -> 'judge' -> 'photos';
    END IF;
    FOREACH v_s IN ARRAY ARRAY['message', 'nothing'] LOOP
      BEGIN
        PERFORM public.screening_material(v_s, v_l1);
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got IS DISTINCT FROM 'P0D01:badValue:kind' THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (b): the kind % answered %', v_s, v_got;
      END IF;
    END LOOP;
    IF public.screening_material('listing', gen_random_uuid()) IS NOT NULL OR public.screening_fingerprint('listing', gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (b): a gone item did not answer NULL';
    END IF;

    -- (c) the fingerprint
    v_fp1 := public.screening_fingerprint('listing', v_l1);
    IF v_fp1 !~ '^[0-9a-f]{64}$' OR v_fp1 IS DISTINCT FROM public.screening_fingerprint('listing', v_l1)
       OR v_fp1 IS DISTINCT FROM public.screening_fingerprint_of(public.screening_material('listing', v_l1)) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (c): the fingerprint % is not a stable sha256 of the material', v_fp1;
    END IF;
    UPDATE public.listings SET screening = '{"severe": false, "note": "scratch"}'::jsonb, contact_pref = '{"phone": false}'::jsonb, updated_at = now() + interval '1 hour'
     WHERE id = v_l1;
    IF public.screening_fingerprint('listing', v_l1) IS DISTINCT FROM v_fp1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (c): the screening column, the contact preference or the clock changed the fingerprint';
    END IF;
    UPDATE public.listings SET title = v_tag || ' changed' WHERE id = v_l1;
    v_fp2 := public.screening_fingerprint('listing', v_l1);
    UPDATE public.listings SET street_address = 'scratch-other-' || v_hex WHERE id = v_l1;
    IF v_fp2 IS NOT DISTINCT FROM v_fp1 OR public.screening_fingerprint('listing', v_l1) IS NOT DISTINCT FROM v_fp2 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (c): a new title or a new street left the fingerprint as it was';
    END IF;
    v_fp2 := public.screening_fingerprint('listing', v_l1);
    DELETE FROM public.listing_photos WHERE id = v_ph2;
    IF public.screening_fingerprint('listing', v_l1) IS NOT DISTINCT FROM v_fp2 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (c): a removed photo left the fingerprint as it was';
    END IF;

    -- (d) a second entry while the job is open resets that job; a restated status, a move out and a move between other states make none
    UPDATE public.screening_jobs SET state = 'claimed', stage = 'second', fingerprint = v_fp1, tries = 2, forced_second = true,
           lease_until = now() + interval '1 minute', claimed_at = now(), heartbeat_at = now(), last_failure = 'timeout'
     WHERE id = v_job;
    UPDATE public.listings SET status = 'screening', title = v_tag || ' restated' WHERE id = v_l1;
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'claimed' AND j.stage = 'second' AND j.tries = 2 AND j.forced_second)
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_l1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): an update that restates the status touched the job';
    END IF;
    UPDATE public.listings SET status = 'draft' WHERE id = v_l1;
    UPDATE public.listings SET status = 'removed' WHERE id = v_l1;
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'claimed' AND j.tries = 2)
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_l1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): a move out of screening, or between other states, touched the jobs';
    END IF;
    UPDATE public.listings SET status = 'screening' WHERE id = v_l1;
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_l1) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'queued' AND j.stage = 'rules' AND j.fingerprint IS NULL
                         AND j.tries = 0 AND NOT j.forced_second AND j.lease_until IS NULL AND j.claimed_at IS NULL AND j.heartbeat_at IS NULL
                         AND j.last_failure IS NULL AND j.outcome IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): a second entry did not reset the open job in place';
    END IF;
    -- a closed job makes room: the next entry inserts a new one and leaves the closed one as it was
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied' WHERE id = v_job;
    UPDATE public.listings SET status = 'active' WHERE id = v_l1;
    UPDATE public.listings SET status = 'screening' WHERE id = v_l1;
    SELECT j.id INTO v_job2 FROM public.screening_jobs j WHERE j.item_id = v_l1 AND j.state = 'queued';
    IF v_job2 IS NULL OR v_job2 = v_job OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_l1) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'applied') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): the entry after a closed job did not make a new one';
    END IF;
    -- a draft moved into review makes its job
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_l2, v_a, v_cat, v_city, v_tag || ' two', 'scratch description of the second ad', v_code, 'draft', 'fixed', 100, v_cur);
    IF EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_l2) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): a draft made a job';
    END IF;
    UPDATE public.listings SET status = 'screening' WHERE id = v_l2;
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_l2 AND j.state = 'queued' AND j.stage = 'rules') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): a move into review made no job';
    END IF;
    -- the enqueue of a kind that is not built, or is unknown, refuses and writes nothing
    SELECT count(*) INTO v_n FROM public.screening_jobs;
    FOREACH v_s IN ARRAY ARRAY['message', 'nothing'] LOOP
      BEGIN
        PERFORM public.screening_enqueue(v_s, v_l2);
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got IS DISTINCT FROM 'P0D01:badValue:kind' THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): the enqueue of % answered %', v_s, v_got;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.screening_jobs) <> v_n THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): a refused enqueue wrote a job';
    END IF;
    -- the backfill: an ad the trigger never saw gets its job from the file's own statement
    ALTER TABLE public.listings DISABLE TRIGGER screening_entry;
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_l3, v_a, v_cat, v_city, v_tag || ' three', 'scratch description of the third ad', v_code, 'screening', 'fixed', 100, v_cur);
    ALTER TABLE public.listings ENABLE TRIGGER screening_entry;
    IF EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_l3) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): the disabled trigger still made a job';
    END IF;
    PERFORM public.screening_enqueue('listing', l.id) FROM public.listings l WHERE l.status = 'screening' AND l.id = v_l3;
    IF (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_l3 AND j.state = 'queued') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (d): the backfill statement made no job for an ad in review';
    END IF;

    -- (e) the helpers
    IF public.screening_language_proven(public.language_code('base')) OR public.screening_language_proven('other') OR public.screening_language_proven(NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (e): a language counted as proven';
    END IF;
    FOREACH v_s IN ARRAY ARRAY['pass', 'reduce', 'refuse', 'hold'] LOOP
      v_st := public.screening_decision_status(v_s);
      IF v_st IS NULL OR public.screening_status_decision(v_st) IS DISTINCT FROM v_s THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (e): the decision % does not map to a state and back', v_s;
      END IF;
    END LOOP;
    IF public.screening_decision_status('maybe') IS NOT NULL OR public.screening_status_decision('screening') IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof (e): a word outside the mapping answered a value';
    END IF;

    RAISE EXCEPTION 'stage2-a1-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id IN (v_l1, v_l2, v_l3))
     OR (SELECT t.tgenabled FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'screening_entry') <> 'O' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 2 proof: the rollback left a scratch row or the trigger disabled';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203170100') ON CONFLICT DO NOTHING;
