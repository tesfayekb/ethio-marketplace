-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 13 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 16, A CLOSED REQUEST STAYS CLOSED (DEC-737): a letter to it opens a new one; an answered or waiting one whose last
--   letter is older than case_close_days closes once a day, with no person as its closer; the dial case_reopen_days leaves.
-- Chained after the mark 20261227131100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131100') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13: the mark 20261227131100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131200') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13: the mark 20261227131200 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_reply(uuid, text, uuid)'::regprocedure)
     IS DISTINCT FROM 'e1360e9a9c7a9d8ef33f5cd8f014aac4' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13: the live case_reply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_move(uuid, text, uuid, text, text)'::regprocedure)
     IS DISTINCT FROM 'e0d0b7e744f99f1e62a67bddc28cb2a2' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13: the live case_move is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_case(uuid, bigint, integer)'::regprocedure)
     IS DISTINCT FROM '8a9096b4e2278ea517f722f9f0815a4e' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13: the live my_case is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_case(uuid)'::regprocedure)
     IS DISTINCT FROM '659b98c253c70b052c34bae79f5baa69' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13: the live admin_case is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the days after which an answered request closes
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('case_close_days', NULL, 14, 1, 60, false, true);
CREATE FUNCTION public.case_closes_at(p_case uuid)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $at$
  SELECT c.last_letter_at + make_interval(days => public.dial_in_market('case_close_days', c.home_country_code)::integer)
    FROM public.staff_cases c JOIN public.staff_desks d ON d.desk = c.desk AND d.has_letters
   WHERE c.id = p_case AND c.state IN ('answered', 'waiting')
$at$;
COMMENT ON FUNCTION public.case_closes_at(uuid) IS
  'cursor-stage3-x3 (contract 16, DEC-737): when an answered or waiting request closes by itself, or null.';
REVOKE ALL ON FUNCTION public.case_closes_at(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_closes_at(uuid) TO service_role;


-- ------------------------------------------------------------ 2. nothing opens a closed request again
CREATE OR REPLACE FUNCTION public.case_move(p_case uuid, p_state text, p_owner uuid, p_act text, p_note text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $move$
DECLARE
  v_old public.staff_cases%ROWTYPE;
BEGIN
  SELECT c.* INTO v_old FROM public.staff_cases c WHERE c.id = p_case FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'case_move: no such case';
  END IF;
  -- cursor-stage3-x3 (contract 16): closed is a request's last state
  IF v_old.state = 'closed' THEN
    RAISE EXCEPTION 'case_move: a closed request stays closed';
  END IF;
  UPDATE public.staff_cases c
     SET state = p_state,
         owner_id = p_owner,
         -- a case that turns back to its staff has a new due time
         due_at = CASE WHEN p_state IN ('new', 'assigned') AND v_old.state IN ('waiting', 'answered') THEN public.case_due(c.kind, now(), c.home_country_code) ELSE c.due_at END,
         closed_at = CASE WHEN p_state = 'closed' THEN now() END,
         closed_by = CASE WHEN p_state = 'closed' THEN auth.uid() END,
         closed_note = CASE WHEN p_state = 'closed' THEN p_note END
   WHERE c.id = p_case;
  PERFORM public.log_audit(p_act, 'staff_cases', p_case::text, jsonb_strip_nulls(jsonb_build_object(
    'old', jsonb_build_object('state', v_old.state, 'owner', v_old.owner_id),
    'new', jsonb_build_object('state', p_state, 'owner', p_owner))));
END
$move$;
CREATE OR REPLACE FUNCTION public.case_reply(p_case uuid, p_text text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $reply$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_text text := public.case_text(p_text, 4000, true);
  v_new  uuid;
  v_out  jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'case_reply');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c JOIN public.staff_desks d ON d.desk = c.desk AND d.has_letters
   WHERE c.id = p_case AND c.person_id = v_ctx.uid FOR UPDATE OF c;
  IF NOT FOUND THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  -- cursor-stage3-x3 (contract 16): a letter to a closed request opens a new one of the same kind, subject and topic; a retry of a letter that
  -- stands in the closed one answers it
  IF v_case.state = 'closed'
     AND NOT EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = v_case.id AND l.client_id = p_client) THEN
    v_new := public.case_start(v_case.kind, v_ctx.uid, v_case.subject, v_text, p_client, v_case.facts, v_case.language, v_case.topic, v_case.question);
    RETURN jsonb_build_object('ok', true, 'case', v_new, 'seq', 1, 'opened', true);
  END IF;
  v_out := public.case_letter_write(v_case.id, 'person', v_ctx.uid, false, v_text, p_client);
  IF NOT (v_out ->> 'again')::boolean THEN
    IF v_case.state IN ('waiting', 'answered') THEN
      PERFORM public.case_move(v_case.id, CASE WHEN v_case.owner_id IS NULL THEN 'new' ELSE 'assigned' END, v_case.owner_id, 'case.reply');
    ELSE
      PERFORM public.log_audit('case.letter', 'staff_cases', v_case.id::text, jsonb_build_object('seq', (v_out ->> 'seq')::bigint));
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case.id, 'seq', (v_out ->> 'seq')::bigint, 'opened', false);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_reply', 'case_reply', SQLERRM);
END
$reply$;
COMMENT ON FUNCTION public.case_reply(uuid, text, uuid) IS
  'cursor-stage3-x3 (contract 16, DEC-737): the person writes again on their own request; to a closed one the letter opens a new request of the same kind, subject and topic.';
