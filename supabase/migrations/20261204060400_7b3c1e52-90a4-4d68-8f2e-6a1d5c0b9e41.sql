-- Cursor stage 2, pull request A, part 4, file 5 of 8 — THE INDEXES AND THE STAFF READERS OF THE SCREENING AREA (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part B; docs/governance/stage2-spec.md §The admin area).
--   1. four indexes, each named with the reader it serves: screening_verdicts_created_idx (the log, newest first), screening_jobs_failed_idx
--      (the overview's failed jobs), screening_appeals_open_idx (the open appeals, by level and time), listings_held_idx (the ads held for a
--      person, oldest first). The posting gate's read of a seller's ads by status is served by the existing listings_seller_idx.
--   2. screening_appeal_person_decides(smallint, text) (new, service only): the one definition of "a person decides this appeal" — a second
--      appeal, or a first appeal whose market's switch is off (a stop must not leave an appeal with no one). The overview, the exceptions list
--      and the decide door of the next files all ask it.
--   3. the five staff readers, each class staff-reader, permission screening:view, scope by the caller's countries (a global grant reads all):
--      admin_screening_overview(), admin_screening_dials(), admin_screening_policy(), admin_screening_exceptions(kind, limit, offset),
--      admin_screening_log(listing, decision, from, to, limit, offset). Every list is paged (1 to 50, offset 0 or more; badValue otherwise).
--      THE PRIVATE-NUMBER LAW: a private dial's value, floor and ceiling (screening_dial_private) and a verdict's risk are returned only to a
--      holder of screening:dials; every other caller reads `set` (whether the row is sealed) in their place and no risk.
-- Chained after the mark 20261204070300; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070300') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5: the mark 20261204070300 (file 4 of this part) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_dial_private(text)') IS NULL OR to_regprocedure('public.screening_appeal_close_core(uuid,text,uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5: files 1 and 2 of this part must exist';
  END IF;
  IF to_regprocedure('public.screening_appeal_person_decides(smallint,text)') IS NOT NULL
     OR to_regprocedure('public.admin_screening_overview()') IS NOT NULL
     OR to_regprocedure('public.admin_screening_dials()') IS NOT NULL
     OR to_regprocedure('public.admin_screening_policy()') IS NOT NULL
     OR to_regprocedure('public.admin_screening_exceptions(text,integer,integer)') IS NOT NULL
     OR to_regprocedure('public.admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5: a function of this file already exists';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname = 'public'
              AND indexname IN ('screening_verdicts_created_idx', 'screening_jobs_failed_idx', 'screening_appeals_open_idx', 'listings_held_idx')) THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5: an index of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the indexes (each serves one reader)
-- admin_screening_log: verdicts, newest first.
CREATE INDEX screening_verdicts_created_idx ON public.screening_verdicts (created_at DESC, id DESC);
-- admin_screening_overview: the failed jobs (a staff list).
CREATE INDEX screening_jobs_failed_idx ON public.screening_jobs (updated_at DESC, id) WHERE state = 'failed';
-- admin_screening_overview, admin_screening_exceptions (appeal): the open appeals, by level and time.
CREATE INDEX screening_appeals_open_idx ON public.screening_appeals (level, created_at, id) WHERE state = 'open';
-- admin_screening_overview, admin_screening_exceptions (held): the ads held for a person, oldest first.
CREATE INDEX listings_held_idx ON public.listings (updated_at, id) WHERE status = 'held';

-- ------------------------------------------------------------ 2. who decides an appeal
CREATE FUNCTION public.screening_appeal_person_decides(p_level smallint, p_country text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  -- A second appeal is a person's; a first appeal is the second AI's while its market's switch is on, a person's while it is off.
  SELECT coalesce(p_level = 2, false) OR public.screening_dial('auto_decide.listing', p_country) = 0
$function$;
COMMENT ON FUNCTION public.screening_appeal_person_decides(smallint, text) IS
  'Cursor stage 2 A4: true when a person decides an appeal — a second appeal, or a first appeal whose market''s switch is off (a stop must not leave an appeal with no one). Service role only.';
REVOKE ALL ON FUNCTION public.screening_appeal_person_decides(smallint, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_person_decides(smallint, text) TO service_role;

-- ------------------------------------------------------------ 3. admin_screening_overview
CREATE FUNCTION public.admin_screening_overview()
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
     WHERE a.state = 'open' AND public.screening_appeal_person_decides(a.level, a.home_country_code)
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
COMMENT ON FUNCTION public.admin_screening_overview() IS
  'Cursor stage 2 A4, Part B: the overview of the screening area for screening:view — the queue by stage and age, the failed jobs, the decisions, the share decided with no person, the holds, the appeals a person decides, each market''s switch, whether every pass mark is set. No number of a pass mark. It sums no AI spend.';
REVOKE ALL ON FUNCTION public.admin_screening_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_overview() TO authenticated, service_role;

-- ------------------------------------------------------------ 4. admin_screening_dials
CREATE FUNCTION public.admin_screening_dials()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: every dial row. The private-number law: a private dial's value and limits only for a holder of screening:dials.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  SELECT coalesce(jsonb_agg(
           jsonb_build_object('dial', d.dial, 'country', d.country_code, 'is_switch', d.is_switch, 'sealed', d.sealed,
                              'private', public.screening_dial_private(d.dial))
           || CASE
                WHEN NOT public.screening_dial_private(d.dial) OR v_holder
                  THEN jsonb_build_object('value', d.value, 'floor', d.floor, 'ceiling', d.ceiling)
                ELSE jsonb_build_object('set', d.sealed)
              END
           ORDER BY d.dial, d.country_code NULLS FIRST), '[]'::jsonb)
    INTO v_answer
    FROM public.screening_dials d
   WHERE d.country_code IS NULL OR v_ctx.countries IS NULL OR d.country_code = ANY (v_ctx.countries);
  RETURN v_answer;
END $function$;
COMMENT ON FUNCTION public.admin_screening_dials() IS
  'Cursor stage 2 A4, Part B: every screening dial row for screening:view; a private dial''s value and limits only for a holder of screening:dials, everyone else reads set.';
REVOKE ALL ON FUNCTION public.admin_screening_dials() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_dials() TO authenticated, service_role;

-- ------------------------------------------------------------ 5. admin_screening_policy
CREATE FUNCTION public.admin_screening_policy()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: every policy code with its kind, its market and whether it is active.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  SELECT coalesce(jsonb_agg(jsonb_build_object('code', p.code, 'kind', p.kind, 'country', p.country_code, 'active', p.active)
                            ORDER BY p.kind, p.code), '[]'::jsonb)
    INTO v_answer
    FROM public.screening_policy p
   WHERE p.country_code IS NULL OR v_ctx.countries IS NULL OR p.country_code = ANY (v_ctx.countries);
  RETURN v_answer;
END $function$;
COMMENT ON FUNCTION public.admin_screening_policy() IS
  'Cursor stage 2 A4, Part B: the policy codes for screening:view (code, kind, market, active). The word list is a code per row, never a list of words.';
REVOKE ALL ON FUNCTION public.admin_screening_policy() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_policy() TO authenticated, service_role;

-- ------------------------------------------------------------ 6. admin_screening_exceptions
CREATE FUNCTION public.admin_screening_exceptions(p_kind text, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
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
       WHERE a.state = 'open' AND public.screening_appeal_person_decides(a.level, a.home_country_code)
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
COMMENT ON FUNCTION public.admin_screening_exceptions(text, integer, integer) IS
  'Cursor stage 2 A4, Part B: the ads held for a person, or the open appeals a person decides (a second appeal, or a first appeal whose market''s switch is off), oldest first, paged. The codes carry box and evidence, never a risk.';
REVOKE ALL ON FUNCTION public.admin_screening_exceptions(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_exceptions(text, integer, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 7. admin_screening_log
CREATE FUNCTION public.admin_screening_log(
  p_listing uuid DEFAULT NULL, p_decision text DEFAULT NULL, p_from timestamptz DEFAULT NULL, p_to timestamptz DEFAULT NULL,
  p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_ids    uuid[];
  v_more   boolean;
  v_rows   jsonb;
BEGIN
  -- Stage 2 (A4), Part B: the verdicts, shadow ones included. Newest first; one ad's verdicts (p_listing) in the order they were made.
  -- The risk beside a decision is a pass mark's shadow: only a holder of screening:dials reads it.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_decision IS NOT NULL AND p_decision NOT IN ('pass', 'reduce', 'refuse', 'hold') THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  IF p_from IS NOT NULL AND p_to IS NOT NULL AND p_from > p_to THEN
    PERFORM public.door_refuse('badValue', 'range');
  END IF;
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  -- one more than a page is read, to say whether another page follows (no total: the log is the longest list)
  IF p_listing IS NULL THEN
    SELECT coalesce(array_agg(s.id ORDER BY s.o), ARRAY[]::uuid[]) INTO v_ids
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at DESC, v.id DESC) AS o
              FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
             WHERE (p_decision IS NULL OR v.decision = p_decision) AND (p_from IS NULL OR v.created_at >= p_from)
               AND (p_to IS NULL OR v.created_at < p_to) AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
             ORDER BY v.created_at DESC, v.id DESC LIMIT p_limit + 1 OFFSET p_offset) s;
  ELSE
    SELECT coalesce(array_agg(s.id ORDER BY s.o), ARRAY[]::uuid[]) INTO v_ids
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at ASC, v.id ASC) AS o
              FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
             WHERE v.item_kind = 'listing' AND v.item_id = p_listing
               AND (p_decision IS NULL OR v.decision = p_decision) AND (p_from IS NULL OR v.created_at >= p_from)
               AND (p_to IS NULL OR v.created_at < p_to) AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
             ORDER BY v.created_at ASC, v.id ASC LIMIT p_limit + 1 OFFSET p_offset) s;
  END IF;
  v_more := coalesce(array_length(v_ids, 1), 0) > p_limit;
  SELECT coalesce(jsonb_agg(
           jsonb_build_object(
             'id', v.id, 'listing_id', v.item_id, 'pass', v.pass, 'decision', v.decision, 'codes', v.codes, 'language', v.language,
             'blocked', v.blocked, 'rules_version', v.rules_version, 'model', v.model, 'at', v.created_at,
             'job_outcome', CASE WHEN j.outcome IN ('applied', 'shadow') THEN j.outcome ELSE 'none' END)
           || CASE WHEN v_holder THEN jsonb_build_object('risk', v.risk) ELSE '{}'::jsonb END
           ORDER BY t.o), '[]'::jsonb)
    INTO v_rows
    FROM unnest(v_ids[1:p_limit]) WITH ORDINALITY AS t(id, o)
    JOIN public.screening_verdicts v ON v.id = t.id
    LEFT JOIN public.screening_jobs j ON j.id = v.job_id;
  RETURN jsonb_build_object('rows', v_rows, 'more', v_more);
END $function$;
COMMENT ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) IS
  'Cursor stage 2 A4, Part B: the verdicts for screening:view, shadow ones included, paged; the risk beside a decision only for a holder of screening:dials.';
