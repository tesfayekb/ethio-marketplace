-- e2e-areas: feed
-- Stage 5, lane C5J, file 1 (docs/governance/briefs/cursor-s5-g.md; INC-1760, CF-JOB-ROWS-1): THE FIND ENGINE'S TWO JOBS GIVE EACH
-- ROW A BLOCK OF ITS OWN.
--   1. find_refresh_run (job find-refresh, each minute): each queued ad is refreshed in its own block. An ad whose refresh
--      fails keeps nothing, is counted and goes to the back of the queue, and the next ad is still refreshed. The answer is
--      {done, failed} in place of a count, so job_run shows a run that left ads behind as failed (rows_failed) with its work
--      standing. The answer's type changes, so the function is dropped and declared anew with its grants.
--   2. fx_apply (job fx-apply, hourly): each currency's rate is applied in its own block. A currency whose write fails keeps
--      its applied rate, is counted, and its ads are not queued; the answer gains `failed`.
-- Chained after the mark 20261230140100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback:
-- inside it the refresh of one ad is given a line that refuses one scratch ad after its work, and a scratch trigger on
-- fx_applied refuses one scratch currency; both go with the rollback, and the proof's last lines read that they went.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230140100') THEN
    RAISE EXCEPTION 'cursor-s5-g file 1: the mark 20261230140100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230200000') THEN
    RAISE EXCEPTION 'cursor-s5-g file 1: this file is already applied (mark 20261230200000)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.find_refresh_run(uuid[])'))
     IS DISTINCT FROM '2e8ddd42657c11380d1db92ee12dd1c6' THEN
    RAISE EXCEPTION 'cursor-s5-g file 1: the live find_refresh_run is not the body this file replaces';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.fx_apply(text[])'))
     IS DISTINCT FROM '6fbaa4fd19aa1a92b7531fb2eebe2f95' THEN
    RAISE EXCEPTION 'cursor-s5-g file 1: the live fx_apply is not the body this file redeclares';
  END IF;
  -- job_run reads a core's `failed`, and the proof stands on the refresh of one ad as it is
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.job_run(text)'))
     IS DISTINCT FROM '6dfcf9d8ed566aa0d61e2f955df62eec' THEN
    RAISE EXCEPTION 'cursor-s5-g file 1: the live job_run is not the one this file was written against';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_find_refresh(uuid)'))
     IS DISTINCT FROM 'c50bd5c99357291be259fcfec9a89095' THEN
    RAISE EXCEPTION 'cursor-s5-g file 1: the live listing_find_refresh is not the one this file was written against';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the queue's job
