-- e2e-areas: admin-services, admin-roles
-- cursor-stage3-x2 file 6 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 7, THE DESK ASSISTANT'S STORE (DEC-497): the approved answers with their doors and their public reader, a case's
--   turn with the assistant, and the two new AI features desk_assistant and age_check, both off.
-- Chained after the mark 20261224020400; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224020400') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 6: the mark 20261224020400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224020500') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 6: a mark at or past 20261224020500 is already recorded';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the two features of the AI, both off: the desk assistant, and the age check (contract 11)
ALTER TABLE public.ai_features DROP CONSTRAINT ai_features_feature_check;
ALTER TABLE public.ai_features ADD CONSTRAINT ai_features_feature_check CHECK (
  feature IN ('photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
              'background_removal', 'screening_first', 'screening_second', 'screening_test_first', 'screening_test_second',
              'ad_translation', 'desk_assistant', 'age_check')
  OR feature ~ '^e2e-[a-z0-9-]{1,40}$');
INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, daily_budget_cents, enabled, off_reason, off_at) VALUES
  ('desk_assistant', 'call', 2000, 200, false, 'staff', now()),
  ('age_check', 'call', 2000, 100, false, 'staff', now());

-- ------------------------------------------------------------ 2. the approved answers: one row per key and language
CREATE TABLE public.desk_answers (
  key         text NOT NULL CHECK (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  language    text NOT NULL REFERENCES public.languages (code) ON DELETE CASCADE,
  question    text NOT NULL CHECK (char_length(question) BETWEEN 1 AND 280),
  answer      text NOT NULL CHECK (char_length(answer) BETWEEN 1 AND 2000),
  is_on       boolean NOT NULL DEFAULT false,
  approved_by uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  approved_at timestamptz NOT NULL DEFAULT now(),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (key, language)
);
COMMENT ON TABLE public.desk_answers IS
  'cursor-stage3-x2 (DEC-497): the support desk''s approved answers, per key and language, on or off: what the Contact page shows and the only words the desk assistant may answer with. Service role only.';
CREATE INDEX desk_answers_language_idx ON public.desk_answers (language);
CREATE INDEX desk_answers_approved_by_idx ON public.desk_answers (approved_by);
REVOKE ALL ON public.desk_answers FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.desk_answers TO service_role;
ALTER TABLE public.desk_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY desk_answers_deny_select ON public.desk_answers FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY desk_answers_deny_insert ON public.desk_answers FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY desk_answers_deny_update ON public.desk_answers FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY desk_answers_deny_delete ON public.desk_answers FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER desk_answers_updated_at BEFORE UPDATE ON public.desk_answers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. a case's turn with the assistant
ALTER TABLE public.staff_cases
  -- null: not yet read; claimed: being read; done: sorted; left: three tries failed, a person sorts it
  ADD COLUMN assist_state text NULL CHECK (assist_state IN ('claimed', 'done', 'left')),
  ADD COLUMN assist_tries smallint NOT NULL DEFAULT 0 CHECK (assist_tries BETWEEN 0 AND 3),
  ADD COLUMN assist_lease timestamptz NULL,
  ADD COLUMN assist_claim uuid NULL,
  -- the case's last letter as the assistant read it: a later one is a person's to answer
  ADD COLUMN assist_seq   bigint NULL,
  ADD CONSTRAINT staff_cases_assist_check CHECK ((assist_state = 'claimed') IS TRUE = (assist_claim IS NOT NULL AND assist_lease IS NOT NULL));
CREATE INDEX staff_cases_assist_idx ON public.staff_cases (created_at) WHERE state = 'new' AND (assist_state IS NULL OR assist_state = 'claimed');

CREATE FUNCTION public.desk_assist_claim(p_limit integer)
RETURNS TABLE (id uuid, claim uuid, kind text, subject text, body text, may_answer boolean, kinds text[])
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- switched off, nothing is claimed: a case waits for a person, and none is used up
  IF NOT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = 'desk_assistant' AND f.enabled) THEN
    RETURN;
  END IF;
  UPDATE public.staff_cases c SET assist_state = 'left', assist_claim = NULL, assist_lease = NULL
   WHERE c.assist_state = 'claimed' AND c.assist_lease < now() AND c.assist_tries >= 3;
  RETURN QUERY
  WITH due AS (
    SELECT c.id FROM public.staff_cases c
     WHERE c.state = 'new' AND c.subject IS NOT NULL AND (c.assist_state IS NULL OR (c.assist_state = 'claimed' AND c.assist_lease < now()))
       -- a typed address that has not confirmed costs no call
       AND (c.person_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = c.id AND a.confirmed_at IS NOT NULL))
     ORDER BY c.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.staff_cases c
       SET assist_state = 'claimed', assist_tries = c.assist_tries + 1, assist_claim = gen_random_uuid(), assist_seq = c.last_seq, assist_lease = now() + interval '3 minutes'
      FROM due WHERE c.id = due.id RETURNING c.*)
  SELECT t.id, t.assist_claim, t.kind, t.subject,
         (SELECT l.body FROM public.staff_case_letters l WHERE l.case_id = t.id AND l.author = 'person' ORDER BY l.seq DESC LIMIT 1),
         t.kind = 'help' AND t.person_id IS NOT NULL,
         -- the kinds it may name: the support desk's, for a person's case there; a place request keeps its facts and its kind
         CASE WHEN t.desk = 'support' AND t.person_id IS NOT NULL AND t.facts IS NULL
              THEN ARRAY(SELECT k.kind FROM public.staff_case_kinds k WHERE k.desk = 'support' AND k.kind <> 'place' ORDER BY k.sort)
              ELSE ARRAY[t.kind] END
    FROM taken t;
