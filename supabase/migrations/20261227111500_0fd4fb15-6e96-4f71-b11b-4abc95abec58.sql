-- e2e-areas: admin-services, admin-roles, messages
-- cursor-stage3-x4 file 1 (docs/governance/briefs/cursor-stage3-x4.md):
--   THE DESK WRITER'S STORES (DEC-738): the notes for the assistant with their three doors (contract 2), the drafted
--   answers (contract 4) and the proposed Help answers (contract 7). Every table is closed to a browser; a note is read
--   and written only through its doors, under support:answers.
-- Chained after the mark 20261227131400; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131400') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 1: the mark 20261227131400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150100') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 1: this file is already applied (mark 20261227150100)';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a note for the assistant (contract 2)
CREATE TABLE public.desk_notes (
  key           text PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  body          text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  -- the markets it is for; none: every market
  country_codes text[] NOT NULL DEFAULT '{}',
  is_on         boolean NOT NULL,
  set_by        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  set_at        timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.desk_notes IS
  'cursor-stage3-x4 (contract 2): the notes staff write for the desk writer, per market or every market, on or off. Service role only.';
CREATE INDEX desk_notes_set_by_idx ON public.desk_notes (set_by);
REVOKE ALL ON public.desk_notes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.desk_notes TO service_role;
ALTER TABLE public.desk_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY desk_notes_deny_select ON public.desk_notes FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY desk_notes_deny_insert ON public.desk_notes FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY desk_notes_deny_update ON public.desk_notes FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY desk_notes_deny_delete ON public.desk_notes FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER desk_notes_updated_at BEFORE UPDATE ON public.desk_notes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. a drafted answer (contract 4)
CREATE TABLE public.desk_drafts (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- the request it answers, gone with it; NULL for a trial question
  case_id           uuid NULL REFERENCES public.staff_cases (id) ON DELETE CASCADE,
  -- the person's letter it answers, and the request's last letter as it was when the draft was taken
  letter_seq        bigint NULL,
  case_seq          bigint NULL,
  -- a trial's question, which staff wrote; a request's letter is never copied here
  question          text NULL CHECK (question IS NULL OR char_length(question) BETWEEN 1 AND 1000),
  home_country_code character(2) NULL,
  language          text NULL CHECK (language IS NULL OR char_length(language) BETWEEN 1 AND 20),
  state             text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'claimed', 'ready', 'handed', 'left')),
  why               text NULL CHECK (why IN ('cannot', 'unsupported', 'harm', 'unusable', 'language')),
  body              text NULL CHECK (body IS NULL OR char_length(body) BETWEEN 1 AND 2000),
  -- the sources the answer named, as kind and key: no words
  sources           jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sources) = 'array'),
  stamp             text NULL CHECK (stamp IS NULL OR char_length(stamp) BETWEEN 1 AND 200),
  tries             smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  lease             timestamptz NULL,
  claim             uuid NULL,
  auto_sent_at      timestamptz NULL,
  used              text NULL CHECK (used IN ('sent', 'edited')),
  mark              text NULL CHECK (mark IN ('right', 'wrong', 'harmful')),
  note              text NULL CHECK (note IS NULL OR char_length(note) BETWEEN 10 AND 280),
  marked_by         uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  marked_at         timestamptz NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT desk_drafts_letter_check CHECK ((case_id IS NULL) = (letter_seq IS NULL)),
  CONSTRAINT desk_drafts_trial_check CHECK ((case_id IS NULL) = (question IS NOT NULL)),
  CONSTRAINT desk_drafts_claim_check CHECK ((state = 'claimed') IS TRUE = (claim IS NOT NULL AND lease IS NOT NULL)),
  CONSTRAINT desk_drafts_why_handed_check CHECK ((state = 'handed') = (why IS NOT NULL)),
  CONSTRAINT desk_drafts_body_ready_check CHECK ((state = 'ready') = (body IS NOT NULL)),
  CONSTRAINT desk_drafts_marked_check CHECK ((mark IS NULL) = (marked_at IS NULL)),
  CONSTRAINT desk_drafts_note_marked_check CHECK ((mark IN ('wrong', 'harmful')) IS TRUE = (note IS NOT NULL)),
  CONSTRAINT desk_drafts_mark_ready_check CHECK (mark IS NULL OR state = 'ready')
);
COMMENT ON TABLE public.desk_drafts IS
  'cursor-stage3-x4 (contracts 4 and 8): the desk writer''s drafted answers, of a help request''s letter or of a trial question, with their sources as kind and key, their stamp and a person''s mark. Service role only.';
