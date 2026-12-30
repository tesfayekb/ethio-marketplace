-- e2e-areas: admin-services, messages
-- cursor-stage3-x7 file 2 (docs/governance/briefs/cursor-stage3-x7.md):
--   contract 4, WHAT STAFF SEE OF A DRAFTED ANSWER (DEC-749): each row of admin_desk_drafts gains own_words, whether
--   the text is an approved answer's own words, and kept, whether the mark shown returned from the same answer under
--   earlier tasks. Nothing else of the answer changes.
-- Chained after the mark 20261230130000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. admin_desk_drafts(text, boolean, timestamptz, uuid, integer), old md5 47a225cb36b650ea63056f363a5c3ec0.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130000') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 2: the mark 20261230130000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130100') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 2: this file is already applied (mark 20261230130100)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '47a225cb36b650ea63056f363a5c3ec0' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 2: the live admin_desk_drafts is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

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
              'sources', g.sources, 'used', g.used, 'mark', g.mark, 'note', g.note, 'at', g.created_at, 'auto_sent', g.auto_sent_at,
              -- cursor-stage3-x7 (contract 4)
              'own_words', g.own_words, 'kept', g.mark_kept) ORDER BY g.rn)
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
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM 'd027656411e197df44e982aa5bbbf89a' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 2: admin_desk_drafts is not the body this file declares';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x7-file-2
-- (a) the door keeps its grants; (b) each row answers own_words and kept, and the other keys stay
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_o     uuid := gen_random_uuid();
  v_yes   uuid;
  v_no    uuid;
  v_ans   jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x7f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('anon', 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)', 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.admin_desk_drafts(text, boolean, timestamptz, uuid, integer)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 2 proof (a): the door''s grant changed';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_o, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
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
    INSERT INTO public.desk_drafts (question, home_country_code, state, body, own_words, mark, marked_at, mark_kept)
    VALUES (v_tag, v_code, 'ready', 'e2e own', true, 'right', now(), true) RETURNING id INTO v_yes;
    INSERT INTO public.desk_drafts (question, home_country_code, state, body)
    VALUES (v_tag, v_code, 'ready', 'e2e model') RETURNING id INTO v_no;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    -- (b)
    v_ans := public.admin_desk_drafts(NULL, true) -> 'rows';
    v_got := (SELECT (e ->> 'own_words') || ':' || (e ->> 'kept') FROM jsonb_array_elements(v_ans) e WHERE e ->> 'id' = v_yes::text);
    v_got := v_got || ' ' || (SELECT (e ->> 'own_words') || ':' || (e ->> 'kept') FROM jsonb_array_elements(v_ans) e WHERE e ->> 'id' = v_no::text);
    v_got := v_got || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_array_elements(v_ans) e, jsonb_object_keys(e) k WHERE e ->> 'id' = v_no::text);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'true:true false:false at,auto_sent,case,country,id,kept,language,mark,note,own_words,question,sources,state,text,trial,used,why' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 2 proof (b): the list answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x7-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x7-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x7f2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x7-file-2
INSERT INTO public.migration_marks (version) VALUES ('20261230130100') ON CONFLICT DO NOTHING;
