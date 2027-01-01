-- cursor-stage3-set1, file 3 of 6 — WHAT WAITS FOR A PERSON (brief docs/governance/briefs/cursor-stage3-set1.md, contract 7; INC-1793).
--   1. two partial indexes: the hold verdicts of messages and questions, and the severe strikes nobody has ended.
--   2. screening_waiting_item(p_kind, p_item), service-only: one row when a message or a question waits for a person, none otherwise (gone
--      included). The one rule the list and the decision read:
--      stopped: its newest decided verdict is no release or refusal of a person, and it is hidden by a hold that a person placed or that names a
--               severe code (message_frozen's own reading), or it has a severe strike neither overturned nor lifted;
--      failed:  it is not shown (a message pending or hidden, a part of a question pending or hidden) and its newest screening job failed;
--      doubt:   it is hidden by a judge's hold that names no rule, which stops nobody (INC-1642), and no release or refusal of a person followed.
--      An item more than one names answers the first of the three. With it: since when, which part of a question waits, and who wrote the words.
--   3. admin_screening_exceptions takes p_kind = 'waiting' too: the rows of the caller's countries, oldest first, with total; a message row
--      carries no word of the message, a question row the ad and the part that waits. The held and appeal answers are as before.
-- e2e-areas: messages, admin-screening

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101090100') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 3: the mark 20270101090100 (file 2) must be applied first';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure), chr(13), ''))
     IS DISTINCT FROM '973b306065e3bb6cabcd49a76ce28f90' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 3: admin_screening_exceptions is not the body this file was written over';
  END IF;
  IF to_regprocedure('public.screening_waiting_item(text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 3: the waiting rule already exists';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the indexes the list reads
CREATE INDEX screening_verdicts_hold_idx ON public.screening_verdicts (item_kind, item_id)
  WHERE decision = 'hold' AND item_kind IN ('message', 'question');
CREATE INDEX standing_strikes_severe_open_idx ON public.standing_strikes (item_kind, item_id)
  WHERE severe AND overturned_at IS NULL AND lifted_at IS NULL;

-- ------------------------------------------------------------ 2. the one rule
CREATE FUNCTION public.screening_waiting_item(p_kind text, p_item uuid)
RETURNS TABLE (why text, since timestamptz, part text, writer uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $waiting$
  WITH strike AS (
    SELECT s.person_id, s.created_at FROM public.standing_strikes s
     WHERE s.item_kind = p_kind AND s.item_id = p_item AND s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL
     ORDER BY s.created_at, s.id LIMIT 1
  ), item AS (
    -- a message: whether it is shown, whether it is hidden, and its writer
    SELECT m.country_code, m.state <> 'delivered' AS unshown, m.state = 'hidden' AS hidden, NULL::text AS part, m.sender_id AS writer
      FROM public.messages m WHERE p_kind = 'message' AND m.id = p_item
    UNION ALL
    -- a question: the part that waits (the question until it passes, then the answer; of a shown pair the part of the severe strike's person)
    SELECT q.country_code,
           q.state <> 'passed' OR coalesce(q.answer_state, 'passed') <> 'passed',
           q.state = 'hidden' OR q.answer_state IS NOT DISTINCT FROM 'hidden',
           x.part,
           CASE x.part WHEN 'question' THEN q.asker_id ELSE coalesce(q.answered_by, l.seller_id) END
      FROM public.listing_questions q
      JOIN public.listings l ON l.id = q.listing_id
     CROSS JOIN LATERAL (SELECT CASE
             WHEN q.state <> 'passed' THEN 'question'
             WHEN q.answer_state IN ('pending', 'hidden') THEN 'answer'
             WHEN q.answer_state IS NOT NULL AND (SELECT k.person_id FROM strike k) IS DISTINCT FROM q.asker_id THEN 'answer'
             ELSE 'question' END AS part) x
     WHERE p_kind = 'question' AND q.id = p_item
  ), newest AS (
    SELECT v.decision, v.pass, v.codes, v.created_at FROM public.screening_verdicts v
     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1
  ), job AS (
    SELECT j.state, j.updated_at FROM public.screening_jobs j
     WHERE j.item_kind = p_kind AND j.item_id = p_item
     ORDER BY j.created_at DESC, j.id DESC LIMIT 1
  ), facts AS (
    SELECT i.*,
           coalesce(n.pass = 'person' AND n.decision <> 'hold', false) AS followed,
           coalesce(i.hidden AND n.decision = 'hold', false) AS held,
           -- the hold's own reading, without the strike arm: a person's hold, or a severe code in this verdict or an earlier pass of its job
           coalesce(i.hidden AND n.decision = 'hold' AND public.screening_severe_stop(p_kind, p_item, i.country_code), false) AS held_stop,
           (SELECT k.created_at FROM strike k) AS struck_at,
           n.decision, n.pass, n.codes, n.created_at AS decided_at,
           j.state = 'failed' AS job_failed, j.updated_at AS failed_at
      FROM item i
      LEFT JOIN newest n ON true
      LEFT JOIN job j ON true
  )
  SELECT w.why,
         CASE w.why WHEN 'stopped' THEN CASE WHEN f.held_stop THEN f.decided_at ELSE f.struck_at END
                    WHEN 'failed' THEN f.failed_at
                    ELSE f.decided_at END,
         f.part, f.writer
    FROM facts f
   CROSS JOIN LATERAL (SELECT CASE
           WHEN NOT f.followed AND (f.held_stop OR f.struck_at IS NOT NULL) THEN 'stopped'
           WHEN f.unshown AND coalesce(f.job_failed, false) THEN 'failed'
           WHEN f.held AND f.pass <> 'person' AND NOT f.held_stop AND public.message_verdict_outcome(f.decision, f.codes) ->> 'code' IS NULL
             THEN 'doubt'
         END AS why) w
   WHERE w.why IS NOT NULL
$waiting$;
COMMENT ON FUNCTION public.screening_waiting_item(text, uuid) IS
  'cursor-stage3-set1 (contract 7): the one rule of what waits for a person — one row (why stopped|failed|doubt, since, the question''s part, the writer) for a message or a question that waits, none otherwise. Service-only; read by admin_screening_exceptions and screening_waiting_decide.';
REVOKE ALL ON FUNCTION public.screening_waiting_item(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_waiting_item(text, uuid) TO service_role;

-- ------------------------------------------------------------ 3. the list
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
  IF p_kind IS NULL OR p_kind NOT IN ('held', 'appeal', 'waiting') THEN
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
  ELSIF p_kind = 'appeal' THEN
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
                        'appeal_id', a.id, 'listing_id', l.id, 'title', l.title, 'level', a.level, 'country', a.home_country_code,
                        'sentence', a.sentence, 'asked_at', a.created_at, 'due_at', a.due_at,
                        -- cursor-stage3-x2 (INC-1724): what is appealed. A message's words are the reading door's, so its codes come without
                        -- the words they were found in; a question's part is given here, as it was written for the ad's page
                        'codes', CASE WHEN a.item_kind = 'message'
                                      THEN (SELECT coalesce(jsonb_agg(e.v - 'evidence'), '[]'::jsonb) FROM jsonb_array_elements(v.codes) e(v)) ELSE v.codes END,
                        'kind', a.item_kind, 'conversation', m.conversation_id, 'seq', m.seq,
                        'text', CASE WHEN q.state = 'hidden' THEN q.body ELSE q.answer END)
                      ORDER BY pg.created_at ASC, pg.id ASC)
                 FROM page pg
                 JOIN public.screening_appeals a ON a.id = pg.id
                 JOIN public.screening_verdicts v ON v.id = a.verdict_id
                 LEFT JOIN public.messages m ON a.item_kind = 'message' AND m.id = a.item_id
                 LEFT JOIN public.conversations c ON c.id = m.conversation_id
                 LEFT JOIN public.listing_questions q ON a.item_kind = 'question' AND q.id = a.item_id
                 LEFT JOIN public.listings l ON l.id = coalesce(a.listing_id, c.listing_id, q.listing_id)), '[]'::jsonb))
      INTO v_answer;
  ELSE
    -- cursor-stage3-set1 (contract 7): the messages and questions that wait for a person (screening_waiting_item, the one rule)
    WITH candidates AS (
      SELECT j.item_kind, j.item_id FROM public.screening_jobs j WHERE j.state = 'failed' AND j.item_kind IN ('message', 'question')
      UNION
      SELECT v.item_kind, v.item_id FROM public.screening_verdicts v WHERE v.decision = 'hold' AND v.item_kind IN ('message', 'question')
      UNION
      SELECT s.item_kind, s.item_id FROM public.standing_strikes s
       WHERE s.severe AND s.overturned_at IS NULL AND s.lifted_at IS NULL AND s.item_kind IN ('message', 'question')
    ), hits AS MATERIALIZED (
      SELECT c.item_kind, c.item_id, w.why, w.since, w.part, coalesce(m.country_code, q.country_code) AS country
        FROM candidates c
       CROSS JOIN LATERAL public.screening_waiting_item(c.item_kind, c.item_id) w
        LEFT JOIN public.messages m ON c.item_kind = 'message' AND m.id = c.item_id
        LEFT JOIN public.listing_questions q ON c.item_kind = 'question' AND q.id = c.item_id
       WHERE v_ctx.countries IS NULL OR coalesce(m.country_code, q.country_code) = ANY (v_ctx.countries)
    ), page AS (
      SELECT h.* FROM hits h ORDER BY h.since ASC, h.item_id ASC LIMIT p_limit OFFSET p_offset
    )
    SELECT jsonb_build_object(
             'total', (SELECT count(*) FROM hits),
             'rows', coalesce((
               SELECT jsonb_agg(
                        jsonb_build_object(
                          'kind', pg.item_kind, 'id', pg.item_id, 'country', pg.country, 'since', pg.since, 'why', pg.why,
                          -- the codes of the newest decision, without the words they were found in
                          'codes', coalesce((SELECT jsonb_agg(e.v - 'evidence') FROM jsonb_array_elements((
                                       SELECT v.codes FROM public.screening_verdicts v
                                        WHERE v.item_kind = pg.item_kind AND v.item_id = pg.item_id AND v.decision IS NOT NULL
                                        ORDER BY v.created_at DESC, v.id DESC LIMIT 1)) e(v)), '[]'::jsonb))
                        || CASE pg.item_kind
                             WHEN 'message' THEN jsonb_build_object('conversation', m.conversation_id, 'seq', m.seq)
                             ELSE jsonb_build_object('listing_id', l.id, 'title', l.title,
                                                     'text', CASE pg.part WHEN 'question' THEN q.body ELSE q.answer END)
                           END
                      ORDER BY pg.since ASC, pg.item_id ASC)
                 FROM page pg
                 LEFT JOIN public.messages m ON pg.item_kind = 'message' AND m.id = pg.item_id
                 LEFT JOIN public.listing_questions q ON pg.item_kind = 'question' AND q.id = pg.item_id
                 LEFT JOIN public.listings l ON l.id = q.listing_id), '[]'::jsonb))
      INTO v_answer;
  END IF;
  RETURN v_answer;
