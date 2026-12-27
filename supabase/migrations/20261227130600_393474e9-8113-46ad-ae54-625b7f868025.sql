-- e2e-areas: admin-services, messages
-- cursor-stage3-x4 file 6 (docs/governance/briefs/cursor-stage3-x4.md):
--   contract 7, WHAT A PERSON ANSWERED BECOMES A HELP ANSWER: the daily job reads the help requests staff answered since
--   its last run; a question that comes back is counted, a new one is proposed with no person in it; staff read the
--   proposals and close them.
-- Chained after the mark 20261227150500; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150500') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 6: the mark 20261227150500 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150600') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 6: this file is already applied (mark 20261227150600)';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. which requests the job has read
ALTER TABLE public.staff_cases
  ADD COLUMN learned_at  timestamptz NULL,
  ADD COLUMN learn_tries smallint NOT NULL DEFAULT 0 CHECK (learn_tries BETWEEN 0 AND 3);
-- the job starts from now: what staff answered before it stands is not read
UPDATE public.staff_cases c SET learned_at = now()
 WHERE c.kind = 'help' AND EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = c.id AND l.author = 'staff' AND NOT l.internal);
CREATE INDEX staff_cases_learn_idx ON public.staff_cases (created_at) WHERE kind = 'help' AND learned_at IS NULL;

-- ------------------------------------------------------------ 2. the daily job's claim and record
CREATE FUNCTION public.desk_learn_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (id uuid, subject text, letter text, reply text, country text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  RETURN QUERY
  WITH due AS (
    SELECT c.id FROM public.staff_cases c
     WHERE c.kind = 'help' AND c.desk = 'support' AND c.learned_at IS NULL AND c.learn_tries < 3
       AND EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = c.id AND l.author = 'staff' AND NOT l.internal)
       AND public.ai_feature_on('desk_assistant', c.home_country_code)
       AND (p_only IS NULL OR c.id = ANY (p_only))
     ORDER BY c.created_at, c.id LIMIT least(greatest(coalesce(p_limit, 0), 0), 40) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.staff_cases c SET learn_tries = c.learn_tries + 1 FROM due WHERE c.id = due.id RETURNING c.*)
  SELECT t.id, t.subject,
         (SELECT l.body FROM public.staff_case_letters l WHERE l.case_id = t.id AND l.author = 'person' ORDER BY l.seq LIMIT 1),
         (SELECT l.body FROM public.staff_case_letters l WHERE l.case_id = t.id AND l.author = 'staff' AND NOT l.internal ORDER BY l.seq LIMIT 1),
         t.home_country_code::text
    FROM taken t ORDER BY t.created_at, t.id;
END
$claim$;
COMMENT ON FUNCTION public.desk_learn_claim_core(integer, uuid[]) IS
  'cursor-stage3-x4 (contract 7): desk_learn_claim''s work; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.desk_learn_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_learn_claim_core(integer, uuid[]) TO service_role;

