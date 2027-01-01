-- cursor-s2f1, file 1 — A REPORT OF AN AD HAS AN ENDING (brief docs/governance/briefs/cursor-s2f1.md, contracts 1, 5 and 7's counts).
--   listing_reports: status review | open | closed; outcome confirmed | cleared | gone on a closed row and nothing on another; case_id,
--   the under-18 case a report of that reason ends with; the two partial indexes follow to both unclosed states; a reporter reads their
--   unclosed rows (an ended one names who ended it; the ending is told by the notice). listing_report_close is the only writer of an ending
--   and tells the reporter once (ads.report_closed). One trigger on the ad's status ends the reports of every road; one on the case ends
--   an under-18 report with its check. The two staff readers count a report in review as not closed.
-- e2e-areas: admin-listings, ad-page

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101090500') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1: the mark 20270101090500 must be applied first';
  END IF;
  IF to_regprocedure('public.listing_report_close(uuid,text,uuid)') IS NOT NULL
     OR EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'listing_reports' AND column_name = 'case_id') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_listing_reports(uuid)'))
     IS DISTINCT FROM '2364e8acbabebf70ada6ce6c680c8446' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1: the live admin_listing_reports is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_open_report_counts(uuid[])'))
     IS DISTINCT FROM 'e136f99f7e2e2bba8f0443eff7039560' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1: the live admin_open_report_counts is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the states
ALTER TABLE public.listing_reports
  ADD COLUMN case_id uuid NULL REFERENCES public.staff_cases (id) ON DELETE SET NULL,
  DROP CONSTRAINT listing_reports_status_check,
  ADD CONSTRAINT listing_reports_status_check CHECK (status IN ('review', 'open', 'closed')),
  ADD CONSTRAINT listing_reports_outcome_check CHECK (
    (status = 'closed') = (outcome IS NOT NULL) AND (outcome IS NULL OR outcome IN ('confirmed', 'cleared', 'gone')));
COMMENT ON COLUMN public.listing_reports.status IS
  'cursor-s2f1 (contract 1): review while a judge or the under-18 check reads it, open while a person is asked, closed with its outcome.';
COMMENT ON COLUMN public.listing_reports.case_id IS
  'cursor-s2f1 (contract 2): the case of the under-18 check a report of that reason ends with.';
CREATE INDEX listing_reports_case_id_idx ON public.listing_reports (case_id);
DROP INDEX public.listing_reports_open_once;
CREATE UNIQUE INDEX listing_reports_open_once ON public.listing_reports (listing_id, reporter_id) WHERE status IN ('review', 'open');
DROP INDEX public.listing_reports_listing_idx;
CREATE INDEX listing_reports_listing_idx ON public.listing_reports (listing_id) WHERE status IN ('review', 'open');
ALTER POLICY listing_reports_own_read ON public.listing_reports
  USING (reporter_id = (SELECT auth.uid()) AND status <> 'closed');

-- ------------------------------------------------------------ 2. the one writer of an ending, and its notice
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('ads.report_closed', 'member', NULL, NULL, 20, 'ads', 'routine', 'account', false);
-- INC-1675: an event ahead of its lists has its e-mail row, switched off until its words land
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES ('ads.report_closed', 'email', true, false);

