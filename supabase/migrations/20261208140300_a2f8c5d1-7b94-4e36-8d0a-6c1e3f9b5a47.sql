-- Cursor stage 2, pull request B, part 2 (second half, third task), file 4 of 4 — THE TWO STAFF DOORS OF THE FORCING WORD LIST (brief
-- docs/governance/briefs/cursor-stage2-b5.md, Part A).
--   1. admin_screening_words() — class staff-reader, screening:dials, filter. Every word with its id, market, whether it is active, when it was
--      retired and when it was typed, by word in byte order then market (every market first). A holder of screening:dials only: the list is
--      private (the word list never leaves the staff who hold it).
--   2. admin_set_screening_word(word, country, active, reason) — class staff, step row (a fresh second factor), screening:dials, dial
--      staff_config, audit screening.word_set. Types a word (active true: inserted, or brought back when retired) or retires it (active false);
--      the word is taken only in its cleaned form (screening_word_ok, file 1). The reason is 1 to 500 characters. The audit row names the
--      word's id, market, the activity before and after and the reason — NEVER the word; so a reason that holds the word (in any letter case or
--      width) is refused before any write. The answer holds the id, market and activity, never the word. A word that is not in the list cannot be
--      retired (unknownWord); a word already in the state asked for is refused (nothingChanged), with no audit row.
--   Codes of the writer: badValue (word, active, reason), noteRequired, noteTooLong, nothingChanged, unknownMarket, unknownWord; the gate's own
--   (permissionDenied, the second factor) come from door_context. Each refusal comes before any write.
-- Chained after file 3 (the mark 20261208160200); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- K4: the proof's scratch codes are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261208160200') THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 4: the mark 20261208160200 (file 3 of this task) must be applied first';
  END IF;
  IF to_regclass('public.screening_words') IS NULL OR to_regprocedure('public.screening_word_ok(text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 4: the word list (file 1 of this task) must exist';
  END IF;
  IF to_regprocedure('public.admin_screening_words()') IS NOT NULL OR to_regprocedure('public.admin_set_screening_word(text,character,boolean,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 4: a door of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. admin_screening_words
CREATE FUNCTION public.admin_screening_words()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (B5): every word of the forcing list, for the holders of screening:dials alone.
  v_ctx := public.door_context('staff-reader', 'screening', 'dials', NULL, NULL, 'filter');
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', w.id, 'word', w.word, 'country', w.country_code, 'active', w.active,
                                               'retired_at', w.retired_at, 'created_at', w.created_at)
                            ORDER BY w.word COLLATE "C", w.country_code NULLS FIRST), '[]'::jsonb)
    INTO v_answer
    FROM public.screening_words w
   WHERE w.country_code IS NULL OR v_ctx.countries IS NULL OR w.country_code = ANY (v_ctx.countries);
  RETURN v_answer;
END $function$;
COMMENT ON FUNCTION public.admin_screening_words() IS
  'Cursor stage 2 B5: every word of the forcing list (id, word, market, active, retired at, typed at) for screening:dials alone; the list is private.';
REVOKE ALL ON FUNCTION public.admin_screening_words() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_words() TO authenticated, service_role;