CREATE FUNCTION public.desk_learn_claim(p_limit integer)
RETURNS TABLE (id uuid, subject text, letter text, reply text, country text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  RETURN QUERY SELECT * FROM public.desk_learn_claim_core(p_limit, NULL);
END
$claim$;
COMMENT ON FUNCTION public.desk_learn_claim(integer) IS
  'cursor-stage3-x4 (contract 7): the staff-answered help requests the daily job reads now, at most forty, each three times at most.';
REVOKE ALL ON FUNCTION public.desk_learn_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_learn_claim(integer) TO service_role;

CREATE FUNCTION public.desk_learn_record(p_case uuid, p_proposal uuid DEFAULT NULL, p_question text DEFAULT NULL, p_answer text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $record$
DECLARE
  v_case     public.staff_cases%ROWTYPE;
  v_market   character(2);
  v_question text := public.case_text(p_question, 280, false);
  v_answer   text := public.case_text(p_answer, 2000, true);
  v_said     text := 'nothing';
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.learned_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  SELECT m.country_code INTO v_market FROM public.markets m WHERE m.country_code = v_case.home_country_code;
  IF p_proposal IS NOT NULL THEN
    -- the same question again: counted, and of one market only while all of them are
    UPDATE public.desk_proposals q SET times = q.times + 1, last_asked_at = now(),
           country_code = CASE WHEN q.country_code IS DISTINCT FROM v_market THEN NULL ELSE q.country_code END
     WHERE q.id = p_proposal AND q.state = 'open';
    IF FOUND THEN
      v_said := 'counted';
    END IF;
  ELSIF p_question IS NOT NULL OR p_answer IS NOT NULL THEN
    IF v_question IS NULL OR v_answer IS NULL THEN
      RAISE EXCEPTION 'desk_learn_record: a proposal holds a question and an answer';
    END IF;
    INSERT INTO public.desk_proposals (question, answer, country_code) VALUES (v_question, v_answer, v_market);
    v_said := 'proposed';
  END IF;
  UPDATE public.staff_cases c SET learned_at = now() WHERE c.id = v_case.id;
  RETURN v_said;
END
$record$;
COMMENT ON FUNCTION public.desk_learn_record(uuid, uuid, text, text) IS
  'cursor-stage3-x4 (contract 7): a request read: a proposal counted up, a new one written with no case, person or letter, or nothing.';
REVOKE ALL ON FUNCTION public.desk_learn_record(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_learn_record(uuid, uuid, text, text) TO service_role;

-- ------------------------------------------------------------ 3. the job, once a day, by its own route
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('desk-learn', 'route', NULL, 86400);
DO $cron$ BEGIN PERFORM cron.schedule('desk-learn', '40 2 * * *', 'SELECT public.job_call(''desk-learn'')'); END $cron$;

-- ------------------------------------------------------------ 4. the staff's doors
CREATE FUNCTION public.admin_desk_proposals(p_state text DEFAULT 'open', p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL,
                                            p_limit integer DEFAULT 50)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'support', 'answers', NULL, NULL, 'global');
  IF p_state IS NULL OR p_state NOT IN ('open', 'taken', 'dropped') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 THEN PERFORM public.door_refuse('badValue', 'limit'); END IF;
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue', 'before'); END IF;
  WITH page AS (
    SELECT q.*, row_number() OVER (ORDER BY q.times DESC, q.last_asked_at DESC, q.id DESC) AS rn
      FROM public.desk_proposals q
     WHERE q.state = p_state
       -- the last row's count is read from the row itself
       AND (p_before_id IS NULL OR (q.times, q.last_asked_at, q.id) < ((SELECT b.times FROM public.desk_proposals b WHERE b.id = p_before_id), p_before, p_before_id))
     ORDER BY q.times DESC, q.last_asked_at DESC, q.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'question', g.question, 'answer', g.answer, 'times', g.times,
              'country', g.country_code, 'state', g.state, 'first_at', g.first_asked_at, 'last_at', g.last_asked_at, 'key', g.key) ORDER BY g.rn)
              FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_desk_proposals(text, timestamptz, uuid, integer) IS
  'cursor-stage3-x4 (contract 7): the proposed Help answers of one state, the most asked first.';
REVOKE ALL ON FUNCTION public.admin_desk_proposals(text, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_proposals(text, timestamptz, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_proposal_close(p_proposal uuid, p_outcome text, p_key text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $close$
DECLARE
  v_ctx   public.door_ctx;
  v_state text;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF p_outcome IS NULL OR p_outcome NOT IN ('taken', 'dropped') THEN PERFORM public.door_refuse('badValue', 'outcome'); END IF;
  SELECT q.state INTO v_state FROM public.desk_proposals q WHERE q.id = p_proposal FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownKey'); END IF;
  IF v_state <> 'open' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_outcome = 'taken' THEN
    -- taken names an approved answer or a note that stands; the words are published by their own doors
    IF p_key IS NULL OR NOT (EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = p_key AND a.is_on)
                             OR EXISTS (SELECT 1 FROM public.desk_notes n WHERE n.key = p_key AND n.is_on)) THEN
      PERFORM public.door_refuse('unknownKey');
    END IF;
  ELSIF p_key IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'key');
  END IF;
  UPDATE public.desk_proposals SET state = p_outcome, key = p_key WHERE id = p_proposal;
  PERFORM public.log_audit('desk.proposal_close', 'desk_proposals', p_proposal::text, jsonb_build_object('outcome', p_outcome, 'key', p_key));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_proposal_close', 'staff_config', SQLERRM);
END
$close$;
COMMENT ON FUNCTION public.admin_desk_proposal_close(uuid, text, text) IS
  'cursor-stage3-x4 (contract 7): a proposal taken into an approved answer or a note that stands, or dropped.';
REVOKE ALL ON FUNCTION public.admin_desk_proposal_close(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_proposal_close(uuid, text, text) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x4-file-6
-- (a) closed; the job is daily by its route; (b) a staff-answered help request is read once, an unanswered one and one
-- with a note alone never; a new question, the same one again, and nothing; (c) the list, a page at a time; (d) closing
-- refused and taken; refused without the permission and for one country
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_p     uuid := gen_random_uuid();
  v_o     uuid := gen_random_uuid();
  v_r     uuid := gen_random_uuid();
  v_key   text;
  v_cases uuid[] := ARRAY[]::uuid[];
  v_case  uuid;
  v_rows  jsonb;
  v_ans   jsonb;
  v_first uuid;
  v_other uuid;
  v_got   text := '';
  v_state text;
  v_msg   text;
  v_row   record;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x4f6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_' || substr(v_hex, 1, 12);
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_learn_claim(integer)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_learn_record(uuid, uuid, text, text)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof (a): a core is open to a browser';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.scheduled_jobs j WHERE j.job = 'desk-learn' AND j.kind = 'route' AND j.every_seconds = 86400)
       OR NOT EXISTS (SELECT 1 FROM cron.job c WHERE c.jobname = 'desk-learn') THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof (a): the daily job is not registered';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof: the scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_p, v_o, v_r]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('desk_assistant', v_code, true);
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'staff_config', 1000 FROM unnest(ARRAY[v_o, v_r]) u ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND r.name = 'support' AND p.action = 'answers';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-desk';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_r, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-desk';
    -- three answered by a staff member, one not, one with a note alone
    FOR v_row IN SELECT * FROM (VALUES (1, 'staff'), (2, 'staff'), (3, 'staff'), (4, 'none'), (5, 'note')) t(n, reply) LOOP
      INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code, created_at)
      VALUES ('help', 'e2e learn ' || v_row.n, v_p, 'new', v_code, now() + make_interval(secs => v_row.n)) RETURNING id INTO v_case;
      PERFORM public.case_letter_write(v_case, 'person', v_p, false, 'e2e question ' || v_row.n, gen_random_uuid());
      IF v_row.reply <> 'none' THEN
        PERFORM public.case_letter_write(v_case, 'staff', v_o, v_row.reply = 'note', 'e2e reply ' || v_row.n, gen_random_uuid());
      END IF;
      v_cases := v_cases || v_case;
    END LOOP;
    -- (b)
    SELECT jsonb_agg(jsonb_build_object('id', k.id, 'letter', k.letter, 'reply', k.reply, 'country', k.country))
      INTO v_rows FROM public.desk_learn_claim_core(40, v_cases) k;
    v_got := jsonb_array_length(v_rows)::text || ' ' || (v_rows -> 0 ->> 'letter') || ' ' || (v_rows -> 0 ->> 'reply') || ' ' || (v_rows -> 0 ->> 'country');
    v_got := v_got || ' ' || public.desk_learn_record(v_cases[1], NULL, 'e2e proposed question', 'e2e proposed answer');
    v_got := v_got || ' ' || public.desk_learn_record(v_cases[1], NULL, 'e2e proposed question', 'e2e proposed answer');
    SELECT q.id INTO v_first FROM public.desk_proposals q WHERE q.question = 'e2e proposed question' AND q.country_code = v_code;
    v_got := v_got || ' ' || public.desk_learn_record(v_cases[2], v_first);
    v_got := v_got || ' ' || public.desk_learn_record(v_cases[3]);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_learn_claim_core(40, v_cases));
    IF v_got IS DISTINCT FROM '3 e2e question 1 e2e reply 1 XZ proposed stale counted nothing 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof (b): the daily read answered %', v_got;
    END IF;
    -- (c)
    INSERT INTO public.desk_proposals (question, answer) VALUES ('e2e other question', 'e2e other answer') RETURNING id INTO v_other;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_ans := public.admin_desk_proposals('open', NULL, NULL, 1);
    v_got := (v_ans -> 'rows' -> 0 ->> 'question') || ':' || (v_ans -> 'rows' -> 0 ->> 'times') || ':' || (v_ans ->> 'more') || ' '
             || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans -> 'rows' -> 0) k);
    v_got := v_got || ' ' || (public.admin_desk_proposals('open', (v_ans -> 'rows' -> 0 ->> 'last_at')::timestamptz, (v_ans -> 'rows' -> 0 ->> 'id')::uuid, 1)
                              -> 'rows' -> 0 ->> 'question');
    IF v_got IS DISTINCT FROM 'e2e proposed question:2:true answer,country,first_at,id,key,last_at,question,state,times e2e other question' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof (c): the list answered %', v_got;
    END IF;
    -- (d)
    v_got := public.admin_desk_proposal_close(v_first, 'kept', NULL) ->> 'message';
    v_got := v_got || ' ' || (public.admin_desk_proposal_close(v_first, 'taken', v_key) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_note_set(v_key, 'e2e a note', '{}', true) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_proposal_close(v_first, 'taken', v_key) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_proposal_close(v_first, 'dropped', NULL) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_proposal_close(v_other, 'dropped', v_key) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_proposal_close(v_other, 'dropped', NULL) ->> 'ok');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_r::text)::text, true);
    v_got := v_got || ' ' || split_part(public.admin_desk_proposal_close(v_other, 'dropped', NULL) ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_p::text)::text, true);
    BEGIN
      PERFORM public.admin_desk_proposals();
      v_got := v_got || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' OR SQLSTATE 'P0D01' THEN
      v_got := v_got || ' refused';
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'badValue:outcome unknownKey true true nothingChanged badValue:key true permissionDenied refused' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof (d): the closing answered %', v_got;
    END IF;
    -- (e) the list's index: judged by its existence, never by a plan's text
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_index i JOIN pg_catalog.pg_class c ON c.oid = i.indexrelid
                    WHERE c.relname = 'desk_proposals_list_idx') THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof (e): the list''s index is missing';
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x4-file-6-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x4-file-6-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x4f6-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 6 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x4-file-6
INSERT INTO public.migration_marks (version) VALUES ('20261227150600') ON CONFLICT DO NOTHING;