END
$claim$;
COMMENT ON FUNCTION public.desk_assist_claim(integer) IS
  'cursor-stage3-x2 (contract 7): the new cases the desk assistant reads now, each for three minutes and three tries; none while its feature is off.';
REVOKE ALL ON FUNCTION public.desk_assist_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_assist_claim(integer) TO service_role;

CREATE FUNCTION public.desk_assist_record(p_case uuid, p_claim uuid, p_kind text, p_language text, p_urgency text, p_summary text, p_answer text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $record$
DECLARE
  v_case   public.staff_cases%ROWTYPE;
  v_answer text;
  v_out    jsonb;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.assist_state = 'claimed' AND c.assist_claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  -- the sort: the kind moves among the support desk's own, for a person's case that carries no facts
  UPDATE public.staff_cases c
     SET assist_state = 'done', assist_claim = NULL, assist_lease = NULL, language = p_language, urgency = p_urgency, summary = p_summary,
         kind = CASE WHEN c.desk = 'support' AND c.person_id IS NOT NULL AND c.facts IS NULL
                      AND EXISTS (SELECT 1 FROM public.staff_case_kinds k WHERE k.kind = p_kind AND k.desk = 'support' AND k.kind <> 'place')
                     THEN p_kind ELSE c.kind END
   WHERE c.id = p_case;
  PERFORM public.log_audit('case.sort', 'staff_cases', p_case::text,
    jsonb_build_object('kind_from', v_case.kind, 'kind_to', p_kind, 'language', p_language, 'urgency', p_urgency));
  -- it answers alone only a signed-in person's help case that is still new, and only with an approved answer in the person's language
  IF p_answer IS NULL OR v_case.kind <> 'help' OR p_kind IS DISTINCT FROM 'help' OR v_case.person_id IS NULL OR v_case.state <> 'new'
     OR v_case.last_seq IS DISTINCT FROM v_case.assist_seq THEN
    RETURN 'sorted';
  END IF;
  SELECT a.answer INTO v_answer FROM public.desk_answers a WHERE a.key = p_answer AND a.language = p_language AND a.is_on;
  IF NOT FOUND THEN
    RETURN 'sorted';
  END IF;
  v_out := public.case_letter_write(p_case, 'assistant', NULL, false, v_answer, p_claim);
  PERFORM public.case_move(p_case, 'answered', v_case.owner_id, 'case.assistant_answer');
  PERFORM public.notify_emit('cases.answered', v_case.person_id, NULL, 'case:' || p_case::text || ':' || (v_out ->> 'seq'),
                             jsonb_build_object('case', p_case::text));
  RETURN 'answered';
END
$record$;
COMMENT ON FUNCTION public.desk_assist_record(uuid, uuid, text, text, text, text, text) IS
  'cursor-stage3-x2 (contract 7): what the desk assistant found: the sort, and the one approved answer it may write; anything else waits for a person.';
REVOKE ALL ON FUNCTION public.desk_assist_record(uuid, uuid, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_assist_record(uuid, uuid, text, text, text, text, text) TO service_role;

CREATE FUNCTION public.desk_assist_failed(p_case uuid, p_claim uuid)
RETURNS boolean
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $failed$
  WITH done AS (
    UPDATE public.staff_cases c
       SET assist_state = CASE WHEN c.assist_tries >= 3 THEN 'left' END, assist_claim = NULL, assist_lease = NULL
     WHERE c.id = p_case AND c.assist_state = 'claimed' AND c.assist_claim = p_claim RETURNING 1)
  SELECT EXISTS (SELECT 1 FROM done)
$failed$;
COMMENT ON FUNCTION public.desk_assist_failed(uuid, uuid) IS
  'cursor-stage3-x2 (contract 7): a try that failed: the case is read again, or after three tries is left unsorted for a person.';
REVOKE ALL ON FUNCTION public.desk_assist_failed(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_assist_failed(uuid, uuid) TO service_role;


-- ------------------------------------------------------------ 4. the answers' readers and doors
CREATE FUNCTION public.help_answers(p_language text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $help$
BEGIN
  IF p_language IS NULL OR char_length(p_language) > 35 THEN PERFORM public.door_refuse('badValue', 'language'); END IF;
  -- an answer with no words in this language is given in the site's base language, and says which it is in
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('key', x.key, 'language', x.language, 'question', x.question, 'answer', x.answer) ORDER BY x.key)
      FROM (SELECT DISTINCT ON (a.key) a.* FROM public.desk_answers a
             WHERE a.is_on AND a.language IN (p_language, public.language_code('base'))
             ORDER BY a.key, (a.language = p_language) DESC LIMIT 100) x), '[]'::jsonb);
END
$help$;
COMMENT ON FUNCTION public.help_answers(text) IS
  'cursor-stage3-x2 (contract 7): the approved answers that are on, for the Contact page''s common questions.';
REVOKE ALL ON FUNCTION public.help_answers(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.help_answers(text) TO anon, authenticated, service_role;

CREATE FUNCTION public.admin_desk_answers()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $answers$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff-reader', 'support', 'answers', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('key', a.key, 'language', a.language, 'question', a.question, 'answer', a.answer, 'on', a.is_on,
                                        'approved_by_name', pr.display_name, 'approved_at', a.approved_at) ORDER BY a.key, a.language)
      FROM public.desk_answers a LEFT JOIN public.profiles pr ON pr.user_id = a.approved_by), '[]'::jsonb);
