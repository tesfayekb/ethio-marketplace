-- Cursor stage 2 b10, file 3 of 5 — THE FOUR TRIGGERS THAT TELL (brief docs/governance/briefs/cursor-stage2-b10.md, contracts 5 to 7; DEC-490, REQ-038).
--   1. notify_listing_decision on public.listings: CREATE CONSTRAINT TRIGGER, AFTER UPDATE OF status, DEFERRABLE INITIALLY DEFERRED, FOR EACH ROW,
--      WHEN the status changed. It runs at commit, because the ad's UPDATE stands before the person's verdict is written (transition_listing_core) and
--      before an appeal is closed. It reads the ad as the transaction leaves it (gone answers nothing) and returns at once, before any other read,
--      unless that status is one a decision maps to (screening_status_decision, the inverse of screening_decision_status: the same four states, no
--      second list, so an expiry sweep costs one keyed read for an ad). Then the newest verdict of the ad's present fingerprint whose decision is set,
--      as my_listing_result reads it. No such verdict, or the ad's status is not the state of that decision (a pause, a sale, an expiry tell nothing),
--      or the verdict is the answer of an appeal (the appeal's own notice tells it): nothing. Otherwise, with cause the verdict's id and the fact
--      listing the ad's id: a person's verdict is listing.person_decision (with the fact decision) and nothing more; a hold is listing.held to the
--      seller and staff.severe_hold in the ad's country; a refusal is listing.needs_edits when it has at least one code and every code's kind is
--      fixable, listing.refused otherwise; an automatic pass or reduce tells nothing.
--   2. notify_appeal_result on public.screening_appeals: AFTER UPDATE OF state, WHEN open becomes anything else: appeal.result to the appellant,
--      cause the appeal's id, the facts listing (when the row has one), appeal, level and state (overturned, upheld, or left when the state is upheld
--      and the answer verdict is null: the ad left before an answer).
--   3. notify_job_failed on public.screening_jobs: AFTER UPDATE OF state, WHEN it becomes failed and was not: staff.item_failed in the ad's country
--      (no country when the job has no ad), cause the job's id, the facts job, kind and listing (when set).
--   4. notify_screening_setting on public.audit_log: AFTER INSERT, WHEN the action starts screening.: when the action has a row in notice_audit_actions,
--      staff.setting_changed, no country, cause the audit row's id, the one fact action.
--   Every function is SECURITY DEFINER with search_path = public (a deferred trigger fires at commit as the session's role, which may execute nothing
--   here), executable by no browser role, and takes no row lock on listings, screening_appeals or screening_jobs and updates none of them, so the lock
--   order of DEC-566 (the ad, then its appeals, then its jobs) stands and none is a new holder. None writes a notice itself: each calls notify_emit.
--   Chained after file 2 (the mark 20261212030100). Its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261212030100') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3: the mark 20261212030100 (file 2) must be applied first';
  END IF;
  IF to_regprocedure('public.notify_emit(text,uuid,character,text,jsonb)') IS NULL
     OR to_regprocedure('public.screening_status_decision(text)') IS NULL OR to_regprocedure('public.screening_decision_status(text)') IS NULL
     OR to_regprocedure('public.screening_fingerprint(text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3: the emit or the screening mappings this file reads are missing';
  END IF;
  IF to_regprocedure('public.notify_listing_decision()') IS NOT NULL OR to_regprocedure('public.notify_appeal_result()') IS NOT NULL
     OR to_regprocedure('public.notify_job_failed()') IS NOT NULL OR to_regprocedure('public.notify_screening_setting()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM pg_trigger t WHERE NOT t.tgisinternal AND t.tgname IN ('notify_listing_decision', 'notify_appeal_result', 'notify_job_failed', 'notify_screening_setting')) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3: a notice trigger or its function already exists';
  END IF;
END $pre$;

CREATE FUNCTION public.notify_listing_decision()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_seller  uuid;
  v_status  text;
  v_country character(2);
  v_fp      text;
  v_v       record;
  v_cause   text;
  v_facts   jsonb;
BEGIN
  -- the ad as the transaction leaves it; gone answers nothing
  SELECT l.seller_id, l.status, l.home_country_code INTO v_seller, v_status, v_country FROM public.listings l WHERE l.id = NEW.id;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  -- at once, before any other read: a status no decision maps to tells nothing
  IF public.screening_status_decision(v_status) IS NULL THEN
    RETURN NULL;
  END IF;
  -- the newest verdict of the ad's present fingerprint whose decision is set (my_listing_result reads it the same way)
  v_fp := public.screening_fingerprint('listing', NEW.id);
  SELECT v.id, v.decision, v.pass, v.codes INTO v_v
    FROM public.screening_verdicts v
   WHERE v.item_kind = 'listing' AND v.item_id = NEW.id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND OR v_status IS DISTINCT FROM public.screening_decision_status(v_v.decision) THEN
    RETURN NULL;
  END IF;
  -- the answer of an appeal is told by the appeal's own notice
  IF EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.answer_verdict_id = v_v.id) THEN
    RETURN NULL;
  END IF;
  v_cause := v_v.id::text;
  v_facts := jsonb_build_object('listing', NEW.id::text);
  IF v_v.pass = 'person' THEN
    PERFORM public.notify_emit('listing.person_decision', v_seller, NULL, v_cause, v_facts || jsonb_build_object('decision', v_v.decision));
  ELSIF v_v.decision = 'hold' THEN
    PERFORM public.notify_emit('listing.held', v_seller, NULL, v_cause, v_facts);
    PERFORM public.notify_emit('staff.severe_hold', NULL, v_country, v_cause, v_facts);
  ELSIF v_v.decision = 'refuse' THEN
    IF (SELECT count(*) > 0 AND bool_and(coalesce(p.kind = 'fixable', false))
          FROM jsonb_array_elements(CASE WHEN jsonb_typeof(v_v.codes) = 'array' THEN v_v.codes ELSE '[]'::jsonb END) e
          LEFT JOIN public.screening_policy p ON p.code = e ->> 'code') THEN
      PERFORM public.notify_emit('listing.needs_edits', v_seller, NULL, v_cause, v_facts);
    ELSE
      PERFORM public.notify_emit('listing.refused', v_seller, NULL, v_cause, v_facts);
    END IF;
  END IF;
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.notify_listing_decision() IS
  'Cursor stage 2 b10 (contract 5): the deferred trigger of an ad''s changed status. Tells the seller, and staff for a hold, what the ad''s decision was, once for each verdict. Takes no lock and updates nothing.';

CREATE FUNCTION public.notify_appeal_result()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM public.notify_emit(
    'appeal.result', NEW.appellant_id, NULL, NEW.id::text,
    jsonb_build_object('appeal', NEW.id::text, 'level', NEW.level::text,
                       'state', CASE WHEN NEW.state = 'upheld' AND NEW.answer_verdict_id IS NULL THEN 'left' ELSE NEW.state END)
    || CASE WHEN NEW.listing_id IS NOT NULL THEN jsonb_build_object('listing', NEW.listing_id::text) ELSE '{}'::jsonb END);
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.notify_appeal_result() IS
  'Cursor stage 2 b10 (contract 6): the trigger of an appeal that stops being open. Tells the appellant its result, once for each appeal. Takes no lock and updates nothing.';

CREATE FUNCTION public.notify_job_failed()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_country character(2);
BEGIN
  IF NEW.listing_id IS NOT NULL THEN
    SELECT l.home_country_code INTO v_country FROM public.listings l WHERE l.id = NEW.listing_id;
  END IF;
  PERFORM public.notify_emit(
    'staff.item_failed', NULL, v_country, NEW.id::text,
    jsonb_build_object('job', NEW.id::text, 'kind', NEW.item_kind)
    || CASE WHEN NEW.listing_id IS NOT NULL THEN jsonb_build_object('listing', NEW.listing_id::text) ELSE '{}'::jsonb END);
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.notify_job_failed() IS
  'Cursor stage 2 b10 (contract 7): the trigger of a screening job that fails. Tells the holders of screening:view in the ad''s country (every holder with no country scope when the job has no ad). Takes no lock and updates nothing.';

CREATE FUNCTION public.notify_screening_setting()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF EXISTS (SELECT 1 FROM public.notice_audit_actions a WHERE a.action = NEW.action) THEN
    PERFORM public.notify_emit('staff.setting_changed', NULL, NULL, NEW.id::text, jsonb_build_object('action', NEW.action));
  END IF;
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.notify_screening_setting() IS
  'Cursor stage 2 b10 (contract 7): the trigger of a screening audit row. Tells the holders of screening:switch when the action has a row in notice_audit_actions. Takes no lock and updates nothing.';

REVOKE ALL ON FUNCTION public.notify_listing_decision() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_appeal_result() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_job_failed() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.notify_screening_setting() FROM PUBLIC, anon, authenticated;

CREATE CONSTRAINT TRIGGER notify_listing_decision
  AFTER UPDATE OF status ON public.listings
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION public.notify_listing_decision();

CREATE TRIGGER notify_appeal_result AFTER UPDATE OF state ON public.screening_appeals
  FOR EACH ROW WHEN (OLD.state = 'open' AND NEW.state <> 'open')
  EXECUTE FUNCTION public.notify_appeal_result();

CREATE TRIGGER notify_job_failed AFTER UPDATE OF state ON public.screening_jobs
  FOR EACH ROW WHEN (NEW.state = 'failed' AND OLD.state IS DISTINCT FROM 'failed')
  EXECUTE FUNCTION public.notify_job_failed();

CREATE TRIGGER notify_screening_setting AFTER INSERT ON public.audit_log
  FOR EACH ROW WHEN (NEW.action LIKE 'screening.%')
  EXECUTE FUNCTION public.notify_screening_setting();

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the functions are nobody's to call from a browser, flags as declared, the bodies the ones this file declares; the four triggers have the
--       shape the contract names: the ad's is a deferred constraint trigger AFTER ROW UPDATE OF status with its WHEN, the appeal's and the job's are
--       AFTER ROW UPDATE OF state with theirs, the audit's is AFTER ROW INSERT with its WHEN.
--   (b) the ad's trigger, each on a scratch ad: the notice is not written when the status changes but when the transaction's checks run, after the
--       verdict that was written later; a hold tells the seller and staff in the ad's country, once however often the status comes back to it; a refusal
--       with only fixable codes needs edits, one with a rule, a severe code, an unknown code or no code is refused; a person's verdict is the person's
--       decision alone; an automatic pass or reduce, a status no decision maps to, a status that is not the verdict's, a verdict of an older
--       fingerprint, the answer of an appeal and an ad that is gone each tell nothing.
--   (c) the appeal's trigger: an open appeal that stays open tells nothing; one that is overturned, and one that is upheld with no answer (left), tell
--       the appellant once with the facts of the contract.
--   (d) the job's trigger: a failed job of an ad tells staff in its country; a job that is done tells nothing; a failed job of no ad tells with no
--       country and without the fact listing.
--   (e) the audit trigger: a screening action on the list tells staff; one off the list, and one that is not a screening action, tell nothing.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_r0      text;
  v_seller  uuid := gen_random_uuid();
  v_ad      uuid;
  v_ad2     uuid;
  v_v1      uuid;
  v_v2      uuid;
  v_ap      uuid;
  v_ap2     uuid;
  v_job     uuid;
  v_audit   uuid;
  v_before  bigint;
  v_c       record;
  v_msg     text;
  v_fns     text[] := ARRAY['notify_listing_decision()', 'notify_appeal_result()', 'notify_job_failed()', 'notify_screening_setting()'];
  v_md5s    text[] := ARRAY['f4b0cf0355c68ec473a3cf1d49a4056e', '1424c61e8f4f2ff31499f1d1c034f9b6', '82a134577201237e589487e522d5ec34', 'd9f2defa8a438c39b0858795aa46e6de'];
  v_fn      text;
  v_i       integer;
BEGIN
  -- (a) the functions
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): % is executable by a browser role', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' AND l.lanname = 'plpgsql'
              AND p.prorettype = 'trigger'::regtype AND p.pronargs = 0
              FROM pg_proc p JOIN pg_language l ON l.oid = p.prolang WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  -- the four triggers: after, row, and the events and columns of the contract, each with its WHEN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t
                  WHERE t.tgrelid = 'public.listings'::regclass AND t.tgname = 'notify_listing_decision' AND t.tgenabled = 'O' AND NOT t.tgisinternal
                    AND t.tgconstraint <> 0 AND t.tgdeferrable AND t.tginitdeferred
                    AND (t.tgtype & 1) = 1 AND (t.tgtype & 2) = 0 AND (t.tgtype & 4) = 0 AND (t.tgtype & 8) = 0 AND (t.tgtype & 16) = 16
                    AND t.tgqual IS NOT NULL AND t.tgfoid = 'public.notify_listing_decision()'::regprocedure
                    AND (SELECT array_agg(a.attname::text) FROM unnest(t.tgattr) k JOIN pg_attribute a ON a.attrelid = t.tgrelid AND a.attnum = k) = ARRAY['status']) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): the ad''s trigger is not a deferred constraint trigger AFTER ROW UPDATE OF status with its WHEN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t
                  WHERE t.tgrelid = 'public.screening_appeals'::regclass AND t.tgname = 'notify_appeal_result' AND t.tgenabled = 'O' AND NOT t.tgisinternal
                    AND t.tgconstraint = 0 AND NOT t.tgdeferrable
                    AND (t.tgtype & 1) = 1 AND (t.tgtype & 2) = 0 AND (t.tgtype & 4) = 0 AND (t.tgtype & 8) = 0 AND (t.tgtype & 16) = 16
                    AND t.tgqual IS NOT NULL AND t.tgfoid = 'public.notify_appeal_result()'::regprocedure
                    AND (SELECT array_agg(a.attname::text) FROM unnest(t.tgattr) k JOIN pg_attribute a ON a.attrelid = t.tgrelid AND a.attnum = k) = ARRAY['state']) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): the appeal''s trigger is not AFTER ROW UPDATE OF state with its WHEN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t
                  WHERE t.tgrelid = 'public.screening_jobs'::regclass AND t.tgname = 'notify_job_failed' AND t.tgenabled = 'O' AND NOT t.tgisinternal
                    AND t.tgconstraint = 0 AND NOT t.tgdeferrable
                    AND (t.tgtype & 1) = 1 AND (t.tgtype & 2) = 0 AND (t.tgtype & 4) = 0 AND (t.tgtype & 8) = 0 AND (t.tgtype & 16) = 16
                    AND t.tgqual IS NOT NULL AND t.tgfoid = 'public.notify_job_failed()'::regprocedure
                    AND (SELECT array_agg(a.attname::text) FROM unnest(t.tgattr) k JOIN pg_attribute a ON a.attrelid = t.tgrelid AND a.attnum = k) = ARRAY['state']) THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): the job''s trigger is not AFTER ROW UPDATE OF state with its WHEN';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t
                  WHERE t.tgrelid = 'public.audit_log'::regclass AND t.tgname = 'notify_screening_setting' AND t.tgenabled = 'O' AND NOT t.tgisinternal
                    AND t.tgconstraint = 0 AND NOT t.tgdeferrable
                    AND (t.tgtype & 1) = 1 AND (t.tgtype & 2) = 0 AND (t.tgtype & 4) = 4 AND (t.tgtype & 8) = 0 AND (t.tgtype & 16) = 0
                    AND t.tgqual IS NOT NULL AND t.tgfoid = 'public.notify_screening_setting()'::regprocedure AND t.tgattr::text = '') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (a): the audit trigger is not AFTER ROW INSERT with its WHEN';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b10f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof: the scratch market has no anchor'; END IF;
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
    -- the scratch policy rows (the table is the service role's): a fixable code, a rule and a severe one of the scratch market
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    INSERT INTO public.screening_policy (code, kind, active, country_code)
    VALUES ('e2e_mig_b10_fx', 'fixable', true, v_code), ('e2e_mig_b10_rl', 'rule', true, v_code), ('e2e_mig_b10_sv', 'severe', true, v_code);
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b10_ad(p_name text, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-s2b10f3-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b10f3-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
      VALUES (v_id, (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2b10f3-%' LIMIT 1), v_cat, v_city,
              'e2e-mig-s2b10f3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS');
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    CREATE FUNCTION pg_temp.b10_verdict(p_ad uuid, p_pass text, p_decision text, p_codes jsonb) RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE
      v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, codes, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.5, p_decision, 'scratch-model', 'scratch-rules', p_codes, clock_timestamp())
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    -- how many notices of this event, cause, person, country and facts stand
    CREATE FUNCTION pg_temp.b10_n(p_event text, p_cause text, p_user uuid, p_country character, p_facts jsonb) RETURNS bigint LANGUAGE sql AS $n$
      SELECT count(*) FROM public.notices n
       WHERE n.event = p_event AND n.cause = p_cause AND n.user_id IS NOT DISTINCT FROM p_user AND n.country_code IS NOT DISTINCT FROM p_country AND n.facts = p_facts
    $n$;
    -- every notice the ad's trigger wrote for an ad
    CREATE FUNCTION pg_temp.b10_told(p_ad uuid) RETURNS bigint LANGUAGE sql AS $t$
      SELECT count(*) FROM public.notices n WHERE n.facts ->> 'listing' = p_ad::text AND (n.event LIKE 'listing.%' OR n.event = 'staff.severe_hold')
    $t$;
    REVOKE ALL ON FUNCTION pg_temp.b10_ad(text, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b10_verdict(uuid, text, text, jsonb) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b10_n(text, text, uuid, character, jsonb) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b10_told(uuid) FROM PUBLIC;

    -- (b) a hold: the ad's UPDATE stands first and the verdict is written after it, as transition_listing_core does; nothing is told until the checks run
    v_ad := pg_temp.b10_ad('hold');
    UPDATE public.listings SET status = 'held' WHERE id = v_ad;
    v_v1 := pg_temp.b10_verdict(v_ad, 'first', 'hold', '[]'::jsonb);
    IF pg_temp.b10_told(v_ad) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): a notice was written before the transaction''s checks ran';
    END IF;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_n('listing.held', v_v1::text, v_seller, NULL, jsonb_build_object('listing', v_ad::text)) <> 1
       OR pg_temp.b10_n('staff.severe_hold', v_v1::text, NULL, v_code, jsonb_build_object('listing', v_ad::text)) <> 1
       OR pg_temp.b10_told(v_ad) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): a hold does not tell the seller and staff in the ad''s country, once each';
    END IF;
    -- the status leaves and comes back with the same verdict: the same cause, so nothing more
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad;
    UPDATE public.listings SET status = 'held' WHERE id = v_ad;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_told(v_ad) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): the same verdict told a second time';
    END IF;

    -- a refusal: only fixable codes needs edits; any other kind, an unknown code, or no code is refused
    FOR v_c IN SELECT * FROM (VALUES
        ('fix-one', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x')), 'listing.needs_edits'),
        ('fix-two', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'description', 'evidence', 'x')), 'listing.needs_edits'),
        ('fix-rule', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_b10_rl', 'box', 'title', 'evidence', 'x')), 'listing.refused'),
        ('fix-severe', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_b10_sv', 'box', 'all', 'evidence', 'x')), 'listing.refused'),
        ('fix-unknown', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_b10_zz', 'box', 'title', 'evidence', 'x')), 'listing.refused'),
        ('no-code', '[]'::jsonb, 'listing.refused')
      ) AS t (name, codes, event) LOOP
      v_ad2 := pg_temp.b10_ad(v_c.name);
      v_v2 := pg_temp.b10_verdict(v_ad2, 'first', 'refuse', v_c.codes);
      UPDATE public.listings SET status = 'rejected' WHERE id = v_ad2;
      SET CONSTRAINTS ALL IMMEDIATE;
      SET CONSTRAINTS ALL DEFERRED;
      IF pg_temp.b10_n(v_c.event, v_v2::text, v_seller, NULL, jsonb_build_object('listing', v_ad2::text)) <> 1 OR pg_temp.b10_told(v_ad2) <> 1 THEN
        RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): the refusal % is not told as % alone', v_c.name, v_c.event;
      END IF;
    END LOOP;

    -- a person's verdict is the person's decision alone, whatever it decided
    FOR v_c IN SELECT * FROM (VALUES ('person-refuse', 'refuse', 'rejected'), ('person-hold', 'hold', 'held'), ('person-pass', 'pass', 'active'), ('person-reduce', 'reduce', 'reduced')) AS t (name, decision, status) LOOP
      v_ad2 := pg_temp.b10_ad(v_c.name);
      v_v2 := pg_temp.b10_verdict(v_ad2, 'person', v_c.decision, jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x')));
      UPDATE public.listings SET status = v_c.status WHERE id = v_ad2;
      SET CONSTRAINTS ALL IMMEDIATE;
      SET CONSTRAINTS ALL DEFERRED;
      IF pg_temp.b10_n('listing.person_decision', v_v2::text, v_seller, NULL, jsonb_build_object('listing', v_ad2::text, 'decision', v_c.decision)) <> 1
         OR pg_temp.b10_told(v_ad2) <> 1 THEN
        RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): the person''s % is not the person''s decision alone', v_c.name;
      END IF;
    END LOOP;

    -- an automatic pass or reduce tells nothing
    FOR v_c IN SELECT * FROM (VALUES ('auto-pass', 'pass', 'active'), ('auto-reduce', 'reduce', 'reduced')) AS t (name, decision, status) LOOP
      v_ad2 := pg_temp.b10_ad(v_c.name);
      PERFORM pg_temp.b10_verdict(v_ad2, 'first', v_c.decision, '[]'::jsonb);
      UPDATE public.listings SET status = v_c.status WHERE id = v_ad2;
      SET CONSTRAINTS ALL IMMEDIATE;
      SET CONSTRAINTS ALL DEFERRED;
      IF pg_temp.b10_told(v_ad2) <> 0 THEN
        RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): an automatic % told someone', v_c.decision;
      END IF;
    END LOOP;

    -- a status no decision maps to; a status that is not the verdict's; a verdict of an older fingerprint
    v_ad2 := pg_temp.b10_ad('paused');
    PERFORM pg_temp.b10_verdict(v_ad2, 'first', 'refuse', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x')));
    UPDATE public.listings SET status = 'paused' WHERE id = v_ad2;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_told(v_ad2) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): a pause told someone';
    END IF;
    v_ad2 := pg_temp.b10_ad('mismatch');
    PERFORM pg_temp.b10_verdict(v_ad2, 'first', 'refuse', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x')));
    UPDATE public.listings SET status = 'held' WHERE id = v_ad2;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_told(v_ad2) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): a status that is not the verdict''s told someone';
    END IF;
    v_ad2 := pg_temp.b10_ad('edited');
    PERFORM pg_temp.b10_verdict(v_ad2, 'first', 'refuse', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x')));
    UPDATE public.listings SET title = title || ' edited' WHERE id = v_ad2 AND title LIKE 'e2e-mig-s2b10f3 %';
    UPDATE public.listings SET status = 'rejected' WHERE id = v_ad2;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_told(v_ad2) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): a verdict of an older fingerprint told someone';
    END IF;

    -- the answer of an appeal is told by the appeal alone (this block also proves (c): the appeal that stays open, and the one that is overturned)
    v_ad2 := pg_temp.b10_ad('appealed');
    v_v1 := pg_temp.b10_verdict(v_ad2, 'first', 'refuse', jsonb_build_array(jsonb_build_object('code', 'e2e_mig_b10_fx', 'box', 'title', 'evidence', 'x')));
    UPDATE public.listings SET status = 'rejected' WHERE id = v_ad2;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_told(v_ad2) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): the first refusal of the appealed ad is not told once';
    END IF;
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('listing', v_ad2, v_ad2, v_v1, v_seller, v_code, 'scratch sentence', 1, 'open') RETURNING id INTO v_ap;
    UPDATE public.screening_appeals SET state = 'open' WHERE id = v_ap;
    IF EXISTS (SELECT 1 FROM public.notices WHERE event = 'appeal.result' AND cause = v_ap::text) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (c): an appeal that stays open told its appellant';
    END IF;
    v_v2 := pg_temp.b10_verdict(v_ad2, 'appeal', 'pass', '[]'::jsonb);
    UPDATE public.screening_appeals SET state = 'overturned', answer_verdict_id = v_v2 WHERE id = v_ap;
    IF pg_temp.b10_n('appeal.result', v_ap::text, v_seller, NULL, jsonb_build_object('appeal', v_ap::text, 'level', '1', 'state', 'overturned', 'listing', v_ad2::text)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (c): an overturned appeal does not tell its appellant with the facts of the contract';
    END IF;
    UPDATE public.listings SET status = 'active' WHERE id = v_ad2;
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF pg_temp.b10_told(v_ad2) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): the answer verdict of an appeal told the seller as well as the appeal';
    END IF;
    -- the appeal at level 2 that is upheld with no answer: the ad left
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
    VALUES ('listing', v_ad2, v_ad2, v_v1, v_seller, v_code, 'scratch sentence', 2, 'open') RETURNING id INTO v_ap2;
    UPDATE public.screening_appeals SET state = 'upheld' WHERE id = v_ap2;
    IF pg_temp.b10_n('appeal.result', v_ap2::text, v_seller, NULL, jsonb_build_object('appeal', v_ap2::text, 'level', '2', 'state', 'left', 'listing', v_ad2::text)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (c): an appeal upheld with no answer is not told as left';
    END IF;

    -- an ad that is gone by the time the checks run tells nothing and fails nothing
    SELECT count(*) INTO v_before FROM public.notices;
    v_ad2 := pg_temp.b10_ad('gone');
    UPDATE public.listings SET status = 'held' WHERE id = v_ad2;
    DELETE FROM public.listings WHERE id = v_ad2 AND title LIKE 'e2e-mig-s2b10f3 gone %';
    SET CONSTRAINTS ALL IMMEDIATE;
    SET CONSTRAINTS ALL DEFERRED;
    IF (SELECT count(*) FROM public.notices) <> v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (b): an ad that is gone told someone';
    END IF;

    -- (d) the job's trigger: the ad's own open job (born with the ad in screening) fails, another is done, and a job of no ad fails
    v_ad := pg_temp.b10_ad('jobs-failed');
    v_ad2 := pg_temp.b10_ad('jobs-done');
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.listing_id = v_ad AND j.state = 'queued';
    IF v_job IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (d): an ad in screening has no open job'; END IF;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied' WHERE listing_id = v_ad2 AND state = 'queued';
    IF EXISTS (SELECT 1 FROM public.notices WHERE event = 'staff.item_failed' AND facts ->> 'listing' = v_ad2::text) THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (d): a job that is done told staff';
    END IF;
    UPDATE public.screening_jobs SET state = 'failed', outcome = 'failed', last_failure = 'unavailable' WHERE id = v_job;
    IF pg_temp.b10_n('staff.item_failed', v_job::text, NULL, v_code, jsonb_build_object('job', v_job::text, 'kind', 'listing', 'listing', v_ad::text)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (d): a failed job does not tell staff in the ad''s country with the facts of the contract';
    END IF;
    UPDATE public.screening_jobs SET state = 'failed', last_failure = 'timeout' WHERE id = v_job;
    IF (SELECT count(*) FROM public.notices WHERE event = 'staff.item_failed' AND cause = v_job::text) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (d): a job that stays failed told staff again';
    END IF;
    v_job := gen_random_uuid();
    INSERT INTO public.screening_jobs (id, item_kind, item_id, listing_id, state) VALUES (v_job, 'message', gen_random_uuid(), NULL, 'queued');
    UPDATE public.screening_jobs SET state = 'failed', outcome = 'failed', last_failure = 'unavailable' WHERE id = v_job;
    IF pg_temp.b10_n('staff.item_failed', v_job::text, NULL, NULL, jsonb_build_object('job', v_job::text, 'kind', 'message')) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (d): a failed job of no ad does not tell staff with no country and no listing';
    END IF;

    -- (e) the audit trigger: on the list, off the list, and not a screening action
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (NULL, 'screening.dial_set', 'e2e-mig', v_tag, '{}'::jsonb) RETURNING id INTO v_audit;
    IF pg_temp.b10_n('staff.setting_changed', v_audit::text, NULL, NULL, jsonb_build_object('action', 'screening.dial_set')) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (e): an action of the list did not tell staff with its action alone';
    END IF;
    SELECT count(*) INTO v_before FROM public.notices;
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta) VALUES
      (NULL, 'screening.test_start', 'e2e-mig', v_tag, '{}'::jsonb), (NULL, 'e2e.mig.screening.dial_set', 'e2e-mig', v_tag, '{}'::jsonb);
    IF (SELECT count(*) FROM public.notices) <> v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof (e): an action off the list, or one that is not a screening action, told staff';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-b10-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-stage2-b10-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM auth.users WHERE id = v_seller)
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_b10_%')
     OR EXISTS (SELECT 1 FROM public.listings WHERE title LIKE 'e2e-mig-s2b10f3 %')
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE entity_type = 'e2e-mig' AND entity_id LIKE 'e2e-mig-s2b10f3-%') THEN
    RAISE EXCEPTION 'cursor-stage2-b10 file 3 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261212030200') ON CONFLICT DO NOTHING;