-- the dial leaves with its last reader. A site row is fixed for every door and every hand (siteDialIsFixed), so the guard stands aside for this one
-- statement, inside this file's transaction
ALTER TABLE public.screening_dials DISABLE TRIGGER screening_dials_limits;
DELETE FROM public.screening_dials d WHERE d.dial = 'case_reopen_days';
ALTER TABLE public.screening_dials ENABLE TRIGGER screening_dials_limits;

-- ------------------------------------------------------------ 3. the job of every day
CREATE FUNCTION public.case_close_core(p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $close$
DECLARE
  v_batch  constant integer := 5000;
  v_id     uuid;
  v_owner  uuid;
  v_closed integer := 0;
BEGIN
  FOR v_id IN
    SELECT c.id FROM public.staff_cases c
     WHERE c.state IN ('answered', 'waiting') AND (p_only IS NULL OR c.id = ANY (p_only)) AND public.case_closes_at(c.id) <= now()
     ORDER BY c.last_letter_at, c.id LIMIT v_batch
  LOOP
    -- someone works on it this moment: the next run reads it again
    SELECT c.owner_id INTO v_owner FROM public.staff_cases c WHERE c.id = v_id FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    -- a letter that came before the row was locked keeps it open
    CONTINUE WHEN coalesce(public.case_closes_at(v_id) > now(), true);
    PERFORM public.case_move(v_id, 'closed', v_owner, 'case.close_quiet');
    v_closed := v_closed + 1;
  END LOOP;
  RETURN v_closed;
END
$close$;
COMMENT ON FUNCTION public.case_close_core(uuid[]) IS
  'cursor-stage3-x3 (contract 16): an answered or waiting request whose last letter is older than case_close_days closes, with no person as its closer and no notice; with a list of ids, those alone.';
REVOKE ALL ON FUNCTION public.case_close_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_close_core(uuid[]) TO service_role;

CREATE FUNCTION public.case_close()
RETURNS integer
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $close$
  SELECT public.case_close_core(NULL)
$close$;
COMMENT ON FUNCTION public.case_close() IS
  'cursor-stage3-x3 (contract 16): the daily job''s core.';
REVOKE ALL ON FUNCTION public.case_close() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_close() TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('case-close', 'sql', 'case_close', 86400);
DO $cron$ BEGIN PERFORM cron.schedule('case-close', '53 2 * * *', 'SELECT public.job_run(''case-close'')'); END $cron$;

-- ------------------------------------------------------------ 4. both readers say when it closes
CREATE OR REPLACE FUNCTION public.my_case(p_case uuid, p_after bigint DEFAULT 0, p_limit integer DEFAULT 50)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $mycase$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_out  jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_after IS NULL OR p_after < 0 OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 100 THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.person_id = v_ctx.uid AND c.subject IS NOT NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  WITH page AS (
    SELECT l.seq, l.author, l.body, l.created_at, row_number() OVER (ORDER BY l.seq) AS rn
      FROM public.staff_case_letters l
     WHERE l.case_id = v_case.id AND NOT l.internal AND l.seq > p_after ORDER BY l.seq LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'id', v_case.id, 'kind', v_case.kind, 'subject', v_case.subject, 'topic', v_case.topic, 'question', v_case.question, 'state', v_case.state, 'closes_at', public.case_closes_at(v_case.id), 'at', v_case.created_at,
           'facts', v_case.facts, 'seen', v_case.person_seen_seq,
           'letters', coalesce(jsonb_agg(jsonb_build_object('seq', g.seq, 'author', g.author, 'text', g.body, 'at', g.created_at) ORDER BY g.seq)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$mycase$;
CREATE OR REPLACE FUNCTION public.admin_case(p_case uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $one$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL;
  v_ctx := public.door_context('staff-reader', public.staff_desk_resource(v_case.desk), 'view', NULL, v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  RETURN jsonb_build_object(
    'id', v_case.id, 'kind', v_case.kind, 'desk', v_case.desk, 'state', v_case.state, 'subject', v_case.subject, 'topic', v_case.topic, 'question', v_case.question, 'country', v_case.home_country_code,
    'owner', v_case.owner_id, 'owner_name', (SELECT o.display_name FROM public.profiles o WHERE o.user_id = v_case.owner_id),
    'due_at', v_case.due_at, 'urgency', v_case.urgency, 'language', v_case.language, 'summary', v_case.summary, 'facts', v_case.facts,
    'at', v_case.created_at, 'last_letter_at', v_case.last_letter_at,
    'closes_at', public.case_closes_at(v_case.id), 'closed_at', v_case.closed_at, 'closed_note', v_case.closed_note,
    'closed_by_name', (SELECT o.display_name FROM public.profiles o WHERE o.user_id = v_case.closed_by),
    'person', v_case.person_id, 'person_name', public.seller_public_alias(v_case.person_id),
    -- a signed-out person's typed address, which a staff member who vouches for it must be able to read
    'address', (SELECT jsonb_build_object('email', a.email, 'confirmed_at', a.confirmed_at, 'vouched', a.confirmed_by IS NOT NULL)
                  FROM public.staff_case_addresses a WHERE a.case_id = v_case.id),
    'unconfirmed', EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = v_case.id AND a.confirmed_at IS NULL),
    -- the newest two hundred, in their order
    'letters', coalesce((
      SELECT jsonb_agg(jsonb_build_object('seq', l.seq, 'author', l.author, 'author_name', w.display_name, 'internal', l.internal, 'text', l.body,
                                          'at', l.created_at, 'mail', m.state) ORDER BY l.seq)
        FROM (SELECT x.* FROM public.staff_case_letters x WHERE x.case_id = v_case.id ORDER BY x.seq DESC LIMIT 200) l
        LEFT JOIN public.profiles w ON w.user_id = l.author_id AND l.author = 'staff'
        LEFT JOIN public.staff_case_mails m ON m.letter_id = l.id), '[]'::jsonb));
END
$one$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.case_reply(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_reply(uuid, text, uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.case_move(uuid, text, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_move(uuid, text, uuid, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.my_case(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_case(uuid, bigint, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case(uuid) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-13
-- (a) a letter to one closed a minute ago starts a new one and the old one stands, a retry answers it; (b) a letter to an answered one goes on in it;
-- (c) a day short stays, a day past closes, its erasure's clock starts there, and a standing case stays
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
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
  v_case   uuid;
  v_new    uuid;
  v_other  uuid;
  v_stand  uuid;
  v_client uuid := gen_random_uuid();
  v_again  uuid := gen_random_uuid();
  v_days   integer;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f13-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_o]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_o) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_o]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_o]) u, unnest(ARRAY['case_open', 'case_reply', 'staff_moderation']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_o, v_o, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_o, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sup', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-sup' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-sup';
    v_days := public.screening_dial('case_close_days', v_code)::integer;
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.case_open('help', 'e2e subject', 'e2e words', v_client, p_topic => (SELECT min(t.key) FROM public.help_topics t WHERE t.is_on AND t.country_codes = '{}'::text[])) ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := (public.admin_case_state(v_case, 'closed', 'an e2e note') ->> 'ok');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_ans := public.case_reply(v_case, 'e2e more words', v_again);
    v_new := (v_ans ->> 'case')::uuid;
    v_got := v_got || ' ' || (v_ans ->> 'opened');
    v_got := v_got || ' ' || (v_new <> v_case)::text;
    v_got := v_got || ' ' || (SELECT string_agg(c.kind || ':' || c.subject || ':' || c.state, ',' ORDER BY (c.id = v_new)) FROM public.staff_cases c WHERE c.id IN (v_case, v_new));
    v_got := v_got || ' ' || (SELECT count(*) || ',' || count(DISTINCT c.topic) FROM public.staff_cases c WHERE c.id IN (v_case, v_new) AND c.topic IS NOT NULL);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_letters l WHERE l.case_id = v_case AND l.author = 'person');
    v_got := v_got || ' ' || (public.case_reply(v_case, 'e2e more words', v_again) ->> 'case' = v_new::text)::text;
    v_ans := public.case_reply(v_case, 'e2e words', v_client);
    v_got := v_got || ' ' || (v_ans ->> 'opened');
    v_got := v_got || ' ' || (v_ans ->> 'case' = v_case::text)::text;
    IF v_got IS DISTINCT FROM 'true true true help:e2e subject:closed,help:e2e subject:new 2,1 1 true false true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof (a): the closed one answered %', v_got; END IF;
    BEGIN
      PERFORM public.case_move(v_case, 'new', NULL, 'case.state');
      v_got := 'moved';
    EXCEPTION WHEN raise_exception THEN
      v_got := 'stays';
    END;
    IF v_got IS DISTINCT FROM 'stays' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof (a): the closed one %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := (public.admin_case_reply(v_new, 'e2e answer', gen_random_uuid()) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case(v_new) ->> 'closes_at' IS NOT NULL)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_ans := public.case_reply(v_new, 'e2e again', gen_random_uuid());
    v_got := v_got || ' ' || (v_ans ->> 'opened');
    v_got := v_got || ' ' || (public.my_case(v_new) ->> 'state');
    v_got := v_got || ' ' || (public.my_case(v_new) ->> 'closes_at' IS NULL)::text;
    IF v_got IS DISTINCT FROM 'true true false assigned true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof (b): the answered one answered %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code, last_letter_at) VALUES ('help', 'e2e quiet', v_a, 'answered', v_code, now() - make_interval(days => v_days) + interval '1 day') RETURNING id INTO v_case;
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code, last_letter_at) VALUES ('help', 'e2e waiting', v_a, 'waiting', v_code, now() - make_interval(days => v_days) - interval '1 day') RETURNING id INTO v_other;
    INSERT INTO public.staff_cases (kind, person_id, track, state, home_country_code, last_letter_at) VALUES ('strikes', v_a, 'posting', 'open', v_code, now() - interval '20 years') RETURNING id INTO v_stand;
    v_got := public.case_close_core(ARRAY[v_case, v_other, v_stand])::text;
    v_got := v_got || ' ' || (SELECT string_agg(c.state || ':' || (c.closed_by IS NULL)::text || ':' || coalesce((c.closed_at = now())::text, '-'), ',' ORDER BY array_position(ARRAY[v_case, v_other, v_stand], c.id)) FROM public.staff_cases c WHERE c.id IN (v_case, v_other, v_stand));
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log a WHERE a.entity_id = v_other::text AND a.action = 'case.close_quiet' AND a.actor_id IS NULL);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.user_id = v_a AND n.cause LIKE 'case:' || v_other::text || '%');
    IF v_got IS DISTINCT FROM '1 answered:true:-,closed:true:true,open:true:- 1 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof (c): the quiet ones answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-13-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-13-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f13-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 13 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-13
INSERT INTO public.migration_marks (version) VALUES ('20261227131200') ON CONFLICT DO NOTHING;
