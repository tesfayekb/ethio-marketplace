-- e2e-areas: admin-services, messages
-- cursor-stage3-x4 file 5 (docs/governance/briefs/cursor-stage3-x4.md):
--   contract 9, WHAT STAFF SEE: a request's page gains the draft of the person's newest letter; a staff reply records
--   what became of a ready draft; and contract 5's list of answers to read.
-- Chained after the mark 20261227150400; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. admin_case(uuid), old md5 5e8e6a69a7ec74b4290b93881da66c01; admin_case_reply(uuid, text, uuid), old md5
-- 73f18422422a573f4c9692e23523a0c7.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150400') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 5: the mark 20261227150400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150500') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 5: this file is already applied (mark 20261227150500)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_case(uuid)'::regprocedure)
     IS DISTINCT FROM '5e8e6a69a7ec74b4290b93881da66c01' THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 5: the live admin_case is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_case_reply(uuid, text, uuid)'::regprocedure)
     IS DISTINCT FROM '73f18422422a573f4c9692e23523a0c7' THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 5: the live admin_case_reply is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the request's page: the draft of the newest letter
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
    -- cursor-stage3-x4 (contract 9): the drafted answer of the person's newest letter
    'draft', (SELECT jsonb_build_object('id', d.id, 'state', d.state, 'why', d.why, 'text', d.body, 'sources', d.sources, 'mark', d.mark)
                FROM public.desk_drafts d
               WHERE d.case_id = v_case.id
                 AND d.letter_seq = (SELECT max(x.seq) FROM public.staff_case_letters x WHERE x.case_id = v_case.id AND x.author = 'person')),
    -- the newest two hundred, in their order
    'letters', coalesce((
      SELECT jsonb_agg(jsonb_build_object('seq', l.seq, 'author', l.author, 'author_name', w.display_name, 'internal', l.internal, 'text', l.body,
                                          'at', l.created_at, 'mail', m.state) ORDER BY l.seq)
        FROM (SELECT x.* FROM public.staff_case_letters x WHERE x.case_id = v_case.id ORDER BY x.seq DESC LIMIT 200) l
        LEFT JOIN public.profiles w ON w.user_id = l.author_id AND l.author = 'staff'
        LEFT JOIN public.staff_case_mails m ON m.letter_id = l.id), '[]'::jsonb));
END
$one$;
REVOKE ALL ON FUNCTION public.admin_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. a staff reply: what became of the draft
CREATE OR REPLACE FUNCTION public.admin_case_reply(p_case uuid, p_text text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $answer$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_text text := public.case_text(p_text, 4000, true);
  v_out  jsonb;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  -- a retry of a reply that stands answers it, whatever happened to the case since
  IF NOT EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = v_case.id AND l.client_id = p_client) THEN
    IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
    IF v_case.person_id IS NULL AND NOT EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = v_case.id AND a.confirmed_at IS NOT NULL) THEN
      PERFORM public.door_refuse('addressUnconfirmed');
    END IF;
  END IF;
  v_out := public.case_letter_write(v_case.id, 'staff', v_ctx.uid, false, v_text, p_client);
  IF NOT (v_out ->> 'again')::boolean THEN
    -- cursor-stage3-x4 (contract 9): the ready draft of the person's newest letter was sent word for word, or edited
    UPDATE public.desk_drafts d SET used = CASE WHEN d.body = v_text THEN 'sent' ELSE 'edited' END
     WHERE d.case_id = v_case.id AND d.state = 'ready' AND d.used IS NULL AND d.auto_sent_at IS NULL
       AND d.letter_seq = (SELECT max(x.seq) FROM public.staff_case_letters x WHERE x.case_id = v_case.id AND x.author = 'person');
    -- a case nobody owns is the replier's
    PERFORM public.case_move(v_case.id, 'answered', coalesce(v_case.owner_id, v_ctx.uid), 'case.answer');
    IF v_case.person_id IS NOT NULL THEN
      PERFORM public.notify_emit('cases.answered', v_case.person_id, NULL, 'case:' || v_case.id::text || ':' || (v_out ->> 'seq'),
                                 jsonb_build_object('case', v_case.id::text));
    ELSE
      INSERT INTO public.staff_case_mails (letter_id, home_country_code) VALUES ((v_out ->> 'letter')::uuid, v_case.home_country_code);
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'seq', (v_out ->> 'seq')::bigint);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_reply', 'staff_moderation', SQLERRM);
END
$answer$;
COMMENT ON FUNCTION public.admin_case_reply(uuid, text, uuid) IS
  'cursor-stage3-x2 (contracts 4 and 5), cursor-stage3-x4: a staff reply: the person is told by a notice, or a signed-out person''s confirmed address is mailed by the minute job; a ready draft of the newest letter records whether it was sent or edited.';