-- one draft of one letter: a letter is claimed once (NULLs stay distinct, so trials are many)
CREATE UNIQUE INDEX desk_drafts_case_idx ON public.desk_drafts (case_id, letter_seq);
CREATE INDEX desk_drafts_due_idx ON public.desk_drafts (created_at) WHERE state IN ('waiting', 'claimed');
CREATE INDEX desk_drafts_marked_idx ON public.desk_drafts (marked_at DESC, id DESC) WHERE mark IS NOT NULL;
CREATE INDEX desk_drafts_stamp_idx ON public.desk_drafts (stamp, marked_at) WHERE mark IS NOT NULL;
CREATE INDEX desk_drafts_list_idx ON public.desk_drafts (created_at DESC, id DESC);
CREATE INDEX desk_drafts_marked_by_idx ON public.desk_drafts (marked_by);
REVOKE ALL ON public.desk_drafts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.desk_drafts TO service_role;
ALTER TABLE public.desk_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY desk_drafts_deny_select ON public.desk_drafts FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY desk_drafts_deny_insert ON public.desk_drafts FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY desk_drafts_deny_update ON public.desk_drafts FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY desk_drafts_deny_delete ON public.desk_drafts FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER desk_drafts_updated_at BEFORE UPDATE ON public.desk_drafts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. a proposed Help answer (contract 7): no request, no person, no letter's words
CREATE TABLE public.desk_proposals (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question       text NOT NULL CHECK (char_length(question) BETWEEN 1 AND 280),
  answer         text NOT NULL CHECK (char_length(answer) BETWEEN 1 AND 2000),
  times          integer NOT NULL DEFAULT 1 CHECK (times >= 1),
  -- the market when every letter that asked it was one market's
  country_code   character(2) NULL REFERENCES public.markets (country_code) ON DELETE SET NULL,
  state          text NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'taken', 'dropped')),
  first_asked_at timestamptz NOT NULL DEFAULT now(),
  last_asked_at  timestamptz NOT NULL DEFAULT now(),
  -- the approved answer or the note it became
  key            text NULL CHECK (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT desk_proposals_taken_check CHECK ((state = 'taken') = (key IS NOT NULL))
);
COMMENT ON TABLE public.desk_proposals IS
  'cursor-stage3-x4 (contract 7): questions staff had to answer, as general questions and answers in the base language, counted, for staff to take or drop. Service role only.';
CREATE INDEX desk_proposals_list_idx ON public.desk_proposals (state, times DESC, last_asked_at DESC, id DESC);
CREATE INDEX desk_proposals_country_idx ON public.desk_proposals (country_code);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.desk_proposals
  FOR EACH ROW EXECUTE FUNCTION public.market_row_check('country_code');
REVOKE ALL ON public.desk_proposals FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.desk_proposals TO service_role;
ALTER TABLE public.desk_proposals ENABLE ROW LEVEL SECURITY;
CREATE POLICY desk_proposals_deny_select ON public.desk_proposals FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY desk_proposals_deny_insert ON public.desk_proposals FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY desk_proposals_deny_update ON public.desk_proposals FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY desk_proposals_deny_delete ON public.desk_proposals FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER desk_proposals_updated_at BEFORE UPDATE ON public.desk_proposals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 4. the notes' doors
CREATE FUNCTION public.admin_desk_notes()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff-reader', 'support', 'answers', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('key', n.key, 'text', n.body, 'countries', to_jsonb(n.country_codes), 'on', n.is_on, 'set_at', n.set_at) ORDER BY n.key)
      FROM public.desk_notes n), '[]'::jsonb);