-- ------------------------------------------------------------ 2. admin_set_screening_word
CREATE FUNCTION public.admin_set_screening_word(p_word text, p_country character, p_active boolean, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_reason text := btrim(coalesce(p_reason, ''));
  v_row    public.screening_words%ROWTYPE;
  v_found  boolean;
  v_id     uuid;
BEGIN
  -- Stage 2 (B5): types a word of the forcing list, retires it or brings it back. The audit row names no word.
  PERFORM public.door_context('staff', 'screening', 'dials', 'staff_config', NULL, 'global');
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_word IS NULL OR NOT public.screening_word_ok(p_word) THEN PERFORM public.door_refuse('badValue', 'word'); END IF;
  IF p_active IS NULL THEN PERFORM public.door_refuse('badValue', 'active'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN
    PERFORM public.door_refuse('unknownMarket');
  END IF;
  -- the audit row holds the reason and never the word: a reason that holds the word is refused
  IF position(p_word IN lower(normalize(v_reason, NFKC))) > 0 THEN PERFORM public.door_refuse('badValue', 'reason'); END IF;
  SELECT * INTO v_row FROM public.screening_words w WHERE w.word = p_word AND w.country_code IS NOT DISTINCT FROM p_country FOR UPDATE;
  v_found := FOUND;
  IF NOT v_found AND NOT p_active THEN PERFORM public.door_refuse('unknownWord'); END IF;
  IF v_found AND v_row.active = p_active THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF v_found THEN
    v_id := v_row.id;
    UPDATE public.screening_words w
       SET active = p_active,
           retired_at = CASE WHEN p_active THEN NULL ELSE now() END,
           retired_by = CASE WHEN p_active THEN NULL ELSE (SELECT pr.user_id FROM public.profiles pr WHERE pr.user_id = v_uid) END
     WHERE w.id = v_id;
  ELSE
    INSERT INTO public.screening_words (word, country_code, active) VALUES (p_word, p_country, true) RETURNING id INTO v_id;
  END IF;
  PERFORM public.log_audit('screening.word_set', 'screening_words', v_id::text,
    jsonb_build_object('id', v_id, 'country', p_country, 'reason', v_reason, 'new', jsonb_build_object('active', p_active))
      || CASE WHEN v_found THEN jsonb_build_object('old', jsonb_build_object('active', v_row.active)) ELSE '{}'::jsonb END);
  RETURN jsonb_build_object('ok', true, 'id', v_id, 'country', p_country, 'active', p_active);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_screening_word', 'staff_config', SQLERRM);
END $function$;
COMMENT ON FUNCTION public.admin_set_screening_word(text, character, boolean, text) IS
  'Cursor stage 2 B5: types, retires or brings back one word of the forcing list for screening:dials; the audit row names the word''s id, market and activity and never the word; the answer holds no word.';
REVOKE ALL ON FUNCTION public.admin_set_screening_word(text, character, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_screening_word(text, character, boolean, text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) both doors: definer, the search path pinned, the reader stable and the writer volatile, executable by authenticated and the service role
--       and by no one else.
--   (b) the refusals, each past every earlier one (who: m a member, v a viewer, o a holder of the dials with a stale second factor, w a holder
--       of the dials): permissionDenied, the second factor, noteRequired, noteTooLong, the word's form, the activity, the market, a reason that
--       holds the word, unknownWord, nothingChanged; each answers its code and changes no word and no audit row; a gate refusal counts nothing
--       against the dial, a door's own refusal counts once.
--   (c) the writer: a word typed for every market and for a market; the answer holds the id, market and activity and no word; the audit row holds
--       the id, the market, the activity before and after and the reason, and the word is in no audit row; a word retired names who and when; a
--       retired word brought back names neither; the rules version of a market moves with each change.
--   (d) the reader: a holder reads the scratch words (id, word, market, active, retired at, typed at) in byte order, every market first; a viewer and a member
--       read nothing (permissionDenied); a reader owes no fresh second factor, so a stale one still reads.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_m       uuid := gen_random_uuid();
  v_v       uuid := gen_random_uuid();
  v_w       uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_users   uuid[];
  v_role_v  uuid;
  v_role_w  uuid;
  v_msg     text;
  v_fn      text;
  v_word    text;
  v_word2   text;
  v_json    jsonb;
  v_case    record;
  v_got     text;
  v_before  text;
  v_used    integer;
  v_step    integer;
  v_id      uuid;
  v_id2     uuid;
  v_rv      text;
  v_rv2     text;
  v_list    jsonb;
BEGIN
  -- (a) the doors
  FOR v_fn IN SELECT unnest(ARRAY['public.admin_screening_words()', 'public.admin_set_screening_word(text,character,boolean,text)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}'
                      AND p.provolatile = CASE WHEN v_fn = 'public.admin_screening_words()' THEN 's' ELSE 'v' END
                 FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b54-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    v_users := ARRAY[v_m, v_v, v_w];
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    -- the staff: a viewer of the screening area, a holder of the dials; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_role_w;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_v, 'screening', 'view'), (v_role_w, 'screening', 'view'), (v_role_w, 'screening', 'dials')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_v, v_role_w)) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_v, v_role_v, 'global'), (v_w, v_role_w, 'global');
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id); the holder of the dials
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
    CREATE FUNCTION pg_temp.b5w_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.b5w_as(uuid, uuid) FROM PUBLIC;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.b5w_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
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
    REVOKE ALL ON FUNCTION pg_temp.b5w_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.b5w_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.b5w_code(jsonb) FROM PUBLIC;
    -- the rows every refusal leaves as they were: the words and the audit rows of this area (read inside the proof's own transaction; the words
    -- of the real list are none at the proof's start, and the proof never reports one)
    CREATE FUNCTION pg_temp.b5w_snap() RETURNS text LANGUAGE sql AS $snap$
      -- e2e-mig- scratch rows only: the proof's own words, and the audit rows of the area
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(w)::text, ',' ORDER BY w.id) FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-w%'), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action LIKE 'screening.%')::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.b5w_snap() FROM PUBLIC;
    -- what a person's door has counted against a dial
    CREATE FUNCTION pg_temp.b5w_used(p_user uuid, p_action text) RETURNS integer LANGUAGE sql AS $used$
      SELECT coalesce(sum(r.count), 0)::integer FROM public.rate_limits r WHERE r.key = p_user::text AND r.action = p_action
    $used$;
    REVOKE ALL ON FUNCTION pg_temp.b5w_used(uuid, text) FROM PUBLIC;

    -- a scratch word is random text of the proof's own, never a word of any category
    v_word := 'e2e-mig-w1' || substr(v_hex, 1, 12);
    v_word2 := 'e2e-mig-w2' || substr(v_hex, 13, 12);

    -- (b) the refusals, one by one, each past every earlier refusal
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'm', NULL::text, 'public.admin_screening_words()', 'permissionDenied'),
      (2, 'v', NULL, 'public.admin_screening_words()', 'permissionDenied'),
      (3, 'o', NULL, 'public.admin_screening_words()', 'ok'),
      (4, 'v', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', v_word), 'permissionDenied'),
      (5, 'm', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', v_word), 'permissionDenied'),
      (6, 'o', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', v_word), 'P0009'),
      (7, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''  '')', v_word), 'noteRequired'),
      (8, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, NULL)', v_word), 'noteRequired'),
      (9, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, repeat(''x'', 501))', v_word), 'noteTooLong'),
      (10, 'w', 'staff_config', 'public.admin_set_screening_word(NULL, NULL, true, ''why'')', 'badValue:word'),
      (11, 'w', 'staff_config', 'public.admin_set_screening_word(''x'', NULL, true, ''why'')', 'badValue:word'),
      (12, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', upper(v_word)), 'badValue:word'),
      (13, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', ' ' || v_word), 'badValue:word'),
      (14, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', v_word || chr(1)), 'badValue:word'),
      (15, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, ''why'')', repeat('x', 65)), 'badValue:word'),
      (16, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, NULL, ''why'')', v_word), 'badValue:active'),
      (17, 'w', 'staff_config', format('public.admin_set_screening_word(%L, ''XW'', true, ''why'')', v_word), 'unknownMarket'),
      (18, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, true, %L)', v_word, 'about ' || upper(v_word)), 'badValue:reason'),
      (19, 'w', 'staff_config', format('public.admin_set_screening_word(%L, NULL, false, ''why'')', v_word), 'unknownWord'),
      (20, 'w', 'staff_config', format('public.admin_set_screening_word(%L, %L, false, ''why'')', v_word, v_code), 'unknownWord'))
      AS t(n, who, dial, call, want)
    LOOP
      IF v_case.who = 'o' THEN PERFORM pg_temp.b5w_as(v_w, v_old);
      ELSE PERFORM pg_temp.b5w_as(CASE v_case.who WHEN 'm' THEN v_m WHEN 'v' THEN v_v ELSE v_w END);
      END IF;
      v_before := pg_temp.b5w_snap();
      v_used := pg_temp.b5w_used((SELECT (current_setting('request.jwt.claims')::jsonb ->> 'sub')::uuid), 'staff_config');
      v_got := pg_temp.b5w_code(pg_temp.b5w_call(v_case.call));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.b5w_snap() IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (b): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
      -- a gate refusal counts nothing; a refusal of the writer's own counts once; the reader counts nothing
      v_step := CASE WHEN v_case.dial IS NULL OR v_case.want IN ('permissionDenied', 'P0009') THEN 0 ELSE 1 END;
      IF pg_temp.b5w_used((SELECT (current_setting('request.jwt.claims')::jsonb ->> 'sub')::uuid), 'staff_config') IS DISTINCT FROM v_used + v_step THEN
        RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (b): case % counted the dial wrongly', v_case.n;
      END IF;
    END LOOP;

    -- (c) the writer: a word for every market and the same word for a market, each an answer with an id, a market and an activity, and no word
    PERFORM pg_temp.b5w_as(v_w);
    v_rv := public.screening_rules_version('scratch-code', v_code);
    v_json := public.admin_set_screening_word(v_word, NULL, true, 'scratch reason');
    v_id := (v_json ->> 'id')::uuid;
    IF (SELECT count(*) FROM jsonb_object_keys(v_json)) <> 4 OR NOT (v_json ?& ARRAY['ok', 'id', 'country', 'active'])
       OR (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (v_json ->> 'active') IS DISTINCT FROM 'true' OR v_json -> 'country' IS DISTINCT FROM 'null'::jsonb
       OR position(v_word IN v_json::text) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): the answer of a word typed is not the id, the market and the activity: %', v_json;
    END IF;
    -- e2e-mig- scratch row only
    IF NOT EXISTS (SELECT 1 FROM public.screening_words w WHERE w.id = v_id AND w.word = v_word AND w.country_code IS NULL AND w.active
                                                              AND w.retired_at IS NULL AND w.retired_by IS NULL AND w.word LIKE 'e2e-mig-w%') THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): the word was not typed for every market';
    END IF;
    v_rv2 := public.screening_rules_version('scratch-code', v_code);
    IF v_rv2 = v_rv OR public.screening_rules_version('scratch-code', v_code2) <> v_rv2 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word typed for every market did not move the rules version of every market';
    END IF;
    v_json := public.admin_set_screening_word(v_word, v_code, true, 'scratch reason');
    v_id2 := (v_json ->> 'id')::uuid;
    IF v_id2 = v_id OR v_json ->> 'country' IS DISTINCT FROM v_code THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): the same word for a market is not its own row: %', v_json;
    END IF;
    -- the same word already stands for every market: the market's own row adds no word to its list, so its rules version does not move
    IF public.screening_rules_version('scratch-code', v_code) <> v_rv2 OR public.screening_rules_version('scratch-code', v_code2) <> v_rv2 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word a market already holds for every market moved a rules version';
    END IF;
    -- another word for one market moves that market's rules version and no other's
    v_json := public.admin_set_screening_word(v_word2, v_code, true, 'scratch reason');
    IF (v_json ->> 'ok') IS DISTINCT FROM 'true'
       OR public.screening_rules_version('scratch-code', v_code) = v_rv2 OR public.screening_rules_version('scratch-code', v_code2) <> v_rv2 THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word typed for one market moved another market''s rules version, or none: %', v_json;
    END IF;
    -- a word already as asked is refused, with no audit row (the same call twice)
    v_before := pg_temp.b5w_snap();
    IF pg_temp.b5w_code(pg_temp.b5w_call(format('public.admin_set_screening_word(%L, NULL, true, ''why'')', v_word))) IS DISTINCT FROM 'nothingChanged'
       OR pg_temp.b5w_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word typed twice was not refused as nothingChanged, or changed a row';
    END IF;
    -- the retirement, with who and when; a second word for the reader's order
    v_json := public.admin_set_screening_word(v_word, NULL, false, 'scratch retirement');
    -- e2e-mig- scratch row only
    IF (v_json ->> 'active') IS DISTINCT FROM 'false' OR (v_json ->> 'id')::uuid IS DISTINCT FROM v_id
       OR NOT EXISTS (SELECT 1 FROM public.screening_words w WHERE w.id = v_id AND NOT w.active AND w.retired_at IS NOT NULL
                                                                 AND w.retired_by = v_w AND w.word LIKE 'e2e-mig-w%') THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word retired does not name its time and who retired it: %', v_json;
    END IF;
    v_before := pg_temp.b5w_snap();
    IF pg_temp.b5w_code(pg_temp.b5w_call(format('public.admin_set_screening_word(%L, NULL, false, ''why'')', v_word))) IS DISTINCT FROM 'nothingChanged'
       OR pg_temp.b5w_snap() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word retired twice was not refused as nothingChanged, or changed a row';
    END IF;
    -- brought back: active, with neither a time nor a person
    v_json := public.admin_set_screening_word(v_word, NULL, true, 'scratch return');
    -- e2e-mig- scratch row only
    IF (v_json ->> 'id')::uuid IS DISTINCT FROM v_id
       OR NOT EXISTS (SELECT 1 FROM public.screening_words w WHERE w.id = v_id AND w.active AND w.retired_at IS NULL AND w.retired_by IS NULL
                                                                 AND w.word LIKE 'e2e-mig-w%') THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): a word brought back still names a retirement: %', v_json;
    END IF;
    v_json := public.admin_set_screening_word(v_word2, v_code2, true, 'scratch reason');
    -- the audit rows: one per change that took, naming the id, the market, the activity before and after and the reason; the word in none
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.word_set' AND a.actor_id = v_w) <> 6
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.word_set' AND a.actor_id = v_w AND a.entity_type = 'screening_words'
                        AND a.entity_id = v_id::text AND a.meta ->> 'id' = v_id::text AND a.meta -> 'country' = 'null'::jsonb
                        AND a.meta -> 'old' ->> 'active' = 'true' AND a.meta -> 'new' ->> 'active' = 'false' AND a.meta ->> 'reason' = 'scratch retirement')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.word_set' AND a.actor_id = v_w AND a.entity_id = v_id2::text
                        AND a.meta ->> 'country' = v_code AND a.meta -> 'old' IS NULL AND a.meta -> 'new' ->> 'active' = 'true')
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.word_set'
                    AND (position(v_word IN to_jsonb(a)::text) <> 0 OR position(v_word2 IN to_jsonb(a)::text) <> 0)) THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (c): the audit rows are not the six changes by id, market, activity and reason, or hold a word';
    END IF;

    -- (d) the reader: the scratch words, in byte order, every market first; the keys of a row are as declared
    v_list := public.admin_screening_words();
    IF jsonb_typeof(v_list) IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (d): the reader did not answer a list';
    END IF;
    -- the scratch words only are read here, by their own marker; no word of the real list is read or kept
    -- (the order is the reader's own: a word by byte order, every market first, then the markets by code)
    SELECT coalesce(jsonb_agg(t.e ORDER BY t.ord), '[]'::jsonb) INTO v_list
      FROM jsonb_array_elements(v_list) WITH ORDINALITY AS t(e, ord) WHERE t.e ->> 'word' LIKE 'e2e-mig-w%';
    IF jsonb_array_length(v_list) <> 4
       OR (v_list -> 0 ->> 'word') IS DISTINCT FROM v_word OR v_list -> 0 -> 'country' IS DISTINCT FROM 'null'::jsonb
       OR (v_list -> 1 ->> 'word') IS DISTINCT FROM v_word OR (v_list -> 1 ->> 'country') IS DISTINCT FROM v_code
       OR (v_list -> 2 ->> 'word') IS DISTINCT FROM v_word2 OR (v_list -> 2 ->> 'country') IS DISTINCT FROM v_code2
       OR (v_list -> 3 ->> 'word') IS DISTINCT FROM v_word2 OR (v_list -> 3 ->> 'country') IS DISTINCT FROM v_code
       OR (SELECT string_agg(k, ',' ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_list -> 0) k) IS DISTINCT FROM 'active,country,created_at,id,retired_at,word'
       OR (v_list -> 0 ->> 'id')::uuid IS DISTINCT FROM v_id THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (d): the reader''s rows are not the scratch words in order with the declared keys: %', v_list;
    END IF;
    -- the order of the whole answer: byte order of the word, every market first (the scratch words are checked above; here the real order is read
    -- as the reader gave it)
    v_json := public.admin_screening_words();
    IF EXISTS (SELECT 1 FROM (SELECT e ->> 'word' AS w, lag(e ->> 'word') OVER (ORDER BY ord) AS prev
                                FROM jsonb_array_elements(v_json) WITH ORDINALITY AS t(e, ord)) s
                WHERE s.prev IS NOT NULL AND s.w COLLATE "C" < s.prev COLLATE "C") THEN
      RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof (d): the reader''s answer is not in byte order of the word';
    END IF;

    RAISE EXCEPTION 'stage2-b5-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b5-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b54-%')
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b54-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users) OR email LIKE 'e2e-mig-s2b54-%')
     -- e2e-mig- scratch rows only
     OR EXISTS (SELECT 1 FROM public.screening_words w WHERE w.word LIKE 'e2e-mig-w%')
     OR to_regprocedure('pg_temp.b5w_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b5 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261208160300') ON CONFLICT DO NOTHING;
