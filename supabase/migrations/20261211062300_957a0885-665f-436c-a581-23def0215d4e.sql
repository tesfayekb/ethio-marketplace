-- Cursor stage 2, b8, file 3 of 5 — A JOB FOR EVERY ADVERTISED LANGUAGE WHEN AN AD BECOMES LIVE (brief docs/governance/briefs/cursor-stage2-b8.md,
-- Part C; design docs/governance/briefs/cursor-stage2-b8-design.md, section 3.2).
--   0. ad_translation_language(uuid) → text (service role only): the ONE read of the language an ad is written in — the newest verdict that
--      named one (screening_verdicts.language, newest by created_at, never a NULL); NULL when none did. The enqueue and the claim (file 4) ask it.
--   1. ad_translation_enqueue(uuid) → integer (service role only): the ad's target languages are every language with enabled_public AND ai_approval,
--      less the language that read gives the ad. For each
--      target the job row is upserted to queued: no tries, no failure, no codes, run_after now, no token, no lease. It answers the number of rows
--      written (a gone ad writes none). ai_approval is READ here, never taken or shut: the approval is bound to the console's task versions, and the
--      ad task's own stamp must never close a language's switch.
--   2. the trigger ad_translation_entry, an AFTER UPDATE OF status trigger on listings, for a row that ENTERS the live states (active, reduced) from
--      any other: the jobs are born in the transaction of the move, whichever function moved the ad. A trigger function (ad_translation_listing_entry)
--      calls the enqueue, because a trigger function answers trigger and the enqueue answers a number. An edit sends a live ad back through
--      screening and it enters live again, so the same trigger covers it.
-- Lock order of the transaction (DEC-566): the ad's row (the move's own update holds it), then the job's row. Chained after file 2 (the mark
-- 20261211090100). Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. K4: the proof's scratch codes (XZ, XTS and
-- the languages that begin with q) are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211090100') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 3: the mark 20261211090100 (file 2 of this task) must be applied first';
  END IF;
  IF to_regclass('public.ad_translation_jobs') IS NULL OR to_regprocedure('public.ad_translation_fingerprint(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 3: the job table and the fingerprint (file 1 of this task) must exist';
  END IF;
  IF to_regprocedure('public.ad_translation_enqueue(uuid)') IS NOT NULL OR to_regprocedure('public.ad_translation_listing_entry()') IS NOT NULL
     OR to_regprocedure('public.ad_translation_language(uuid)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'ad_translation_entry') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 3: the enqueue, its trigger function or its trigger already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the ad's own language, and the enqueue
-- ONE function reads the language an ad is written in (the enqueue and the claim both ask it): the newest verdict that named one; NULL when none did
CREATE FUNCTION public.ad_translation_language(p_listing uuid)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT v.language
    FROM public.screening_verdicts v
   WHERE v.listing_id = p_listing AND v.language IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC
   LIMIT 1
$function$;
COMMENT ON FUNCTION public.ad_translation_language(uuid) IS
  'Cursor stage 2 b8: the language the newest verdict that named one gave the ad; NULL when none did. Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_language(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_language(uuid) TO service_role;

CREATE FUNCTION public.ad_translation_enqueue(p_listing uuid)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_source  text := public.ad_translation_language(p_listing);
  v_written integer;
BEGIN
  INSERT INTO public.ad_translation_jobs (listing_id, language, state, tries, last_failure, last_codes, run_after, claim_token, claimed_at, lease_until)
  SELECT l.id, g.code, 'queued', 0, NULL, NULL, now(), NULL, NULL, NULL
    FROM public.listings l
   CROSS JOIN public.languages g
   WHERE l.id = p_listing AND g.enabled_public AND g.ai_approval AND g.code IS DISTINCT FROM v_source
  ON CONFLICT (listing_id, language) DO UPDATE
     SET state = 'queued', tries = 0, last_failure = NULL, last_codes = NULL, run_after = now(),
         claim_token = NULL, claimed_at = NULL, lease_until = NULL;
  GET DIAGNOSTICS v_written = ROW_COUNT;
  RETURN v_written;
END
$function$;
COMMENT ON FUNCTION public.ad_translation_enqueue(uuid) IS
  'Cursor stage 2 b8: queues the ad''s translation into every language that is public with AI approval, less the ad''s own language; answers the rows written. Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_enqueue(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_enqueue(uuid) TO service_role;

-- ------------------------------------------------------------ 2. the entry into the live states
CREATE FUNCTION public.ad_translation_listing_entry()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  PERFORM public.ad_translation_enqueue(NEW.id);
  RETURN NULL;
END
$trigger$;
REVOKE ALL ON FUNCTION public.ad_translation_listing_entry() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER ad_translation_entry AFTER UPDATE OF status ON public.listings
  FOR EACH ROW WHEN (NEW.status IN ('active', 'reduced') AND OLD.status NOT IN ('active', 'reduced'))
  EXECUTE FUNCTION public.ad_translation_listing_entry();

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the functions are the service role's alone (the trigger function is nobody's to call), flags as declared, the bodies the ones this file
--       declares; the trigger is an AFTER row trigger on update of the status column alone, with its WHEN.
--   (b) an ad that moves into active gets one queued job for each scratch language that is public with AI approval, less the language its newest
--       named verdict gave it (an older verdict's language and a newer verdict with no language change nothing), and none for a language with no
--       approval or one that is not public; an ad with no verdict gets a job for every approved public language.
--   (c) the entry: a draft and a move into review make none; a move into reduced makes them; a move between live states and a restated status touch
--       nothing; a second entry resets the job in place (state, tries, failure, token, lease); an ad inserted live has none (the trigger is for a
--       move); the enqueue answers the rows it wrote, a gone ad writes none; the approval of every scratch language is as it was.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: scratch codes no market or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  -- the scratch languages: a target, the ad's own, one with no approval, one approved and not public
  v_t1      text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_t2      text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_t3      text := 'q' || translate(substr(v_hex, 17, 7), '0123456789', 'ghijklmnop');
  v_t4      text := 'q' || translate(substr(v_hex, 25, 7), '0123456789', 'ghijklmnop');
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_ad1     uuid := gen_random_uuid();
  v_ad2     uuid := gen_random_uuid();
  v_ad3     uuid := gen_random_uuid();
  v_fn      text;
  v_fns     text[] := ARRAY['public.ad_translation_language(uuid)', 'public.ad_translation_enqueue(uuid)', 'public.ad_translation_listing_entry()'];
  v_md5s    text[] := ARRAY['597b5e2f1fa8add18173bec9e723f4d1', '1b02fcf9ab2d7207ad133d5f8456e255', '462f04a40cc17721ca1a19e20e2e090f'];
  v_i       integer;
  v_n       bigint;
  v_want    bigint;
  v_got     text;
  v_msg     text;
BEGIN
  -- (a) the catalog
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR (v_i < 3) IS DISTINCT FROM has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = CASE v_i WHEN 1 THEN 's' ELSE 'v' END AND p.proconfig::text = '{search_path=public}'
                   AND l.lanname = CASE v_i WHEN 1 THEN 'sql' ELSE 'plpgsql' END
              FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t
                  WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'ad_translation_entry' AND t.tgenabled = 'O' AND NOT t.tgisinternal
                    AND (t.tgtype & 1) = 1 AND (t.tgtype & 2) = 0 AND (t.tgtype & 4) = 0 AND (t.tgtype & 8) = 0 AND (t.tgtype & 16) = 16
                    AND t.tgqual IS NOT NULL
                    AND t.tgfoid = 'public.ad_translation_listing_entry()'::regprocedure
                    AND (SELECT array_agg(a.attname::text) FROM unnest(t.tgattr) k JOIN pg_attribute a ON a.attrelid = t.tgrelid AND a.attnum = k) = ARRAY['status']) THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (a): the entry trigger is not an AFTER row trigger on update of the status column alone, with its WHEN';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b8f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2, v_t3, v_t4)) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof: the scratch market has no anchor'; END IF;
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
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the scratch languages: three are public, the first two and the fourth carry the approval, the fourth is not public
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_t1, v_tag || ' one', v_tag || ' one', false, true), (v_t2, v_tag || ' two', v_tag || ' two', false, true),
           (v_t3, v_tag || ' three', v_tag || ' three', false, true), (v_t4, v_tag || ' four', v_tag || ' four', false, false);
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["scratch"]'::jsonb WHERE code IN (v_t1, v_t2, v_t4);

    -- (b) three ads: the first with three verdicts, the second with none, the third inserted live
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad1, v_seller, v_cat, v_city, v_tag || ' one', 'scratch description of the first ad', v_code, 'draft', 'fixed', 100, v_cur),
           (v_ad2, v_seller, v_cat, v_city, v_tag || ' two', 'scratch description of the second ad', v_code, 'draft', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad1, v_city, 1), (v_ad2, v_city, 1);
    IF EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id IN (v_ad1, v_ad2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): a draft made a job';
    END IF;
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad1;
    IF EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id = v_ad1) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): a move into review made a job';
    END IF;
    -- an older verdict that named the first target, the verdict that named the second (the newest to name one), a newest verdict naming none
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at, language)
    VALUES ('listing', v_ad1, v_ad1, 'first', repeat('a', 64), 0.1, 'pass', 'scratch-model', 'scratch-rules', now() - interval '2 hours', v_t1),
           ('listing', v_ad1, v_ad1, 'first', repeat('b', 64), 0.1, 'pass', 'scratch-model', 'scratch-rules', now() - interval '1 hour', v_t2);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
    VALUES ('listing', v_ad1, v_ad1, 'first', repeat('c', 64), 0.1, 'pass', 'scratch-model', 'scratch-rules', now());
    IF public.ad_translation_language(v_ad1) IS DISTINCT FROM v_t2 OR public.ad_translation_language(v_ad2) IS NOT NULL
       OR public.ad_translation_language(gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): the ad''s language is not the newest one a verdict named, or an ad with none is not NULL';
    END IF;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad1;
    IF (SELECT array_agg(j.language ORDER BY j.language) FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad1 AND j.language IN (v_t1, v_t2, v_t3, v_t4))
         IS DISTINCT FROM ARRAY[v_t1] THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): the scratch jobs of an ad named in the second language are not the first alone';
    END IF;
    IF EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad1
                  AND NOT (j.state = 'queued' AND j.tries = 0 AND j.last_failure IS NULL AND j.last_codes IS NULL AND j.claim_token IS NULL
                           AND j.claimed_at IS NULL AND j.lease_until IS NULL AND j.run_after <= now())) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): a job is not born queued, with no tries, no token and no lease';
    END IF;
    -- an ad with no verdict is written to every approved public language
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad2;
    UPDATE public.listings SET status = 'reduced' WHERE id = v_ad2;
    IF (SELECT array_agg(j.language ORDER BY j.language) FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad2 AND j.language IN (v_t1, v_t2, v_t3, v_t4))
         IS DISTINCT FROM (SELECT array_agg(c ORDER BY c) FROM unnest(ARRAY[v_t1, v_t2]) c) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): an ad with no verdict did not get a job for each scratch language that is public with approval';
    END IF;
    -- every job of an ad is a language that is public with approval, and the count is the rows the enqueue answers for the same ad
    SELECT count(*) INTO v_n FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad2;
    SELECT count(*) INTO v_want FROM public.languages g WHERE g.enabled_public AND g.ai_approval;
    IF v_n <> v_want OR public.ad_translation_enqueue(v_ad2) <> v_want THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): the jobs (%) or the answer of the enqueue are not the % languages public with approval', v_n, v_want;
    END IF;
    SELECT count(*) INTO v_want FROM public.languages g WHERE g.enabled_public AND g.ai_approval AND g.code <> v_t2;
    IF public.ad_translation_enqueue(v_ad1) <> v_want THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): the enqueue of the ad with a named language did not answer the rows it wrote (%)', v_want;
    END IF;
    IF public.ad_translation_enqueue(gen_random_uuid()) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (b): the enqueue of an ad that is gone wrote a row';
    END IF;

    -- (c) the entry
    -- a second entry resets the job in place: a job that failed, was claimed and held a token goes back to queued, clean
    UPDATE public.ad_translation_jobs
       SET state = 'claimed', tries = 2, last_failure = 'timeout', last_codes = '["x"]'::jsonb, run_after = now() + interval '1 day',
           claim_token = gen_random_uuid(), claimed_at = now(), lease_until = now() + interval '5 minutes'
     WHERE listing_id = v_ad1 AND language = v_t1;
    -- a move between the live states and an update that restates the status touch nothing
    UPDATE public.listings SET status = 'reduced' WHERE id = v_ad1;
    UPDATE public.listings SET status = 'reduced', title = v_tag || ' one edited' WHERE id = v_ad1;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad1;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j
                    WHERE j.listing_id = v_ad1 AND j.language = v_t1 AND j.state = 'claimed' AND j.tries = 2 AND j.last_failure = 'timeout'
                      AND j.claim_token IS NOT NULL AND j.lease_until IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): a move between live states, or a restated status, touched the job';
    END IF;
    -- the ad leaves live and enters again (an edit goes through review)
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad1;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad1 AND j.language = v_t1 AND j.state = 'claimed' AND j.tries = 2) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): leaving the live states touched the job';
    END IF;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad1;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j
                    WHERE j.listing_id = v_ad1 AND j.language = v_t1 AND j.state = 'queued' AND j.tries = 0 AND j.last_failure IS NULL AND j.last_codes IS NULL
                      AND j.claim_token IS NULL AND j.claimed_at IS NULL AND j.lease_until IS NULL AND j.run_after <= now()) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): the second entry did not put the job back to queued, clean';
    END IF;
    IF (SELECT count(*) FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad1 AND j.language = v_t1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): the second entry made a second job for one language';
    END IF;
    -- an ad inserted live has no job: the trigger is for a move
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_ad3, v_seller, v_cat, v_city, v_tag || ' three', 'scratch description of the third ad', v_code, 'active', 'fixed', 100, v_cur);
    IF EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id = v_ad3) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): an ad inserted live made a job';
    END IF;
    -- the enqueue reads the approval and leaves it as it was
    IF (SELECT string_agg(g.code || ':' || g.ai_approval::text || ':' || coalesce(g.ai_approval_tasks::text, '-'), ',' ORDER BY g.code)
          FROM public.languages g WHERE g.code IN (v_t1, v_t2, v_t3, v_t4))
       IS DISTINCT FROM (SELECT string_agg(c || ':' || (c IN (v_t1, v_t2, v_t4))::text || ':' || CASE WHEN c IN (v_t1, v_t2, v_t4) THEN '["scratch"]' ELSE '-' END, ',' ORDER BY c)
                           FROM unnest(ARRAY[v_t1, v_t2, v_t3, v_t4]) c) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof (c): the enqueue changed a language''s approval';
    END IF;

    RAISE EXCEPTION 'stage2-b8-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b8-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b8f3-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2, v_t3, v_t4))
     OR EXISTS (SELECT 1 FROM public.listings WHERE id IN (v_ad1, v_ad2, v_ad3))
     OR EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id IN (v_ad1, v_ad2, v_ad3))
     OR (SELECT t.tgenabled FROM pg_trigger t WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'ad_translation_entry') <> 'O' THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 3 proof: the rollback left a scratch row or the trigger disabled';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211090200') ON CONFLICT DO NOTHING;