END
$list$;
COMMENT ON FUNCTION public.admin_desk_notes() IS
  'cursor-stage3-x4 (contract 2): every note for the desk writer, on or off, for its console.';
REVOKE ALL ON FUNCTION public.admin_desk_notes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_notes() TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_note_set(p_key text, p_text text, p_countries text[], p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $set$
DECLARE
  v_ctx    public.door_ctx;
  v_body   text := public.case_text(p_text, 2000, true);
  v_places text[];
  v_old    public.desk_notes%ROWTYPE;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF p_key IS NULL OR p_key !~ '^[a-z][a-z0-9_]{1,63}$' THEN PERFORM public.door_refuse('badValue', 'key'); END IF;
  IF v_body IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  IF p_countries IS NULL OR EXISTS (SELECT 1 FROM unnest(p_countries) u(code) WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = u.code)) THEN
    PERFORM public.door_refuse('badValue', 'countries');
  END IF;
  IF public.text_has_foreign_link(v_body) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  v_places := ARRAY(SELECT DISTINCT u.code FROM unnest(p_countries) u(code) ORDER BY 1);
  SELECT n.* INTO v_old FROM public.desk_notes n WHERE n.key = p_key FOR UPDATE;
  IF FOUND AND (v_old.body, v_old.country_codes, v_old.is_on) = (v_body, v_places, p_on) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  INSERT INTO public.desk_notes (key, body, country_codes, is_on, set_by) VALUES (p_key, v_body, v_places, p_on, v_ctx.uid)
  ON CONFLICT (key) DO UPDATE SET body = EXCLUDED.body, country_codes = EXCLUDED.country_codes, is_on = EXCLUDED.is_on,
                                  set_by = EXCLUDED.set_by, set_at = now();
  PERFORM public.log_audit('desk.note_set', 'desk_notes', p_key, jsonb_strip_nulls(jsonb_build_object(
    'old', CASE WHEN v_old.key IS NOT NULL THEN jsonb_build_object('text', v_old.body, 'countries', to_jsonb(v_old.country_codes), 'on', v_old.is_on) END,
    'new', jsonb_build_object('text', v_body, 'countries', to_jsonb(v_places), 'on', p_on))));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_note_set', 'staff_config', SQLERRM);
END
$set$;
COMMENT ON FUNCTION public.admin_desk_note_set(text, text, text[], boolean) IS
  'cursor-stage3-x4 (contract 2): a note for the desk writer: its words, its markets, on or off; a link off the site is refused.';
