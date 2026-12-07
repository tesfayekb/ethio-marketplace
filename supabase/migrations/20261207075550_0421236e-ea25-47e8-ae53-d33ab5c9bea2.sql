-- Cursor stage 2, pull request B, part 2 (second half, first task), file 6 of 9 — THE APPEAL DOOR MAKES THE JOB; A FAILED JOB IS A PERSON'S (brief
-- docs/governance/briefs/cursor-stage2-b3.md, Part B).
--   Four functions are redeclared whole, each byte for byte the live body apart from its named lines:
--   1. appeal_listing: after the insert of the appeal row, in the same transaction and under the ad's lock, it calls screening_enqueue('listing',
--      the ad, the new row's id) (file 1): every first appeal is one open work item at stage appeal. Nothing else changes (the refusals, the
--      sentence's cleaning, the answer); a refused appeal writes no job.
--   2. admin_screening_exceptions, admin_screening_overview and admin_decide_appeal: the one decisive line calls screening_appeal_for_person(the
--      appeal) instead of screening_appeal_person_decides(level, country): a first appeal whose job failed (law 1: an item the AI failed to judge
--      three times) is a person's, listed and counted and decided as the appeals of a person already are. The old function stays, called by the
--      new one.
-- The grants are restated as they stood (revoke from PUBLIC and anon; execute for signed-in people and the service role; each door gates itself).
-- Chained after 20261207100400; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261207100400') THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6: the previous mark 20261207100400 must be applied first';
  END IF;
  IF to_regprocedure('public.screening_appeal_for_person(uuid)') IS NULL OR to_regprocedure('public.screening_enqueue(text,uuid,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6: the functions of file 1 must exist';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.appeal_listing(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'fb4696b3b5b24bbd4354a85a96c7b824' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6: the live appeal_listing body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure)
     IS DISTINCT FROM 'ca439a9f7df593679f7c84c860b47828' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6: the live admin_screening_exceptions body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_overview()'::regprocedure)
     IS DISTINCT FROM '1937b4dbe55d9ffaaf0b8b332a00559e' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6: the live admin_screening_overview body is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_decide_appeal(uuid,text,text)'::regprocedure)
     IS DISTINCT FROM '9b4bc5cd2461c0b9bdf48f25cd798fa4' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6: the live admin_decide_appeal body is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.appeal_listing(p_listing uuid, p_sentence text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx      public.door_ctx;
  v_uid      uuid;
  v_seller   uuid;
  v_country  character(2);
  v_chk      jsonb;
  v_sentence text;
  v_appeal   uuid;
BEGIN
  -- Stage 2 (A4), Part C: the seller's first appeal of the ad's present refusal. It writes that row and, by the one enqueue, the one job that
  -- reads it (B3: the second AI's work item), in this transaction and under the ad's lock.
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  v_uid := v_ctx.uid;
  SELECT l.seller_id, l.home_country_code INTO v_seller, v_country FROM public.listings l WHERE l.id = p_listing;
  IF v_seller IS NULL OR v_seller <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- the ad's row is locked, after the ownership check (a stranger never locks it) and before the check that reads the appeals: two sends at once
  -- answer one success and one alreadyAppealed
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing FOR UPDATE;
  v_chk := public.screening_appeal_check(p_listing);
  IF (v_chk ->> 'refusal') IS NOT NULL THEN PERFORM public.door_refuse(v_chk ->> 'refusal'); END IF;
  -- the sentence is a person's words, stored as data: tabs and line breaks become one space, other control characters go, spaces collapse
  v_sentence := btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p_sentence, ''), '[\t\r\n\v\f]+', ' ', 'g'), '[[:cntrl:]]', '', 'g'), ' {2,}', ' ', 'g'));
  IF v_sentence = '' OR char_length(v_sentence) > 500 THEN PERFORM public.door_refuse('badValue', 'sentence'); END IF;
  INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
  VALUES ('listing', p_listing, p_listing, (v_chk ->> 'verdict_id')::uuid, v_uid, v_country, v_sentence, 1)
  RETURNING id INTO v_appeal;
  PERFORM public.screening_enqueue('listing', p_listing, v_appeal);
  RETURN jsonb_build_object('ok', true, 'level', 1);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('appeal_listing', 'appeal', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.appeal_listing(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_listing(uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_screening_exceptions(p_kind text, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: what a person decides — the ads held, or the open appeals a person decides; oldest first.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_kind IS NULL OR p_kind NOT IN ('held', 'appeal') THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  IF p_kind = 'held' THEN
    WITH hits AS MATERIALIZED (
      SELECT l.id, l.updated_at FROM public.listings l
       WHERE l.status = 'held' AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
    ), page AS (
      SELECT h.id, h.updated_at FROM hits h ORDER BY h.updated_at ASC, h.id ASC LIMIT p_limit OFFSET p_offset
    )
    SELECT jsonb_build_object(
             'total', (SELECT count(*) FROM hits),
             'rows', coalesce((
               SELECT jsonb_agg(jsonb_build_object(
                        'listing_id', l.id, 'title', l.title, 'country', l.home_country_code,
                        'held_at', coalesce(v.created_at, l.updated_at),
                        'severe', coalesce(l.screening ->> 'severe', '') = 'true',
                        'codes', coalesce(v.codes, '[]'::jsonb))
                      ORDER BY pg.updated_at ASC, pg.id ASC)
                 FROM page pg
                 JOIN public.listings l ON l.id = pg.id
                 LEFT JOIN public.screening_verdicts v
                        ON v.id = CASE WHEN l.screening ->> 'verdict_id' ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                                       THEN (l.screening ->> 'verdict_id')::uuid END), '[]'::jsonb))
      INTO v_answer;
  ELSE
    WITH hits AS MATERIALIZED (
      SELECT a.id, a.created_at FROM public.screening_appeals a
       WHERE a.state = 'open' AND public.screening_appeal_for_person(a.id)
         AND (v_ctx.countries IS NULL OR a.home_country_code = ANY (v_ctx.countries))
    ), page AS (
      SELECT h.id, h.created_at FROM hits h ORDER BY h.created_at ASC, h.id ASC LIMIT p_limit OFFSET p_offset
    )
    SELECT jsonb_build_object(
             'total', (SELECT count(*) FROM hits),
             'rows', coalesce((
               SELECT jsonb_agg(jsonb_build_object(
                        'appeal_id', a.id, 'listing_id', a.listing_id, 'level', a.level, 'country', a.home_country_code,
                        'sentence', a.sentence, 'asked_at', a.created_at, 'codes', v.codes)
                      ORDER BY pg.created_at ASC, pg.id ASC)
                 FROM page pg
                 JOIN public.screening_appeals a ON a.id = pg.id
                 JOIN public.screening_verdicts v ON v.id = a.verdict_id), '[]'::jsonb))
      INTO v_answer;
  END IF;
  RETURN v_answer;
END $function$;
REVOKE ALL ON FUNCTION public.admin_screening_exceptions(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_exceptions(text, integer, integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_screening_overview()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: the screening area's overview — screening:view, scoped by the ads' home country.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  WITH jobs_open AS (
    SELECT j.stage,
           CASE WHEN now() - j.created_at < interval '1 minute' THEN 'under_1m'
                WHEN now() - j.created_at < interval '10 minutes' THEN 'under_10m'
                WHEN now() - j.created_at < interval '1 hour' THEN 'under_1h'
                ELSE 'older' END AS band
      FROM public.screening_jobs j JOIN public.listings l ON l.id = j.listing_id
     WHERE j.state IN ('queued', 'claimed') AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), jobs_failed AS (
    SELECT j.id, j.listing_id, j.stage, j.tries, j.last_failure, j.updated_at
      FROM public.screening_jobs j JOIN public.listings l ON l.id = j.listing_id
     WHERE j.state = 'failed' AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), verd AS (
    SELECT v.decision, v.pass, v.blocked, v.created_at
      FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
     WHERE v.created_at > now() - interval '7 days' AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), applied AS (
    SELECT count(*) AS n
      FROM public.screening_jobs j JOIN public.listings l ON l.id = j.listing_id
     WHERE j.outcome = 'applied' AND j.updated_at > now() - interval '7 days'
       AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), held AS (
    SELECT l.updated_at FROM public.listings l
     WHERE l.status = 'held' AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), appeals AS (
    SELECT a.created_at FROM public.screening_appeals a
     WHERE a.state = 'open' AND public.screening_appeal_for_person(a.id)
       AND (v_ctx.countries IS NULL OR a.home_country_code = ANY (v_ctx.countries))
  )
  SELECT jsonb_build_object(
    'jobs_waiting', coalesce((SELECT jsonb_agg(jsonb_build_object('stage', x.stage, 'band', x.band, 'count', x.n) ORDER BY x.stage, x.band)
                                FROM (SELECT o.stage, o.band, count(*) AS n FROM jobs_open o GROUP BY o.stage, o.band) x), '[]'::jsonb),
    'jobs_failed', jsonb_build_object(
      'count', (SELECT count(*) FROM jobs_failed),
      'rows', coalesce((SELECT jsonb_agg(jsonb_build_object('job_id', f.id, 'listing_id', f.listing_id, 'stage', f.stage, 'tries', f.tries,
                                                            'failure', f.last_failure, 'at', f.updated_at) ORDER BY f.updated_at DESC, f.id)
                          FROM (SELECT * FROM jobs_failed ORDER BY updated_at DESC, id LIMIT 50) f), '[]'::jsonb)),
    'decided_1d', coalesce((SELECT jsonb_agg(jsonb_build_object('decision', x.decision, 'count', x.n) ORDER BY x.decision)
                              FROM (SELECT d.decision, count(*) AS n FROM verd d
                                     WHERE d.decision IS NOT NULL AND d.created_at > now() - interval '1 day' GROUP BY d.decision) x), '[]'::jsonb),
    'decided_7d', coalesce((SELECT jsonb_agg(jsonb_build_object('decision', x.decision, 'count', x.n) ORDER BY x.decision)
                              FROM (SELECT d.decision, count(*) AS n FROM verd d WHERE d.decision IS NOT NULL GROUP BY d.decision) x), '[]'::jsonb),
    'automatic_7d', (SELECT n FROM applied),
    'person_7d', (SELECT count(*) FROM verd d WHERE d.pass = 'person'),
    'automatic_share_7d', (SELECT round((SELECT n FROM applied)::numeric
                                        / nullif((SELECT n FROM applied) + (SELECT count(*) FROM verd d WHERE d.pass = 'person'), 0), 3)),
    'held', jsonb_build_object('count', (SELECT count(*) FROM held),
                               'oldest_seconds', (SELECT floor(extract(epoch FROM now() - min(h.updated_at)))::bigint FROM held h)),
    'appeals_for_person', jsonb_build_object('count', (SELECT count(*) FROM appeals),
                                             'oldest_seconds', (SELECT floor(extract(epoch FROM now() - min(a.created_at)))::bigint FROM appeals a)),
    'blocked_1d', (SELECT count(*) FROM verd d WHERE d.blocked AND d.created_at > now() - interval '1 day'),
    'switches', jsonb_build_object(
      'site', (SELECT s.value = 1 FROM public.screening_dials s WHERE s.dial = 'auto_decide.listing' AND s.country_code IS NULL),
      'markets', coalesce((SELECT jsonb_agg(jsonb_build_object('country', m.country_code,
                                                               'on', coalesce((SELECT d.value FROM public.screening_dials d
                                                                                WHERE d.dial = 'auto_decide.listing' AND d.country_code = m.country_code),
                                                                              (SELECT s.value FROM public.screening_dials s
                                                                                WHERE s.dial = 'auto_decide.listing' AND s.country_code IS NULL)) = 1)
                                               ORDER BY m.country_code)
                             FROM public.markets m WHERE v_ctx.countries IS NULL OR m.country_code = ANY (v_ctx.countries)), '[]'::jsonb)),
    'pass_marks_set', NOT EXISTS (SELECT 1 FROM public.screening_dials d WHERE NOT d.sealed AND public.screening_dial_private(d.dial)))
    INTO v_answer;
  RETURN v_answer;
END $function$;
REVOKE ALL ON FUNCTION public.admin_screening_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_overview() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_decide_appeal(p_appeal uuid, p_outcome text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_scope   character(2);
  v_listing uuid;
  v_reason  text := btrim(coalesce(p_reason, ''));
  v_appeal  public.screening_appeals%ROWTYPE;
  v_judged  text;
  v_status  text;
  v_seller  uuid;
  v_verdict uuid;
  v_stale   boolean;
BEGIN
  -- Stage 2 (A4), Part C: a person decides an open appeal that a person decides. screening:decide with its second factor, the dial
  -- staff_moderation, the authority over the appeal's market (matched).
  -- the first read of the appeal takes no lock: it names the appeal's market (the authority) and the appeal's ad (the lock below)
  SELECT a.home_country_code, a.listing_id INTO v_scope, v_listing FROM public.screening_appeals a WHERE a.id = p_appeal;
  PERFORM public.door_context('staff', 'screening', 'decide', 'staff_moderation', v_scope, 'match');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_outcome IS NULL OR p_outcome NOT IN ('upheld', 'overturned') THEN PERFORM public.door_refuse('badValue', 'outcome'); END IF;
  -- DEC-566, the lock order: the ad's row first, then the appeal's row (every writer of an ad's status holds the ad before any of its appeals)
  SELECT l.status, l.seller_id INTO v_status, v_seller FROM public.listings l WHERE l.id = v_listing FOR UPDATE;
  SELECT * INTO v_appeal FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal that is not there, or no longer open, was settled while the person read it
  IF NOT FOUND OR v_appeal.state <> 'open' THEN PERFORM public.door_refuse('staleAppeal'); END IF;
  IF NOT public.screening_appeal_for_person(v_appeal.id) THEN
    PERFORM public.door_refuse('appealNotForPerson');
  END IF;
  SELECT v.fingerprint INTO v_judged FROM public.screening_verdicts v WHERE v.id = v_appeal.verdict_id;
  -- a stale appeal: the ad is no longer refused, or no longer has the content the appealed verdict judged. It may be closed (upheld, with no
  -- answer and no person's verdict), never overturned.
  v_stale := NOT FOUND OR v_status IS DISTINCT FROM 'rejected'
             OR v_judged IS DISTINCT FROM public.screening_fingerprint('listing', v_appeal.listing_id);
  IF v_stale AND p_outcome = 'overturned' THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  -- DEC-403: a person never decides the appeal of their own ad
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF p_outcome = 'overturned' THEN
    -- the state machine moves the ad, writes the person's verdict and closes the appeal through the close core
    PERFORM public.transition_listing_core(v_appeal.listing_id, 'active');
  ELSIF v_stale THEN
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', NULL);
  ELSE
    v_verdict := public.screening_person_verdict('listing', v_appeal.listing_id, 'refuse', v_uid);
    PERFORM public.screening_appeal_close_core(p_appeal, 'upheld', v_verdict);
  END IF;
  PERFORM public.log_audit('screening.appeal_decide', 'listings', v_appeal.listing_id::text,
    jsonb_build_object('appeal', p_appeal, 'level', v_appeal.level, 'outcome', p_outcome, 'reason', v_reason)
    || CASE WHEN v_stale THEN jsonb_build_object('stale', true) ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'outcome', p_outcome);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_decide_appeal', 'staff_moderation', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_decide_appeal(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_decide_appeal(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: PUBLIC and anon closed, signed-in people and the service role open, definer, the search path, the volatility (the door and the
--       decide door volatile, the two readers stable), the bodies as declared.
--   (b) the appeal door: a seller's first appeal answers ok and leaves exactly one open appeal and one queued job at stage appeal naming it; a
--       second send answers alreadyAppealed and writes nothing; an ad that is not the seller's and an ad that is not refused are refused with no
--       job written.
--   (c) the readers and the decide door on one first appeal, by its job: with the switch on and the job queued the appeal is neither listed nor
--       counted and the decide door answers appealNotForPerson with nothing written; a failed job makes it listed, counted and decidable (upheld,
--       and overturned on another ad, the ad then active); a done job takes it off again; with the switch off it is listed and counted; a second
--       appeal is decidable with the switch on, as it was.
--   (d) the failed-job lookup of the new function is read by an index (the appeal's own or the failed jobs'), never by a scan of the table.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_r0      text;
  v_u_v     uuid := gen_random_uuid();
  v_r_v     uuid;
  v_u_d     uuid := gen_random_uuid();
  v_r_d     uuid;
  v_lang    text := public.language_code('base');
  v_fns     text[] := ARRAY['public.appeal_listing(uuid,text)', 'public.admin_screening_exceptions(text,integer,integer)', 'public.admin_screening_overview()', 'public.admin_decide_appeal(uuid,text,text)'];
  v_fn      text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_vr      uuid;
  v_ap      uuid;
  v_ap2     uuid;
  v_job     uuid;
  v_got     text;
  v_snap    text;
  v_json    jsonb;
  v_base_t  integer;
  v_base_c  integer;
  v_plan    text;
  v_line    text;
BEGIN
  -- (a) the catalog

  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.appeal_listing(uuid,text)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_decide_appeal(uuid,text,text)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure) <> 's'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.admin_screening_overview()'::regprocedure) <> 's' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (a): a volatility differs';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.appeal_listing(uuid,text)'::regprocedure) IS DISTINCT FROM '8443bb5766b7ae6a439f6b47e29cd7e6'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure) IS DISTINCT FROM 'ea0b377778da43675d6462d9dcd3b855'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_overview()'::regprocedure) IS DISTINCT FROM 'd1f50d71d6285a8c2922be2046fb701a'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_decide_appeal(uuid,text,text)'::regprocedure) IS DISTINCT FROM '1d7c21dc8da63addfd010685c97daad8' THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (a): a body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b36-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch market's free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    -- the jobs of real ads stay out of this block's claims: the queued ones parked a month ahead, the claimed ones leased a month ahead, inside
    -- the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    UPDATE public.screening_jobs SET lease_until = now() + interval '30 days' WHERE state = 'claimed' AND lease_until < now();
    -- the scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);

    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_u_v, v_tag || '-sv@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_u_d, v_tag || '-sd@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_r_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-d', v_tag) RETURNING id INTO v_r_d;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_r_v, 'screening', 'view'), (v_r_d, 'screening', 'decide')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_r_v, v_r_d)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_u_v, v_r_v, 'global'), (v_u_d, v_r_d, 'global');
    -- the staff callers' own ceiling: no verdict below rests on the live dial's value (rule 30 scan, point 4)
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, a, 1000 FROM unnest(ARRAY[v_u_v, v_u_d]) u, unnest(ARRAY['staff_moderation', 'staff_config']) a;
    -- every staff person has a verified factor and a session that used it just now (the session's id is the person's own id)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_u_v, v_u_d]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_u_v, v_u_d]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_u_v, v_u_d]) u;

    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT v_seller, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT v_seller, d, 1000 FROM unnest(ARRAY['appeal']) d;
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id = v_seller AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller', seller_alias = 'Scratch Alpha ' || substr(v_hex, 1, 6)
     WHERE p.user_id = v_seller AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.b3_ad(p_name text, p_status text, p_seller uuid) RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = 'XZ' AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-s2b3%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-s2b3 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, 'XZ', p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status IN ('active', 'reduced') THEN now() END, CASE WHEN p_status IN ('active', 'reduced') THEN now() END,
              CASE WHEN p_status IN ('active', 'reduced') THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.b3_ad(text, text, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_verdict(p_ad uuid, p_pass text, p_decision text, p_age interval, p_rules text DEFAULT 'scratch-rules') RETURNS uuid LANGUAGE plpgsql AS $vd$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, created_at)
      VALUES ('listing', p_ad, p_ad, p_pass, public.screening_fingerprint('listing', p_ad), 0.123, p_decision, 'scratch-model', p_rules, now() - p_age)
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $vd$;
    REVOKE ALL ON FUNCTION pg_temp.b3_verdict(uuid, text, text, interval, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.b3_appeal(p_ad uuid, p_verdict uuid, p_level smallint) RETURNS uuid LANGUAGE plpgsql AS $ap$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, state)
      VALUES ('listing', p_ad, p_ad, p_verdict, (SELECT l.seller_id FROM public.listings l WHERE l.id = p_ad), 'XZ', 'scratch sentence of the ad', p_level, 'open')
      RETURNING id INTO v_id;
      RETURN v_id;
    END
    $ap$;
    REVOKE ALL ON FUNCTION pg_temp.b3_appeal(uuid, uuid, smallint) FROM PUBLIC;
    -- a statement tried: 'ok', or the state and message it raised (its effects roll back with the sub-block)
    CREATE FUNCTION pg_temp.b3_try(p_sql text) RETURNS text LANGUAGE plpgsql AS $try$
    DECLARE
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE p_sql;
      RETURN 'ok';
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN v_state || ':' || v_text;
    END
    $try$;
    REVOKE ALL ON FUNCTION pg_temp.b3_try(text) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.b3_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    CREATE FUNCTION pg_temp.b3_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.b3_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b3_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_service() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_call(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_code(jsonb) FROM PUBLIC;

    CREATE FUNCTION pg_temp.b3_snap(p_ad uuid) RETURNS text LANGUAGE sql AS $sn$
      SELECT md5(coalesce((SELECT to_jsonb(l)::text FROM public.listings l WHERE l.id = p_ad), '') || '|'
                 || coalesce((SELECT string_agg(to_jsonb(a)::text, ',' ORDER BY a.id) FROM public.screening_appeals a WHERE a.item_id = p_ad), '') || '|'
                 || coalesce((SELECT string_agg(to_jsonb(j)::text, ',' ORDER BY j.id) FROM public.screening_jobs j WHERE j.item_id = p_ad), '') || '|'
                 || (SELECT count(*) FROM public.screening_verdicts v WHERE v.item_id = p_ad)::text || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = p_ad::text)::text)
    $sn$;
    REVOKE ALL ON FUNCTION pg_temp.b3_snap(uuid) FROM PUBLIC;
    -- the readers' two numbers for the appeals a person decides
    CREATE FUNCTION pg_temp.b3_total() RETURNS integer LANGUAGE sql AS $tt$
      SELECT (public.admin_screening_exceptions('appeal', 50, 0) ->> 'total')::integer
    $tt$;
    CREATE FUNCTION pg_temp.b3_count() RETURNS integer LANGUAGE sql AS $cc$
      SELECT (public.admin_screening_overview() -> 'appeals_for_person' ->> 'count')::integer
    $cc$;
    REVOKE ALL ON FUNCTION pg_temp.b3_total() FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.b3_count() FROM PUBLIC;
    PERFORM pg_temp.b3_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    -- the readers' base: what stands before this block's appeals (the readers are read as the scratch viewer)
    PERFORM pg_temp.b3_as(v_u_v);
    v_base_t := pg_temp.b3_total();
    v_base_c := pg_temp.b3_count();
    PERFORM pg_temp.b3_service();

    -- (b) the appeal door
    v_ad := pg_temp.b3_ad('one', 'rejected', v_seller);
    v_vr := pg_temp.b3_verdict(v_ad, 'first', 'refuse', interval '2 hours');
    v_ad2 := pg_temp.b3_ad('two', 'rejected', v_other);
    PERFORM pg_temp.b3_verdict(v_ad2, 'first', 'refuse', interval '2 hours');
    v_ad3 := pg_temp.b3_ad('three', 'screening', v_seller);
    PERFORM pg_temp.b3_as(v_seller);
    v_snap := pg_temp.b3_snap(v_ad2) || pg_temp.b3_snap(v_ad3);
    IF pg_temp.b3_code(pg_temp.b3_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_ad2))) IS DISTINCT FROM 'notYourListing'
       OR pg_temp.b3_code(pg_temp.b3_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_ad3))) IS DISTINCT FROM 'notRefused'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap(v_ad2) || pg_temp.b3_snap(v_ad3) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (b): a refused appeal was not refused with nothing written';
    END IF;
    v_json := public.appeal_listing(v_ad, 'scratch sentence');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (b): the first send answered %', v_json; END IF;
    SELECT a.id INTO v_ap FROM public.screening_appeals a WHERE a.item_id = v_ad AND a.state = 'open';
    IF v_ap IS NULL OR (SELECT count(*) FROM public.screening_appeals a WHERE a.item_id = v_ad) <> 1
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_ad) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_ad AND j.state = 'queued' AND j.stage = 'appeal' AND j.appeal_id = v_ap
                       AND j.listing_id = v_ad AND j.tries = 0 AND j.claim_source IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (b): the appeal door did not leave one open appeal and one queued job at stage appeal naming it';
    END IF;
    v_snap := pg_temp.b3_snap(v_ad);
    IF pg_temp.b3_code(pg_temp.b3_call(format('public.appeal_listing(%L, ''scratch sentence'')', v_ad))) IS DISTINCT FROM 'alreadyAppealed'
       OR v_snap IS DISTINCT FROM pg_temp.b3_snap(v_ad) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (b): the second send did not answer alreadyAppealed with nothing written';
    END IF;
    PERFORM pg_temp.b3_service();
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_id = v_ad;

    -- (c) the readers and the decide door, by the job
    -- switch on, job queued: not for a person
    PERFORM pg_temp.b3_as(v_u_v);
    IF pg_temp.b3_total() <> v_base_t OR pg_temp.b3_count() <> v_base_c THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): a first appeal with a queued job is listed or counted';
    END IF;
    PERFORM pg_temp.b3_as(v_u_d);
    v_snap := pg_temp.b3_snap(v_ad);
    v_got := pg_temp.b3_code(pg_temp.b3_call(format('public.admin_decide_appeal(%L, ''upheld'', ''scratch reason'')', v_ap)));
    IF v_got IS DISTINCT FROM 'appealNotForPerson' OR v_snap IS DISTINCT FROM pg_temp.b3_snap(v_ad) THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): the decide door answered % for a queued job, or wrote something', v_got;
    END IF;
    -- a failed job: a person's
    PERFORM pg_temp.b3_service();
    UPDATE public.screening_jobs SET state = 'failed', outcome = 'failed', lease_until = NULL WHERE id = v_job;
    PERFORM pg_temp.b3_as(v_u_v);
    IF pg_temp.b3_total() <> v_base_t + 1 OR pg_temp.b3_count() <> v_base_c + 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): a first appeal with a failed job is not listed and counted';
    END IF;
    -- a done job takes it off again
    PERFORM pg_temp.b3_service();
    UPDATE public.screening_jobs SET state = 'done', outcome = 'stale' WHERE id = v_job;
    PERFORM pg_temp.b3_as(v_u_v);
    IF pg_temp.b3_total() <> v_base_t OR pg_temp.b3_count() <> v_base_c THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): a done job left the appeal listed or counted';
    END IF;
    -- the switch off: a person's whatever the job
    PERFORM pg_temp.b3_service();
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.b3_as(v_u_v);
    IF pg_temp.b3_total() <> v_base_t + 1 OR pg_temp.b3_count() <> v_base_c + 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): with the switch off a first appeal is not listed and counted';
    END IF;
    PERFORM pg_temp.b3_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    UPDATE public.screening_jobs SET state = 'failed', outcome = 'failed' WHERE id = v_job;
    -- decidable: upheld
    PERFORM pg_temp.b3_as(v_u_d);
    v_json := public.admin_decide_appeal(v_ap, 'upheld', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap AND a.state = 'upheld') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): a person did not decide an appeal with a failed job: %', v_json;
    END IF;
    -- overturned, on another ad whose job failed
    PERFORM pg_temp.b3_service();
    v_ad3 := pg_temp.b3_ad('four', 'rejected', v_other);
    v_vr := pg_temp.b3_verdict(v_ad3, 'first', 'refuse', interval '2 hours');
    v_ap2 := pg_temp.b3_appeal(v_ad3, v_vr, 1::smallint);
    v_job := public.screening_enqueue('listing', v_ad3, v_ap2);
    UPDATE public.screening_jobs SET state = 'failed', outcome = 'failed', lease_until = NULL WHERE id = v_job;
    PERFORM pg_temp.b3_as(v_u_d);
    v_json := public.admin_decide_appeal(v_ap2, 'overturned', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad3) <> 'active'
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_ap2 AND a.state = 'overturned') THEN
      RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): a person did not overturn an appeal with a failed job: %', v_json;
    END IF;
    -- a second appeal is decidable with the switch on, as it was
    PERFORM pg_temp.b3_service();
    v_ad3 := pg_temp.b3_ad('five', 'rejected', v_other);
    v_vr := pg_temp.b3_verdict(v_ad3, 'first', 'refuse', interval '2 hours');
    v_ap2 := pg_temp.b3_appeal(v_ad3, v_vr, 2::smallint);
    PERFORM pg_temp.b3_as(v_u_d);
    v_json := public.admin_decide_appeal(v_ap2, 'upheld', 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (c): a second appeal was not decidable: %', v_json; END IF;

    -- (d) the lookup by appeal reads its index (seqscan off, inside the rollback)
    PERFORM pg_temp.b3_service();
    PERFORM set_config('enable_seqscan', 'off', true);
    v_plan := '';
    FOR v_line IN EXECUTE format('EXPLAIN SELECT 1 FROM public.screening_jobs j WHERE j.appeal_id = %L AND j.state = ''failed''', v_ap) LOOP
      v_plan := v_plan || v_line || ' | ';
    END LOOP;
    RAISE NOTICE 'explain jobs by appeal: %', v_plan;
    IF v_plan NOT LIKE '%Index%' OR v_plan LIKE '%Seq Scan%' THEN RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof (d): the failed jobs of an appeal are not read by an index: %', v_plan; END IF;
    PERFORM set_config('enable_seqscan', 'on', true);

    RAISE EXCEPTION 'stage2-b3-file-6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b3-file-6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code OR name_en LIKE 'e2e-mig-s2b36-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_u_v, v_u_d) OR email LIKE 'e2e-mig-s2b36-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b36-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code = v_code))
     OR to_regprocedure('pg_temp.b3_try(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b3 file 6 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261207100500') ON CONFLICT DO NOTHING;
