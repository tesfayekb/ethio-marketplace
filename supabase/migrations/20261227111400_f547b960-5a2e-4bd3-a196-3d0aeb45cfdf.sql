-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 15 (docs/governance/briefs/cursor-stage3-x3-ruling-1.md, INC-1760):
--   the two nightly jobs over many rows give each row its own block: one that fails keeps nothing, is counted, and the next is
--   still done; job_run shows a run that left rows behind as failed, with its work standing.
-- Chained after the mark 20261227131300; its own mark is the last line. Proofs on scratch rows and functions only, under a
-- sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131300') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: the mark 20261227131300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131400') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: the mark 20261227131400 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.job_run(text)'::regprocedure)
     IS DISTINCT FROM '74c41146a59afe796de225d7985281e4' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: the live job_run is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_close_core(uuid[])'::regprocedure)
     IS DISTINCT FROM '71d888767a8fe9408d9464f68c41b94b' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: the live minor_close_core is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversations_erase_core(uuid[])'::regprocedure)
     IS DISTINCT FROM 'abe6ab89547c4bfe2ad3673cb7008409' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: the live conversations_erase_core is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a run that left rows behind is a failed run
CREATE OR REPLACE FUNCTION public.job_run(p_job text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_reg   public.scheduled_jobs%ROWTYPE;
  v_start timestamptz := clock_timestamp();
  v_out   jsonb;
  v_state text;
  v_run   uuid;
  v_ended text;
BEGIN
  SELECT * INTO v_reg FROM public.scheduled_jobs WHERE job = p_job;
  IF NOT FOUND OR v_reg.kind <> 'sql' THEN RAISE EXCEPTION 'badValue:job'; END IF;
  BEGIN
    EXECUTE format('SELECT to_jsonb(public.%I())', v_reg.core) INTO v_out;
    -- cursor-stage3-x3 (INC-1760): a core that left rows behind says how many in its summary's `failed`: its work stands, and the run is shown as failed
    v_ended := CASE WHEN jsonb_typeof(v_out) = 'object' AND jsonb_typeof(v_out -> 'failed') = 'number' AND (v_out ->> 'failed')::numeric > 0 THEN 'failed' ELSE 'ok' END;
    INSERT INTO public.job_runs (job, started_at, finished_at, outcome, reason, done, summary)
    VALUES (p_job, v_start, clock_timestamp(), v_ended, CASE WHEN v_ended = 'failed' THEN 'rows_failed' END,
            CASE WHEN jsonb_typeof(v_out) = 'number' THEN (v_out #>> '{}')::integer END,
            CASE WHEN jsonb_typeof(v_out) = 'object' THEN v_out END)
    RETURNING id INTO v_run;
    RETURN jsonb_build_object('job', p_job, 'run', v_run, 'outcome', v_ended);
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE;
    INSERT INTO public.job_runs (job, started_at, finished_at, outcome, reason)
    VALUES (p_job, v_start, clock_timestamp(), 'failed', 'sqlstate_' || lower(v_state))
    RETURNING id INTO v_run;
    RETURN jsonb_build_object('job', p_job, 'run', v_run, 'outcome', 'failed');
  END;
END $function$;

-- ------------------------------------------------------------ 2. the end of an under-18 pause, one pause at a time
CREATE OR REPLACE FUNCTION public.minor_close_core(p_only uuid[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $close$
DECLARE
  v_batch  constant integer := 200;
  v_pause  uuid;
  v_person uuid;
  v_ad     uuid;
  v_looked integer := 0;
  v_closed integer := 0;
  v_failed integer := 0;
BEGIN
  FOR v_pause, v_person IN
    SELECT p.id, p.person_id FROM public.minor_pauses p
     WHERE p.ended_at IS NULL AND p.closed_at IS NULL AND (p_only IS NULL OR p.id = ANY (p_only)) AND public.minor_close_at(p.id) <= now()
     ORDER BY p.created_at, p.id LIMIT v_batch
  LOOP
    v_looked := v_looked + 1;
    -- each pause in its own block (INC-1760): one that fails keeps nothing, is counted, and the next is still closed
    BEGIN
      -- what every other writer holds first: the ads, then the person, then the pause
      PERFORM 1 FROM public.listings l WHERE l.seller_id = v_person ORDER BY l.id FOR UPDATE;
      PERFORM 1 FROM public.profiles p WHERE p.user_id = v_person FOR UPDATE;
      PERFORM 1 FROM public.minor_pauses p WHERE p.id = v_pause FOR UPDATE;
      -- lifted, appealed or put back anew while this waited: nothing is closed
      CONTINUE WHEN coalesce(public.minor_close_at(v_pause) > now(), true) OR public.is_super_admin(v_person);
      UPDATE public.minor_pauses p SET closed_at = now() WHERE p.id = v_pause;
      -- a held or a refused ad stays as evidence; every other one ends
      FOR v_ad IN SELECT l.id FROM public.listings l WHERE l.seller_id = v_person AND l.status IN ('active', 'reduced', 'screening', 'paused', 'closed', 'sold') ORDER BY l.id LOOP
        PERFORM public.transition_listing_core(v_ad, 'removed');
      END LOOP;
      PERFORM public.telegram_link_drop(v_person);
      -- an account a person closed before keeps that person's reason
      IF EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = v_person AND p.account_status = 'active') THEN
        PERFORM public.account_status_set(v_person, 'deactivated', 'minor');
      END IF;
      PERFORM public.erasure_queue_add(v_person, 'minor');
      v_closed := v_closed + 1;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'minor_close_core: the pause % was not closed (%)', v_pause, SQLSTATE;
    END;
  END LOOP;
  RETURN jsonb_build_object('looked', v_looked, 'closed', v_closed, 'failed', v_failed);
END
$close$;

-- ------------------------------------------------------------ 3. the erasure of conversations, one conversation at a time
CREATE OR REPLACE FUNCTION public.conversations_erase_core(p_only uuid[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $erase$
DECLARE
  v_batch  constant integer := 500;
  v_before timestamptz;
  v_id     uuid;
  v_looked integer := 0;
  v_erased integer := 0;
  v_held   integer := 0;
  v_failed integer := 0;
BEGIN
  -- one legal fact for every market (DEC-689): the months after a conversation's last message
  SELECT now() - make_interval(months => s.message_keep_months) INTO STRICT v_before FROM public.legal_settings s;
  PERFORM public.record_hold_turn();
  FOR v_id IN
    SELECT c.id FROM public.conversations c
     WHERE coalesce(c.last_message_at, c.created_at) < v_before AND (p_only IS NULL OR c.id = ANY (p_only))
     ORDER BY coalesce(c.last_message_at, c.created_at), c.id
  LOOP
    EXIT WHEN v_erased >= v_batch;
    v_looked := v_looked + 1;
    -- each conversation in its own block (INC-1760): one that fails keeps nothing, is counted, and the next is still erased
    BEGIN
      IF public.record_held('conversation', v_id) THEN
        v_held := v_held + 1;
        CONTINUE;
      END IF;
      -- someone writes in it this moment: the next run reads it again
      PERFORM 1 FROM public.conversations c WHERE c.id = v_id AND coalesce(c.last_message_at, c.created_at) < v_before FOR UPDATE SKIP LOCKED;
      CONTINUE WHEN NOT FOUND;
      -- a report that came before the row was locked is seen now
      IF public.record_held('conversation', v_id) THEN
        v_held := v_held + 1;
        CONTINUE;
      END IF;
      -- a check of an age keeps its outcome and loses the words it quoted
      UPDATE public.minor_pauses p SET quote = '[erased]' FROM public.age_checks a JOIN public.messages m ON m.id = a.item_id
       WHERE a.item_kind = 'message' AND m.conversation_id = v_id AND p.check_id = a.id;
      UPDATE public.age_checks a SET ai_quote = NULL, ai_remark = NULL FROM public.messages m
       WHERE a.item_kind = 'message' AND a.item_id = m.id AND m.conversation_id = v_id AND (a.ai_quote IS NOT NULL OR a.ai_remark IS NOT NULL);
      -- its messages with their verdicts and appeals, its people's marks and its reports go with it; a block, a strike and a staff reading's log row stay
      DELETE FROM public.conversations c WHERE c.id = v_id;
      v_erased := v_erased + 1;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'conversations_erase_core: the conversation % was not erased (%)', v_id, SQLSTATE;
    END;
  END LOOP;
  RETURN jsonb_build_object('looked', v_looked, 'erased', v_erased, 'held', v_held, 'failed', v_failed);
END
$erase$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.job_run(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.job_run(text) TO service_role;
REVOKE ALL ON FUNCTION public.minor_close_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_close_core(uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.conversations_erase_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.conversations_erase_core(uuid[]) TO service_role;

DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.job_run(text)'::regprocedure)
     IS DISTINCT FROM '6dfcf9d8ed566aa0d61e2f955df62eec' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: job_run is not the body this file wrote';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_close_core(uuid[])'::regprocedure)
     IS DISTINCT FROM '9c61c05361684c4b43987bb3e37db95f' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: minor_close_core is not the body this file wrote';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversations_erase_core(uuid[])'::regprocedure)
     IS DISTINCT FROM 'bf3de05b6cd1190dbe2707228c4ebae5' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15: conversations_erase_core is not the body this file wrote';
  END IF;
END
$postcheck$;

-- >>> BEGIN PROOF cursor-stage3-x3-file-15
-- (a) of two pauses past their days the first one fails: it keeps nothing and the second account is closed; (b) the same of two
-- conversations; (c) a run whose core counts a failed row is shown as failed with its summary, and one that counts none as ok
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_days   interval;
  v_old    timestamptz;
  v_check  uuid;
  v_one    uuid;
  v_two    uuid;
  v_core   text;
  v_job    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f15-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 15 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 15 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    v_core := 'e2e_mig_' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_job := replace(v_core, '_', '-');
    -- what makes a scratch row fail, on two tables of this set and gone with the rollback: it raises for the one id it is given
    EXECUTE format($f$CREATE FUNCTION public.%I() RETURNS trigger LANGUAGE plpgsql AS $g$
                      BEGIN
                        IF to_jsonb(CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END) ->> TG_ARGV[0] = TG_ARGV[1] THEN RAISE EXCEPTION 'e2e planted failure'; END IF;
                        RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
                      END $g$$f$, v_core || '_stop');
    -- (a)
    v_days := make_interval(days => public.screening_dial('appeal.window_days', v_code)::integer + public.screening_dial('minor_close_days', v_code)::integer);
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_a, 'listing', v_ad, repeat('a', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code, created_at) VALUES (v_a, v_check, 'e2e quote', true, v_code, now() - v_days - interval '9 days') RETURNING id INTO v_one;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_b, 'listing', v_ad, repeat('b', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code, created_at) VALUES (v_b, v_check, 'e2e quote', true, v_code, now() - v_days - interval '1 day') RETURNING id INTO v_two;
    EXECUTE format('CREATE TRIGGER %I BEFORE INSERT ON public.erasure_queue FOR EACH ROW EXECUTE FUNCTION public.%I(''person_id'', %L)', v_core || '_q', v_core || '_stop', v_a);
    v_got := (public.minor_close_core(ARRAY[v_one, v_two]))::text;
    v_got := v_got || ' ' || (SELECT string_agg((p.closed_at IS NOT NULL)::text, ',' ORDER BY p.created_at) FROM public.minor_pauses p WHERE p.id IN (v_one, v_two));
    v_got := v_got || ' ' || (SELECT string_agg(p.account_status, ',' ORDER BY (p.user_id = v_b)) FROM public.profiles p WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%'));
    v_got := v_got || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ad);
    v_got := v_got || ' ' || (SELECT string_agg((q.person_id = v_b)::text, ',') FROM public.erasure_queue q WHERE q.person_id IN (v_a, v_b));
    IF v_got IS DISTINCT FROM '{"closed": 1, "failed": 1, "looked": 2} false,true active,deactivated active true' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 15 proof (a): the pauses left %', v_got;
    END IF;
    -- (b)
    v_old := now() - make_interval(months => (SELECT s.message_keep_months FROM public.legal_settings s));
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at) VALUES (v_ad, v_b, v_a, v_code, v_old - interval '9 days') RETURNING id INTO v_one;
    INSERT INTO public.listings (seller_id, category_id, location_id, title, description, home_country_code, status, published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_a, v_cat, v_city, v_tag || ' ad two', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur) RETURNING id INTO v_ad;
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at) VALUES (v_ad, v_b, v_a, v_code, v_old - interval '1 day') RETURNING id INTO v_two;
    EXECUTE format('CREATE TRIGGER %I BEFORE DELETE ON public.conversations FOR EACH ROW EXECUTE FUNCTION public.%I(''id'', %L)', v_core || '_c', v_core || '_stop', v_one);
    v_got := (public.conversations_erase_core(ARRAY[v_one, v_two]))::text;
    v_got := v_got || ' ' || (SELECT string_agg((c.id = v_one)::text, ',') FROM public.conversations c WHERE c.id IN (v_one, v_two));
    IF v_got IS DISTINCT FROM '{"held": 0, "erased": 1, "failed": 1, "looked": 2} true' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 15 proof (b): the erasure left %', v_got;
    END IF;
    -- (c)
    EXECUTE format('CREATE FUNCTION public.%I() RETURNS jsonb LANGUAGE sql AS $f$ SELECT jsonb_build_object(''done'', 1, ''failed'', 2) $f$', v_core || '_bad');
    EXECUTE format('CREATE FUNCTION public.%I() RETURNS jsonb LANGUAGE sql AS $f$ SELECT jsonb_build_object(''done'', 3, ''failed'', 0) $f$', v_core || '_good');
    INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES (v_job || '-bad', 'sql', v_core || '_bad', 60), (v_job || '-good', 'sql', v_core || '_good', 60);
    v_got := (public.job_run(v_job || '-bad') ->> 'outcome') || ' ' || (public.job_run(v_job || '-good') ->> 'outcome');
    v_got := v_got || ' ' || (SELECT string_agg(r.outcome || ':' || coalesce(r.reason, '-') || ':' || (r.summary ->> 'done'), ',' ORDER BY r.job) FROM public.job_runs r WHERE r.job IN (v_job || '-bad', v_job || '-good'));
    v_got := v_got || ' ' || has_function_privilege('authenticated', 'public.job_run(text)', 'EXECUTE')::text;
    IF v_got IS DISTINCT FROM 'failed ok failed:rows_failed:1,ok:-:3 false' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 15 proof (c): the runs answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-15-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-15-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f15-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 15 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-15
INSERT INTO public.migration_marks (version) VALUES ('20261227131400') ON CONFLICT DO NOTHING;