REVOKE ALL ON FUNCTION public.admin_desk_note_set(text, text, text[], boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_note_set(text, text, text[], boolean) TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_note_delete(p_key text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $delete$
DECLARE
  v_ctx public.door_ctx;
  v_old public.desk_notes%ROWTYPE;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  DELETE FROM public.desk_notes n WHERE n.key = p_key RETURNING n.* INTO v_old;
  IF v_old.key IS NULL THEN PERFORM public.door_refuse('unknownKey'); END IF;
  PERFORM public.log_audit('desk.note_delete', 'desk_notes', p_key,
    jsonb_build_object('old', jsonb_build_object('text', v_old.body, 'countries', to_jsonb(v_old.country_codes), 'on', v_old.is_on)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_note_delete', 'staff_config', SQLERRM);
END
$delete$;
COMMENT ON FUNCTION public.admin_desk_note_delete(text) IS
  'cursor-stage3-x4 (contract 2): a note for the desk writer goes.';
REVOKE ALL ON FUNCTION public.admin_desk_note_delete(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_note_delete(text) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x4-file-1
-- (a) the three tables closed to a browser; (b) a note set, read, unchanged, refused a foreign link and an unknown market,
-- refused a member, deleted; (c) a draft goes with its request, and its own checks hold
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_a     uuid := gen_random_uuid();
  v_o     uuid := gen_random_uuid();
  v_r     uuid := gen_random_uuid();
  v_key   text;
  v_ans   jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
  v_case  uuid;
  v_draft uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x4f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_key := 'e2e_mig_' || substr(v_hex, 1, 12);
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    v_got := (SELECT string_agg(c.relname || ':' || c.relrowsecurity::text || ':'
                || (has_table_privilege('anon', c.oid, 'SELECT') OR has_table_privilege('authenticated', c.oid, 'SELECT')
                    OR has_table_privilege('authenticated', c.oid, 'INSERT') OR has_table_privilege('authenticated', c.oid, 'UPDATE'))::text,
                ' ' ORDER BY c.relname)
                FROM pg_class c WHERE c.oid IN ('public.desk_notes'::regclass, 'public.desk_drafts'::regclass, 'public.desk_proposals'::regclass));
    IF v_got IS DISTINCT FROM 'desk_drafts:true:false desk_notes:true:false desk_proposals:true:false' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 1 proof (a): the tables answered %', v_got;
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 1 proof: the scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_o, v_r]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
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
     WHERE o.name = v_tag || '-desk' AND (r.name, p.action) IN (('support', 'answers'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-desk';
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := public.admin_desk_note_set(v_key, '  e2e a note  ', ARRAY[v_code::text], true) ->> 'ok';
    v_got := v_got || ' ' || (public.admin_desk_note_set(v_key, 'e2e a note', ARRAY[v_code::text], true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_note_set(v_key, 'see http://e2e-mig.example.com/x', '{}', true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_note_set(v_key, 'e2e a note', ARRAY['X1'], true) ->> 'message');
    SELECT e INTO v_ans FROM jsonb_array_elements(public.admin_desk_notes()) e WHERE e ->> 'key' = v_key;
    v_got := v_got || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k);
    v_got := v_got || ' ' || (v_ans ->> 'text') || ':' || (v_ans -> 'countries' ->> 0) || ':' || (v_ans ->> 'on');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || split_part(public.admin_desk_note_delete(v_key) ->> 'message', ':', 1);
    -- a holder of one country alone is refused the notes, which are every market's
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_r, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-desk';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_r::text)::text, true);
    v_got := v_got || ' ' || split_part(public.admin_desk_note_set(v_key, 'e2e another', '{}', true) ->> 'message', ':', 1);
    BEGIN
      PERFORM public.admin_desk_notes();
      v_got := v_got || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' OR SQLSTATE 'P0D01' THEN
      v_got := v_got || ' refused';
    END;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_note_delete(v_key) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_note_delete(v_key) ->> 'message');
    v_got := v_got || ' ' || (SELECT string_agg(a.action, ',' ORDER BY a.action) FROM public.audit_log a WHERE a.entity_id = v_key);
    IF v_got IS DISTINCT FROM 'true nothingChanged linkNotAllowed badValue:countries countries,key,on,set_at,text e2e a note:XZ:true permissionDenied permissionDenied refused true unknownKey desk.note_delete,desk.note_set' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 1 proof (b): the note answered %', v_got;
    END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.staff_cases (kind, subject, person_id, state) VALUES ('help', 'e2e scratch', v_a, 'new') RETURNING id INTO v_case;
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq) VALUES (v_case, 1, 1) RETURNING id INTO v_draft;
    v_got := '';
    BEGIN
      INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq) VALUES (v_case, 1, 1);
    EXCEPTION WHEN unique_violation THEN v_got := v_got || 'once ';
    END;
    BEGIN
      UPDATE public.desk_drafts SET state = 'claimed' WHERE id = v_draft AND case_id = v_case;
    EXCEPTION WHEN check_violation THEN v_got := v_got || 'claim ';
    END;
    BEGIN
      INSERT INTO public.desk_drafts (question) VALUES (NULL);
    EXCEPTION WHEN check_violation THEN v_got := v_got || 'trial ';
    END;
    DELETE FROM public.staff_cases c WHERE c.id = v_case AND c.subject = 'e2e scratch';
    v_got := v_got || (SELECT count(*) FROM public.desk_drafts d WHERE d.id = v_draft);
    IF v_got IS DISTINCT FROM 'once claim trial 0' THEN RAISE EXCEPTION 'cursor-stage3-x4 file 1 proof (c): the draft answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x4-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x4-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x4f1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x4-file-1
INSERT INTO public.migration_marks (version) VALUES ('20261227150100') ON CONFLICT DO NOTHING;