REVOKE ALL ON FUNCTION public.admin_case_reply(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_reply(uuid, text, uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the answers to read
CREATE FUNCTION public.admin_desk_drafts(p_mark text DEFAULT NULL, p_trial boolean DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                         p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 50)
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
  v_ctx := public.door_context('staff-reader', 'support', 'view', NULL, NULL, 'filter');
  IF p_mark IS NOT NULL AND p_mark NOT IN ('none', 'right', 'wrong', 'harmful') THEN PERFORM public.door_refuse('badValue', 'mark'); END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 THEN PERFORM public.door_refuse('badValue', 'limit'); END IF;
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue', 'before'); END IF;
  WITH page AS (
    SELECT d.*, row_number() OVER (ORDER BY d.created_at DESC, d.id DESC) AS rn
      FROM public.desk_drafts d
     WHERE (v_ctx.countries IS NULL OR d.home_country_code = ANY (v_ctx.countries))
       -- none: a ready answer nobody has marked yet
       AND (p_mark IS NULL OR d.mark = p_mark OR (p_mark = 'none' AND d.state = 'ready' AND d.mark IS NULL))
       AND (p_trial IS NULL OR (d.case_id IS NULL) = p_trial)
       AND (p_before IS NULL OR (d.created_at, d.id) < (p_before, p_before_id))
     ORDER BY d.created_at DESC, d.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
              'id', g.id, 'case', g.case_id, 'trial', g.case_id IS NULL,
              'question', coalesce(g.question, (SELECT x.body FROM public.staff_case_letters x WHERE x.case_id = g.case_id AND x.seq = g.letter_seq)),
              'language', g.language, 'country', g.home_country_code, 'state', g.state, 'why', g.why, 'text', g.body,
              'sources', g.sources, 'used', g.used, 'mark', g.mark, 'note', g.note, 'at', g.created_at) ORDER BY g.rn)
              FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer) IS
  'cursor-stage3-x4 (contract 5): the desk writer''s answers and trials to read, newest first, in the caller''s countries.';
