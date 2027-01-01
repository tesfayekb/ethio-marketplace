-- cursor-s2f1, file 5 — HOW A REPORT ENDS WHERE NO JOB ENDS IT (brief docs/governance/briefs/cursor-s2f1.md, contracts 5, 6 and 7).
--   listing_report_settle, the minute's one write for a report of an ad in review: a read report of a live ad is cleared, a report no
--   judge will read soon waits for a person, and an already-sold question unanswered for report_sold_days waits for a person.
--   listing_still_available, the owner's answer to that question, closes the ad's already-sold reports cleared.
--   admin_listing_reports_waiting and admin_listing_report_close, staff's list of the reports no judge could settle and their ending,
--   under listings:review in the markets the caller's role reaches; nobody closes their own. The list's index.
-- e2e-areas: admin-listings, ad-page, my-listings

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180300') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 5: the mark 20270101180300 must be applied first';
  END IF;
  IF to_regprocedure('public.listing_report_settle(uuid,boolean)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 5: already applied';
  END IF;
END
$precheck$;

CREATE INDEX listing_reports_waiting_idx ON public.listing_reports (created_at, id) WHERE status = 'open';

-- ------------------------------------------------------------ 1. the minute's settling of one report
CREATE FUNCTION public.listing_report_settle(p_report uuid, p_staff boolean)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $settle$
DECLARE
  v_ad     uuid;
  v_market character(2);
  v_r      public.listing_reports%ROWTYPE;
BEGIN
  IF p_report IS NULL OR p_staff IS NULL THEN
    RETURN 'badValue';
  END IF;
  SELECT r.listing_id INTO v_ad FROM public.listing_reports r WHERE r.id = p_report;
  IF NOT FOUND THEN
    RETURN 'badValue';
  END IF;
  -- the ad, then its report (THE LOCK ORDER)
  SELECT l.home_country_code INTO v_market FROM public.listings l WHERE l.id = v_ad FOR NO KEY UPDATE;
  SELECT * INTO v_r FROM public.listing_reports r WHERE r.id = p_report FOR UPDATE;
  IF NOT FOUND OR v_r.status <> 'review' THEN
    RETURN 'unchanged';
  END IF;
  -- an under-18 report is its check's to end
  IF v_r.case_id IS NOT NULL THEN
    RETURN 'pending';
  END IF;
  IF v_r.reason = 'alreadySold' THEN
    IF v_r.created_at > now() - make_interval(days => public.screening_dial('report_sold_days', v_market)::integer) THEN
      RETURN 'pending';
    END IF;
    UPDATE public.listing_reports SET status = 'open' WHERE id = v_r.id;
    RETURN 'staff';
  END IF;
  IF p_staff THEN
    UPDATE public.listing_reports SET status = 'open' WHERE id = v_r.id;
    RETURN 'staff';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_jobs j
              WHERE j.item_kind = 'listing' AND j.item_id = v_r.listing_id AND j.state IN ('queued', 'claimed')) THEN
    RETURN 'pending';
  END IF;
  -- a reading of the report is a job of its ad that ended applied after it
  IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j
                  WHERE j.item_kind = 'listing' AND j.item_id = v_r.listing_id AND j.appeal_id IS NULL AND j.state = 'done'
                    AND j.outcome = 'applied' AND j.applied_at >= v_r.created_at) THEN
    UPDATE public.listing_reports SET status = 'open' WHERE id = v_r.id;
    RETURN 'staff';
  END IF;
  -- a reading that refused or held the ad ended the report already (the ad's move); what is left was read and kept
  PERFORM public.listing_report_close(v_r.id, 'cleared', NULL);
  RETURN 'cleared';
END
$settle$;
REVOKE ALL ON FUNCTION public.listing_report_settle(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_report_settle(uuid, boolean) TO service_role;

-- ------------------------------------------------------------ 2. the seller's answer: still available
CREATE FUNCTION public.listing_still_available(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $available$
DECLARE
  v_uid    uuid := auth.uid();
  v_report uuid;
  v_closed integer := 0;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  IF NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.id = p_listing AND l.seller_id = v_uid) THEN
    PERFORM public.door_refuse('notYourListing');
  END IF;
  -- the ad, then its reports (THE LOCK ORDER)
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing FOR NO KEY UPDATE;
  FOR v_report IN SELECT r.id FROM public.listing_reports r
                   WHERE r.listing_id = p_listing AND r.reason = 'alreadySold' AND r.status IN ('review', 'open')
                   ORDER BY r.id FOR UPDATE LOOP
    IF public.listing_report_close(v_report, 'cleared', NULL) THEN
      v_closed := v_closed + 1;
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'closed', v_closed);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_still_available', 'revise', SQLERRM);
END
$available$;
REVOKE ALL ON FUNCTION public.listing_still_available(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_still_available(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. staff's list of the reports no judge settled
CREATE FUNCTION public.admin_listing_reports_waiting(p_after uuid DEFAULT NULL, p_limit integer DEFAULT 50)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $waiting$
DECLARE
  v_ctx      public.door_ctx;
  v_after_at timestamptz;
  v_ads      jsonb;
  v_next     uuid;
BEGIN
  v_ctx := public.door_context('staff-reader', 'listings', 'review', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_after IS NOT NULL THEN
    SELECT r.created_at INTO v_after_at FROM public.listing_reports r WHERE r.id = p_after;
    IF NOT FOUND THEN
      PERFORM public.door_refuse('badValue', 'after');
    END IF;
  END IF;
  -- each ad once, by its oldest report still waiting; the next page starts after the last one's
  WITH waiting AS (
    SELECT r.listing_id, min(r.created_at) AS first_at, (array_agg(r.id ORDER BY r.created_at, r.id))[1] AS first_id
      FROM public.listing_reports r JOIN public.listings l ON l.id = r.listing_id
     WHERE r.status = 'open' AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
     GROUP BY r.listing_id
  ), page AS (
    SELECT w.*, row_number() OVER (ORDER BY w.first_at, w.first_id) AS n
      FROM waiting w
     WHERE p_after IS NULL OR (w.first_at, w.first_id) > (v_after_at, p_after)
     ORDER BY w.first_at, w.first_id
     LIMIT p_limit + 1
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'listing', l.id, 'publicId', l.public_id, 'title', l.title, 'market', l.home_country_code,
           'reports', (SELECT jsonb_agg(jsonb_build_object('id', r.id, 'reason', r.reason, 'note', r.note, 'createdAt', r.created_at)
                                        ORDER BY r.created_at, r.id)
                         FROM public.listing_reports r WHERE r.listing_id = l.id AND r.status = 'open'),
           'judge', (SELECT jsonb_build_object('decision', v.decision, 'at', v.created_at,
                            'codes', (SELECT coalesce(jsonb_agg(DISTINCT c ->> 'code'), '[]'::jsonb) FROM jsonb_array_elements(v.codes) c))
                       FROM public.screening_verdicts v
                      WHERE v.item_kind = 'listing' AND v.item_id = l.id AND v.pass IN ('first', 'second', 'appeal') AND v.decision IS NOT NULL
                      ORDER BY v.created_at DESC, v.id DESC LIMIT 1)
         ) ORDER BY p.n) FILTER (WHERE p.n <= p_limit), '[]'::jsonb),
         CASE WHEN count(*) > p_limit THEN (array_agg(p.first_id ORDER BY p.n))[p_limit] END
    INTO v_ads, v_next
    FROM page p JOIN public.listings l ON l.id = p.listing_id;
  RETURN jsonb_build_object('ok', true, 'ads', v_ads, 'next', v_next);
END
$waiting$;
REVOKE ALL ON FUNCTION public.admin_listing_reports_waiting(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_listing_reports_waiting(uuid, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. staff end one
CREATE FUNCTION public.admin_listing_report_close(p_report uuid, p_outcome text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $adminclose$
DECLARE
  v_uid    uuid := auth.uid();
  v_ad     uuid;
  v_scope  character(2);
  v_seller uuid;
  v_r      public.listing_reports%ROWTYPE;
  v_reason text;
BEGIN
  SELECT l.id, l.home_country_code INTO v_ad, v_scope
    FROM public.listing_reports r JOIN public.listings l ON l.id = r.listing_id WHERE r.id = p_report;
  PERFORM public.door_context('staff', 'listings', 'review', 'staff_moderation', v_scope, 'match');
  IF p_outcome IS NULL OR p_outcome NOT IN ('confirmed', 'cleared') THEN
    PERFORM public.door_refuse('badValue', 'outcome');
  END IF;
  v_reason := public.staff_reason(p_reason);
  -- the ad, then its report (THE LOCK ORDER)
  SELECT l.seller_id INTO v_seller FROM public.listings l WHERE l.id = v_ad FOR NO KEY UPDATE;
  SELECT * INTO v_r FROM public.listing_reports r WHERE r.id = p_report FOR UPDATE;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('badValue', 'report');
  END IF;
  IF v_r.reporter_id = v_uid OR v_seller = v_uid THEN
    PERFORM public.door_refuse('permissionDenied', 'own');
  END IF;
  IF v_r.status <> 'open' THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.listing_report_close(v_r.id, p_outcome, v_uid);
  PERFORM public.log_audit('listing.report_close', 'listing', v_ad::text,
                           jsonb_build_object('report', v_r.id, 'outcome', p_outcome, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_listing_report_close', 'staff_moderation', SQLERRM);
END
$adminclose$;
REVOKE ALL ON FUNCTION public.admin_listing_report_close(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_listing_report_close(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the grants and the list's index.
--   (b) the settling: an unread report goes to a person, a read one of a live ad is cleared, a running job leaves it; an already-sold
--       question waits its days, then goes to a person.
--   (c) the owner's answer clears the already-sold reports of their own ad alone.
--   (d) the list, scoped to the staff member's market, pages oldest first; the close refuses another's rules and ends an open report once.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_rp     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid()];
  v_s      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_r      uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_job    uuid;
  v_staff  text;
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.listing_report_settle(uuid,boolean)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.listing_still_available(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_listing_reports_waiting(uuid,integer)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_listing_report_close(uuid,text,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_listing_report_close(uuid,text,text)'::regprocedure, 'EXECUTE')
     OR NOT EXISTS (SELECT 1 FROM pg_index i JOIN pg_class c ON c.oid = i.indexrelid
                     WHERE c.relname = 'listing_reports_waiting_idx' AND i.indrelid = 'public.listing_reports'::regclass AND i.indisvalid) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 5 proof (a): the grants or the index differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1e-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || v_rp || ARRAY[v_s]) u;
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
    SELECT v_ads[g], v_sl[g], v_cat, v_city, v_tag || ' ad ' || g, 'scratch description ' || g, v_code, 'active', now(), now(),
           now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 3) g;

    -- (b)
    INSERT INTO public.listing_reports (id, listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_r[1], v_ads[1], v_rp[1], v_code, 'spam', 'review'), (v_r[2], v_ads[1], v_rp[2], v_code, 'scam', 'review');
    v_job := public.screening_enqueue('listing', v_ads[1]);
    v_got := public.listing_report_settle(v_r[1], false);
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'applied', applied_at = now() WHERE j.id = v_job;
    v_got := v_got || ' ' || public.listing_report_settle(v_r[1], false) || ' ' || public.listing_report_settle(v_r[1], false);
    UPDATE public.screening_jobs j SET outcome = 'shadow' WHERE j.id = v_job;
    v_got := v_got || ' ' || public.listing_report_settle(v_r[2], false);
    -- read in its own statement: one statement's own reads do not see what its functions wrote
    v_got := v_got || ' ' || (SELECT r.status FROM public.listing_reports r WHERE r.id = v_r[2]);
    INSERT INTO public.listing_reports (id, listing_id, reporter_id, home_country_code, reason, status)
    VALUES (v_r[3], v_ads[2], v_rp[1], v_code, 'alreadySold', 'review');
    v_got := v_got || ' ' || public.listing_report_settle(v_r[3], true);
    UPDATE public.listing_reports SET created_at = now() - interval '60 days' WHERE id = v_r[3] AND listing_id = v_ads[2];
    v_got := v_got || ' ' || public.listing_report_settle(v_r[3], false);
    IF v_got IS DISTINCT FROM 'pending cleared unchanged staff open pending staff' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 5 proof (b): %', v_got;
    END IF;

    -- (c)
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(v_sl || ARRAY[v_s]) u, unnest(ARRAY['revise', 'staff_moderation']) act ON CONFLICT DO NOTHING;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_sl[1]::text, 'role', 'authenticated')::text, true);
    v_got := coalesce(public.listing_still_available(v_ads[2]) ->> 'message', 'taken');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_sl[2]::text, 'role', 'authenticated')::text, true);
    v_got := v_got || ' ' || (public.listing_still_available(v_ads[2]) ->> 'closed');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT r.status || ':' || r.outcome FROM public.listing_reports r WHERE r.id = v_r[3]);
    IF v_got IS DISTINCT FROM 'notYourListing 1 closed:cleared' THEN RAISE EXCEPTION 'cursor-s2f1 file 5 proof (c): %', v_got; END IF;

    -- (d) the staff member of the scratch market alone, with a second factor
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-rev', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-rev' AND (r.name, p.action) IN (('listings', 'view'), ('listings', 'review'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-rev';
    UPDATE public.listing_reports SET status = 'open', created_at = now() - interval '2 days' WHERE id = v_r[2] AND listing_id = v_ads[1];
    INSERT INTO public.listing_reports (id, listing_id, reporter_id, home_country_code, reason, status, created_at)
    VALUES (v_r[4], v_ads[3], v_s, v_code, 'copyright', 'open', now() - interval '1 day');
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_listing_reports_waiting(NULL, 1);
    v_got := jsonb_array_length(v_ans -> 'ads')::text || ':' || ((v_ans -> 'ads' -> 0 ->> 'listing') = v_ads[1]::text)::text
             || ':' || ((v_ans ->> 'next') = v_r[2]::text)::text;
    v_ans := public.admin_listing_reports_waiting((v_ans ->> 'next')::uuid, 1);
    v_got := v_got || ' ' || ((v_ans -> 'ads' -> 0 ->> 'listing') = v_ads[3]::text)::text || ':' || coalesce(v_ans ->> 'next', 'end')
             || ':' || (v_ans -> 'ads' -> 0 -> 'reports' -> 0 ->> 'reason');
    v_got := v_got || ' ' || split_part(public.admin_listing_report_close(v_r[2], 'gone', 'scratch reason of a close') ->> 'message', ':', 2)
             || ' ' || (public.admin_listing_report_close(v_r[2], 'confirmed', 'short') ->> 'message')
             || ' ' || (public.admin_listing_report_close(v_r[4], 'cleared', 'scratch reason of a close') ->> 'message')
             || ' ' || (public.admin_listing_report_close(v_r[2], 'confirmed', 'scratch reason of a close') ->> 'ok');
    v_got := v_got || ' ' || (public.admin_listing_report_close(v_r[2], 'cleared', 'scratch reason of a close') ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT r.status || ':' || r.outcome || ':' || (r.closed_by = v_s)::text FROM public.listing_reports r WHERE r.id = v_r[2]);
    IF v_got IS DISTINCT FROM '1:true:true true:end:copyright outcome reasonRequired permissionDenied:own true nothingChanged closed:confirmed:true' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 5 proof (d): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 5 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101180400') ON CONFLICT DO NOTHING;
