-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 7 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 8, THE END OF AN UNDER-18 PAUSE (INC-1723): once a day a pause whose last word is older than minor_close_days
--   closes its account; the erasure queue and its one writer, and the count the Operations page shows.
-- Chained after the mark 20261227130500; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130500') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 7: the mark 20261227130500 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130600') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 7: the mark 20261227130600 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.account_status_set(uuid, text, text)'::regprocedure)
     IS DISTINCT FROM '7f7033bcc4e751ddaf4427a74ea531c6' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 7: the live account_status_set is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_pause_end(uuid, uuid, text)'::regprocedure)
     IS DISTINCT FROM 'fd664b42ebe21e112ad06419956c6463' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 7: the live minor_pause_end is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_pause_resume(uuid, uuid, text)'::regprocedure)
     IS DISTINCT FROM '6653ed892693e54a9762ec2b29810603' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 7: the live minor_pause_resume is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dial, the pause's own mark, and the queue
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('minor_close_days', NULL, 30, 1, 180, false, true);
-- an account closed once for a pause is not closed for it again: a person who opens it again has decided
ALTER TABLE public.minor_pauses ADD COLUMN closed_at timestamptz NULL;
-- a pause a person put back counts its days from that moment
ALTER TABLE public.minor_pauses ADD COLUMN resumed_at timestamptz NULL;