END
$answers$;
COMMENT ON FUNCTION public.admin_desk_answers() IS
  'cursor-stage3-x2 (contract 7): every approved answer, on or off, for its console.';
REVOKE ALL ON FUNCTION public.admin_desk_answers() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_answers() TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_answer_set(p_key text, p_language text, p_question text, p_answer text, p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $set$
DECLARE
  v_ctx      public.door_ctx;
  v_question text := public.case_text(p_question, 280, false);
  v_answer   text := public.case_text(p_answer, 2000, true);
  v_old      public.desk_answers%ROWTYPE;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF p_key IS NULL OR p_key !~ '^[a-z][a-z0-9_]{1,63}$' THEN PERFORM public.door_refuse('badValue', 'key'); END IF;
  IF p_language IS NULL OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_language) THEN PERFORM public.door_refuse('badValue', 'language'); END IF;
  IF v_question IS NULL THEN PERFORM public.door_refuse('badValue', 'question'); END IF;
  IF v_answer IS NULL THEN PERFORM public.door_refuse('badValue', 'answer'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  SELECT a.* INTO v_old FROM public.desk_answers a WHERE a.key = p_key AND a.language = p_language FOR UPDATE;
  IF FOUND AND (v_old.question, v_old.answer, v_old.is_on) = (v_question, v_answer, p_on) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  INSERT INTO public.desk_answers (key, language, question, answer, is_on, approved_by)
  VALUES (p_key, p_language, v_question, v_answer, p_on, v_ctx.uid)
  ON CONFLICT (key, language) DO UPDATE
    SET question = EXCLUDED.question, answer = EXCLUDED.answer, is_on = EXCLUDED.is_on, approved_by = EXCLUDED.approved_by, approved_at = now();
  PERFORM public.log_audit('desk.answer_set', 'desk_answers', p_key || ':' || p_language, jsonb_strip_nulls(jsonb_build_object(
    'old', CASE WHEN v_old.key IS NOT NULL THEN jsonb_build_object('question', v_old.question, 'answer', v_old.answer, 'on', v_old.is_on) END,
    'new', jsonb_build_object('question', v_question, 'answer', v_answer, 'on', p_on))));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_answer_set', 'staff_config', SQLERRM);
END
$set$;
COMMENT ON FUNCTION public.admin_desk_answer_set(text, text, text, text, boolean) IS
  'cursor-stage3-x2 (contract 7): an approved answer in one language, on or off; the caller is who approved it.';
REVOKE ALL ON FUNCTION public.admin_desk_answer_set(text, text, text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_answer_set(text, text, text, text, boolean) TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_answer_delete(p_key text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $delete$
DECLARE
  v_ctx public.door_ctx;
  v_old jsonb;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  WITH gone AS (DELETE FROM public.desk_answers a WHERE a.key = p_key RETURNING a.language, a.question, a.answer)
  SELECT jsonb_agg(to_jsonb(gone)) INTO v_old FROM gone;
  IF v_old IS NULL THEN PERFORM public.door_refuse('unknownKey'); END IF;
  PERFORM public.log_audit('desk.answer_delete', 'desk_answers', p_key, jsonb_build_object('old', v_old));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_answer_delete', 'staff_config', SQLERRM);
END
$delete$;
COMMENT ON FUNCTION public.admin_desk_answer_delete(text) IS
  'cursor-stage3-x2 (contract 7): an approved answer goes, in every language.';
REVOKE ALL ON FUNCTION public.admin_desk_answer_delete(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_answer_delete(text) TO authenticated, service_role;


-- >>> BEGIN PROOF cursor-stage3-x2-file-6
-- (a) the answers' doors, their refusals and the public reader; (b) nothing claimed while the feature is off; (c) a help case answered once in the
-- person's language, one with no answer in it left for a person; (d) a contact case sorted, never answered; an unconfirmed address never claimed;
-- (e) three failed tries leave a case unsorted
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_w      uuid := gen_random_uuid();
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
  v_two    uuid;
  v_base   text := public.language_code('base');
  v_pair   text := public.language_code('pair');
  v_turn   record;
  v_keep   boolean;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_w]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_w) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_w]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_w]) u, unnest(ARRAY['case_open', 'case_reply', 'staff_moderation', 'staff_config']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ans', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ans' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'), ('support', 'answers'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-ans';
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_w, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_w, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_w, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-wrk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-wrk' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_w, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-wrk';
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_desk_answer_set('e2e_renew', v_base, 'How do I renew?', 'Press Renew.', true) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_answer_set('e2e_renew', v_base, 'How do I renew?', 'Press Renew.', true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_set('e2e_renew', 'zz', 'q', 'a', true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_set('E2E', v_base, 'q', 'a', true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_set('e2e_off', v_base, 'q', 'a', false) ->> 'ok');
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.help_answers(v_pair)) a WHERE a ->> 'key' LIKE 'e2e\_%' AND a ->> 'language' = v_base);
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.admin_desk_answers()) a WHERE a ->> 'key' LIKE 'e2e\_%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_answer_set('e2e_renew', v_base, 'q', 'a', true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_delete('e2e_renew') ->> 'message');
    IF v_got IS DISTINCT FROM 'true nothingChanged badValue:language badValue:key true 1 2 permissionDenied permissionDenied' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (a): %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.case_open('help', 'Renewing', 'How do I renew my ad?', gen_random_uuid()) ->> 'case')::uuid;
    v_two := (public.case_open('help', 'Another', 'Something else', gen_random_uuid()) ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.desk_assist_claim(5)) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (b): a case was claimed while the feature is off';
    END IF;
    -- e2e-mig- park (DEC-350): switched inside the rolled-back block alone
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = 'desk_assistant' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    -- (c)
    UPDATE public.staff_cases SET created_at = created_at - interval '20 years' WHERE id IN (v_case, v_two);
    UPDATE public.staff_cases SET created_at = created_at - interval '1 day' WHERE id = v_case;
    SELECT * INTO v_turn FROM public.desk_assist_claim(1);
    v_got := (v_turn.id = v_case)::text;
    v_got := v_got || ' ' || v_turn.may_answer::text;
    v_got := v_got || ' ' || array_to_string(v_turn.kinds, ',');
    v_got := v_got || ' ' || public.desk_assist_record(v_case, gen_random_uuid(), 'help', v_base, 'normal', 's', 'e2e_renew');
    v_got := v_got || ' ' || public.desk_assist_record(v_case, v_turn.claim, 'help', v_base, 'normal', 'Wants to renew an ad.', 'e2e_renew');
    v_got := v_got || ' ' || public.desk_assist_record(v_case, v_turn.claim, 'help', v_base, 'normal', 's', 'e2e_renew');
    v_got := v_got || ' ' || (SELECT c.state || ' ' || c.summary FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || (SELECT string_agg(l.author || ':' || l.body, ',' ORDER BY l.seq) FROM public.staff_case_letters l WHERE l.case_id = v_case AND l.seq > 1);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'cases.answered' AND n.user_id = v_a);
    SELECT * INTO v_turn FROM public.desk_assist_claim(1);
    v_got := v_got || ' ' || (v_turn.id = v_two)::text;
    v_got := v_got || ' ' || public.desk_assist_record(v_two, v_turn.claim, 'help', v_pair, 'high', 's', 'e2e_renew');
    v_got := v_got || ' ' || (SELECT c.state || ' ' || c.urgency FROM public.staff_cases c WHERE c.id = v_two);
    IF v_got IS DISTINCT FROM 'true true contact,help stale answered stale answered Wants to renew an ad. assistant:Press Renew. 1 true sorted new high' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (c): %', v_got;
    END IF;
    -- (d)
    v_case := (public.case_contact_open(NULL, v_tag || '-t@example.invalid', 'Hi', 'How do I renew?', NULL, repeat('a', 64), gen_random_uuid()) ->> 'case')::uuid;
    UPDATE public.staff_cases SET created_at = created_at - interval '20 years' WHERE id = v_case;
    SELECT bool_or(c.id = v_case) INTO v_keep FROM public.desk_assist_claim(1) c;
    v_got := coalesce(v_keep, false)::text;
    PERFORM public.case_contact_mailed(v_case, true);
    PERFORM public.case_address_confirm(repeat('a', 64));
    SELECT * INTO v_turn FROM public.desk_assist_claim(1);
    v_got := v_got || ' ' || (v_turn.id = v_case)::text;
    v_got := v_got || ' ' || v_turn.may_answer::text;
    v_got := v_got || ' ' || array_to_string(v_turn.kinds, ',');
    v_got := v_got || ' ' || public.desk_assist_record(v_case, v_turn.claim, 'help', v_base, 'low', 's', 'e2e_renew');
    v_got := v_got || ' ' || (SELECT c.kind || ' ' || c.state || ' ' || c.last_seq FROM public.staff_cases c WHERE c.id = v_case);
    IF v_got IS DISTINCT FROM 'false true false contact sorted contact new 1' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (d): %', v_got; END IF;
    -- a letter written while it was read, and an answer that names no kind: sorted, never answered
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.case_open('help', 'Late', 'How do I renew?', gen_random_uuid()) ->> 'case')::uuid;
    v_two := (public.case_open('help', 'No kind', 'How do I renew?', gen_random_uuid()) ->> 'case')::uuid;
    UPDATE public.staff_cases SET created_at = created_at - interval '20 years' WHERE id = v_case;
    SELECT * INTO v_turn FROM public.desk_assist_claim(1);
    PERFORM public.case_reply(v_case, 'It is about a phone.', gen_random_uuid());
    v_got := (v_turn.id = v_case)::text;
    v_got := v_got || ' ' || public.desk_assist_record(v_case, v_turn.claim, 'help', v_base, 'low', 's', 'e2e_renew');
    UPDATE public.staff_cases SET created_at = created_at - interval '20 years' WHERE id = v_two;
    SELECT * INTO v_turn FROM public.desk_assist_claim(1);
    v_got := v_got || ' ' || (v_turn.id = v_two)::text;
    v_got := v_got || ' ' || public.desk_assist_record(v_two, v_turn.claim, NULL, v_base, 'low', 's', 'e2e_renew');
    v_got := v_got || ' ' || (SELECT string_agg(c.state, ',') FROM public.staff_cases c WHERE c.id IN (v_case, v_two));
    IF v_got IS DISTINCT FROM 'true sorted true sorted new,new' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (d): %', v_got; END IF;
    -- (f) answered by the assistant, the person writes again: the desk's staff are told, and it is theirs
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (SELECT c.id FROM public.staff_cases c WHERE c.person_id = v_a AND c.state = 'answered');
    v_got := (SELECT count(*) FROM public.notices n WHERE n.event = 'staff.support_case' AND n.cause LIKE 'case:' || v_case::text || ':%' AND n.user_id IS NULL)::text;
    PERFORM public.case_reply(v_case, 'That did not help.', gen_random_uuid());
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'staff.support_case' AND n.cause LIKE 'case:' || v_case::text || ':%' AND n.user_id IS NULL);
    v_got := v_got || ' ' || (SELECT c.state || ' ' || c.assist_state FROM public.staff_cases c WHERE c.id = v_case);
    IF v_got IS DISTINCT FROM '1 2 new done' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (f): %', v_got; END IF;
    -- (e)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.case_open('privacy', 'My data', 'What do you hold?', gen_random_uuid()) ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.staff_cases SET created_at = created_at - interval '20 years' WHERE id = v_case;
    v_got := '';
    FOR v_i IN 1 .. 3 LOOP
      SELECT * INTO v_turn FROM public.desk_assist_claim(1);
      v_got := v_got || (v_turn.id = v_case)::text || v_turn.may_answer::text || public.desk_assist_failed(v_case, v_turn.claim)::text || ' ';
    END LOOP;
    v_got := v_got || (SELECT c.assist_state || ' ' || c.state || ' ' || (c.summary IS NULL)::text FROM public.staff_cases c WHERE c.id = v_case);
    IF v_got IS DISTINCT FROM 'truefalsetrue truefalsetrue truefalsetrue left new true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (e): %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    IF public.admin_desk_answer_delete('e2e_renew') ->> 'ok' <> 'true' OR public.admin_desk_answer_delete('e2e_renew') ->> 'message' <> 'unknownKey' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof (a): the delete';
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-6-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-6-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f6-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 6 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-6
INSERT INTO public.migration_marks (version) VALUES ('20261224020500') ON CONFLICT DO NOTHING;