CREATE FUNCTION public.listing_report_close(p_report uuid, p_outcome text, p_by uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $close$
DECLARE
  v_reporter uuid;
  v_listing  uuid;
BEGIN
  IF p_outcome IS NULL OR p_outcome NOT IN ('confirmed', 'cleared', 'gone') THEN
    RAISE EXCEPTION 'listing_report_close: unknown outcome' USING ERRCODE = '22023';
  END IF;
  UPDATE public.listing_reports r SET status = 'closed', outcome = p_outcome, closed_by = p_by, closed_at = now()
   WHERE r.id = p_report AND r.status <> 'closed'
  RETURNING r.reporter_id, r.listing_id INTO v_reporter, v_listing;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  -- the reporter hears once how their report ended: the outcome and the ad, never the seller, the judge, a rule or another reporter
  PERFORM public.notify_emit('ads.report_closed', v_reporter, NULL, 'report:' || p_report::text,
            jsonb_build_object('listing', (SELECT l.public_id FROM public.listings l WHERE l.id = v_listing), 'state', p_outcome));
  RETURN true;
END
$close$;
COMMENT ON FUNCTION public.listing_report_close(uuid, text, uuid) IS
  'cursor-s2f1 (contract 1): the one writer of a report''s ending; false when it was ended already. Service-only.';
REVOKE ALL ON FUNCTION public.listing_report_close(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_report_close(uuid, text, uuid) TO service_role;

-- ------------------------------------------------------------ 3. every road of the ad ends its reports here (contract 5)
CREATE FUNCTION public.listing_reports_follow_status()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $follow$
DECLARE
  v_outcome text;
  v_id      uuid;
BEGIN
  -- a removal by its owner stamps deleted_at; any other removal, a refusal and a hold are a judge's or staff's; the end of its time
  -- and the owner's removal leave nothing to judge; a sale or a close by its owner answers a report that it is sold
  v_outcome := CASE
    WHEN NEW.status = 'expired' THEN 'gone'
    WHEN NEW.status = 'removed' AND NEW.deleted_at IS NOT NULL AND NEW.deleted_at IS DISTINCT FROM OLD.deleted_at THEN 'gone'
    ELSE 'confirmed' END;
  FOR v_id IN
    SELECT r.id FROM public.listing_reports r
     WHERE r.listing_id = NEW.id AND r.status IN ('review', 'open')
       -- an under-18 report ends with its own check
       AND r.case_id IS NULL
       AND (NEW.status NOT IN ('sold', 'closed') OR r.reason = 'alreadySold')
     ORDER BY r.created_at, r.id
  LOOP
    -- the seller's own move names nobody on the reporter's row
    PERFORM public.listing_report_close(v_id, v_outcome, nullif(auth.uid(), NEW.seller_id));
  END LOOP;
  RETURN NULL;
END
$follow$;
COMMENT ON FUNCTION public.listing_reports_follow_status() IS
  'cursor-s2f1 (contract 5): the one place an ad''s move ends its reports, for every road.';
REVOKE ALL ON FUNCTION public.listing_reports_follow_status() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER listing_reports_follow_status
  AFTER UPDATE OF status ON public.listings
  FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status AND NEW.status IN ('rejected', 'held', 'removed', 'expired', 'sold', 'closed'))
  EXECUTE FUNCTION public.listing_reports_follow_status();

CREATE FUNCTION public.listing_reports_follow_case()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $follow$
DECLARE
  v_id uuid;
BEGIN
  FOR v_id IN SELECT r.id FROM public.listing_reports r WHERE r.case_id = NEW.id AND r.status IN ('review', 'open') ORDER BY r.created_at, r.id LOOP
    PERFORM public.listing_report_close(v_id,
      CASE WHEN NEW.outcome = 'cleared' OR NEW.decision IN ('clear', 'release') THEN 'cleared' ELSE 'confirmed' END, NEW.closed_by);
  END LOOP;
  RETURN NULL;
END
$follow$;
COMMENT ON FUNCTION public.listing_reports_follow_case() IS
  'cursor-s2f1 (contract 2): an under-18 report of an ad ends with its check, as its case closes.';
REVOKE ALL ON FUNCTION public.listing_reports_follow_case() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER listing_reports_follow_case
  AFTER UPDATE OF state ON public.staff_cases
  FOR EACH ROW WHEN (NEW.state = 'closed' AND OLD.state IS DISTINCT FROM 'closed' AND NEW.reason = 'minor')
  EXECUTE FUNCTION public.listing_reports_follow_case();

-- ------------------------------------------------------------ 4. the two staff readers count a report in review as not closed
-- the listing's screen knows open and closed: a report a judge is reading is answered as open there
CREATE OR REPLACE FUNCTION public.admin_listing_reports(p_listing_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.door_context('staff-reader', 'listings', 'review', NULL, NULL, 'global');
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
                            'id', r.id, 'reason', r.reason, 'note', r.note,
                            'status', CASE WHEN r.status = 'closed' THEN 'closed' ELSE 'open' END,
                            'createdAt', r.created_at, 'closedAt', r.closed_at, 'outcome', r.outcome)
                          ORDER BY (r.status = 'closed'), r.created_at DESC)
                     FROM public.listing_reports r WHERE r.listing_id = p_listing_id), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.admin_listing_reports(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_listing_reports(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_open_report_counts(p_listing_ids uuid[])
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.door_context('staff-reader', 'listings', 'review', NULL, NULL, 'global');
  IF p_listing_ids IS NULL OR cardinality(p_listing_ids) > 100 THEN
    PERFORM public.door_refuse('badSize');
  END IF;
  RETURN coalesce((SELECT jsonb_object_agg(r.listing_id::text, r.n)
                     FROM (SELECT x.listing_id, count(*) AS n
                              FROM public.listing_reports x
                            WHERE x.listing_id = ANY (p_listing_ids) AND x.status IN ('review', 'open')
                            GROUP BY x.listing_id) r), '{}'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.admin_open_report_counts(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_open_report_counts(uuid[]) TO authenticated, service_role;

DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.proname = 'admin_listing_reports' AND p.pronamespace = 'public'::regnamespace)
     IS DISTINCT FROM 'fb3ffcc5e43b006aa2ff5cfd789ade4d' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1: the new admin_listing_reports is not the body this file names';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.proname = 'admin_open_report_counts' AND p.pronamespace = 'public'::regnamespace)
     IS DISTINCT FROM '444e1447846af5be33c33e065b069b66' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1: the new admin_open_report_counts is not the body this file names';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the ending is closed to the browser roles; flags and bodies.
--   (b) one unclosed report a person; a closed row has an outcome and no other has.
--   (c) an ending is written once and tells the reporter once.
--   (d) a refusal ends every report, a sale only the sold one, the owner's removal and the end of time as gone, the under-18 one never.
--   (e) the under-18 report ends with its case.
--   (f) staff count a report in review; the reporter reads their unclosed rows alone.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  -- one seller an ad, so no scratch seller meets the free-slot law
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_case   uuid;
  v_r      uuid;
  v_r2     uuid;
  v_staff  text;
  v_got    text := '';
  v_n      integer;
BEGIN
  IF has_function_privilege('anon', 'public.listing_report_close(uuid,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.listing_report_close(uuid,text,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.listing_report_close(uuid,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.listing_reports_follow_status()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.listing_reports_follow_case()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_listing_reports(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_open_report_counts(uuid[])'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1a-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || ARRAY[v_b, v_c, v_s]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], v_sl[g], v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 5) g;

    -- (b)
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[1], v_b, v_code, 'spam', 'review') RETURNING id INTO v_r;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[1], v_c, v_code, 'other', 'open') RETURNING id INTO v_r2;
    BEGIN
      INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
      VALUES (v_ads[1], v_b, v_code, 'scam', 'open');
      v_got := 'twice';
    EXCEPTION WHEN unique_violation THEN
      v_got := 'once';
    END;
    BEGIN
      UPDATE public.listing_reports SET status = 'closed' WHERE id = v_r AND listing_id = v_ads[1] AND note IS NULL;
      v_got := v_got || ' bare';
    EXCEPTION WHEN check_violation THEN
      v_got := v_got || ' outcome';
    END;
    BEGIN
      UPDATE public.listing_reports SET outcome = 'cleared' WHERE id = v_r AND listing_id = v_ads[1];
      v_got := v_got || ' early';
    EXCEPTION WHEN check_violation THEN
      v_got := v_got || ' closedonly';
    END;
    IF v_got IS DISTINCT FROM 'once outcome closedonly' THEN RAISE EXCEPTION 'cursor-s2f1 file 1 proof (b): %', v_got; END IF;

    -- (c)
    v_got := public.listing_report_close(v_r, 'cleared', NULL)::text;
    v_got := v_got || ' ' || public.listing_report_close(v_r, 'confirmed', NULL)::text;
    v_got := v_got || ' ' || (SELECT r.status || ':' || r.outcome FROM public.listing_reports r WHERE r.id = v_r);
    v_got := v_got || ' ' || (SELECT count(*)::text || ':' || max(n.facts ->> 'state') || ':' || (max(n.facts ->> 'listing') = (SELECT l.public_id FROM public.listings l WHERE l.id = v_ads[1]))::text
                                FROM public.notices n WHERE n.event = 'ads.report_closed' AND n.user_id = v_b);
    IF v_got IS DISTINCT FROM 'true false closed:cleared 1:cleared:true' THEN RAISE EXCEPTION 'cursor-s2f1 file 1 proof (c): %', v_got; END IF;

    -- (d) a refusal ends the other report as confirmed
    UPDATE public.listings SET status = 'rejected' WHERE id = v_ads[1] AND seller_id = v_sl[1];
    v_got := (SELECT r.status || ':' || r.outcome || ':' || coalesce(r.closed_by::text, 'nobody') FROM public.listing_reports r WHERE r.id = v_r2);
    -- a sale ends the sold report alone, the owner's removal the rest as gone
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[2], v_b, v_code, 'alreadySold', 'review'), (v_ads[2], v_c, v_code, 'spam', 'open');
    UPDATE public.listings SET status = 'sold' WHERE id = v_ads[2] AND seller_id = v_sl[2];
    v_got := v_got || ' ' || (SELECT string_agg(r.reason || ':' || r.status || ':' || coalesce(r.outcome, '-'), ',' ORDER BY r.reason)
                                FROM public.listing_reports r WHERE r.listing_id = v_ads[2]);
    UPDATE public.listings SET status = 'removed', deleted_at = now() WHERE id = v_ads[2] AND seller_id = v_sl[2];
    v_got := v_got || ' ' || (SELECT r.outcome FROM public.listing_reports r WHERE r.listing_id = v_ads[2] AND r.reason = 'spam');
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[4], v_b, v_code, 'spam', 'open');
    UPDATE public.listings SET status = 'expired' WHERE id = v_ads[4] AND seller_id = v_sl[4];
    v_got := v_got || ' ' || (SELECT r.outcome FROM public.listing_reports r WHERE r.listing_id = v_ads[4]);
    -- a staff removal is confirmed, and the under-18 report stays with its check
    INSERT INTO public.staff_cases (kind, person_id, reporter_id, reason, state, home_country_code)
    VALUES ('minor', v_sl[3], v_b, 'minor', 'review', v_code) RETURNING id INTO v_case;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status, case_id)
    VALUES (v_ads[3], v_b, v_code, 'under18', 'review', v_case) RETURNING id INTO v_r;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[3], v_c, v_code, 'spam', 'open') RETURNING id INTO v_r2;
    UPDATE public.listings SET status = 'removed' WHERE id = v_ads[3] AND seller_id = v_sl[3];
    v_got := v_got || ' ' || (SELECT r.outcome FROM public.listing_reports r WHERE r.id = v_r2)
                   || ' ' || (SELECT r.status FROM public.listing_reports r WHERE r.id = v_r);
    IF v_got IS DISTINCT FROM 'closed:confirmed:nobody alreadySold:closed:confirmed,spam:open:- gone gone confirmed review' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 1 proof (d): %', v_got;
    END IF;

    -- (e)
    PERFORM public.standing_case_close(v_case, 'cleared', 'clear', NULL, NULL);
    v_got := (SELECT r.status || ':' || r.outcome FROM public.listing_reports r WHERE r.id = v_r);
    IF v_got IS DISTINCT FROM 'closed:cleared' THEN RAISE EXCEPTION 'cursor-s2f1 file 1 proof (e): %', v_got; END IF;

    -- (f) the staff member: a verified authenticator, an aal2 session, and a role holding listings:review
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-rev', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-rev' AND (r.name, p.action) IN (('listings', 'view'), ('listings', 'review'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-rev';
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_ads[5], v_b, v_code, 'spam', 'review'), (v_ads[5], v_c, v_code, 'other', 'open');
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := (public.admin_open_report_counts(ARRAY[v_ads[5]]) ->> v_ads[5]::text)
             || ' ' || (SELECT string_agg(DISTINCT x ->> 'status', ',') FROM jsonb_array_elements(public.admin_listing_reports(v_ads[5])) x);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated')::text, true);
    SET LOCAL ROLE authenticated;
    SELECT count(*) INTO v_n FROM public.listing_reports;
    RESET ROLE;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || v_n::text;
    IF v_got IS DISTINCT FROM '2 open 1' THEN RAISE EXCEPTION 'cursor-s2f1 file 1 proof (f): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 1 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180000') ON CONFLICT DO NOTHING;