CREATE TABLE public.erasure_queue (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind              text NOT NULL DEFAULT 'person' CHECK (kind = 'person'),
  person_id         uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  reason            text NOT NULL CHECK (reason ~ '^[a-z][a-z_]{1,31}$'),
  asked_at          timestamptz NOT NULL DEFAULT now(),
  done_at           timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.erasure_queue IS
  'cursor-stage3-x3 (contract 8): a person whose data waits to be erased, written by erasure_queue_add and taken back by erasure_queue_drop alone; the "Your data" work reads it and asks record_held first. Service role only.';
CREATE UNIQUE INDEX erasure_queue_waiting_idx ON public.erasure_queue (person_id) WHERE done_at IS NULL;
CREATE INDEX erasure_queue_person_idx ON public.erasure_queue (person_id);
REVOKE ALL ON public.erasure_queue FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.erasure_queue TO service_role;
ALTER TABLE public.erasure_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY erasure_queue_deny_select ON public.erasure_queue FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY erasure_queue_deny_insert ON public.erasure_queue FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY erasure_queue_deny_update ON public.erasure_queue FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY erasure_queue_deny_delete ON public.erasure_queue FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER erasure_queue_updated_at BEFORE UPDATE ON public.erasure_queue
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE FUNCTION public.erasure_queue_add(p_person uuid, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $add$
BEGIN
  INSERT INTO public.erasure_queue (person_id, reason, home_country_code)
  SELECT p.user_id, p_reason, p.home_country_code FROM public.profiles p WHERE p.user_id = p_person
  ON CONFLICT (person_id) WHERE done_at IS NULL DO NOTHING;
  RETURN FOUND;
END
$add$;
COMMENT ON FUNCTION public.erasure_queue_add(uuid, text) IS
  'cursor-stage3-x3 (contract 8): the one writer of the erasure queue: a person waits in it once. True when the row is new.';
REVOKE ALL ON FUNCTION public.erasure_queue_add(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.erasure_queue_add(uuid, text) TO service_role;

CREATE FUNCTION public.erasure_queue_drop(p_person uuid, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $drop$
BEGIN
  DELETE FROM public.erasure_queue q WHERE q.person_id = p_person AND q.reason = p_reason AND q.done_at IS NULL;
  RETURN FOUND;
END
$drop$;
COMMENT ON FUNCTION public.erasure_queue_drop(uuid, text) IS
  'cursor-stage3-x3 (contract 8): a person whose account is given back, or whose pause ended, waits in the erasure queue no more for that reason.';
REVOKE ALL ON FUNCTION public.erasure_queue_drop(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.erasure_queue_drop(uuid, text) TO service_role;

-- the account's one status writer, and the two that end a pause and put one back, know the queue
CREATE OR REPLACE FUNCTION public.account_status_set(p_person uuid, p_status text, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_shop public.shops%ROWTYPE;
BEGIN
  UPDATE public.profiles
     SET account_status = p_status,
         status_reason = CASE WHEN p_status = 'deactivated' THEN btrim(p_reason) ELSE NULL END,
         updated_at = now()
   WHERE user_id = p_person;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  PERFORM public.log_audit('user.status_change', 'profiles', p_person::text,
    jsonb_build_object('status', p_status, 'reason', btrim(coalesce(p_reason, ''))));
  -- a suspended owner's shop is suspended with them; given back, it is closed, and its owner opens it again
  UPDATE public.shops s SET state = CASE WHEN p_status = 'deactivated' THEN 'suspended' ELSE 'closed' END
   WHERE s.owner_id = p_person AND (s.state = 'suspended') <> (p_status = 'deactivated') RETURNING * INTO v_shop;
  IF FOUND THEN
    PERFORM public.shop_log(v_shop.id, auth.uid(), CASE WHEN p_status = 'deactivated' THEN 'suspended' ELSE 'closed' END);
  END IF;
  -- cursor-stage3-x3 (contract 8): an account given back is not erased
  IF p_status = 'active' THEN
    PERFORM public.erasure_queue_drop(p_person, 'minor');
  END IF;
  RETURN true;
END
$body$;
CREATE OR REPLACE FUNCTION public.minor_pause_end(p_pause uuid, p_by uuid, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_pause public.minor_pauses%ROWTYPE;
BEGIN
  UPDATE public.minor_pauses p SET ended_at = now(), ended_by_ai = p_by IS NULL, ended_by = p_by, ended_reason = p_reason
   WHERE p.id = p_pause AND p.ended_at IS NULL RETURNING p.* INTO v_pause;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  UPDATE public.minor_appeals a SET state = 'granted', decided_by = p_by, decided_reason = CASE WHEN p_by IS NOT NULL THEN p_reason END, decided_at = now(), claim = NULL, lease_until = NULL
   WHERE a.pause_id = p_pause AND a.state = 'open';
  PERFORM public.minor_case_close(v_pause.check_id, 'release', p_by, p_reason);
  -- cursor-stage3-x3 (contract 8): a person whose pause ended is not erased for it
  PERFORM public.erasure_queue_drop(v_pause.person_id, 'minor');
  PERFORM public.notify_emit('appeal.result', v_pause.person_id, NULL, 'pause:' || p_pause::text || ':' || floor(extract(epoch FROM clock_timestamp()))::bigint::text,
                             jsonb_build_object('kind', 'minor', 'state', 'granted'));
  RETURN true;
END
$core$;
CREATE OR REPLACE FUNCTION public.minor_pause_resume(p_pause uuid, p_by uuid, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_pause public.minor_pauses%ROWTYPE;
  v_conv  uuid;
BEGIN
  SELECT * INTO v_pause FROM public.minor_pauses p WHERE p.id = p_pause;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_pause.person_id FOR UPDATE;
  -- the words are looked for again: a pause never stands on words that are gone or no longer the person's
  SELECT i.conversation_id INTO v_conv FROM public.age_checks k CROSS JOIN LATERAL public.age_item(k.item_kind, k.item_id) i WHERE k.id = v_pause.check_id;
  UPDATE public.minor_pauses p
     SET ended_at = NULL, ended_by_ai = NULL, ended_by = NULL, ended_reason = NULL, by_ai = false, started_by = p_by, reason = p_reason,
         -- cursor-stage3-x3 (contract 8): its days count from now
         resumed_at = now(), closed_at = NULL
   WHERE p.id = p_pause AND p.ended_at IS NOT NULL AND NOT public.minor_paused(p.person_id)
     AND EXISTS (SELECT 1 FROM public.age_checks k WHERE k.id = p.check_id AND public.minor_quote_ok(p.person_id, p.quote, k.item_kind, k.item_id, v_conv));
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  UPDATE public.staff_cases c SET outcome = 'confirmed', decision = 'pause', closed_by = p_by, closed_note = p_reason
   WHERE c.id = (SELECT k.case_id FROM public.age_checks k WHERE k.id = v_pause.check_id) AND c.state = 'closed';
  PERFORM public.notify_emit('standing.paused', v_pause.person_id, NULL, 'pause:' || p_pause::text || ':' || floor(extract(epoch FROM clock_timestamp()))::bigint::text,
                             jsonb_build_object('state', 'paused'));
  RETURN true;
END
$body$;
CREATE FUNCTION public.admin_erasure_queue()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
BEGIN
  PERFORM public.door_context('staff-reader', 'operations', 'view', NULL, NULL, 'global');
  RETURN (SELECT jsonb_build_object('waiting', count(*), 'oldest_at', min(q.asked_at)) FROM public.erasure_queue q WHERE q.done_at IS NULL);
END
$list$;
COMMENT ON FUNCTION public.admin_erasure_queue() IS
  'cursor-stage3-x3 (contract 8): how many people wait in the erasure queue and since when, for the Operations page; it names nobody.';
REVOKE ALL ON FUNCTION public.admin_erasure_queue() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_erasure_queue() TO authenticated, service_role;


-- ------------------------------------------------------------ 2. when a pause closes its account
CREATE FUNCTION public.minor_close_at(p_pause uuid)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $at$
  -- the last word on it: the appeal a person kept, or the end of the time to appeal; an appeal still open has no last word
  SELECT CASE WHEN p.ended_at IS NULL AND NOT EXISTS (SELECT 1 FROM public.minor_appeals a WHERE a.pause_id = p.id AND a.state = 'open') THEN
           greatest(p.resumed_at,
                    coalesce((SELECT max(a.decided_at) FROM public.minor_appeals a WHERE a.pause_id = p.id AND a.state = 'kept'),
                             p.created_at + make_interval(days => public.screening_dial('appeal.window_days', p.home_country_code)::integer)))
           + make_interval(days => public.screening_dial('minor_close_days', p.home_country_code)::integer) END
    FROM public.minor_pauses p WHERE p.id = p_pause
$at$;
COMMENT ON FUNCTION public.minor_close_at(uuid) IS
  'cursor-stage3-x3 (contract 8): the day an under-18 pause closes its account, or null while its appeal is open or once it was lifted.';
REVOKE ALL ON FUNCTION public.minor_close_at(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_close_at(uuid) TO service_role;

CREATE FUNCTION public.minor_close_core(p_only uuid[] DEFAULT NULL)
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
BEGIN
  FOR v_pause, v_person IN
    SELECT p.id, p.person_id FROM public.minor_pauses p
     WHERE p.ended_at IS NULL AND p.closed_at IS NULL AND (p_only IS NULL OR p.id = ANY (p_only)) AND public.minor_close_at(p.id) <= now()
     ORDER BY p.created_at, p.id LIMIT v_batch
  LOOP
    v_looked := v_looked + 1;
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
  END LOOP;
  RETURN jsonb_build_object('looked', v_looked, 'closed', v_closed);
END
$close$;
COMMENT ON FUNCTION public.minor_close_core(uuid[]) IS
  'cursor-stage3-x3 (contract 8, INC-1723): an under-18 pause whose last word is older than minor_close_days closes its account: its ads end, its link to the bot ends, and the person waits in the erasure queue. With a list of pauses, those alone.';
REVOKE ALL ON FUNCTION public.minor_close_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_close_core(uuid[]) TO service_role;

CREATE FUNCTION public.minor_close()
RETURNS jsonb
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $close$
  SELECT public.minor_close_core(NULL)
$close$;
COMMENT ON FUNCTION public.minor_close() IS
  'cursor-stage3-x3 (contract 8): the daily job''s core.';
REVOKE ALL ON FUNCTION public.minor_close() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_close() TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('minor-close', 'sql', 'minor_close', 86400);
DO $cron$ BEGIN PERFORM cron.schedule('minor-close', '11 3 * * *', 'SELECT public.job_run(''minor-close'')'); END $cron$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.account_status_set(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_status_set(uuid, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.minor_pause_end(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_end(uuid, uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.minor_pause_resume(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_resume(uuid, uuid, text) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-7
-- (a) no appeal: one day before and one day after; (b) an appeal open, kept a day short, and kept a day past; (c) a pause that was lifted;
-- (d) a person who opened the account again is not closed again and waits in no queue, a pause put back counts anew; (e) the queue's count and who may read it
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_days   interval;
  v_check  uuid;
  v_one    uuid;
  v_two    uuid;
  v_three  uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f7-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c, v_o]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c, v_o) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_c, v_o]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof: the scratch market has no anchor'; END IF;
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
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c, v_o]) u, unnest(ARRAY['staff_config']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_o, v_o, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_o, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ops', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ops' AND (r.name, p.action) IN (('operations', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-ops';
    v_days := make_interval(days => public.screening_dial('appeal.window_days', v_code)::integer + public.screening_dial('minor_close_days', v_code)::integer);
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_a, 'listing', v_ad, repeat('a', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code, created_at) VALUES (v_a, v_check, 'scratch description', true, v_code, now() - v_days + interval '1 day') RETURNING id INTO v_one;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_b, 'listing', v_ad, repeat('b', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code, created_at) VALUES (v_b, v_check, 'e2e quote', true, v_code, now() - v_days - interval '9 days') RETURNING id INTO v_two;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_c, 'listing', v_ad, repeat('c', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code, created_at, ended_at, ended_by_ai) VALUES (v_c, v_check, 'e2e quote', true, v_code, now() - v_days - interval '9 days', now(), true) RETURNING id INTO v_three;
    INSERT INTO public.telegram_links (user_id, chat_id) VALUES (v_a, 7000000000000000 + floor(random() * 1000000000)::bigint);
    INSERT INTO public.minor_appeals (pause_id, level, statement) VALUES (v_two, 2, 'an e2e statement');
    -- (a)
    v_got := (public.minor_close_core(ARRAY[v_one]))::text;
    UPDATE public.minor_pauses SET created_at = now() - v_days - interval '1 day' WHERE id = v_one;
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_one]))::text;
    v_got := v_got || ' ' || (SELECT p.account_status || ':' || p.status_reason FROM public.profiles p WHERE p.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'));
    v_got := v_got || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ad);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.telegram_links l WHERE l.user_id = v_a);
    v_got := v_got || ' ' || (SELECT string_agg(q.kind || ':' || q.reason, ',') FROM public.erasure_queue q WHERE q.person_id = v_a);
    IF v_got IS DISTINCT FROM '{"closed": 0, "looked": 0} {"closed": 1, "looked": 1} deactivated:minor removed 0 person:minor' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof (a): the pause left %', v_got;
    END IF;
    -- (b)
    v_got := (public.minor_close_core(ARRAY[v_two]) ->> 'closed');
    UPDATE public.minor_appeals SET state = 'kept', decided_at = now() - make_interval(days => public.screening_dial('minor_close_days', v_code)::integer) + interval '1 day' WHERE pause_id = v_two;
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_two]) ->> 'closed');
    UPDATE public.minor_appeals SET decided_at = decided_at - interval '2 days' WHERE pause_id = v_two;
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_two]) ->> 'closed');
    -- (c)
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_three]) ->> 'closed');
    -- (d)
    PERFORM public.account_status_set(v_b, 'active', NULL);
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_two]) ->> 'closed');
    v_got := v_got || ' ' || (public.erasure_queue_add(v_b, 'minor'))::text;
    IF v_got IS DISTINCT FROM '0 0 1 0 0 true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof (b): the pauses closed %', v_got; END IF;
    -- (d) put back by a person: the queue lets go at the end, and the days count anew from the moment it was put back
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    v_got := (public.minor_pause_end(v_one, v_o, 'an e2e reason'))::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.erasure_queue q WHERE q.person_id = v_a);
    v_got := v_got || ' ' || (public.minor_pause_resume(v_one, v_o, 'an e2e reason'))::text;
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_one]) ->> 'closed');
    UPDATE public.minor_pauses SET resumed_at = now() - make_interval(days => public.screening_dial('minor_close_days', v_code)::integer) - interval '1 day' WHERE id = v_one;
    v_got := v_got || ' ' || (public.minor_close_core(ARRAY[v_one]) ->> 'closed');
    IF v_got IS DISTINCT FROM 'true 0 true 0 1' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof (d): the pause put back answered %', v_got; END IF;
    -- (e)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := ((public.admin_erasure_queue() ->> 'waiting')::integer >= 2)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    BEGIN
      PERFORM public.admin_erasure_queue();
      v_got := v_got || ' open';
    EXCEPTION WHEN SQLSTATE 'PGRST' OR SQLSTATE 'P0D01' THEN
      v_got := v_got || ' ' || coalesce(substring(SQLERRM FROM 'permissionDenied'), 'other');
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || has_table_privilege('authenticated', 'public.erasure_queue', 'SELECT')::text;
    IF v_got IS DISTINCT FROM 'true permissionDenied false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof (e): the queue answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-7-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-7-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f7-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 7 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-7
INSERT INTO public.migration_marks (version) VALUES ('20261227130600') ON CONFLICT DO NOTHING;
