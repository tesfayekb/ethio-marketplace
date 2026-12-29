-- e2e-areas: admin-services, messages
-- cursor-stage3-x5 file 2 (docs/governance/briefs/cursor-stage3-x5.md):
--   contract 3, WHAT STAFF SEE OF AN ANSWER SENT ALONE (INC-1772): admin_case's draft and each row of admin_desk_drafts
--   gain auto_sent, the time the server sent the answer alone, else null. Nothing else of the two answers changes.
-- Chained after the mark 20261229170000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. admin_case(uuid), old md5 3b4aef3c883cd04d1afa416d33277c0d; admin_desk_drafts(text, boolean, timestamptz,
-- uuid, integer), old md5 1148549659844ce1009b5a899c73c52e.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229170000') THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2: the mark 20261229170000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229170100') THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2: this file is already applied (mark 20261229170100)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_case(uuid)'::regprocedure)
     IS DISTINCT FROM '3b4aef3c883cd04d1afa416d33277c0d' THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2: the live admin_case is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '1148549659844ce1009b5a899c73c52e' THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2: the live admin_desk_drafts is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the request's page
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
    'draft', (SELECT jsonb_build_object('id', d.id, 'state', d.state, 'why', d.why, 'text', d.body, 'sources', d.sources, 'mark', d.mark, 'auto_sent', d.auto_sent_at)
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

-- ------------------------------------------------------------ 2. the answers to read
CREATE OR REPLACE FUNCTION public.admin_desk_drafts(p_mark text DEFAULT NULL, p_trial boolean DEFAULT NULL, p_before timestamptz DEFAULT NULL,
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
              'sources', g.sources, 'used', g.used, 'mark', g.mark, 'note', g.note, 'at', g.created_at, 'auto_sent', g.auto_sent_at) ORDER BY g.rn)
              FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$list$;
REVOKE ALL ON FUNCTION public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer) TO authenticated, service_role;

-- >>> BEGIN POST-CHECK
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_case(uuid)'::regprocedure)
     IS DISTINCT FROM '2ef999316ed51ee41419c082473c7e6b' THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2: admin_case is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '47a225cb36b650ea63056f363a5c3ec0' THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2: admin_desk_drafts is not the body this file declares';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x5-file-2
-- (a) both doors keep their grants; (b) a request's draft answers when it was sent alone, else null; (c) each row of the
-- list answers the same, and nothing else of the two answers changes
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_p     uuid := gen_random_uuid();
  v_o     uuid := gen_random_uuid();
  v_a     uuid;
  v_b     uuid;
  v_sent  uuid;
  v_kept  uuid;
  v_at    timestamptz;
  v_ans   jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x5f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_at := now() - interval '1 minute';
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('anon', 'public.admin_case(uuid)', 'EXECUTE')
       OR has_function_privilege('anon', 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)', 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.admin_case(uuid)', 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 2 proof (a): a door''s grant changed';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_p, v_o]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_o, v_o, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_o, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND r.name = 'support' AND p.action = 'view';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-desk';
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e a', v_p, 'new', v_code) RETURNING id INTO v_a;
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e b', v_p, 'new', v_code) RETURNING id INTO v_b;
    PERFORM public.case_letter_write(v_a, 'person', v_p, false, 'e2e a letter', gen_random_uuid());
    PERFORM public.case_letter_write(v_b, 'person', v_p, false, 'e2e b letter', gen_random_uuid());
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, state, body, auto_sent_at)
    VALUES (v_a, 1, 1, v_code, 'ready', 'e2e sent', v_at) RETURNING id INTO v_sent;
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, state, body)
    VALUES (v_b, 1, 1, v_code, 'ready', 'e2e kept') RETURNING id INTO v_kept;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    -- (b)
    v_ans := public.admin_case(v_a) -> 'draft';
    v_got := ((v_ans ->> 'auto_sent')::timestamptz = v_at)::text || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k);
    v_ans := public.admin_case(v_b) -> 'draft';
    v_got := v_got || ' ' || jsonb_typeof(v_ans -> 'auto_sent') || ' ' || (v_ans ->> 'text');
    IF v_got IS DISTINCT FROM 'true auto_sent,id,mark,sources,state,text,why null e2e kept' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 2 proof (b): the request answered %', v_got;
    END IF;
    -- (c)
    v_ans := public.admin_desk_drafts(NULL, false) -> 'rows';
    v_got := (SELECT ((e ->> 'auto_sent')::timestamptz = v_at)::text FROM jsonb_array_elements(v_ans) e WHERE e ->> 'id' = v_sent::text);
    v_got := v_got || ' ' || (SELECT jsonb_typeof(e -> 'auto_sent') FROM jsonb_array_elements(v_ans) e WHERE e ->> 'id' = v_kept::text);
    v_got := v_got || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_array_elements(v_ans) e, jsonb_object_keys(e) k WHERE e ->> 'id' = v_sent::text);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'true null at,auto_sent,case,country,id,language,mark,note,question,sources,state,text,trial,used,why' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 2 proof (c): the list answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x5-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x5-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x5f2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x5-file-2
INSERT INTO public.migration_marks (version) VALUES ('20261229170100') ON CONFLICT DO NOTHING;
