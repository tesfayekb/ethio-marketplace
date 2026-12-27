-- e2e-areas: admin-services, messages
-- cursor-stage3-x4 file 4 (docs/governance/briefs/cursor-stage3-x4.md):
--   contracts 4, 5 and 8, A LETTER IS CLAIMED AND ITS ANSWER KEPT: a signed-in person's new help request of one letter is
--   drafted once, at most two a minute with the trial questions after the letters; the draft is kept, and at the level
--   alone sent by the path of the assistant's own answer. Staff add trial questions.
-- Chained after the mark 20261227150300; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150300') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 4: the mark 20261227150300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150400') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 4: this file is already applied (mark 20261227150400)';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the claim
CREATE FUNCTION public.desk_write_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (id uuid, claim uuid, trial boolean, request uuid, subject text, letter text, language text, country text, person uuid)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- a list of ids names requests and trial drafts
  UPDATE public.desk_drafts d SET state = 'left', claim = NULL, lease = NULL
   WHERE d.state = 'claimed' AND d.lease < now() AND d.tries >= 3
     AND (p_only IS NULL OR d.id = ANY (p_only) OR d.case_id = ANY (p_only));
  -- a request that moved on, or whose level or feature went off, while its draft waited is a person's
  UPDATE public.desk_drafts d SET state = 'left', claim = NULL, lease = NULL
    FROM public.staff_cases c
   WHERE c.id = d.case_id AND (d.state = 'waiting' OR (d.state = 'claimed' AND d.lease < now()))
     AND (c.state <> 'new' OR public.desk_writer_level(c.home_country_code) = 'off'
          OR NOT public.ai_feature_on('desk_assistant', c.home_country_code)
          OR (SELECT count(*) FROM public.staff_case_letters x WHERE x.case_id = c.id AND x.author = 'person') <> 1)
     AND (p_only IS NULL OR d.id = ANY (p_only) OR d.case_id = ANY (p_only));
  -- a signed-in person's new help request of one letter, sorted and answered by no approved answer, opened since the level
  -- last left off: drafted once, or handed over with no call
  INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, language, state, why)
  SELECT c.id, l.seq, c.last_seq, c.home_country_code, c.language, CASE WHEN w.why IS NULL THEN 'waiting' ELSE 'handed' END, w.why
    FROM public.staff_cases c
    JOIN LATERAL (SELECT min(x.seq) AS seq, count(*) AS n FROM public.staff_case_letters x WHERE x.case_id = c.id AND x.author = 'person') l ON l.n = 1
   CROSS JOIN LATERAL (SELECT CASE
           WHEN NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = c.language AND g.enabled_public) THEN 'language'
           WHEN public.desk_writer_closed(c.person_id) THEN 'cannot' END AS why) w
   WHERE c.kind = 'help' AND c.desk = 'support' AND c.person_id IS NOT NULL AND c.state = 'new' AND c.assist_state = 'done'
     AND c.subject IS NOT NULL
     AND public.desk_writer_level(c.home_country_code) <> 'off'
     AND c.created_at >= public.desk_writer_since(c.home_country_code)
     AND public.ai_feature_on('desk_assistant', c.home_country_code)
     AND NOT EXISTS (SELECT 1 FROM public.desk_drafts d WHERE d.case_id = c.id)
     AND (p_only IS NULL OR c.id = ANY (p_only))
   ORDER BY c.created_at, c.id LIMIT 20
  ON CONFLICT DO NOTHING;
  -- at most two, the letters first; a trial waits while its market's level or feature is off
  RETURN QUERY
  WITH due AS (
    SELECT d.id FROM public.desk_drafts d
     WHERE (d.state = 'waiting' OR (d.state = 'claimed' AND d.lease < now() AND d.tries < 3))
       AND (d.case_id IS NOT NULL OR (public.desk_writer_level(d.home_country_code) <> 'off'
            AND public.ai_feature_on('desk_assistant', d.home_country_code)))
       AND (p_only IS NULL OR d.id = ANY (p_only) OR d.case_id = ANY (p_only))
     ORDER BY (d.case_id IS NULL), d.created_at, d.id LIMIT least(greatest(coalesce(p_limit, 0), 0), 2) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.desk_drafts d SET state = 'claimed', claim = gen_random_uuid(), lease = now() + interval '3 minutes', tries = d.tries + 1
      FROM due WHERE d.id = due.id RETURNING d.*)
  SELECT t.id, t.claim, t.case_id IS NULL, t.case_id, c.subject,
         coalesce(t.question, (SELECT x.body FROM public.staff_case_letters x WHERE x.case_id = t.case_id AND x.seq = t.letter_seq)),
         t.language, t.home_country_code::text, c.person_id
    FROM taken t LEFT JOIN public.staff_cases c ON c.id = t.case_id
   ORDER BY (t.case_id IS NULL), t.created_at, t.id;
