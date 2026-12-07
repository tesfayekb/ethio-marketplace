-- Cursor stage 2, pull request B, part 2 (second half, first task), file 10 — THE READINGS LIST'S INDEXES AND THEIR EXPLAIN (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Part C; ruling docs/governance/briefs/cursor-stage2-b3-ruling-1.md, point 4: the tenth file).
--   admin_screening_readings (file 7) reads the readings whose mark is null (or, with p_marked, not null), joined to the verdict and the ad. Rule 30
--   asks every list reader for the index it reads by and an EXPLAIN in its proof. Two partial indexes, one for each value of p_marked, hold the
--   verdict id the reader joins by:
--     screening_readings_unmarked_idx  (verdict_id) WHERE mark IS NULL      — the backlog a person has not yet read (p_marked false)
--     screening_readings_marked_idx    (verdict_id) WHERE mark IS NOT NULL  — the readings already marked (p_marked true)
--   No function is declared or redeclared here; the reader's body is file 7's, unchanged.
-- Chained after 20261207100800; its own mark is the last line. The proof seeds scratch readings under a sentinel rollback (4,000 of them, ten unmarked;
-- ethio-staging ends a statement at two minutes, INC-1523), analyses the two tables, and EXPLAINs the reader's own hit query for each value of p_marked
-- (and for both forms of the caller's markets) under planner settings that leave the planner no way to read screening_readings but the partial index:
-- the plan names the value's index and holds no Seq Scan on screening_readings. The proof asserts that each index CAN serve its query, never which plan
-- the planner prefers among paths that all serve it: screening_readings also holds its primary key on verdict_id, and statistics and dead entries
-- decide that choice differently from run to run (INC-1524). Scratch rows only; nothing is left behind. The two tables are analysed once more after
-- the block, so that the row estimates the block's own ANALYZE wrote in place (they survive a rollback) give way to the real rows' (INC-1523).
-- Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100800') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10: the previous mark 20261207100800 must be applied first';
  END IF;
  IF to_regprocedure('public.admin_screening_readings(boolean,integer,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10: the readings reader (file 7) must exist';
  END IF;
  IF to_regclass('public.screening_readings_unmarked_idx') IS NOT NULL OR to_regclass('public.screening_readings_marked_idx') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10: one of the two indexes already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the two indexes
CREATE INDEX screening_readings_unmarked_idx ON public.screening_readings (verdict_id) WHERE mark IS NULL;
CREATE INDEX screening_readings_marked_idx ON public.screening_readings (verdict_id) WHERE mark IS NOT NULL;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the two indexes exist, are partial, and hold the verdict id.
--   (b) the reader's hit query for p_marked false, with the caller's markets null and a list, reads screening_readings_unmarked_idx and holds no Seq Scan
--       on screening_readings, under the planner settings named below.
--   (c) the same for p_marked true and screening_readings_marked_idx.
--   (d) after the block, the planner settings are back on.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_ad      uuid := gen_random_uuid();
  v_fp      text;
  v_r0      text;
  v_msg     text;
  v_plan    text;
  v_case    record;
  v_markets record;
  v_count   integer;
BEGIN
  -- (a) the indexes
  IF (SELECT count(*) FROM pg_index i
        JOIN pg_class c ON c.oid = i.indexrelid
       WHERE i.indrelid = 'public.screening_readings'::regclass
         AND c.relname IN ('screening_readings_unmarked_idx', 'screening_readings_marked_idx')
         AND i.indpred IS NOT NULL AND i.indnatts = 1
         AND (SELECT a.attname FROM pg_attribute a WHERE a.attrelid = i.indrelid AND a.attnum = i.indkey[0]) = 'verdict_id') <> 2 THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof (a): the two indexes are not partial indexes of the verdict id';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b310-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: the scratch market has no anchor'; END IF;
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
    -- one scratch ad that every scratch verdict names (a refused one: no slot of the seller's is counted)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'rejected', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    v_fp := public.screening_fingerprint('listing', v_ad);
    -- four thousand scratch verdicts of that ad, each on the list; the model name carries the scratch tag, so the proof's rows are its own
    INSERT INTO public.screening_verdicts (id, item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
    SELECT gen_random_uuid(), 'listing', v_ad, v_ad, 'first', v_fp, 0.123, 'pass', v_tag, 'scratch-rules', now() - (g::text || ' seconds')::interval
      FROM generate_series(1, 4000) g;
    -- the backlog is the minority: the ten oldest readings are unmarked, the rest are marked right (seeded so, with no UPDATE: an update would leave the
    -- partial index a page of dead entries for every few live ones, and the planner reads that size)
    INSERT INTO public.screening_readings (verdict_id, reason, mark, marked_at)
    SELECT x.id, 'sample', CASE WHEN x.n > 10 THEN 'right' END, CASE WHEN x.n > 10 THEN now() END
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at, v.id) AS n FROM public.screening_verdicts v WHERE v.model = v_tag) x;
    SELECT count(*) INTO v_count FROM public.screening_readings r JOIN public.screening_verdicts v ON v.id = r.verdict_id WHERE v.model = v_tag;
    IF v_count <> 4000 THEN RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: % scratch readings were seeded, not 4000', v_count; END IF;

    -- the reader's own hit query (file 7), as text, for one value of p_marked and one form of the caller's markets
    CREATE FUNCTION pg_temp.b310_plan(p_marked boolean, p_countries text) RETURNS text LANGUAGE plpgsql AS $pl$
    DECLARE
      v_line text;
      v_out  text := '';
    BEGIN
      FOR v_line IN EXECUTE format(
        'EXPLAIN WITH hits AS MATERIALIZED ('
        || 'SELECT r.verdict_id, v.created_at FROM public.screening_readings r '
        || 'JOIN public.screening_verdicts v ON v.id = r.verdict_id '
        || 'JOIN public.listings l ON l.id = v.listing_id '
        || 'WHERE (r.mark IS NOT NULL) = %L::boolean AND (%s IS NULL OR l.home_country_code = ANY (%s))), '
        || 'page AS (SELECT h.verdict_id, h.created_at FROM hits h ORDER BY h.created_at ASC, h.verdict_id ASC LIMIT 25 OFFSET 0) '
        || 'SELECT (SELECT count(*) FROM hits), (SELECT count(*) FROM page)', p_marked, p_countries, p_countries)
      LOOP
        v_out := v_out || v_line || chr(10);
      END LOOP;
      RETURN v_out;
    END
    $pl$;
    REVOKE ALL ON FUNCTION pg_temp.b310_plan(boolean, text) FROM PUBLIC;

    -- the planner's own statistics, as a list that is read would have them
    ANALYZE public.screening_readings;
    ANALYZE public.screening_verdicts;

    -- (b) and (c) each partial index can serve its value of p_marked for the reader's query. The planner's CHOICE among paths that all serve the
    -- query is not asserted (INC-1524): screening_readings also holds its primary key on verdict_id, and statistics and dead entries decide the choice
    -- from run to run. The settings below, SET LOCAL so that the sentinel's rollback takes them back (checked after the block), leave the planner no
    -- other way to read screening_readings:
    --   enable_seqscan = off   — a Seq Scan reads every row, so it would stand in for any index;
    --   enable_indexscan = off — a plain Index Scan could read the readings in verdict-id order by the primary key, with the mark as a filter;
    --   enable_nestloop = off  — a nested loop would read the readings one verdict at a time through the primary key (a parameterized bitmap scan).
    -- What is left for the readings is a bitmap scan (or an index-only scan) of the partial index whose predicate the reader's WHERE implies: no
    -- other index of the table can serve the query without a clause on its own column, and the hash join gives it none.
    SET LOCAL enable_seqscan = off;
    SET LOCAL enable_indexscan = off;
    SET LOCAL enable_nestloop = off;
    FOR v_case IN
      SELECT * FROM (VALUES (false, 'screening_readings_unmarked_idx', 'unmarked'), (true, 'screening_readings_marked_idx', 'marked')) AS w(marked, idx, label)
    LOOP
      FOR v_markets IN SELECT * FROM (VALUES ('NULL::character(2)[]'), (format('ARRAY[%L]::character(2)[]', v_code))) AS t(countries) LOOP
        v_plan := pg_temp.b310_plan(v_case.marked, v_markets.countries);
        RAISE NOTICE 'explain % (markets %): %', v_case.label, v_markets.countries, replace(v_plan, chr(10), ' | ');
        IF position(v_case.idx IN v_plan) = 0 THEN
          RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: the % list (markets %) cannot read its index % even with no other path: %', v_case.label, v_markets.countries, v_case.idx, replace(v_plan, chr(10), ' | ');
        END IF;
        IF v_plan LIKE '%Seq Scan on screening_readings%' THEN
          RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: the % list (markets %) reads screening_readings by a Seq Scan: %', v_case.label, v_markets.countries, replace(v_plan, chr(10), ' | ');
        END IF;
      END LOOP;
    END LOOP;

    RAISE EXCEPTION 'stage2-b3-file-10-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-10-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller OR email LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.screening_verdicts WHERE model LIKE 'e2e-mig-s2b310-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR to_regprocedure('pg_temp.b310_plan(boolean,text)') IS NOT NULL
     OR current_setting('enable_seqscan') <> 'on' OR current_setting('enable_indexscan') <> 'on' OR current_setting('enable_nestloop') <> 'on' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 10 proof: the rollback left a scratch row or a planner setting';
  END IF;
END
$proof$;

-- INC-1523: the block's own ANALYZE wrote the two tables' row estimates in place and a rollback does not take them back; analysed again here, on the real rows.
ANALYZE public.screening_readings;
ANALYZE public.screening_verdicts;

INSERT INTO public.migration_marks (version) VALUES ('20261207130000') ON CONFLICT DO NOTHING;