REVOKE ALL ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the functions are declared as written: the readers are definer, STABLE, search_path public, executable by authenticated and the service
--       role and by no one else; the helper is the service role's alone; the four indexes exist, partial where declared.
--   (b) every reader refuses a signed-out caller (notSignedIn), a member and a holder of listings:review who holds no screening:view
--       (permissionDenied) and a viewer whose second factor is older than ten minutes (P0009); each answers a viewer.
--   (c) the overview: the queue by stage and age band, the failed job with its listing, the decisions, the person's share, the held ad, the
--       appeals a person decides (a first appeal drops out when its market's switch goes on), the switches, whether every pass mark is set.
--   (d) the exceptions: the held ad with its codes, severe flag and no risk; the open appeals with the sentence; paging and every badValue.
--   (e) the log: newest first, one ad's verdicts in order, the decision filter, the range, the job outcome, `more`, every badValue.
--   (f) THE PRIVATE-NUMBER LAW on a planted private dial (a number drawn at run time, never written here): the dials reader gives a viewer
--       `set` and no value, floor or ceiling, a holder of screening:dials the number; the log gives a viewer no risk and a holder the risk.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ', 'XY': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_a       uuid := gen_random_uuid();
  v_m       uuid := gen_random_uuid();
  v_v       uuid := gen_random_uuid();
  v_dl      uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_sw      uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_r       uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_users   uuid[];
  v_role_v  uuid;
  v_role_dl uuid;
  v_role_w  uuid;
  v_role_sw uuid;
  v_role_r  uuid;
  v_role_sa uuid;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_msg     text;
  v_n       integer;
  v_r0      text;
  v_fn      text;
  v_held    uuid := gen_random_uuid();
  v_scr     uuid := gen_random_uuid();
  v_failed  uuid := gen_random_uuid();
  v_rej1    uuid := gen_random_uuid();
  v_rej2    uuid := gen_random_uuid();
  v_act     uuid := gen_random_uuid();
  v_all     uuid[];
  v_vh      uuid;
  v_vr1     uuid;
  v_vr2     uuid;
  v_vp      uuid;
  v_va      uuid;
  v_vs      uuid;
  v_job     uuid;
  v_risk    numeric;
  v_mark    numeric;
  v_json    jsonb;
  v_json2   jsonb;
  v_case    record;
  v_before  integer;
  v_got     text;
BEGIN
  -- (a)
  FOR v_fn IN SELECT unnest(ARRAY['public.admin_screening_overview()', 'public.admin_screening_dials()', 'public.admin_screening_policy()',
                                  'public.admin_screening_exceptions(text,integer,integer)',
                                  'public.admin_screening_log(uuid,text,timestamp with time zone,timestamp with time zone,integer,integer)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_appeal_person_decides(smallint,text)'::regprocedure)) a WHERE a.grantee = 0)
     OR has_function_privilege('anon', 'public.screening_appeal_person_decides(smallint,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_appeal_person_decides(smallint,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_appeal_person_decides(smallint,text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (a): the helper is not the service role''s alone';
  END IF;
  IF (SELECT count(*) FROM pg_indexes WHERE schemaname = 'public' AND indexdef LIKE '%WHERE%'
       AND indexname IN ('screening_jobs_failed_idx', 'screening_appeals_open_idx', 'listings_held_idx')) <> 3
     OR (SELECT count(*) FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'screening_verdicts_created_idx') <> 1 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (a): an index is missing or is not partial';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2a4' || '5' || '-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_users := ARRAY[v_a, v_m, v_v, v_dl, v_w, v_sw, v_s, v_r];
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- the staff: a viewer; a viewer who also holds the dials; a holder of all six; a viewer who holds the switch; a holder of listings:review
    -- (not screening); the super admin; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-dl', v_tag) RETURNING id INTO v_role_dl;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_role_w;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sw', v_tag) RETURNING id INTO v_role_sw;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-r', v_tag) RETURNING id INTO v_role_r;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_v, 'screening', 'view'), (v_role_dl, 'screening', 'view'), (v_role_dl, 'screening', 'dials'),
                   (v_role_w, 'screening', 'view'), (v_role_w, 'screening', 'decide'), (v_role_w, 'screening', 'dials'),
                   (v_role_w, 'screening', 'policy'), (v_role_w, 'screening', 'stop'), (v_role_w, 'screening', 'switch'),
                   (v_role_sw, 'screening', 'view'), (v_role_sw, 'screening', 'switch'), (v_role_r, 'listings', 'review'))
           AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_v, v_role_dl, v_role_w, v_role_sw, v_role_r)) <> 12 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof: a permission of the scratch roles is not declared';
    END IF;
    SELECT r.id INTO v_role_sa FROM public.roles r WHERE r.name = 'super_admin';
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    VALUES (v_v, v_role_v, 'global'), (v_dl, v_role_dl, 'global'), (v_w, v_role_w, 'global'), (v_sw, v_role_sw, 'global'),
           (v_r, v_role_r, 'global'), (v_s, v_role_sa, 'global');
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id); the holder of all six
    -- has a second session whose factor is thirty minutes old
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_old, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(v_users) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_old, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s2a4_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_as(uuid, uuid) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s2a4_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_service() FROM PUBLIC;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.s2a4_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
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
    REVOKE ALL ON FUNCTION pg_temp.s2a4_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.s2a4_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_code(jsonb) FROM PUBLIC;
    v_all := ARRAY[v_held, v_scr, v_failed, v_rej1, v_rej2, v_act];
    v_risk := round((0.1 + random() * 0.8)::numeric, 3);
    v_mark := round((0.2 + random() * 0.6)::numeric, 3);

    -- the ads: one held as severe, one in review, one whose job failed, two refused with an appeal each, one live
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    SELECT t.id, v_a, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of ' || t.name, v_code, t.status, 'fixed', 100, v_cur
      FROM (VALUES (v_held, 'held', 'held'), (v_scr, 'scr', 'screening'), (v_failed, 'failed', 'screening'),
                   (v_rej1, 'rej1', 'rejected'), (v_rej2, 'rej2', 'rejected')) AS t(id, name, status);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_act, v_a, v_cat, v_city, v_tag || ' act', 'scratch description of act', v_code, 'active', now(), now(), now() + interval '10 days',
            'fixed', 100, v_cur);
    UPDATE public.screening_jobs SET state = 'failed', outcome = 'failed', last_failure = 'timeout', lease_until = NULL WHERE listing_id = v_failed;
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, outcome) VALUES ('listing', v_scr, v_scr, 'done', 'apply', 'shadow')
    RETURNING id INTO v_job;
    -- the verdicts: the hold (with a risk), two refusals, a person's refusal, a pass applied by a job, a shadow decision of the ad in review
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, codes, rules_version, created_at)
    VALUES ('listing', v_held, v_held, 'second', public.screening_fingerprint('listing', v_held), v_risk, 'hold',
            '[{"code":"trafficking","box":"title","evidence":"scratch evidence"}]'::jsonb, 'e2e-rules', now() - interval '5 minutes')
    RETURNING id INTO v_vh;
    UPDATE public.listings SET screening = jsonb_build_object('severe', true, 'verdict_id', v_vh) WHERE id = v_held;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, codes, rules_version, created_at)
    VALUES ('listing', v_rej1, v_rej1, 'first', public.screening_fingerprint('listing', v_rej1), v_risk, 'refuse',
            '[{"code":"e2e_rule","box":"description","evidence":"scratch"}]'::jsonb, 'e2e-rules', now() - interval '4 minutes')
    RETURNING id INTO v_vr1;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    VALUES ('listing', v_rej2, v_rej2, 'first', public.screening_fingerprint('listing', v_rej2), v_risk, 'refuse', 'e2e-rules', now() - interval '3 minutes')
    RETURNING id INTO v_vr2;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, rules_version, reviewer, created_at)
    VALUES ('listing', v_rej1, v_rej1, 'person', public.screening_fingerprint('listing', v_rej1), 'refuse', 'person', v_w, now() - interval '2 minutes')
    RETURNING id INTO v_vp;
    INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, state, stage, outcome) VALUES ('listing', v_act, v_act, 'done', 'apply', 'applied');
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, job_id, created_at)
    VALUES ('listing', v_act, v_act, 'first', public.screening_fingerprint('listing', v_act), v_risk, 'pass', 'e2e-rules',
            (SELECT j.id FROM public.screening_jobs j WHERE j.listing_id = v_act), now() - interval '1 minute')
    RETURNING id INTO v_va;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, job_id, created_at)
    VALUES ('listing', v_scr, v_scr, 'first', public.screening_fingerprint('listing', v_scr), v_risk, 'reduce', 'e2e-rules', v_job, now())
    RETURNING id INTO v_vs;
    -- the appeals: a second one (a person's), a first one (a person's only while its market's switch is off)
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level, created_at)
    VALUES ('listing', v_rej1, v_rej1, v_vr1, v_a, v_code, 'scratch sentence of the second appeal', 2, now() - interval '2 hours'),
           ('listing', v_rej2, v_rej2, v_vr2, v_a, v_code, 'scratch sentence of the first appeal', 1, now() - interval '1 hour');

    -- the pass marks: the site's two rows parked sealed (DEC-350: one statement, its number never read back), then a
    -- scratch private dial the proof owns, its site row left unsealed
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = v_mark, floor = 0, ceiling = 1, sealed = true WHERE dial IN ('first.pass_mark.new', 'second.pass_mark') AND country_code IS NULL; -- park (DEC-350)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('e2e_mig_s2a4.pass_mark', NULL, v_mark, 0, 1, false, false), ('e2e_mig_s2a45_plain', NULL, 3, 1, 5, false, true);
    IF NOT public.screening_dial_private('e2e_mig_s2a4.pass_mark') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof: the scratch dial holding pass_mark is not private';
    END IF;

    -- (b) every reader refused to those who may not read, answered to a viewer
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'public.admin_screening_overview()'), (2, 'public.admin_screening_dials()'), (3, 'public.admin_screening_policy()'),
      (4, 'public.admin_screening_exceptions(''held'', 25, 0)'), (5, 'public.admin_screening_log()')) AS t(n, call)
    LOOP
      PERFORM set_config('request.jwt.claims', '{}', true);
      IF pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call)) IS DISTINCT FROM 'notSignedIn' THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (b): reader % answered a signed-out caller %', v_case.n, pg_temp.s2a4_call(v_case.call);
      END IF;
      PERFORM pg_temp.s2a4_as(v_m);
      IF pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call)) IS DISTINCT FROM 'permissionDenied' THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (b): reader % answered a member %', v_case.n, pg_temp.s2a4_call(v_case.call);
      END IF;
      PERFORM pg_temp.s2a4_as(v_r);
      IF pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call)) IS DISTINCT FROM 'permissionDenied' THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (b): reader % answered a holder of listings:review %', v_case.n, pg_temp.s2a4_call(v_case.call);
      END IF;
      PERFORM pg_temp.s2a4_as(v_w, v_old);
      IF pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call)) IS DISTINCT FROM 'ok' THEN
        -- a reader asks the permission and a session that used its factor, never a fresh factor: a ten-minute-old factor still reads
        RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (b): reader % refused a holder whose factor is older than ten minutes: %', v_case.n, pg_temp.s2a4_call(v_case.call);
      END IF;
      PERFORM pg_temp.s2a4_as(v_v);
      IF pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call)) IS DISTINCT FROM 'ok' THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (b): reader % refused a viewer: %', v_case.n, pg_temp.s2a4_call(v_case.call);
      END IF;
    END LOOP;
    -- a viewer whose session never used its second factor holds no permission (the shell's rule for every staff caller)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_v::text, 'role', 'authenticated')::text, true);
    IF pg_temp.s2a4_code(pg_temp.s2a4_call('public.admin_screening_overview()')) NOT IN ('P0009', 'permissionDenied') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (b): a viewer at the first factor read the overview';
    END IF;

    -- (c) the overview
    PERFORM pg_temp.s2a4_as(v_v);
    v_json := public.admin_screening_overview();
    IF (SELECT count(*) FROM jsonb_object_keys(v_json)) <> 12
       OR NOT (v_json ?& ARRAY['jobs_waiting', 'jobs_failed', 'decided_1d', 'decided_7d', 'automatic_7d', 'person_7d', 'automatic_share_7d', 'held',
                               'appeals_for_person', 'blocked_1d', 'switches', 'pass_marks_set']) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the overview''s keys are not the declared ones: %', (SELECT string_agg(k, ',') FROM jsonb_object_keys(v_json) k);
    END IF;
    IF position('risk' IN v_json::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the overview names a risk';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'jobs_waiting') e WHERE e ->> 'stage' = 'rules' AND e ->> 'band' = 'under_1m' AND (e ->> 'count')::integer >= 1)
       OR (v_json -> 'jobs_failed' ->> 'count')::integer < 1
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'jobs_failed' -> 'rows') e
                       WHERE e ->> 'listing_id' = v_failed::text AND e ->> 'failure' = 'timeout' AND e ->> 'stage' = 'rules')
       OR (SELECT (e ->> 'count')::integer FROM jsonb_array_elements(v_json -> 'decided_7d') e WHERE e ->> 'decision' = 'refuse') < 2
       OR (SELECT (e ->> 'count')::integer FROM jsonb_array_elements(v_json -> 'decided_1d') e WHERE e ->> 'decision' = 'hold') < 1
       OR (v_json ->> 'person_7d')::integer < 1
       OR (v_json -> 'held' ->> 'count')::integer < 1 OR (v_json -> 'held' ->> 'oldest_seconds')::bigint < 0
       OR (v_json -> 'appeals_for_person' ->> 'count')::integer < 2
       OR (v_json -> 'appeals_for_person' ->> 'oldest_seconds')::bigint < 3600 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the overview does not show the planted rows: %', v_json;
    END IF;
    IF NOT ((v_json -> 'switches') ? 'site')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'switches' -> 'markets') e WHERE e ->> 'country' = v_code AND e ->> 'on' = 'false')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'switches' -> 'markets') e WHERE e ->> 'country' = v_code2 AND e ->> 'on' = 'false')
       OR (v_json ->> 'pass_marks_set') IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the switches or the pass marks flag are wrong: %', v_json;
    END IF;
    -- the market's switch on: its first appeal is the second AI's, no longer a person's; the market reads on
    v_before := (v_json -> 'appeals_for_person' ->> 'count')::integer;
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.s2a4_as(v_v);
    v_json := public.admin_screening_overview();
    IF (v_json -> 'appeals_for_person' ->> 'count')::integer <> v_before - 1
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'switches' -> 'markets') e WHERE e ->> 'country' = v_code AND e ->> 'on' = 'true')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'switches' -> 'markets') e WHERE e ->> 'country' = v_code2 AND e ->> 'on' = 'false') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the market''s switch did not move the first appeal off the person''s list or the markets'' reading: %', v_json;
    END IF;
    -- the scratch private dial sealed (its number drawn at run time inside this block): the flag turns
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET sealed = true WHERE dial = 'e2e_mig_s2a4.pass_mark';
    PERFORM pg_temp.s2a4_as(v_v);
    IF (public.admin_screening_overview() ->> 'pass_marks_set') IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the pass marks flag did not turn when both were sealed';
    END IF;

    -- (f) the private-number law: the dials reader and the log, as a viewer and as a holder of screening:dials
    PERFORM pg_temp.s2a4_service();
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('e2e_mig_s2a4.pass_mark', v_code, v_mark, 0, 1, false, true);
    PERFORM pg_temp.s2a4_as(v_v);
    v_json := public.admin_screening_dials();
    IF jsonb_path_exists(v_json, '$[*] ? (@.private == true && (exists(@.value) || exists(@.floor) || exists(@.ceiling)))')
       OR (SELECT count(*) FROM jsonb_array_elements(v_json) e
            WHERE e ->> 'dial' = 'e2e_mig_s2a4.pass_mark' AND (e ->> 'private')::boolean AND (e ->> 'set')::boolean) <> 2
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'dial' = 'e2e_mig_s2a45_plain' AND (e ->> 'value')::numeric = 3 AND (e ->> 'floor')::numeric = 1 AND (e ->> 'ceiling')::numeric = 5)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'dial' = 'e2e_mig_s2a45_plain' AND e ->> 'sealed' = 'true')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'dial' = 'auto_decide.listing' AND e ->> 'country' = v_code AND (e ->> 'is_switch')::boolean) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (f): a viewer reads a private dial''s number, or the reader does not list the rows: %', v_json;
    END IF;
    PERFORM pg_temp.s2a4_as(v_dl);
    v_json2 := public.admin_screening_dials();
    IF (SELECT count(*) FROM jsonb_array_elements(v_json2) e WHERE (e ->> 'private')::boolean AND e ? 'set') <> 0
       OR (SELECT count(*) FROM jsonb_array_elements(v_json2) e
            WHERE e ->> 'dial' = 'e2e_mig_s2a4.pass_mark' AND (e ->> 'private')::boolean AND (e ->> 'value')::numeric = v_mark
              AND (e ->> 'floor')::numeric = 0 AND (e ->> 'ceiling')::numeric = 1) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (f): a holder of screening:dials does not read the private dials'' numbers';
    END IF;
    -- the log: a viewer reads no risk, a holder reads it
    PERFORM pg_temp.s2a4_as(v_v);
    v_json := public.admin_screening_log(p_listing => v_held);
    IF jsonb_array_length(v_json -> 'rows') <> 1 OR position('risk' IN v_json::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (f): the log gives a viewer a risk: %', v_json;
    END IF;
    PERFORM pg_temp.s2a4_as(v_dl);
    v_json := public.admin_screening_log(p_listing => v_held);
    IF (v_json -> 'rows' -> 0 ->> 'risk')::numeric IS DISTINCT FROM v_risk THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (f): the log does not give a holder of screening:dials the risk: %', v_json;
    END IF;

    -- the policy reader
    PERFORM pg_temp.s2a4_service();
    INSERT INTO public.screening_policy (code, kind, country_code, active) VALUES ('e2e_mig_rule', 'fixable', v_code, false);
    PERFORM pg_temp.s2a4_as(v_v);
    v_json := public.admin_screening_policy();
    IF (SELECT count(*) FROM jsonb_array_elements(v_json) e WHERE e ->> 'kind' = 'severe' AND e ->> 'country' IS NULL AND (e ->> 'active')::boolean) < 5
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE e ->> 'code' = 'e2e_mig_rule' AND e ->> 'kind' = 'fixable'
                                                                      AND e ->> 'country' = v_code AND e ->> 'active' = 'false')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json) e WHERE (SELECT count(*) FROM jsonb_object_keys(e)) <> 4) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (c): the policy reader does not list the codes: %', v_json;
    END IF;

    -- (d) the exceptions
    v_json := public.admin_screening_exceptions('held', 50, 0);
    IF (v_json ->> 'total')::integer < 1
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'rows') e
                       WHERE e ->> 'listing_id' = v_held::text AND (e ->> 'severe')::boolean AND e -> 'codes' -> 0 ->> 'code' = 'trafficking'
                         AND e -> 'codes' -> 0 ->> 'evidence' = 'scratch evidence' AND e ->> 'country' = v_code)
       OR position('risk' IN v_json::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (d): the held list is wrong: %', v_json;
    END IF;
    v_json := public.admin_screening_exceptions('appeal', 50, 0);
    -- the market's switch is on now: only the second appeal is a person's
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'rows') e
                    WHERE e ->> 'listing_id' = v_rej1::text AND e ->> 'level' = '2' AND e ->> 'sentence' = 'scratch sentence of the second appeal'
                      AND e -> 'codes' -> 0 ->> 'code' = 'e2e_rule')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'rows') e WHERE e ->> 'listing_id' = v_rej2::text)
       OR position('risk' IN v_json::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (d): the appeals list is wrong: %', v_json;
    END IF;
    -- the market's switch off again (a stop): the first appeal is a person's, oldest first (the second was asked earlier)
    PERFORM pg_temp.s2a4_service();
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM pg_temp.s2a4_as(v_v);
    v_json := public.admin_screening_exceptions('appeal', 50, 0);
    v_json2 := public.admin_screening_exceptions('appeal', 1, 1);
    IF (SELECT array_agg(e ->> 'listing_id' ORDER BY o) FROM jsonb_array_elements(v_json -> 'rows') WITH ORDINALITY t(e, o)
         WHERE e ->> 'listing_id' IN (v_rej1::text, v_rej2::text)) IS DISTINCT FROM ARRAY[v_rej1::text, v_rej2::text]
       OR jsonb_array_length(v_json2 -> 'rows') <> 1 OR (v_json2 ->> 'total') IS DISTINCT FROM (v_json ->> 'total') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (d): the appeals are not oldest first or the page is wrong: % / %', v_json, v_json2;
    END IF;
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'public.admin_screening_exceptions(''x'', 25, 0)', 'badValue:kind'), (2, 'public.admin_screening_exceptions(NULL, 25, 0)', 'badValue:kind'),
      (3, 'public.admin_screening_exceptions(''held'', 0, 0)', 'badValue:limit'), (4, 'public.admin_screening_exceptions(''held'', 51, 0)', 'badValue:limit'),
      (5, 'public.admin_screening_exceptions(''held'', NULL, 0)', 'badValue:limit'), (6, 'public.admin_screening_exceptions(''held'', 25, -1)', 'badValue:offset'),
      (7, 'public.admin_screening_exceptions(''held'', 25, NULL)', 'badValue:offset'),
      (8, 'public.admin_screening_log(p_decision => ''x'')', 'badValue:decision'), (9, 'public.admin_screening_log(p_limit => 0)', 'badValue:limit'),
      (10, 'public.admin_screening_log(p_limit => 51)', 'badValue:limit'), (11, 'public.admin_screening_log(p_offset => -1)', 'badValue:offset'),
      (12, 'public.admin_screening_log(p_from => now(), p_to => now() - interval ''1 day'')', 'badValue:range'))
      AS t(n, call, want)
    LOOP
      v_got := pg_temp.s2a4_code(pg_temp.s2a4_call(v_case.call));
      IF v_got IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (d): case % answered % (wanted %)', v_case.n, v_got, v_case.want;
      END IF;
    END LOOP;

    -- (e) the log
    v_json := public.admin_screening_log(p_listing => v_rej1);
    IF (SELECT array_agg(e ->> 'pass' ORDER BY o) FROM jsonb_array_elements(v_json -> 'rows') WITH ORDINALITY t(e, o)) IS DISTINCT FROM ARRAY['first', 'person']
       OR (v_json ->> 'more') IS DISTINCT FROM 'false'
       OR (SELECT count(*) FROM jsonb_object_keys(v_json -> 'rows' -> 0)) <> 11 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (e): one ad''s verdicts are not in order or the row''s keys differ: %', v_json;
    END IF;
    v_json := public.admin_screening_log(p_limit => 3);
    IF jsonb_array_length(v_json -> 'rows') <> 3 OR (v_json ->> 'more') IS DISTINCT FROM 'true'
       OR (v_json -> 'rows' -> 0 ->> 'id') IS DISTINCT FROM v_vs::text THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (e): the log is not newest first or does not say another page follows: %', v_json;
    END IF;
    v_json := public.admin_screening_log(p_decision => 'hold', p_from => now() - interval '1 hour');
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'rows') e WHERE e ->> 'id' = v_vh::text AND e ->> 'job_outcome' = 'none' AND e ->> 'pass' = 'second')
       OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'rows') e WHERE e ->> 'decision' IS DISTINCT FROM 'hold') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (e): the decision filter is wrong: %', v_json;
    END IF;
    v_json := public.admin_screening_log(p_to => now() - interval '10 minutes');
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_json -> 'rows') e WHERE e ->> 'id' IN (v_vh::text, v_vr1::text, v_vs::text)) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (e): the range reads a verdict after its end';
    END IF;
    v_json := public.admin_screening_log(p_listing => v_scr);
    v_json2 := public.admin_screening_log(p_listing => v_act);
    IF v_json -> 'rows' -> 0 ->> 'job_outcome' IS DISTINCT FROM 'shadow' OR v_json2 -> 'rows' -> 0 ->> 'job_outcome' IS DISTINCT FROM 'applied'
       OR (v_json -> 'rows' -> 0 ->> 'decision') IS DISTINCT FROM 'reduce' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof (e): the job outcome of a verdict is not read: % / %', v_json, v_json2;
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2a45-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2) OR dial LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR to_regprocedure('pg_temp.s2a4_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070400') ON CONFLICT DO NOTHING;
