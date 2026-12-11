-- Cursor stage 2, b8, file 4 of 5 — THE TWO DOORS OF THE AD TRANSLATION'S WORKER: THE CLAIM AND THE RECORD (brief
-- docs/governance/briefs/cursor-stage2-b8.md, Part C; design docs/governance/briefs/cursor-stage2-b8-design.md, section 3.3). Both are for the
-- service role alone and carry the door shell (DEC-333): a refusal is door_refuse, the handler answers it through door_refused.
--   1. ad_translation_claim(p_limit integer) → jsonb (a bare array of at most p_limit objects): p_limit from 1 to 20, else badValue:limit. Due jobs
--      (queued with run_after reached, or claimed with the lease over) in run_after order, the first 200 at most. For each, in order, until p_limit
--      are claimed: the ad's row FOR UPDATE SKIP LOCKED, then the job's row FOR UPDATE SKIP LOCKED (the lock order of DEC-566; a row either door
--      holds is another's, skipped). The job closes stale when the ad is not live (status not active or reduced, or deleted) or the target is no
--      longer public with AI approval; it closes done when the ad's translation into the target already has the present fingerprint; else it is
--      claimed with a new token and a lease of five minutes, and one object joins the answer: job, claim, listing, target, source_language (the ad's
--      language, NULL when no verdict named one), fingerprint (the present one), texts (the source), previous (the target's existing row as
--      sources, title, description, answers; null when none) and kit (translation_kit_core of the target, its terms emptied unless the ad is written
--      in the base language: the term list is base-language words).
--   2. ad_translation_record(p_job, p_claim, p_fingerprint, p_outcome, p_title, p_description, p_answers, p_sources, p_failure, p_codes) → jsonb:
--      the ad's row FOR UPDATE, then the job's. Refusals, in this order: staleJob (the job is not claimed under p_claim, or its lease is over),
--      badValue:outcome (not translated, same or failed), badValue:failure (a failed outcome without a failure of the closed list), badValue:codes
--      (codes that are not an array of at most twenty strings), badValue:texts (a translated outcome without a title, without a description when
--      the ad has one, without objects of texts for the answers and the sources), stale (the ad is not live, or its present fingerprint is not
--      p_fingerprint: the job closes stale, which the refusal rolled back and the handler writes again). On success {"ok": true}: translated writes
--      the ad's translation into the target (fingerprint, texts, sources, checked) and closes the job done; same deletes that row and closes the job
--      same; failed counts a try and, at the third, closes the job failed, else queues it again after tries times two minutes.
-- Chained after file 3 (the mark 20261211090200). Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. K4: the
-- proof's scratch codes (XZ, XTS and the languages that begin with q) are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261211090200') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 4: the mark 20261211090200 (file 3 of this task) must be applied first';
  END IF;
  IF to_regprocedure('public.ad_translation_enqueue(uuid)') IS NULL OR to_regprocedure('public.ad_translation_language(uuid)') IS NULL
     OR to_regprocedure('public.translation_kit_core(text,text[])') IS NULL OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 4: the enqueue, the ad''s language, the kit core or the door shell is missing';
  END IF;
  IF to_regprocedure('public.ad_translation_claim(integer)') IS NOT NULL
     OR to_regprocedure('public.ad_translation_record(uuid,uuid,text,text,text,text,jsonb,jsonb,text,jsonb)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 4: the claim or the record door already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the claim
CREATE FUNCTION public.ad_translation_claim(p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_cand     record;
  v_ad       public.listings%ROWTYPE;
  v_job      public.ad_translation_jobs%ROWTYPE;
  v_prev     public.listing_translations%ROWTYPE;
  v_has_prev boolean;
  v_fp       text;
  v_token    uuid;
  v_language text;
  v_kit      jsonb;
  v_out      jsonb := '[]'::jsonb;
  v_claimed  integer := 0;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  FOR v_cand IN
    SELECT j.listing_id, j.language
      FROM public.ad_translation_jobs j
     WHERE (j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now())
     ORDER BY j.run_after, j.listing_id, j.language
     LIMIT 200
  LOOP
    EXIT WHEN v_claimed >= p_limit;
    -- the lock order: the ad's row, then the job's row; a row that is locked is another door's, and the job waits a round
    SELECT * INTO v_ad FROM public.listings l WHERE l.id = v_cand.listing_id FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    SELECT * INTO v_job FROM public.ad_translation_jobs j
     WHERE j.listing_id = v_cand.listing_id AND j.language = v_cand.language
       AND ((j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now()))
       FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    -- an ad that is not live, or a language that is no longer public with approval: nothing to translate
    IF v_ad.status NOT IN ('active', 'reduced') OR v_ad.deleted_at IS NOT NULL
       OR NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = v_job.language AND g.enabled_public AND g.ai_approval) THEN
      UPDATE public.ad_translation_jobs j SET state = 'stale', claim_token = NULL, claimed_at = NULL, lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    v_fp := public.ad_translation_fingerprint(v_ad.id);
    SELECT * INTO v_prev FROM public.listing_translations t WHERE t.listing_id = v_ad.id AND t.language = v_job.language;
    v_has_prev := FOUND;
    -- a translation made from these very words stands: the job is done
    IF v_has_prev AND v_prev.fingerprint = v_fp THEN
      UPDATE public.ad_translation_jobs j SET state = 'done', claim_token = NULL, claimed_at = NULL, lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    v_token := gen_random_uuid();
    UPDATE public.ad_translation_jobs j
       SET state = 'claimed', claim_token = v_token, claimed_at = now(), lease_until = now() + interval '5 minutes'
     WHERE j.id = v_job.id;
    v_language := public.ad_translation_language(v_ad.id);
    v_kit := public.translation_kit_core(v_job.language, NULL);
    IF v_language IS DISTINCT FROM public.language_code('base') THEN
      v_kit := jsonb_set(v_kit, ARRAY['terms'], '[]'::jsonb);
    END IF;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'claim', v_token, 'listing', v_ad.id, 'target', v_job.language, 'source_language', v_language,
      'fingerprint', v_fp, 'texts', public.ad_translation_source(v_ad.id),
      'previous', CASE WHEN v_has_prev THEN jsonb_build_object('sources', v_prev.sources, 'title', v_prev.title,
                                                                'description', v_prev.description, 'answers', v_prev.answers) END,
      'kit', v_kit));
    v_claimed := v_claimed + 1;
  END LOOP;
  RETURN v_out;
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('ad_translation_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.ad_translation_claim(integer) IS
  'Cursor stage 2 b8: the ad translation worker''s claim — closes the jobs whose ad is not live or whose language is no longer public with approval, or whose translation stands, and claims up to p_limit others with a five minute lease, answering each with the ad''s words, the earlier translation and the language''s kit. Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_claim(integer) TO service_role;

-- ------------------------------------------------------------ 2. the record
CREATE FUNCTION public.ad_translation_record(p_job uuid, p_claim uuid, p_fingerprint text, p_outcome text, p_title text DEFAULT NULL,
                                             p_description text DEFAULT NULL, p_answers jsonb DEFAULT NULL, p_sources jsonb DEFAULT NULL,
                                             p_failure text DEFAULT NULL, p_codes jsonb DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_listing uuid;
  v_ad      public.listings%ROWTYPE;
  v_job     public.ad_translation_jobs%ROWTYPE;
  v_tries   integer;
  v_msg     text;
BEGIN
  -- the lock order: the ad's row, then the job's row (the ad is named by the job, read once without a lock)
  SELECT j.listing_id INTO v_listing FROM public.ad_translation_jobs j WHERE j.id = p_job;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  SELECT * INTO v_ad FROM public.listings l WHERE l.id = v_listing FOR UPDATE;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  SELECT * INTO v_job FROM public.ad_translation_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed' OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim
     OR v_job.lease_until IS NULL OR v_job.lease_until < now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF p_outcome IS NULL OR p_outcome NOT IN ('translated', 'same', 'failed') THEN
    PERFORM public.door_refuse('badValue', 'outcome');
  END IF;
  IF p_outcome = 'failed' THEN
    IF p_failure IS NULL OR p_failure NOT IN ('unavailable', 'timeout', 'unusableAnswer', 'providerBlocked', 'checks') THEN
      PERFORM public.door_refuse('badValue', 'failure');
    END IF;
    IF p_codes IS NOT NULL AND (CASE WHEN jsonb_typeof(p_codes) = 'array'
                                    THEN jsonb_array_length(p_codes) > 20
                                         OR EXISTS (SELECT 1 FROM jsonb_array_elements(p_codes) c WHERE jsonb_typeof(c) <> 'string')
                                    ELSE true END) THEN
      PERFORM public.door_refuse('badValue', 'codes');
    END IF;
  END IF;
  IF p_outcome = 'translated' THEN
    -- a title always; a description when the ad has one (an ad with none translates to none); the answers and the sources as objects of texts
    IF p_title IS NULL OR btrim(p_title) = ''
       OR (coalesce(btrim(v_ad.description), '') <> '' AND (p_description IS NULL OR btrim(p_description) = ''))
       OR (CASE WHEN jsonb_typeof(p_answers) = 'object'
               THEN EXISTS (SELECT 1 FROM jsonb_each(p_answers) e WHERE jsonb_typeof(e.value) <> 'string')
               ELSE true END)
       OR (CASE WHEN jsonb_typeof(p_sources) = 'object'
               THEN EXISTS (SELECT 1 FROM jsonb_each(p_sources) e WHERE jsonb_typeof(e.value) <> 'string')
               ELSE true END) THEN
      PERFORM public.door_refuse('badValue', 'texts');
    END IF;
  END IF;
  -- the ad moved on: the words that were translated are not its words, or it is not live
  IF v_ad.status NOT IN ('active', 'reduced') OR v_ad.deleted_at IS NOT NULL
     OR public.ad_translation_fingerprint(v_ad.id) IS DISTINCT FROM p_fingerprint THEN
    PERFORM public.door_refuse('stale');
  END IF;

  IF p_outcome = 'translated' THEN
    INSERT INTO public.listing_translations (listing_id, language, fingerprint, title, description, answers, sources, checked)
    VALUES (v_ad.id, v_job.language, p_fingerprint, p_title, coalesce(p_description, ''), p_answers, p_sources, true)
    ON CONFLICT (listing_id, language) DO UPDATE
       SET fingerprint = EXCLUDED.fingerprint, title = EXCLUDED.title, description = EXCLUDED.description, answers = EXCLUDED.answers,
           sources = EXCLUDED.sources, checked = true;
    UPDATE public.ad_translation_jobs j
       SET state = 'done', last_failure = NULL, last_codes = NULL, claim_token = NULL, claimed_at = NULL, lease_until = NULL
     WHERE j.id = v_job.id;
  ELSIF p_outcome = 'same' THEN
    DELETE FROM public.listing_translations t WHERE t.listing_id = v_ad.id AND t.language = v_job.language;
    UPDATE public.ad_translation_jobs j
       SET state = 'same', last_failure = NULL, last_codes = NULL, claim_token = NULL, claimed_at = NULL, lease_until = NULL
     WHERE j.id = v_job.id;
  ELSE
    v_tries := v_job.tries + 1;
    UPDATE public.ad_translation_jobs j
       SET tries = v_tries, last_failure = p_failure, last_codes = p_codes,
           state = CASE WHEN v_tries >= 3 THEN 'failed' ELSE 'queued' END,
           run_after = CASE WHEN v_tries >= 3 THEN j.run_after ELSE now() + v_tries * interval '2 minutes' END,
           claim_token = NULL, claimed_at = NULL, lease_until = NULL
     WHERE j.id = v_job.id;
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
  IF v_msg = 'stale' THEN
    -- the refusal rolled the body back; closing the job is the one write that stays (the ad's row first, then the job's)
    PERFORM 1 FROM public.listings l WHERE l.id = v_listing FOR UPDATE;
    UPDATE public.ad_translation_jobs j
       SET state = 'stale', claim_token = NULL, claimed_at = NULL, lease_until = NULL
     WHERE j.id = p_job AND j.state = 'claimed' AND j.claim_token = p_claim;
  END IF;
  RETURN public.door_refused('ad_translation_record', NULL, v_msg);
END
$function$;
COMMENT ON FUNCTION public.ad_translation_record(uuid, uuid, text, text, text, text, jsonb, jsonb, text, jsonb) IS
  'Cursor stage 2 b8: the ad translation worker''s record — stores one language''s translation with its fingerprint, field hashes and the checked mark, or deletes it (same), or counts a failed try (three close the job); refuses a stale claim, a bad outcome, failure, codes or texts, and an ad that moved on (closing the job stale). Service role only.';
REVOKE ALL ON FUNCTION public.ad_translation_record(uuid, uuid, text, text, text, text, jsonb, jsonb, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ad_translation_record(uuid, uuid, text, text, text, text, jsonb, jsonb, text, jsonb) TO service_role;

-- ------------------------------------------------------------ PROOF (scratch rows only, under a sentinel rollback)
--   (a) the two doors are the service role's alone, flags as declared, the bodies the ones this file declares; the browser roles read neither the
--       job table nor the translations.
--   (b) the claim's limit: 0, 21 and none refuse badValue:limit.
--   (c) the claim's answer, key by key: for an ad that is live, one object for each scratch language public with approval, with exactly the keys
--       job, claim, listing, target, source_language, fingerprint, texts, previous and kit, each the value it stands for; the job is claimed with
--       the token and a lease of five minutes; a second claim inside the lease answers nothing; a lease that is over lets the job be claimed again
--       under a new token; the kit's terms are empty for an ad with no named language and the language's own for an ad written in the base language.
--   (d) the record's refusals, each leaving the job as it was and writing no translation: staleJob for a job that is gone, a wrong token and a lease
--       that is over; badValue:outcome, badValue:failure, badValue:codes and eight kinds of badValue:texts.
--   (e) the record's successes: translated writes the row (fingerprint, the three texts, sources, checked) and closes the job done, and the same job
--       cannot be recorded twice; a record after the ad's title changed refuses stale and closes the job stale, writing nothing; same deletes the
--       row and closes the job same; three failed tries close the job failed, the first two queue it again after two and four minutes with the
--       failure and the codes kept.
--   (f) the claim closes: a job whose translation stands done, a job whose ad left the live states stale, a job whose language lost its approval
--       stale; a record for an ad that left the live states refuses stale; a translation that exists is answered as previous.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XTS: scratch codes no market or currency holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_t1      text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_t2      text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_seller  uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_key     text := 'e2e_mig_k_' || substr(v_hex, 17, 8);
  v_ad      uuid := gen_random_uuid();
  v_job1    uuid;
  v_job2    uuid;
  v_fns     text[] := ARRAY['public.ad_translation_claim(integer)', 'public.ad_translation_record(uuid,uuid,text,text,text,text,jsonb,jsonb,text,jsonb)'];
  v_md5s    text[] := ARRAY['5b34bcbc1ff42c74f499434c329ef604', '29dce9766a6808740bbbad2ac4b4e04b'];
  v_fn      text;
  v_i       integer;
  v_out     jsonb;
  v_ans     jsonb;
  v_one     jsonb;
  v_el      jsonb;
  v_c1      uuid;
  v_c2      uuid;
  v_c3      uuid;
  v_fp      text;
  v_fp_old  text;
  v_src     jsonb;
  v_row     public.listing_translations%ROWTYPE;
  v_jobrow  public.ad_translation_jobs%ROWTYPE;
  v_sql     text;
  v_expect  text;
  v_got     text;
  v_msg     text;
BEGIN
  -- (a) the catalog
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
              FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  IF has_table_privilege('anon', 'public.ad_translation_jobs', 'SELECT') OR has_table_privilege('authenticated', 'public.ad_translation_jobs', 'SELECT')
     OR has_table_privilege('anon', 'public.listing_translations', 'SELECT') OR has_table_privilege('authenticated', 'public.listing_translations', 'SELECT') THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (a): a browser role reads the job table or the translations';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b8f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2)) OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key = v_key AND name_en LIKE 'e2e-mig-%') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof: a scratch code already exists';
    END IF;

    -- the proof's own helpers (rolled back with the rest)
    -- what a door answered: 'ok' for a success, else the refusal's message
    CREATE FUNCTION pg_temp.s8_said(p_answer jsonb) RETURNS text LANGUAGE sql AS $said$
      SELECT CASE WHEN p_answer ->> 'ok' = 'true' THEN 'ok' ELSE coalesce(p_answer ->> 'message', 'no message') END
    $said$;
    REVOKE ALL ON FUNCTION pg_temp.s8_said(jsonb) FROM PUBLIC;
    -- no job of the table but the scratch ones may be claimed: whatever is queued is parked a month ahead, whatever lease is over is renewed
    CREATE FUNCTION pg_temp.s8_park() RETURNS void LANGUAGE plpgsql AS $park$
    BEGIN
      UPDATE public.ad_translation_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
      UPDATE public.ad_translation_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    END
    $park$;
    REVOKE ALL ON FUNCTION pg_temp.s8_park() FROM PUBLIC;
    -- a scratch job made due: queued, clean, run_after in the past
    CREATE FUNCTION pg_temp.s8_due(p_job uuid) RETURNS void LANGUAGE plpgsql AS $due$
    BEGIN
      UPDATE public.ad_translation_jobs SET state = 'queued', claim_token = NULL, claimed_at = NULL, lease_until = NULL, run_after = now() - interval '1 minute'
       WHERE id = p_job;
    END
    $due$;
    REVOKE ALL ON FUNCTION pg_temp.s8_due(uuid) FROM PUBLIC;
    -- the scratch job as it stands, as text (a refusal must leave it as it was)
    CREATE FUNCTION pg_temp.s8_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT j::text FROM public.ad_translation_jobs j WHERE j.id = p_job
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s8_snap(uuid) FROM PUBLIC;

    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_t1, v_tag || ' one', v_tag || ' one', false, true), (v_t2, v_tag || ' two', v_tag || ' two', false, true);
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["scratch"]'::jsonb WHERE code IN (v_t1, v_t2);
    INSERT INTO public.translation_terms (lang_code, kind, source, target) VALUES (v_t1, 'term', 'e-' || v_hex, 'own word');
    INSERT INTO public.attributes (attr_key, name_en, attr_type) VALUES (v_key, v_tag || ' text', 'text');

    -- (b) the limit
    FOREACH v_sql IN ARRAY ARRAY['0', '21', 'NULL', '-1'] LOOP
      EXECUTE 'SELECT public.ad_translation_claim(' || v_sql || '::integer)' INTO v_out;
      IF pg_temp.s8_said(v_out) IS DISTINCT FROM 'badValue:limit' THEN
        RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (b): the limit % answered %', v_sql, v_out;
      END IF;
    END LOOP;

    -- the scratch ad: written, answered in one typed text, moved into the live states (its jobs are born by the trigger)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                 price_currency, attributes)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' title', 'scratch description of the ad', v_code, 'draft', 'fixed', 100, v_cur,
            jsonb_build_object(v_key, 'alpha answer'));
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    SELECT j.id INTO v_job1 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_t1;
    SELECT j.id INTO v_job2 FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_t2;
    IF v_job1 IS NULL OR v_job2 IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof: the move into active made no job for a scratch language';
    END IF;
    PERFORM pg_temp.s8_park();
    PERFORM pg_temp.s8_due(v_job1);
    PERFORM pg_temp.s8_due(v_job2);
    v_fp := public.ad_translation_fingerprint(v_ad);
    v_src := public.ad_translation_source(v_ad);

    -- (c) the claim's answer, key by key (the ad names no language yet: the kit's terms are emptied)
    v_out := public.ad_translation_claim(20);
    IF jsonb_typeof(v_out) <> 'array' OR jsonb_array_length(v_out) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (c): the claim did not answer an array of the two scratch jobs: %', v_out;
    END IF;
    FOR v_el IN SELECT e FROM jsonb_array_elements(v_out) e LOOP
      IF (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_el) k) IS DISTINCT FROM 'claim,fingerprint,job,kit,listing,previous,source_language,target,texts'
         OR (v_el ->> 'listing') IS DISTINCT FROM v_ad::text OR (v_el ->> 'target') NOT IN (v_t1, v_t2)
         OR (v_el ->> 'fingerprint') IS DISTINCT FROM v_fp OR (v_el -> 'texts') IS DISTINCT FROM v_src
         OR jsonb_typeof(v_el -> 'previous') IS DISTINCT FROM 'null' OR jsonb_typeof(v_el -> 'source_language') IS DISTINCT FROM 'null'
         OR (v_el ->> 'job') IS DISTINCT FROM (SELECT j.id::text FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_el ->> 'target')
         OR (v_el ->> 'claim') IS DISTINCT FROM (SELECT j.claim_token::text FROM public.ad_translation_jobs j WHERE j.listing_id = v_ad AND j.language = v_el ->> 'target')
         OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_el -> 'kit') k) IS DISTINCT FROM 'examples,guide,keep,name_en,name_native,terms'
         OR (v_el -> 'kit' -> 'terms') IS DISTINCT FROM '[]'::jsonb
         OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_el -> 'texts') k) IS DISTINCT FROM 'answers,description,title' THEN
        RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (c): a claimed object is not as declared: %', v_el;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.ad_translation_jobs j
         WHERE j.listing_id = v_ad AND j.state = 'claimed' AND j.tries = 0 AND j.claim_token IS NOT NULL AND j.claimed_at = now()
           AND j.lease_until = now() + interval '5 minutes') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (c): the claimed jobs do not hold a token and a lease of five minutes';
    END IF;
    IF public.ad_translation_claim(20) IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (c): a second claim inside the lease answered a job';
    END IF;
    SELECT e INTO v_one FROM jsonb_array_elements(v_out) e WHERE e ->> 'target' = v_t1;
    v_c1 := (v_one ->> 'claim')::uuid;
    SELECT e INTO v_one FROM jsonb_array_elements(v_out) e WHERE e ->> 'target' = v_t2;
    v_c2 := (v_one ->> 'claim')::uuid;
    -- a lease that is over lets the job be claimed again, under a new token (the old holder is stale)
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job2;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job2::text OR (v_out -> 0 ->> 'claim') IS NOT DISTINCT FROM v_c2::text THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (c): a job whose lease was over was not claimed again under a new token: %', v_out;
    END IF;
    v_c3 := (v_out -> 0 ->> 'claim')::uuid;
    IF pg_temp.s8_said(public.ad_translation_record(v_job2, v_c2, v_fp, 'same')) IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (c): the old holder of a job claimed again was not refused staleJob';
    END IF;
    v_c2 := v_c3;

    -- (d) the record's refusals, the job as it was after each
    v_sql := pg_temp.s8_snap(v_job1);
    FOR v_expect, v_got IN SELECT * FROM (VALUES
        ('staleJob', 'a job that is gone'),
        ('staleJob', 'a wrong token'),
        ('badValue:outcome', 'an outcome that is not one'),
        ('badValue:outcome', 'no outcome'),
        ('badValue:failure', 'a failure outside the list'),
        ('badValue:failure', 'a failed try with no failure'),
        ('badValue:codes', 'codes that are an object'),
        ('badValue:codes', 'codes that are not strings'),
        ('badValue:codes', 'more than twenty codes'),
        ('badValue:texts', 'an empty title'),
        ('badValue:texts', 'no title'),
        ('badValue:texts', 'no description'),
        ('badValue:texts', 'no answers'),
        ('badValue:texts', 'answers that are an array'),
        ('badValue:texts', 'an answer that is a number'),
        ('badValue:texts', 'no sources'),
        ('badValue:texts', 'sources that are an array')) AS t(expect, what)
    LOOP
      v_msg := pg_temp.s8_said(CASE v_got
        WHEN 'a job that is gone' THEN public.ad_translation_record(gen_random_uuid(), v_c1, v_fp, 'same')
        WHEN 'a wrong token' THEN public.ad_translation_record(v_job1, gen_random_uuid(), v_fp, 'same')
        WHEN 'an outcome that is not one' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'maybe')
        WHEN 'no outcome' THEN public.ad_translation_record(v_job1, v_c1, v_fp, NULL)
        WHEN 'a failure outside the list' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'failed', p_failure => 'nonsense')
        WHEN 'a failed try with no failure' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'failed')
        WHEN 'codes that are an object' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'failed', p_failure => 'checks', p_codes => '{"a": 1}'::jsonb)
        WHEN 'codes that are not strings' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'failed', p_failure => 'checks', p_codes => '[1]'::jsonb)
        WHEN 'more than twenty codes' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'failed', p_failure => 'checks',
                                                                          p_codes => (SELECT jsonb_agg('c' || g) FROM generate_series(1, 21) g))
        WHEN 'an empty title' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', ' ', 'd', '{}'::jsonb, '{}'::jsonb)
        WHEN 'no title' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', NULL, 'd', '{}'::jsonb, '{}'::jsonb)
        WHEN 'no description' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 't', NULL, '{}'::jsonb, '{}'::jsonb)
        WHEN 'no answers' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 't', 'd', NULL, '{}'::jsonb)
        WHEN 'answers that are an array' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 't', 'd', '[]'::jsonb, '{}'::jsonb)
        WHEN 'an answer that is a number' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 't', 'd', '{"a": 1}'::jsonb, '{}'::jsonb)
        WHEN 'no sources' THEN public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 't', 'd', '{}'::jsonb, NULL)
        ELSE public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 't', 'd', '{}'::jsonb, '[]'::jsonb)
        END);
      IF v_msg IS DISTINCT FROM v_expect THEN
        RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (d): % answered % where % was expected', v_got, v_msg, v_expect;
      END IF;
    END LOOP;
    IF pg_temp.s8_snap(v_job1) IS DISTINCT FROM v_sql OR EXISTS (SELECT 1 FROM public.listing_translations WHERE listing_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (d): a refused record changed the job or wrote a translation';
    END IF;
    -- a lease that is over: the holder is stale, the job is left as it was
    UPDATE public.ad_translation_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job1;
    v_sql := pg_temp.s8_snap(v_job1);
    IF pg_temp.s8_said(public.ad_translation_record(v_job1, v_c1, v_fp, 'same')) IS DISTINCT FROM 'staleJob' OR pg_temp.s8_snap(v_job1) IS DISTINCT FROM v_sql THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (d): a record after the lease was not refused staleJob, or touched the job';
    END IF;
    UPDATE public.ad_translation_jobs SET lease_until = now() + interval '5 minutes' WHERE id = v_job1;

    -- (e) translated: the row, the job closed, the same job refused a second time
    IF public.ad_translation_record(v_job1, v_c1, v_fp, 'translated', 'tr title', 'tr description', jsonb_build_object(v_key, 'tr answer'),
                                    jsonb_build_object('title', 'h1', 'description', 'h2', 'answers.' || v_key, 'h3')) IS DISTINCT FROM '{"ok": true}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): translated did not answer {"ok": true}';
    END IF;
    SELECT * INTO v_row FROM public.listing_translations t WHERE t.listing_id = v_ad AND t.language = v_t1;
    IF NOT FOUND OR v_row.fingerprint <> v_fp OR v_row.title <> 'tr title' OR v_row.description <> 'tr description' OR NOT v_row.checked
       OR v_row.answers IS DISTINCT FROM jsonb_build_object(v_key, 'tr answer')
       OR v_row.sources IS DISTINCT FROM jsonb_build_object('title', 'h1', 'description', 'h2', 'answers.' || v_key, 'h3') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the translation written is not the one recorded';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job1 AND j.state = 'done' AND j.claim_token IS NULL AND j.claimed_at IS NULL
                      AND j.lease_until IS NULL AND j.last_failure IS NULL AND j.last_codes IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): translated did not close the job done and clean';
    END IF;
    IF pg_temp.s8_said(public.ad_translation_record(v_job1, v_c1, v_fp, 'same')) IS DISTINCT FROM 'staleJob' THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): a job recorded was recorded again';
    END IF;

    -- stale: the ad's title changed while the second job was out; the refusal closes the job and writes nothing
    v_fp_old := v_fp;
    UPDATE public.listings SET title = v_tag || ' title edited' WHERE id = v_ad;
    IF pg_temp.s8_said(public.ad_translation_record(v_job2, v_c2, v_fp_old, 'translated', 't', 'd', '{}'::jsonb, '{}'::jsonb)) IS DISTINCT FROM 'stale' THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): a record after the title changed was not refused stale';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job2 AND j.state = 'stale' AND j.claim_token IS NULL AND j.claimed_at IS NULL AND j.lease_until IS NULL)
       OR EXISTS (SELECT 1 FROM public.listing_translations t WHERE t.listing_id = v_ad AND t.language = v_t2) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the stale refusal did not close the job stale, or wrote a translation';
    END IF;
    v_fp := public.ad_translation_fingerprint(v_ad);
    IF v_fp = v_fp_old THEN RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the new title left the fingerprint'; END IF;

    -- (f) the earlier translation is answered as previous; the ad is now written in the base language, so the language's own terms are kept
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at, language)
    VALUES ('listing', v_ad, v_ad, 'first', repeat('d', 64), 0.1, 'pass', 'scratch-model', 'scratch-rules', now(), public.language_code('base'));
    PERFORM pg_temp.s8_due(v_job1);
    PERFORM pg_temp.s8_due(v_job2);
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): the claim after the edit did not answer the two scratch jobs: %', v_out;
    END IF;
    SELECT e INTO v_one FROM jsonb_array_elements(v_out) e WHERE e ->> 'target' = v_t1;
    IF (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_one -> 'previous') k) IS DISTINCT FROM 'answers,description,sources,title'
       OR v_one -> 'previous' ->> 'title' IS DISTINCT FROM 'tr title' OR v_one -> 'previous' ->> 'description' IS DISTINCT FROM 'tr description'
       OR v_one -> 'previous' -> 'answers' IS DISTINCT FROM jsonb_build_object(v_key, 'tr answer')
       OR v_one -> 'previous' -> 'sources' IS DISTINCT FROM jsonb_build_object('title', 'h1', 'description', 'h2', 'answers.' || v_key, 'h3')
       OR v_one ->> 'source_language' IS DISTINCT FROM public.language_code('base') OR v_one ->> 'fingerprint' IS DISTINCT FROM v_fp
       OR jsonb_array_length(v_one -> 'kit' -> 'terms') <> 1 OR v_one -> 'kit' -> 'terms' -> 0 ->> 'source' IS DISTINCT FROM 'e-' || v_hex
       OR v_one -> 'kit' -> 'terms' -> 0 ->> 'target' IS DISTINCT FROM 'own word' THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): the object for the first language is not as declared after the edit: %', v_one;
    END IF;
    v_c1 := (v_one ->> 'claim')::uuid;
    SELECT e INTO v_one FROM jsonb_array_elements(v_out) e WHERE e ->> 'target' = v_t2;
    IF jsonb_typeof(v_one -> 'previous') <> 'null' OR (v_one -> 'kit' -> 'terms') IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): the second language has an earlier translation it never had, or terms it has none of';
    END IF;
    v_c2 := (v_one ->> 'claim')::uuid;

    -- (e) the second job translated, then made due with the translation standing: the claim closes it done and claims nothing for it
    IF public.ad_translation_record(v_job2, v_c2, v_fp, 'translated', 'tr2 title', 'tr2 description', '{}'::jsonb, '{}'::jsonb) IS DISTINCT FROM '{"ok": true}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the second translated record was refused';
    END IF;
    PERFORM pg_temp.s8_due(v_job2);
    v_out := public.ad_translation_claim(20);
    IF v_out IS DISTINCT FROM '[]'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job2 AND j.state = 'done' AND j.claim_token IS NULL AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): a job whose translation stands was not closed done without a claim (% / %)', v_out, pg_temp.s8_snap(v_job2);
    END IF;
    -- same: the stored translation of a changed ad is deleted, the job closes same
    UPDATE public.listing_translations SET fingerprint = repeat('0', 64) WHERE listing_id = v_ad AND language = v_t2;
    PERFORM pg_temp.s8_due(v_job2);
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job2::text OR (v_out -> 0 -> 'previous' ->> 'title') IS DISTINCT FROM 'tr2 title' THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the claim for a translation that is out of date did not answer it as previous: %', v_out;
    END IF;
    v_ans := public.ad_translation_record(v_job2, (v_out -> 0 ->> 'claim')::uuid, v_fp, 'same');
    IF v_ans IS DISTINCT FROM '{"ok": true}'::jsonb
       OR EXISTS (SELECT 1 FROM public.listing_translations t WHERE t.listing_id = v_ad AND t.language = v_t2)
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job2 AND j.state = 'same' AND j.claim_token IS NULL AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): same did not delete the translation and close the job same';
    END IF;
    -- three failed tries: queued again after two and four minutes, then closed failed; the failure and the codes are kept
    v_ans := public.ad_translation_record(v_job1, v_c1, v_fp, 'failed', p_failure => 'timeout', p_codes => '["x"]'::jsonb);
    IF v_ans IS DISTINCT FROM '{"ok": true}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job1 AND j.state = 'queued' AND j.tries = 1 AND j.last_failure = 'timeout'
                         AND j.last_codes = '["x"]'::jsonb AND j.run_after = now() + interval '2 minutes' AND j.claim_token IS NULL AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the first failed try did not queue the job again after two minutes';
    END IF;
    IF public.ad_translation_claim(20) IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): a job queued for two minutes ahead was claimed';
    END IF;
    UPDATE public.ad_translation_jobs SET run_after = now() - interval '1 minute' WHERE id = v_job1;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job1::text THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the job queued again was not claimed when due: %', v_out;
    END IF;
    v_ans := public.ad_translation_record(v_job1, (v_out -> 0 ->> 'claim')::uuid, v_fp, 'failed', p_failure => 'checks', p_codes => '["a", "b"]'::jsonb);
    IF v_ans IS DISTINCT FROM '{"ok": true}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job1 AND j.state = 'queued' AND j.tries = 2 AND j.last_failure = 'checks'
                         AND j.last_codes = '["a", "b"]'::jsonb AND j.run_after = now() + interval '4 minutes') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the second failed try did not queue the job again after four minutes';
    END IF;
    UPDATE public.ad_translation_jobs SET run_after = now() - interval '1 minute' WHERE id = v_job1;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the job queued again a second time was not claimed when due: %', v_out;
    END IF;
    v_ans := public.ad_translation_record(v_job1, (v_out -> 0 ->> 'claim')::uuid, v_fp, 'failed', p_failure => 'unavailable');
    IF v_ans IS DISTINCT FROM '{"ok": true}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job1 AND j.state = 'failed' AND j.tries = 3 AND j.last_failure = 'unavailable'
                         AND j.last_codes IS NULL AND j.claim_token IS NULL AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): the third failed try did not close the job failed';
    END IF;
    IF public.ad_translation_claim(20) IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (e): a job closed failed was claimed';
    END IF;

    -- (f) the claim closes: an ad that left the live states, a language that lost its approval
    PERFORM pg_temp.s8_due(v_job2);
    UPDATE public.listings SET status = 'removed' WHERE id = v_ad;
    v_out := public.ad_translation_claim(20);
    IF v_out IS DISTINCT FROM '[]'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job2 AND j.state = 'stale' AND j.claim_token IS NULL AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): the claim did not close a job whose ad left the live states stale';
    END IF;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    PERFORM pg_temp.s8_park();
    PERFORM pg_temp.s8_due(v_job1);
    PERFORM pg_temp.s8_due(v_job2);
    UPDATE public.languages SET ai_approval = false, ai_approval_tasks = NULL WHERE code = v_t2;
    v_out := public.ad_translation_claim(20);
    IF jsonb_array_length(v_out) <> 1 OR (v_out -> 0 ->> 'job') IS DISTINCT FROM v_job1::text
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job2 AND j.state = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): the claim did not close the job of a language that lost its approval, or did not claim the other: %', v_out;
    END IF;
    -- a record for an ad that left the live states: refused stale, the job closed, nothing written
    UPDATE public.listings SET status = 'removed' WHERE id = v_ad;
    v_ans := public.ad_translation_record(v_job1, (v_out -> 0 ->> 'claim')::uuid, v_fp, 'translated', 't', 'd', '{}'::jsonb, '{}'::jsonb);
    IF pg_temp.s8_said(v_ans) IS DISTINCT FROM 'stale'
       OR NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.id = v_job1 AND j.state = 'stale' AND j.claim_token IS NULL AND j.lease_until IS NULL)
       OR EXISTS (SELECT 1 FROM public.listing_translations t WHERE t.listing_id = v_ad AND t.fingerprint = v_fp AND t.language = v_t1 AND t.title = 't') THEN
      RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof (f): a record for an ad that left the live states was not refused stale with the job closed';
    END IF;

    RAISE EXCEPTION 'stage2-b8-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b8-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b8f4-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_t1, v_t2))
     OR EXISTS (SELECT 1 FROM public.attributes WHERE attr_key = v_key AND name_en LIKE 'e2e-mig-%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE id = v_ad)
     OR EXISTS (SELECT 1 FROM public.ad_translation_jobs WHERE listing_id = v_ad)
     OR EXISTS (SELECT 1 FROM public.listing_translations WHERE listing_id = v_ad)
     OR EXISTS (SELECT 1 FROM public.translation_terms WHERE source = 'e-' || v_hex) THEN
    RAISE EXCEPTION 'cursor-stage2-b8 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261211090300') ON CONFLICT DO NOTHING;