END $function$;

REVOKE ALL ON FUNCTION public.admin_screening_exceptions(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_exceptions(text, integer, integer) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the rule closed to the browser roles; grants, flags and bodies; the two indexes present.
--   (b) one item of each case and its neighbours: a failed message and question, a severe hold, a doubt, a refusal, a hold a person released —
--       the list answers exactly the waiting ones, oldest first, with their why, keys, codes without words and the question's part.
--   (c) a staff member of another country sees none of them; the held and appeal answers keep their two keys; badValue:kind stays.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XY', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_other  character(2) := 'XY';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_staff  text;
  v_other_staff text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_conv   uuid;
  v_msgs   uuid[] := ARRAY[]::uuid[];
  v_qf     uuid := gen_random_uuid();
  v_qa     uuid := gen_random_uuid();
  v_i      integer;
  v_job    uuid;
  v_got    text;
BEGIN
  IF has_function_privilege('anon', 'public.screening_waiting_item(text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_waiting_item(text,uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.screening_waiting_item(text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT bool_and(p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}') FROM pg_proc p
              WHERE p.oid IN ('public.screening_waiting_item(text,uuid)'::regprocedure, 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure))
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_waiting_item(text,uuid)'::regprocedure), chr(13), ''))
        IS DISTINCT FROM '66d12792c969936e68a2e5eb95af4aa6'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.admin_screening_exceptions(text,integer,integer)'::regprocedure), chr(13), ''))
        IS DISTINCT FROM '8457177a8797286d76c1c876835d365a' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof (a): the grants, flags or bodies differ';
  END IF;
  -- the two indexes the list's candidates are read by: present, valid and partial (judged by their rows, never by a plan's text)
  IF (SELECT count(*) FROM pg_index i
       WHERE i.indexrelid IN ('public.screening_verdicts_hold_idx'::regclass, 'public.standing_strikes_severe_open_idx'::regclass)
         AND i.indisvalid AND i.indpred IS NOT NULL) <> 2 THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof (a): an index is missing';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-set1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_other)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_o]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_o) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_other, v_tag || ' other', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_other, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['conversation_open', 'message_send']) act ON CONFLICT DO NOTHING;
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- two staff members holding screening:view, each over one scratch country alone (so only this proof's rows are theirs)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_s, v_o]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_s, v_o]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_s, v_o]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-see', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-see' AND r.name = 'screening' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-see';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'country', v_other FROM public.roles o WHERE o.name = v_tag || '-see';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    v_other_staff := json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text;
    -- five messages of the buyer: failed, severe hold, doubt, refusal, a severe hold a person released
    FOR v_i IN 1 .. 5 LOOP
      v_ans := public.message_store(v_b, CASE WHEN v_conv IS NULL THEN v_pub END, v_conv, gen_random_uuid(), 'Scratch words ' || v_i);
      v_conv := (v_ans ->> 'conversation')::uuid;
      v_msgs := v_msgs || (v_ans ->> 'message')::uuid;
    END LOOP;
    IF cardinality(v_msgs) <> 5 OR array_position(v_msgs, NULL) IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof (messages): %', v_ans; END IF;
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL
     WHERE j.item_kind = 'message' AND j.item_id = v_msgs[1] AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'applied', lease_until = NULL, claim_token = NULL
     WHERE j.item_kind = 'message' AND j.item_id = ANY (v_msgs[2:5]) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.messages m SET state = 'hidden', hidden_at = now(), judged_at = now()
     WHERE m.id = ANY (v_msgs[2:5]) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    SELECT 'message', v_msgs[x.n], 'second', public.screening_fingerprint('message', v_msgs[x.n]), x.decision, x.codes::jsonb, 'e2e-mig', now() - x.age
      FROM (VALUES (2, 'hold', '[{"code": "child_safety", "box": "description", "evidence": "Scratch words"}]', interval '4 hours'),
                   (3, 'hold', '[]', interval '3 hours'),
                   (4, 'refuse', '[{"code": "spam", "box": "description", "evidence": ""}]', interval '3 hours'),
                   (5, 'hold', '[{"code": "child_safety", "box": "description", "evidence": ""}]', interval '3 hours')) x (n, decision, codes, age);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('message', v_msgs[5], 'person', public.screening_fingerprint('message', v_msgs[5]), 'refuse', '[]'::jsonb, 'person', now() - interval '2 hours');
    -- a question whose job failed, and a pair whose answer a severe hold hid
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, country_code) VALUES (v_qf, v_ad, v_b, 'Scratch question waits', v_code);
    v_job := public.screening_enqueue('question', v_qf);
    UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed'
     WHERE j.id = v_job AND j.item_id = v_qf AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.listing_questions (id, listing_id, asker_id, body, state, judged_at, answer, answer_state, answer_public, answered_at, country_code)
    VALUES (v_qa, v_ad, v_b, 'Scratch question shown', 'passed', now(), 'Scratch answer held', 'hidden', true, now(), v_code);
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('question', v_qa, 'second', public.screening_fingerprint('question', v_qa), 'hold',
            '[{"code": "child_safety", "box": "description", "evidence": "Scratch"}]'::jsonb, 'e2e-mig', now() - interval '30 minutes');
    -- (b) the list
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_ans := public.admin_screening_exceptions('waiting', 50, 0);
    -- the three verdicts' ages order their rows; the two failed jobs' times are this transaction's, so those two tie
    SELECT string_agg(x.label, ' ' ORDER BY x.label) INTO v_got
      FROM (SELECT CASE WHEN r.v ->> 'kind' = 'message' THEN array_position(v_msgs, (r.v ->> 'id')::uuid)::text
                        WHEN (r.v ->> 'id')::uuid = v_qf THEN 'qf' WHEN (r.v ->> 'id')::uuid = v_qa THEN 'qa' END
                   || ':' || (r.v ->> 'why') AS label
              FROM jsonb_array_elements(v_ans -> 'rows') r(v)) x;
    IF v_got IS DISTINCT FROM '1:failed 2:stopped 3:doubt qa:stopped qf:failed'
       OR (SELECT bool_or(y.since < y.before) FROM (SELECT (r.v ->> 'since')::timestamptz AS since,
                  lag((r.v ->> 'since')::timestamptz) OVER (ORDER BY r.i) AS before
                  FROM jsonb_array_elements(v_ans -> 'rows') WITH ORDINALITY r(v, i)) y) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof (b, which): % %', v_got, v_ans;
    END IF;
    SELECT string_agg((SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(r.v) k)
                      || CASE WHEN r.v ->> 'kind' = 'question' THEN ' ' || (r.v ->> 'text') ELSE '' END, ' | '
                      ORDER BY array_position(ARRAY[v_msgs[2], v_qa, v_qf], (r.v ->> 'id')::uuid))
      INTO v_got FROM jsonb_array_elements(v_ans -> 'rows') r(v)
     WHERE (r.v ->> 'id')::uuid = ANY (ARRAY[v_msgs[2], v_qf, v_qa]);
    IF v_got IS DISTINCT FROM 'codes,conversation,country,id,kind,seq,since,why | codes,country,id,kind,listing_id,since,text,title,why Scratch answer held | codes,country,id,kind,listing_id,since,text,title,why Scratch question waits'
       OR position('Scratch words' IN v_ans::text) > 0 OR position('evidence' IN v_ans::text) > 0
       OR (v_ans ->> 'total')::integer <> 5 THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof (b, keys): % %', v_got, v_ans;
    END IF;
    -- (c) another country's staff, the two other kinds, and an unknown one
    PERFORM set_config('request.jwt.claims', v_other_staff, true);
    v_got := public.admin_screening_exceptions('waiting', 50, 0) ->> 'total';
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(public.admin_screening_exceptions('held', 5, 0)) k)
             || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(public.admin_screening_exceptions('appeal', 5, 0)) k);
    BEGIN
      PERFORM public.admin_screening_exceptions('other', 5, 0);
      v_got := v_got || ' answered';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      -- a reader's refusal travels as the transport's own body
      v_got := v_got || ' ' || (SQLERRM::jsonb ->> 'message');
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM '0 rows,total rows,total badValue:kind' THEN RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof (c): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-set1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-set1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code IN (v_code, v_other) AND c.name_en LIKE 'e2e-mig-%' AND c.name_en LIKE v_tag || '%') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 3 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101090200') ON CONFLICT DO NOTHING;