REVOKE ALL ON FUNCTION public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x4-file-5
-- (a) a request shows the draft of its newest letter alone; (b) a reply records sent word for word, or edited, and
-- leaves an auto-sent one; (c) no member's door answers a draft; (d) the list by mark and trial, a page at a time, and
-- another country's rows absent; refused without the permission
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ', 'XY': scratch codes no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_else  character(2) := 'XY';
  v_p     uuid := gen_random_uuid();
  v_o     uuid := gen_random_uuid();
  v_r     uuid := gen_random_uuid();
  v_a     uuid;
  v_b     uuid;
  v_c     uuid;
  v_ans   jsonb;
  v_got   text := '';
  v_state text;
  v_msg   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x4f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_else)) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_p, v_o, v_r]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_else, v_tag || ' else', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_else, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_o, 'staff_moderation', 1000) ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND r.name = 'support' AND p.action IN ('view', 'work');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-desk';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_r, o.id, 'country', v_else FROM public.roles o WHERE o.name = v_tag || '-desk';
    -- three requests: a with an older letter drafted and a newer one drafted, b and c one each, c's sent alone
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e a', v_p, 'new', v_code) RETURNING id INTO v_a;
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e b', v_p, 'new', v_code) RETURNING id INTO v_b;
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e c', v_p, 'new', v_code) RETURNING id INTO v_c;
    PERFORM public.case_letter_write(v_a, 'person', v_p, false, 'e2e first', gen_random_uuid());
    PERFORM public.case_letter_write(v_a, 'person', v_p, false, 'e2e second', gen_random_uuid());
    PERFORM public.case_letter_write(v_b, 'person', v_p, false, 'e2e b letter', gen_random_uuid());
    PERFORM public.case_letter_write(v_c, 'person', v_p, false, 'e2e c letter', gen_random_uuid());
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, state, body, created_at)
    VALUES (v_a, 1, 1, v_code, 'ready', 'e2e hidden old', now() - interval '4 minutes'),
           (v_a, 2, 2, v_code, 'ready', 'e2e hidden a', now() - interval '3 minutes'),
           (v_b, 1, 1, v_code, 'ready', 'e2e hidden b', now() - interval '2 minutes');
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, state, body, auto_sent_at, created_at)
    VALUES (v_c, 1, 1, v_code, 'ready', 'e2e hidden c', now(), now() - interval '1 minute');
    INSERT INTO public.desk_drafts (question, home_country_code, state, body) VALUES (v_tag, v_code, 'ready', 'e2e trial answer');
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_ans := public.admin_case(v_a) -> 'draft';
    v_got := (v_ans ->> 'text') || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k);
    IF v_got IS DISTINCT FROM 'e2e hidden a id,mark,sources,state,text,why' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof (a): the request answered %', v_got;
    END IF;
    -- (b)
    v_got := public.admin_case_reply(v_a, '  e2e hidden a ', gen_random_uuid()) ->> 'ok';
    v_got := v_got || ' ' || (public.admin_case_reply(v_b, 'another answer', gen_random_uuid()) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case_reply(v_c, 'e2e hidden c', gen_random_uuid()) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(coalesce(d.used, '-'), ',' ORDER BY d.created_at) FROM public.desk_drafts d WHERE d.case_id IN (v_a, v_b, v_c));
    IF v_got IS DISTINCT FROM 'true true true -,sent,edited,-' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof (b): the replies answered %', v_got;
    END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_p::text)::text, true);
    v_got := public.my_case(v_b)::text || public.my_cases()::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got LIKE '%e2e hidden%' OR v_got LIKE '%draft%' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof (c): a member''s door answered a draft';
    END IF;
    -- (d)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_ans := public.admin_desk_drafts('none', false, NULL, NULL, 2);
    v_got := jsonb_array_length(v_ans -> 'rows')::text || ':' || (v_ans ->> 'more') || ' '
             || (v_ans -> 'rows' -> 0 ->> 'question') || ' '
             || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans -> 'rows' -> 0) k);
    v_got := v_got || ' ' || (public.admin_desk_drafts(NULL, false, (v_ans -> 'rows' -> 1 ->> 'at')::timestamptz, (v_ans -> 'rows' -> 1 ->> 'id')::uuid, 50)
                              -> 'rows' -> 0 ->> 'text');
    v_got := v_got || ' ' || (public.admin_desk_drafts(NULL, true) -> 'rows' -> 0 ->> 'question' = v_tag)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_r::text)::text, true);
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.admin_desk_drafts() -> 'rows') e WHERE e ->> 'country' = v_code);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_p::text)::text, true);
    BEGIN
      PERFORM public.admin_desk_drafts();
      v_got := v_got || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' OR SQLSTATE 'P0D01' THEN
      v_got := v_got || ' refused';
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM '2:true e2e c letter at,case,country,id,language,mark,note,question,sources,state,text,trial,used,why e2e hidden a true 0 refused' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof (d): the list answered %', v_got;
    END IF;
    -- (e) the list's index: judged by its existence, never by a plan's text
    IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_index i JOIN pg_catalog.pg_class c ON c.oid = i.indexrelid
                    WHERE c.relname = 'desk_drafts_list_idx') THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof (e): the list''s index is missing';
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x4-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x4-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x4f5-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_else)) THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x4-file-5
INSERT INTO public.migration_marks (version) VALUES ('20261227150500') ON CONFLICT DO NOTHING;