END
$claim$;
COMMENT ON FUNCTION public.desk_write_claim_core(integer, uuid[]) IS
  'cursor-stage3-x4 (contract 4): desk_write_claim''s work; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.desk_write_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_claim_core(integer, uuid[]) TO service_role;

CREATE FUNCTION public.desk_write_claim(p_limit integer, p_stamp text)
RETURNS TABLE (id uuid, claim uuid, trial boolean, request uuid, subject text, letter text, language text, country text, person uuid)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  IF p_stamp IS NULL OR char_length(p_stamp) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'desk_write_claim: a claim names the stamp of the tasks in use';
  END IF;
  -- the stamp in use, which the level's page counts the bar by
  UPDATE public.desk_writer_levels l SET stamp = p_stamp WHERE l.country_code IS NULL AND l.stamp IS DISTINCT FROM p_stamp;
  RETURN QUERY SELECT * FROM public.desk_write_claim_core(p_limit, NULL);
END
$claim$;
COMMENT ON FUNCTION public.desk_write_claim(integer, text) IS
  'cursor-stage3-x4 (contract 4): the drafts the desk writer answers now, at most two, each for three minutes and three tries.';
REVOKE ALL ON FUNCTION public.desk_write_claim(integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_claim(integer, text) TO service_role;

-- ------------------------------------------------------------ 2. the end of a try
CREATE FUNCTION public.desk_write_record(p_draft uuid, p_claim uuid, p_outcome text, p_why text DEFAULT NULL, p_text text DEFAULT NULL,
                                         p_sources jsonb DEFAULT '[]'::jsonb, p_stamp text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $record$
DECLARE
  v_draft public.desk_drafts%ROWTYPE;
  v_case  public.staff_cases%ROWTYPE;
  v_body  text := public.case_text(p_text, 2000, true);
  v_out   jsonb;
  v_state text;
BEGIN
  -- the request's row is held before the draft's, as a staff reply holds them
  PERFORM 1 FROM public.staff_cases c WHERE c.id = (SELECT d.case_id FROM public.desk_drafts d WHERE d.id = p_draft) FOR UPDATE;
  SELECT d.* INTO v_draft FROM public.desk_drafts d WHERE d.id = p_draft AND d.state = 'claimed' AND d.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  IF p_outcome = 'failed' THEN
    UPDATE public.desk_drafts d SET state = CASE WHEN d.tries >= 3 THEN 'left' ELSE 'waiting' END, claim = NULL, lease = NULL
     WHERE d.id = v_draft.id RETURNING d.state INTO v_state;
    RETURN v_state;
  END IF;
  IF p_outcome = 'handed' THEN
    UPDATE public.desk_drafts SET state = 'handed', why = p_why, stamp = p_stamp, claim = NULL, lease = NULL WHERE id = v_draft.id;
    RETURN 'handed';
  END IF;
  IF p_outcome IS DISTINCT FROM 'ready' THEN
    RAISE EXCEPTION 'desk_write_record: unknown outcome';
  END IF;
  -- the sources named, as kind and key: no words
  IF jsonb_typeof(p_sources) IS DISTINCT FROM 'array' OR jsonb_array_length(p_sources) > 300 OR EXISTS (
       SELECT 1 FROM jsonb_array_elements(p_sources) e
        WHERE jsonb_typeof(e) <> 'object' OR jsonb_typeof(e -> 'kind') IS DISTINCT FROM 'string' OR jsonb_typeof(e -> 'key') IS DISTINCT FROM 'string'
           OR e - 'kind' - 'key' <> '{}'::jsonb) THEN
    RAISE EXCEPTION 'desk_write_record: the sources are kind and key';
  END IF;
  UPDATE public.desk_drafts SET state = 'ready', body = v_body, sources = p_sources, stamp = p_stamp, claim = NULL, lease = NULL
   WHERE id = v_draft.id;
  IF v_draft.case_id IS NULL OR public.desk_writer_runs(v_draft.home_country_code, p_stamp) <> 'alone'
     OR NOT public.ai_feature_on('desk_assistant', v_draft.home_country_code) THEN
    RETURN 'ready';
  END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = v_draft.case_id;
  -- a request that changed since the claim is never answered
  IF v_case.state <> 'new' OR v_case.last_seq IS DISTINCT FROM v_draft.case_seq OR public.desk_writer_closed(v_case.person_id) THEN
    RETURN 'ready';
  END IF;
  v_out := public.case_letter_write(v_case.id, 'assistant', NULL, false, v_body, p_claim);
  PERFORM public.case_move(v_case.id, 'answered', v_case.owner_id, 'case.assistant_answer');
  PERFORM public.notify_emit('cases.answered', v_case.person_id, NULL, 'case:' || v_case.id::text || ':' || (v_out ->> 'seq'),
                             jsonb_build_object('case', v_case.id::text));
  UPDATE public.desk_drafts SET auto_sent_at = now() WHERE id = v_draft.id;
  RETURN 'sent';
END
$record$;
COMMENT ON FUNCTION public.desk_write_record(uuid, uuid, text, text, text, jsonb, text) IS
  'cursor-stage3-x4 (contracts 4 and 5): the end of a try: failed (tried again, three times in all), handed over, or ready; a ready draft is sent only at the level alone, to a request that has not changed.';
REVOKE ALL ON FUNCTION public.desk_write_record(uuid, uuid, text, text, text, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_record(uuid, uuid, text, text, text, jsonb, text) TO service_role;

-- ------------------------------------------------------------ 3. trial questions (contract 8)
CREATE FUNCTION public.admin_desk_trials_add(p_questions jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $add$
DECLARE
  v_ctx      public.door_ctx;
  v_row      jsonb;
  v_question text;
  v_n        integer := 0;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF jsonb_typeof(p_questions) IS DISTINCT FROM 'array' THEN PERFORM public.door_refuse('badValue', 'questions'); END IF;
  IF jsonb_array_length(p_questions) NOT BETWEEN 1 AND 100 THEN PERFORM public.door_refuse('badValue', 'questions'); END IF;
  FOR v_row IN SELECT e FROM jsonb_array_elements(p_questions) e LOOP
    IF jsonb_typeof(v_row) <> 'object' THEN PERFORM public.door_refuse('badValue', 'questions'); END IF;
    IF (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_row) k) IS DISTINCT FROM 'country,language,question' THEN
      PERFORM public.door_refuse('badValue', 'questions');
    END IF;
    v_question := CASE WHEN jsonb_typeof(v_row -> 'question') = 'string' THEN public.case_text(v_row ->> 'question', 1000, true) END;
    IF v_question IS NULL THEN PERFORM public.door_refuse('badValue', 'question'); END IF;
    IF NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = v_row ->> 'language' AND g.enabled_public) THEN
      PERFORM public.door_refuse('badValue', 'language');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v_row ->> 'country') THEN
      PERFORM public.door_refuse('badValue', 'country');
    END IF;
    INSERT INTO public.desk_drafts (question, home_country_code, language) VALUES (v_question, v_row ->> 'country', v_row ->> 'language');
    v_n := v_n + 1;
  END LOOP;
  PERFORM public.log_audit('desk.trials_add', 'desk_drafts', NULL, jsonb_build_object('count', v_n));
  RETURN jsonb_build_object('ok', true, 'added', v_n);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_trials_add', 'staff_config', SQLERRM);
END
$add$;
COMMENT ON FUNCTION public.admin_desk_trials_add(jsonb) IS
  'cursor-stage3-x4 (contract 8): staff''s own questions to the desk writer, 1 to 100, each with a language and a market; never sent to anybody.';
REVOKE ALL ON FUNCTION public.admin_desk_trials_add(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_trials_add(jsonb) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x4-file-4
-- (a) closed; (b) never at off, never older than the level, taken, of two letters, not help; a language the site lacks is
-- handed over; a letter is claimed once; (c) a trial after a letter; (d) ready at draft sends nothing, at alone one
-- letter, one notice and one audit row; a changed request is not answered; (e) failed tries leave it; (f) a draft gone
-- with its request; (g) the trials' refusals
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ': a scratch code no market holds; 'zz': a language no site holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_p      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_r      uuid := gen_random_uuid();
  v_lang   text;
  v_s      text;
  v_cases  uuid[] := ARRAY[]::uuid[];
  v_off    uuid;
  v_one    uuid;
  v_taken  uuid;
  v_two    uuid;
  v_kind   uuid;
  v_older  uuid;
  v_zz     uuid;
  v_auto   uuid;
  v_moved  uuid;
  v_trial  uuid;
  v_rows   jsonb;
  v_row    record;
  v_draft  uuid;
  v_claim  uuid;
  v_got    text := '';
  v_state  text;
  v_msg    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x4f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_s := v_tag || '-s';
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_write_claim(integer, text)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_write_record(uuid, uuid, text, text, text, jsonb, text)', 'EXECUTE')
       OR has_function_privilege('anon', 'public.admin_desk_trials_add(jsonb)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (a): a core is open to a browser';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof: a scratch code already exists';
    END IF;
    SELECT g.code INTO v_lang FROM public.languages g WHERE g.is_base AND g.enabled_public;
    IF v_lang IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof: no base language on the site'; END IF;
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
    -- eight requests of one letter each, sorted: one older than the level, one a person took, one of two letters, one not
    -- help, one in a language the site lacks
    FOR v_row IN SELECT * FROM (VALUES ('off', 'help', 'new', v_lang), ('one', 'help', 'new', v_lang), ('taken', 'help', 'assigned', v_lang),
                                       ('two', 'help', 'new', v_lang), ('kind', 'contact', 'new', v_lang), ('older', 'help', 'new', v_lang),
                                       ('zz', 'help', 'new', 'zz'), ('auto', 'help', 'new', v_lang), ('moved', 'help', 'new', v_lang)) t(name, kind, state, lang) LOOP
      INSERT INTO public.staff_cases (kind, subject, person_id, state, owner_id, home_country_code, language, assist_state, created_at)
      VALUES (v_row.kind, 'e2e ' || v_row.name, v_p, v_row.state, CASE WHEN v_row.state = 'assigned' THEN v_o END, v_code, v_row.lang, 'done',
              CASE WHEN v_row.name = 'older' THEN now() - interval '1 day' ELSE now() END) RETURNING id INTO v_draft;
      PERFORM public.case_letter_write(v_draft, 'person', v_p, false, 'e2e letter ' || v_row.name, gen_random_uuid());
      v_cases := v_cases || v_draft;
    END LOOP;
    v_off := v_cases[1]; v_one := v_cases[2]; v_taken := v_cases[3]; v_two := v_cases[4]; v_kind := v_cases[5];
    v_older := v_cases[6]; v_zz := v_cases[7]; v_auto := v_cases[8]; v_moved := v_cases[9];
    PERFORM public.case_letter_write(v_two, 'person', v_p, false, 'e2e second letter', gen_random_uuid());
    -- (b)
    v_got := (SELECT count(*) FROM public.desk_write_claim_core(2, ARRAY[v_off]))::text || ' ' || (SELECT count(*) FROM public.desk_drafts d WHERE d.case_id = v_off);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_writer_set(v_code, 'draft') ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(k.request::text, ',') FROM public.desk_write_claim_core(2, ARRAY[v_one, v_taken, v_two, v_kind, v_older, v_zz]) k);
    v_got := v_got || ' ' || (SELECT string_agg(d.state || ':' || coalesce(d.why, '-'), ',' ORDER BY array_position(v_cases, d.case_id))
                                 FROM public.desk_drafts d WHERE d.case_id = ANY (v_cases));
    v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_write_claim_core(2, ARRAY[v_one, v_zz]));
    IF v_got IS DISTINCT FROM '0 0 true ' || v_one || ' claimed:-,handed:language 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (b): the claim answered %', v_got;
    END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := public.admin_desk_trials_add(jsonb_build_array(jsonb_build_object('question', 'e2e trial question', 'language', v_lang, 'country', v_code))) ->> 'added';
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT d.id INTO v_trial FROM public.desk_drafts d WHERE d.question = 'e2e trial question' AND d.home_country_code = v_code;
    SELECT jsonb_agg(jsonb_build_object('trial', k.trial, 'request', k.request, 'letter', k.letter, 'language', k.language, 'person', k.person,
                                        'id', k.id, 'claim', k.claim))
      INTO v_rows FROM public.desk_write_claim_core(2, ARRAY[v_trial, v_auto]) k;
    v_got := v_got || ' ' || (SELECT string_agg((e ->> 'trial') || ':' || (e ->> 'letter') || ':' || (e ->> 'person' IS NOT NULL)::text, ',' ORDER BY o)
                                FROM jsonb_array_elements(v_rows) WITH ORDINALITY t(e, o));
    IF v_got IS DISTINCT FROM '1 false:e2e letter auto:true,true:e2e trial question:false' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (c): the letters and the trial answered %', v_got;
    END IF;
    -- (d): at draft a ready draft sends nothing; the trial's record is ready and never sent
    v_got := public.desk_write_record((v_rows -> 1 ->> 'id')::uuid, (v_rows -> 1 ->> 'claim')::uuid, 'ready', NULL, 'e2e trial answer',
                                      '[{"kind":"guide","key":"e2e"}]'::jsonb, v_s);
    SELECT d.id, d.claim INTO v_draft, v_claim FROM public.desk_drafts d WHERE d.case_id = v_one;
    v_got := v_got || ' ' || public.desk_write_record(v_draft, v_claim, 'ready', NULL, 'e2e answer one', '[]'::jsonb, v_s);
    v_got := v_got || ' ' || public.desk_write_record(v_draft, v_claim, 'ready', NULL, 'e2e answer one', '[]'::jsonb, v_s);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_letters x WHERE x.case_id = v_one AND x.author = 'assistant');
    -- the bar met on two hundred reviews of this stamp, then alone
    INSERT INTO public.desk_drafts (question, home_country_code, state, body, stamp, mark, marked_at)
    SELECT v_tag, v_code, 'ready', 'e2e answer', v_s, 'right', now() - interval '14 days' * ((g - 1)::double precision / 199)
      FROM generate_series(1, 200) g;
    UPDATE public.desk_writer_levels SET stamp = v_s
     WHERE country_code IS NULL AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_p AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_writer_set(v_code, 'alone') ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_claim := (v_rows -> 0 ->> 'claim')::uuid;
    v_draft := (v_rows -> 0 ->> 'id')::uuid;
    v_got := v_got || ' ' || public.desk_write_record(v_draft, v_claim, 'ready', NULL, 'e2e answer auto', '[]'::jsonb, v_s);
    v_got := v_got || ' ' || (SELECT string_agg(x.body, ',') FROM public.staff_case_letters x WHERE x.case_id = v_auto AND x.author = 'assistant')
             || ' ' || (SELECT c.state FROM public.staff_cases c WHERE c.id = v_auto)
             || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'cases.answered' AND n.user_id = v_p)
             || ' ' || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'case.assistant_answer' AND a.entity_id = v_auto::text)
             || ' ' || (SELECT (d.auto_sent_at IS NOT NULL)::text FROM public.desk_drafts d WHERE d.id = v_draft);
    -- a request a person took after the claim is not answered
    v_rows := (SELECT jsonb_agg(jsonb_build_object('id', k.id, 'claim', k.claim)) FROM public.desk_write_claim_core(2, ARRAY[v_moved]) k);
    UPDATE public.staff_cases SET state = 'assigned', owner_id = v_o WHERE id = v_moved;
    v_got := v_got || ' ' || public.desk_write_record((v_rows -> 0 ->> 'id')::uuid, (v_rows -> 0 ->> 'claim')::uuid, 'ready', NULL, 'e2e answer moved', '[]'::jsonb, v_s);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_letters x WHERE x.case_id = v_moved AND x.author = 'assistant');
    IF v_got IS DISTINCT FROM 'ready ready stale 0 true sent e2e answer auto answered 1 1 true ready 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (d): the record answered %', v_got;
    END IF;
    -- (e)
    v_got := '';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    PERFORM public.admin_desk_trials_add(jsonb_build_array(jsonb_build_object('question', 'e2e failing question', 'language', v_lang, 'country', v_code)));
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT d.id INTO v_trial FROM public.desk_drafts d WHERE d.question = 'e2e failing question' AND d.home_country_code = v_code;
    FOR v_row IN SELECT g FROM generate_series(1, 3) g LOOP
      SELECT k.claim INTO v_claim FROM public.desk_write_claim_core(2, ARRAY[v_trial]) k;
      v_got := v_got || public.desk_write_record(v_trial, v_claim, 'failed') || ' ';
    END LOOP;
    v_got := v_got || (SELECT count(*) FROM public.desk_write_claim_core(2, ARRAY[v_trial]));
    IF v_got IS DISTINCT FROM 'waiting waiting left 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (e): the failed tries answered %', v_got;
    END IF;
    -- (f)
    DELETE FROM public.staff_cases WHERE id = v_one AND person_id = v_p;
    IF EXISTS (SELECT 1 FROM public.desk_drafts d WHERE d.case_id = v_one) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (f): a draft outlived its request';
    END IF;
    -- (g)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_p::text)::text, true);
    v_got := split_part(public.admin_desk_trials_add('[]'::jsonb) ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_trials_add('[]'::jsonb) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_trials_add(jsonb_build_array(jsonb_build_object('question', ' ', 'language', v_lang, 'country', v_code))) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_trials_add(jsonb_build_array(jsonb_build_object('question', 'q', 'language', 'zz', 'country', v_code))) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_trials_add(jsonb_build_array(jsonb_build_object('question', 'q', 'language', v_lang, 'country', 'X1'))) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_trials_add(jsonb_build_array(jsonb_build_object('question', 'q', 'language', v_lang))) ->> 'message');
    -- a holder of one country alone is refused: trials are every market's to add
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_r::text)::text, true);
    v_got := v_got || ' ' || split_part(public.admin_desk_trials_add('[]'::jsonb) ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'permissionDenied badValue:questions badValue:question badValue:language badValue:country badValue:questions permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof (g): the trials answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x4-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x4-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x4f4-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x4-file-4
INSERT INTO public.migration_marks (version) VALUES ('20261227150400') ON CONFLICT DO NOTHING;
