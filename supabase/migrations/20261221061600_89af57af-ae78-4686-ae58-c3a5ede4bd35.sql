-- Cursor stage 5, lane C-2, file 2 of 6 — THE FREE SLOT WHEN AN AD'S MARKET CHANGES (brief docs/governance/briefs/cursor-s5-c2.md, contract 6; INC-1451).
--   listings_free_slot_guard() is redeclared whole as CREATE OR REPLACE (same arguments, result, flags; its REVOKE and GRANT restated). The new body is
--   byte for byte the live one (md5 43b9e5c111243777f5ad0296605c2dca, read in the pre-check) but for one change, proved by the post-check (the new body with it
--   put back has the old body's md5); new md5 8a281ca2c3a6f23f90a63c9d7af21a47:
--     1. the counted-to-counted pass (an ad that stays in the counted baseline set) holds only while the ad's market is the same: the same
--        location, or the market (country) of OLD.location_id equal to the market of NEW.location_id; a move into another market falls
--        through to the count of the seller's other counted baseline ads there, and raises noFreeSlot with that market's number as a status
--        change into the set does. The count, the lock and the unplaced rule are the ones they were.
--   The trigger listings_free_slot_guard is dropped and created again: BEFORE INSERT OR UPDATE OF status, tier, location_id ON listings, FOR EACH ROW,
--   the same function. The census of the writers of listings.location_id (the newest declarations): submit_listing and edit_my_listing, each of which
--   already sets status in the same UPDATE, so the trigger already fired for them; the one change is that an edit moving a counted ad into another
--   market now meets the count (the edit's own door answers it as it answers noFreeSlot from any write).
-- K4: the proof's scratch codes are the proof's own (XZ, XY, XTS), as earlier proofs'. Chained after file 1 (the mark 20261221080000); its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: my-listings, posting

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261221080000') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2: the mark 20261221080000 must be applied first';
  END IF;
  IF to_regprocedure('public.listings_free_slot_guard()') IS NULL THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2: the function this file redeclares is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listings_free_slot_guard()'::regprocedure)
     IS DISTINCT FROM '43b9e5c111243777f5ad0296605c2dca' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2: the live body of public.listings_free_slot_guard is not the one this file redeclares';
  END IF;
  IF (SELECT count(*) FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'listings_free_slot_guard'
        AND t.tgfoid = 'public.listings_free_slot_guard()'::regprocedure AND NOT t.tgisinternal) <> 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2: the trigger this file recreates is not there exactly once';
  END IF;
  PERFORM set_config('s5c2f2.acl', (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
          has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
          has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.listings_free_slot_guard()'::regprocedure), false);
END $pre$;

CREATE OR REPLACE FUNCTION public.listings_free_slot_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_base    text;
  v_country char(2);
  v_market  public.market_settings%ROWTYPE;
  v_others  integer;
BEGIN
  v_base := public.baseline_level_key();  -- law 11 (DEC-341)
  IF NEW.status NOT IN ('screening', 'held', 'active', 'reduced') OR NEW.tier IS DISTINCT FROM v_base THEN
    RETURN NEW;
  END IF;
  -- INC-1451: an ad that stays counted passes only while it stays in one market; a move to another market is a new place at the baseline.
  IF TG_OP = 'UPDATE' AND OLD.status IN ('screening', 'held', 'active', 'reduced') AND OLD.tier = v_base
     AND (OLD.location_id IS NOT DISTINCT FROM NEW.location_id
          OR (SELECT lo.country_code FROM public.locations lo WHERE lo.id = OLD.location_id)
             IS NOT DISTINCT FROM (SELECT ln.country_code FROM public.locations ln WHERE ln.id = NEW.location_id)) THEN
    RETURN NEW;  -- counted → counted (the reviewer's approve): no lock-out.
  END IF;
  SELECT loc.country_code INTO v_country FROM public.locations loc
   WHERE loc.id = coalesce(NEW.location_id,
                           (SELECT ll.location_id FROM public.listing_locations ll
                             WHERE ll.listing_id = NEW.id ORDER BY ll.position, ll.location_id LIMIT 1));
  IF v_country IS NULL THEN
    RETURN NEW;  -- unplaced: the judge refuses it already.
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.seller_id::text || ':' || v_country, 0));
  v_market := public.market_settings_for(v_country);
  v_others := public.seller_regular_live(NEW.seller_id, v_country, NEW.id);
  IF v_others >= v_market.free_regular_ads THEN
    RAISE EXCEPTION 'noFreeSlot' USING DETAIL = v_market.free_regular_ads::text;
  END IF;
  RETURN NEW;
END $function$;

COMMENT ON FUNCTION public.listings_free_slot_guard() IS
  'CF-SLOT-1 (P-2 M-1c part 8, DEC-342; cursor stage 5 lane C-2): the free-slot law at the table — a row entering the counted baseline set, or an ad in it moving to another market, needs a free slot in its market (market_settings.free_regular_ads); noFreeSlot carries the market''s number.';
REVOKE ALL ON FUNCTION public.listings_free_slot_guard() FROM PUBLIC, anon, authenticated;
GRANT ALL ON FUNCTION public.listings_free_slot_guard() TO service_role;

DROP TRIGGER listings_free_slot_guard ON public.listings;
CREATE TRIGGER listings_free_slot_guard
  BEFORE INSERT OR UPDATE OF status, tier, location_id ON public.listings
  FOR EACH ROW EXECUTE FUNCTION public.listings_free_slot_guard();

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.listings_free_slot_guard()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '8a281ca2c3a6f23f90a63c9d7af21a47' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 post: the live body of public.listings_free_slot_guard is not the one this file declares';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  IF (length(v_src) - length(replace(v_src, '  -- INC-1451: an ad that stays counted passes only while it stays in one market' || chr(59) || ' a move to another market is a new place at the baseline.' || chr(10) || '  IF TG_OP = ''UPDATE'' AND OLD.status IN (''screening'', ''held'', ''active'', ''reduced'') AND OLD.tier = v_base' || chr(10) || '     AND (OLD.location_id IS NOT DISTINCT FROM NEW.location_id' || chr(10) || '          OR (SELECT lo.country_code FROM public.locations lo WHERE lo.id = OLD.location_id)' || chr(10) || '             IS NOT DISTINCT FROM (SELECT ln.country_code FROM public.locations ln WHERE ln.id = NEW.location_id)) THEN' || chr(10) || '', ''))) <> length('  -- INC-1451: an ad that stays counted passes only while it stays in one market' || chr(59) || ' a move to another market is a new place at the baseline.' || chr(10) || '  IF TG_OP = ''UPDATE'' AND OLD.status IN (''screening'', ''held'', ''active'', ''reduced'') AND OLD.tier = v_base' || chr(10) || '     AND (OLD.location_id IS NOT DISTINCT FROM NEW.location_id' || chr(10) || '          OR (SELECT lo.country_code FROM public.locations lo WHERE lo.id = OLD.location_id)' || chr(10) || '             IS NOT DISTINCT FROM (SELECT ln.country_code FROM public.locations ln WHERE ln.id = NEW.location_id)) THEN' || chr(10) || '') * 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 post: change 1 of public.listings_free_slot_guard is not present 1 time(s)';
  END IF;
  -- e2e-mig-: the text below is a piece of the function's own source, compared with its prosrc, and the statement reads no row.
  v_src := replace(v_src, '  -- INC-1451: an ad that stays counted passes only while it stays in one market' || chr(59) || ' a move to another market is a new place at the baseline.' || chr(10) || '  IF TG_OP = ''UPDATE'' AND OLD.status IN (''screening'', ''held'', ''active'', ''reduced'') AND OLD.tier = v_base' || chr(10) || '     AND (OLD.location_id IS NOT DISTINCT FROM NEW.location_id' || chr(10) || '          OR (SELECT lo.country_code FROM public.locations lo WHERE lo.id = OLD.location_id)' || chr(10) || '             IS NOT DISTINCT FROM (SELECT ln.country_code FROM public.locations ln WHERE ln.id = NEW.location_id)) THEN' || chr(10) || '', '  IF TG_OP = ''UPDATE'' AND OLD.status IN (''screening'', ''held'', ''active'', ''reduced'') AND OLD.tier = v_base THEN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '43b9e5c111243777f5ad0296605c2dca' THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 post: the body of public.listings_free_slot_guard differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the function's grant state is the one it had when the file began and the service role alone executes it; the trigger is
--       BEFORE INSERT OR UPDATE OF status, tier, location_id, FOR EACH ROW, enabled, on the same function.
--   (b) FRS-1: a scratch seller with one free slot in each of two scratch markets and a live ad in each moves the first ad into the second
--       market: refused noFreeSlot, DETAIL the second market's number, and the ad, its revisions, audit rows, notices and counters as they were.
--   (c) FRS-2: the same move with a free slot in the second market passes, and the ad is there.
--   (d) FRS-3: with the second market full again, a change of place inside one market (another city of it, and the same city set again) passes: the
--       count is never fired; a change of status that stays counted in its market passes too, as the reviewer's approve did.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_city2b  uuid;
  v_cat     uuid;
  v_r0      text;
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_ids     uuid[];
  v_msg     text;
  v_detail  text;
  v_snap    text;
  v_snap2   text;
  v_loc     uuid;
BEGIN
  -- (a)
  IF (SELECT format('%s|%s|%s|%s', EXISTS (SELECT 1 FROM aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a WHERE a.grantee = 0),
             has_function_privilege('anon', p.oid, 'EXECUTE'), has_function_privilege('authenticated', p.oid, 'EXECUTE'),
             has_function_privilege('service_role', p.oid, 'EXECUTE')) FROM pg_proc p WHERE p.oid = 'public.listings_free_slot_guard()'::regprocedure)
     IS DISTINCT FROM current_setting('s5c2f2.acl') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 proof: the grant state of the guard is not the one it had when the file began';
  END IF;
  IF has_function_privilege('anon', 'public.listings_free_slot_guard()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.listings_free_slot_guard()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.listings_free_slot_guard()'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) a WHERE p.oid = 'public.listings_free_slot_guard()'::regprocedure AND a.grantee = 0)
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.listings_free_slot_guard()'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (a): the guard''s flags or grants differ';
  END IF;
  -- BEFORE (2) | INSERT (4) | UPDATE (16) | ROW (1) = 23, OF status, tier, location_id.
  IF (SELECT count(*) FROM pg_trigger t
       WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'listings_free_slot_guard' AND t.tgfoid = 'public.listings_free_slot_guard()'::regprocedure
         AND t.tgtype = 23 AND NOT t.tgisinternal AND t.tgenabled = 'O'
         AND (SELECT array_agg(a.attname::text ORDER BY a.attname) FROM pg_attribute a
               WHERE a.attrelid = 'public.listings'::regclass AND a.attnum = ANY (t.tgattr::int2[])) = ARRAY['location_id', 'status', 'tier']) <> 1 THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (a): the trigger is not BEFORE INSERT OR UPDATE OF status, tier, location_id FOR EACH ROW';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5c2f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-s5-c2 file 2 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two b', v_tag || '-c2b', true, v_region, 9.04, 38.75) RETURNING id INTO v_city2b;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-seller@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    -- one free slot in each scratch market
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 1, v_r0, false), (v_code2, 1, v_r0, false);
    -- a: the seller's live ad in the first market; b: the seller's live ad in the second (each enters its own market's one slot)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_a, v_seller, v_cat, v_city, v_tag || ' a', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_b, v_seller, v_cat, v_city2, v_tag || ' b', 'scratch description', v_code2, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_a, v_city, 1), (v_b, v_city2, 1);
    v_ids := ARRAY[v_a, v_b];

    -- (b) FRS-1: the move into the second market, where b already holds its one slot: refused, nothing written
    SELECT concat_ws('|',
             (SELECT count(*) FROM public.listing_revisions WHERE listing_id = ANY (v_ids)),
             (SELECT count(*) FROM public.audit_log WHERE entity_id IN (SELECT i::text FROM unnest(v_ids) i)),
             (SELECT count(*) FROM public.seller_notices WHERE listing_id = ANY (v_ids)),
             (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key = v_seller::text),
             (SELECT string_agg(id::text || ':' || status || ':' || tier || ':' || coalesce(location_id::text, '-'), ',' ORDER BY id)
                FROM public.listings WHERE id = ANY (v_ids)))
      INTO v_snap;
    v_msg := NULL; v_detail := NULL;
    BEGIN
      UPDATE public.listings SET location_id = v_city2 WHERE id = v_a;
    EXCEPTION WHEN raise_exception THEN
      GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT, v_detail = PG_EXCEPTION_DETAIL;
    END;
    IF v_msg IS DISTINCT FROM 'noFreeSlot' OR v_detail IS DISTINCT FROM '1' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (b) FRS-1: the move answered % (detail %)', coalesce(v_msg, 'success'), v_detail;
    END IF;
    SELECT concat_ws('|',
             (SELECT count(*) FROM public.listing_revisions WHERE listing_id = ANY (v_ids)),
             (SELECT count(*) FROM public.audit_log WHERE entity_id IN (SELECT i::text FROM unnest(v_ids) i)),
             (SELECT count(*) FROM public.seller_notices WHERE listing_id = ANY (v_ids)),
             (SELECT coalesce(sum(count), 0) FROM public.rate_limits WHERE key = v_seller::text),
             (SELECT string_agg(id::text || ':' || status || ':' || tier || ':' || coalesce(location_id::text, '-'), ',' ORDER BY id)
                FROM public.listings WHERE id = ANY (v_ids)))
      INTO v_snap2;
    IF v_snap2 IS DISTINCT FROM v_snap OR (SELECT l.location_id FROM public.listings l WHERE l.id = v_a) IS DISTINCT FROM v_city THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (b) FRS-1: the refused move left a trace (% -> %)', v_snap, v_snap2;
    END IF;

    -- (c) FRS-2: the same move with a second slot in the second market
    UPDATE public.market_settings SET free_regular_ads = 2
     WHERE country_code = (SELECT c.code FROM public.countries c WHERE c.code = v_code2 AND c.name_en LIKE 'e2e-mig-%');
    UPDATE public.listings SET location_id = v_city2 WHERE id = v_a;
    IF (SELECT l.location_id FROM public.listings l WHERE l.id = v_a) IS DISTINCT FROM v_city2 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (c) FRS-2: the move with a free slot did not apply';
    END IF;

    -- (d) FRS-3: the second market is full again (two ads, one slot): a place inside it, and a status that stays counted in it, are never counted
    UPDATE public.market_settings SET free_regular_ads = 1
     WHERE country_code = (SELECT c.code FROM public.countries c WHERE c.code = v_code2 AND c.name_en LIKE 'e2e-mig-%');
    IF public.seller_regular_live(v_seller, v_code2, v_a) <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (d) FRS-3: the proof did not reach the full market it needs';
    END IF;
    UPDATE public.listings SET location_id = v_city2b WHERE id = v_a;
    SELECT l.location_id INTO v_loc FROM public.listings l WHERE l.id = v_a;
    IF v_loc IS DISTINCT FROM v_city2b THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (d) FRS-3: a change of place inside one market was counted';
    END IF;
    UPDATE public.listings SET location_id = location_id, title = v_tag || ' a again' WHERE id = v_a;
    UPDATE public.listings SET status = 'screening' WHERE id = v_a;
    UPDATE public.listings SET status = 'active' WHERE id = v_a;
    IF (SELECT l.status FROM public.listings l WHERE l.id = v_a) IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (d) FRS-3: a status that stays counted in its market did not pass';
    END IF;
    -- and the move out of the full market into the first (one slot, now free) still passes
    UPDATE public.listings SET location_id = v_city WHERE id = v_a;
    IF (SELECT l.location_id FROM public.listings l WHERE l.id = v_a) IS DISTINCT FROM v_city THEN
      RAISE EXCEPTION 'cursor-s5-c2 file 2 proof (d) FRS-3: the move back into the first market did not apply';
    END IF;

    RAISE EXCEPTION 'cursor-s5-c2-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-s5-c2-file-2-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s5c2f2-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s5c2f2-%') THEN
    RAISE EXCEPTION 'cursor-s5-c2 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261221080100') ON CONFLICT DO NOTHING;