DROP FUNCTION public.find_refresh_run(uuid[]);
CREATE FUNCTION public.find_refresh_run(p_only uuid[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_batch  constant integer := 2000;
  v_item   record;
  v_id     uuid;
  v_done   uuid[] := '{}';
  v_seen   timestamptz[] := '{}';
  v_bad    uuid[] := '{}';
  v_bad_at timestamptz[] := '{}';
  v_failed integer := 0;
BEGIN
  -- the queue is read without locking it: the ad's row is taken first (the lock order)
  FOR v_item IN
    SELECT q.listing_id, q.queued_at
      FROM public.find_refresh_queue q
     WHERE p_only IS NULL OR q.listing_id = ANY (p_only)
     ORDER BY q.queued_at, q.listing_id
     LIMIT c_batch
  LOOP
    v_id := v_item.listing_id;
    -- each ad in its own block (INC-1760): one whose refresh fails keeps nothing, is counted, and the next is still refreshed
    BEGIN
      PERFORM 1 FROM public.listings l WHERE l.id = v_id FOR UPDATE SKIP LOCKED;
      CONTINUE WHEN NOT FOUND;
      PERFORM public.listing_find_refresh(v_id);
      v_done := v_done || v_id;
      v_seen := v_seen || v_item.queued_at;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      v_bad := v_bad || v_id;
      v_bad_at := v_bad_at || v_item.queued_at;
      RAISE WARNING 'find_refresh_run: the ad % was not refreshed (%)', v_id, SQLSTATE;
    END;
  END LOOP;
  -- the queue rows go after every ad's row is held (the lock order); an entry queued again since it was read stays
  DELETE FROM public.find_refresh_queue q USING unnest(v_done, v_seen) AS d(id, seen)
   WHERE q.listing_id = d.id AND q.queued_at <= d.seen;
  -- an ad that failed goes to the back of the queue, so the queue's head is never held by ads that fail; an entry another
  -- writer holds this moment is being queued anew by that writer and is left to it
  UPDATE public.find_refresh_queue q SET queued_at = clock_timestamp()
   WHERE q.listing_id IN (
           SELECT w.listing_id
             FROM public.find_refresh_queue w
             JOIN unnest(v_bad, v_bad_at) AS d(id, seen) ON d.id = w.listing_id AND w.queued_at <= d.seen
              FOR UPDATE OF w SKIP LOCKED);
  RETURN jsonb_build_object('done', cardinality(v_done), 'failed', v_failed);
END $fn$;
COMMENT ON FUNCTION public.find_refresh_run(uuid[]) IS 'Cursor stage 5 (contract 1; lane C5J, INC-1760), core of job find-refresh: refreshes up to 2000 queued ads, each in its own block; an ad that fails keeps nothing and goes to the back of the queue; answers {done, failed}.';
REVOKE ALL ON FUNCTION public.find_refresh_run(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_refresh_run(uuid[]) TO service_role;

-- ------------------------------------------------------------ 2. the rates' job
CREATE OR REPLACE FUNCTION public.fx_apply(p_only text[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_move     constant numeric := 0.005;
  v_item     record;
  v_moved    text[] := '{}';
  v_queued   integer := 0;
  v_failed   integer := 0;
BEGIN
  FOR v_item IN
    SELECT c.code, public.fx_rate(c.code) AS rate, a.per_usd AS applied
      FROM public.currencies c
      LEFT JOIN public.fx_applied a ON a.currency = c.code
     WHERE c.code <> public.fx_reference()
       AND (p_only IS NULL OR c.code::text = ANY (p_only))
     ORDER BY c.code
  LOOP
    -- each currency in its own block (INC-1760): one whose write fails keeps its applied rate, is counted, and the next
    -- is still applied
    BEGIN
      IF v_item.rate IS NULL THEN
        -- the rate is gone: nothing may compare with it any more
        CONTINUE WHEN v_item.applied IS NULL;
        DELETE FROM public.fx_applied WHERE currency = v_item.code;
      ELSE
        CONTINUE WHEN v_item.applied IS NOT NULL AND abs(v_item.rate - v_item.applied) / v_item.applied < c_move;
        INSERT INTO public.fx_applied (currency, per_usd, applied_at)
        VALUES (v_item.code, v_item.rate, now())
        ON CONFLICT (currency) DO UPDATE SET per_usd = EXCLUDED.per_usd, applied_at = EXCLUDED.applied_at;
      END IF;
      v_moved := v_moved || v_item.code::text;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'fx_apply: the rate of % was not applied (%)', v_item.code, SQLSTATE;
    END;
  END LOOP;
  IF cardinality(v_moved) > 0 THEN
    -- every ad a visitor may see that is priced in a moved currency; a queued one is queued anew, so the drain that
    -- reads the older entry does not drop this move
    INSERT INTO public.find_refresh_queue (listing_id)
    SELECT l.id
      FROM public.feed_index f
      JOIN public.listings l ON l.id = f.listing_id
     WHERE f.category_key = '00000000-0000-0000-0000-000000000000'::uuid
       AND f.place_key = '00000000-0000-0000-0000-000000000000'::uuid
       AND l.price_currency::text = ANY (v_moved)
    ON CONFLICT (listing_id) DO UPDATE SET queued_at = clock_timestamp();
    GET DIAGNOSTICS v_queued = ROW_COUNT;
  END IF;
  RETURN jsonb_build_object('currencies', to_jsonb(v_moved), 'queued', v_queued, 'failed', v_failed);
END
$fn$;
COMMENT ON FUNCTION public.fx_apply(text[]) IS 'Cursor stage 5 (contract 1; lane C5J, INC-1760), core of job fx-apply: applies every rate that moved 0.5% or more (or is new, or gone), each currency in its own block, and queues the currency''s visible ads; answers {currencies, queued, failed}. p_only limits the currencies.';
REVOKE ALL ON FUNCTION public.fx_apply(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fx_apply(text[]) TO service_role;

-- >>> BEGIN PROOF cursor-s5-g-file-1
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_u      uuid := gen_random_uuid();
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_cur2   character(3) := 'XXA';
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_reach  text;
  v_cat    uuid;
  v_one    uuid := gen_random_uuid();
  v_bad    uuid := gen_random_uuid();
  v_two    uuid := gen_random_uuid();
  v_src    text;
  v_trap   text;
  v_t0     timestamptz;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a) the two bodies are the ones this file declares, the queue's job answers jsonb, and no browser role may run either
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) || ':' || pg_get_function_result(p.oid) FROM pg_proc p WHERE p.oid = to_regprocedure('public.find_refresh_run(uuid[])'))
     IS DISTINCT FROM '4fbea13e09f7cea3eb1444560cef1f54:jsonb' THEN
    RAISE EXCEPTION 'cursor-s5-g file 1 proof (a): find_refresh_run is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.fx_apply(text[])'))
     IS DISTINCT FROM '6cbd9f3cb246082a381b5cd08e367ea7' THEN
    RAISE EXCEPTION 'cursor-s5-g file 1 proof (a): fx_apply is not the body this file declares';
  END IF;
  IF has_function_privilege('anon', 'public.find_refresh_run(uuid[])', 'EXECUTE') OR has_function_privilege('authenticated', 'public.find_refresh_run(uuid[])', 'EXECUTE')
     OR has_function_privilege('anon', 'public.fx_apply(text[])', 'EXECUTE') OR has_function_privilege('authenticated', 'public.fx_apply(text[])', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.find_refresh_run(uuid[])', 'EXECUTE') OR NOT has_function_privilege('service_role', 'public.fx_apply(text[])', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s5-g file 1 proof (a): the grants of the two jobs are not the service''s alone';
  END IF;

  BEGIN
    -- the scratch scene: a market with two scratch currencies and three live ads of one owner
    v_tag := 'e2e-mig-s5g1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_trap := 'e2e_mig_s5g1_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_cur2)) THEN
      RAISE EXCEPTION 'cursor-s5-g file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES (v_cur, v_tag, 2, 901), (v_cur2, v_tag || ' two', 2, 902);
    INSERT INTO public.countries (code, name_en, is_active, currency_code) VALUES (v_code, v_tag, true, v_cur);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-g file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_reach := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_reach, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_reach);
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT x.id, v_u, v_cat, v_city, v_tag || x.word, 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 1000, x.cur
      FROM (VALUES (v_one, ' one', v_cur), (v_bad, ' bad', v_cur), (v_two, ' two', v_cur2)) AS x(id, word, cur);

    -- (b) the queue's job: the ad at the queue's head fails after its work; the other two are still refreshed and leave
    --     the queue, the failed one keeps nothing of its refresh and goes to the back, and the answer counts it
    DELETE FROM public.listing_search s WHERE s.listing_id IN (v_one, v_bad);
    DELETE FROM public.find_refresh_queue q WHERE q.listing_id IN (v_one, v_bad, v_two);
    INSERT INTO public.find_refresh_queue (listing_id, queued_at)
    VALUES (v_bad, now() - interval '3 minutes'), (v_one, now() - interval '2 minutes'), (v_two, now() - interval '1 minute');
    SELECT p.prosrc INTO STRICT v_src FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_find_refresh(uuid)');
    IF (length(v_src) - length(replace(v_src, 'RETURN v_n;', ''))) / length('RETURN v_n;') <> 1 THEN
      RAISE EXCEPTION 'cursor-s5-g file 1 proof (b): the refresh of one ad has not its one last line';
    END IF;
    EXECUTE format('CREATE OR REPLACE FUNCTION %s(p_listing_id uuid) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''public'' AS %L',
                   'public.listing_find_refresh',
                   replace(v_src, 'RETURN v_n;', format('IF p_listing_id = %L::uuid THEN RAISE EXCEPTION ''e2e-mig planted failure''; END IF; RETURN v_n;', v_bad)));
    v_t0 := clock_timestamp();
    v_ans := public.find_refresh_run(ARRAY[v_one, v_bad, v_two]);
    v_got := concat_ws(',',
      (SELECT string_agg(CASE q.listing_id WHEN v_bad THEN 'bad' WHEN v_one THEN 'one' ELSE 'two' END, '+') FROM public.find_refresh_queue q WHERE q.listing_id IN (v_one, v_bad, v_two)),
      (SELECT (q.queued_at >= v_t0)::text FROM public.find_refresh_queue q WHERE q.listing_id = v_bad),
      (SELECT count(*) FROM public.listing_search s WHERE s.listing_id = v_one),
      (SELECT count(*) FROM public.listing_search s WHERE s.listing_id = v_bad));
    IF v_ans IS DISTINCT FROM jsonb_build_object('done', 2, 'failed', 1) OR v_got IS DISTINCT FROM 'bad,true,1,0' THEN
      RAISE EXCEPTION 'cursor-s5-g file 1 proof (b): the run answered %, then %', v_ans, v_got;
    END IF;
    -- an entry queued again since it was read is not moved, and a run with nothing to do answers zeros
    v_ans := public.find_refresh_run(ARRAY[v_one, v_two]);
    IF v_ans IS DISTINCT FROM jsonb_build_object('done', 0, 'failed', 0) THEN
      RAISE EXCEPTION 'cursor-s5-g file 1 proof (b): an empty run answered %', v_ans;
    END IF;

    -- (c) the rates' job: the write of one currency is refused; the other is applied and its two ads are queued, the refused
    --     one has no applied rate, its ad is not queued, and the answer counts it
    DELETE FROM public.find_refresh_queue q WHERE q.listing_id IN (v_one, v_bad, v_two);
    v_ans := public.fx_store(current_date, jsonb_build_object(v_cur, 100, v_cur2, 50));
    IF v_ans IS DISTINCT FROM '{"stored": 2, "suspect": []}'::jsonb THEN
      RAISE EXCEPTION 'cursor-s5-g file 1 proof (c): the scratch day answered %', v_ans;
    END IF;
    EXECUTE format('CREATE FUNCTION public.%I() RETURNS trigger LANGUAGE plpgsql AS $t$ BEGIN RAISE EXCEPTION ''e2e-mig planted failure''; END $t$', v_trap);
    EXECUTE format('CREATE TRIGGER %I BEFORE INSERT ON public.fx_applied FOR EACH ROW WHEN (NEW.currency = %L) EXECUTE FUNCTION public.%I()', v_trap, v_cur2, v_trap);
    v_ans := public.fx_apply(ARRAY[v_cur::text, v_cur2::text]);
    v_got := concat_ws(',',
      (SELECT string_agg(a.currency::text || ':' || a.per_usd::text, '+' ORDER BY a.currency) FROM public.fx_applied a WHERE a.currency IN (v_cur, v_cur2)),
      (SELECT string_agg(CASE q.listing_id WHEN v_bad THEN 'bad' WHEN v_one THEN 'one' ELSE 'two' END, '+' ORDER BY CASE q.listing_id WHEN v_bad THEN 'bad' WHEN v_one THEN 'one' ELSE 'two' END) FROM public.find_refresh_queue q WHERE q.listing_id IN (v_one, v_bad, v_two)));
    IF v_ans IS DISTINCT FROM jsonb_build_object('currencies', jsonb_build_array(v_cur::text), 'queued', 2, 'failed', 1) OR v_got IS DISTINCT FROM 'XTS:100,bad+one' THEN
      RAISE EXCEPTION 'cursor-s5-g file 1 proof (c): the apply answered %, then %', v_ans, v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-g-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-g-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5g1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code IN (v_cur, v_cur2)) OR EXISTS (SELECT 1 FROM public.find_refresh_queue q WHERE q.listing_id IN (v_one, v_bad, v_two))
     OR EXISTS (SELECT 1 FROM public.fx_applied a WHERE a.currency IN (v_cur, v_cur2)) THEN
    RAISE EXCEPTION 'cursor-s5-g file 1 proof: a scratch row survived the rollback';
  END IF;
  -- the two stand-ins went with the rollback
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.listing_find_refresh(uuid)')) IS DISTINCT FROM 'c50bd5c99357291be259fcfec9a89095'
     OR EXISTS (SELECT 1 FROM pg_trigger g WHERE g.tgrelid = 'public.fx_applied'::regclass AND g.tgname LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname LIKE 'e2e_mig_s5g1_%') THEN
    RAISE EXCEPTION 'cursor-s5-g file 1 proof: a stand-in survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-g-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261230200000') ON CONFLICT DO NOTHING;
