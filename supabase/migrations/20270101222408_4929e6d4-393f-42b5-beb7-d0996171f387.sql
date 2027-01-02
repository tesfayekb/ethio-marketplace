-- cursor-s2f1, file 16 — THE PERSON'S TWO DOORS (brief docs/governance/briefs/cursor-s2f1.md, contract 14).
--   my_account_state answers a stopped account what stopped it; my_account_appeal opens one case for a suspension, once. They
--   are the only doors that answer a stopped account: door_context's new class stopped asks no active account and spends its
--   dial through rate_gate_core, which is rate_gate without that one question. Every other door keeps refusing
--   accountDeactivated.
-- e2e-areas: auth, account, admin-standing

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040700') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the mark 20270102040700 must be applied first';
  END IF;
  IF to_regprocedure('public.my_account_state()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.rate_gate(text)'))
     IS DISTINCT FROM 'ee56a11fdbe5fe70d9ce8ba176b9ba62' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the live rate_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.door_context(text,text,text,text,character,text)'))
     IS DISTINCT FROM '0cb7e9f7968e88a10aee13b79f18e3e0' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the live door_context is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.door_refused(text,text,text)'))
     IS DISTINCT FROM '8ba961a8e00b72df5d5ee3217a7c0fd0' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the live door_refused is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the dial without the one question a stopped account fails
CREATE FUNCTION public.rate_gate_core(p_action text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid   uuid := auth.uid();
  v_dial  public.rate_dials%ROWTYPE;
  v_limit integer;
  v_start timestamptz;
  v_count integer;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('allowed', true, 'remaining', NULL, 'resets_at', NULL);
  END IF;
  SELECT * INTO v_dial FROM public.rate_dials WHERE action = p_action;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'unknown rate dial: %', p_action;
  END IF;
  SELECT o.max_count INTO v_limit
    FROM public.rate_overrides o
   WHERE o.user_id = v_uid AND o.action = p_action;
  v_limit := coalesce(v_limit, v_dial.max_count);
  v_start := to_timestamp(floor(extract(epoch from clock_timestamp()) / v_dial.window_seconds) * v_dial.window_seconds);

  INSERT INTO public.rate_limits (key, action, window_start, count)
  VALUES (v_uid::text, p_action, v_start, 1)
  ON CONFLICT (key, action, window_start)
  DO UPDATE SET count = public.rate_limits.count + 1
  RETURNING count INTO v_count;

  RETURN jsonb_build_object(
    'allowed', v_count <= v_limit,
    'remaining', greatest(v_limit - v_count, 0),
    'resets_at', v_start + make_interval(secs => v_dial.window_seconds)
  );
END $function$;
REVOKE ALL ON FUNCTION public.rate_gate_core(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_gate_core(text) TO service_role;
CREATE OR REPLACE FUNCTION public.rate_gate(p_action text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- cursor-s2f1 (contract 14): a signed-out caller is counted nothing; a deactivated one is refused; the count is the core's
  IF auth.uid() IS NOT NULL THEN
  -- DEC-241 (bundle 22 turn 30) — the one refusal of a deactivated caller (D189), shared by every signed-in door.
  PERFORM public.assert_caller_active();
  END IF;
  RETURN public.rate_gate_core(p_action);
END $function$;
REVOKE ALL ON FUNCTION public.rate_gate(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rate_gate(text) TO service_role;
DO $cut_rate_gate$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.rate_gate(text)'::regprocedure)
     IS DISTINCT FROM 'e150244bd24c5ff8ff5333aafab965c6' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the new rate_gate is not the body this file names';
  END IF;
END
$cut_rate_gate$;

-- ------------------------------------------------------------ 2. the gate's class for the two doors
CREATE OR REPLACE FUNCTION public.door_context(p_class text, p_resource text DEFAULT NULL, p_action text DEFAULT NULL, p_dial text DEFAULT NULL, p_country character DEFAULT NULL, p_scope_mode text DEFAULT 'none')
 RETURNS public.door_ctx
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path = public
AS $$
DECLARE
  v_ctx       public.door_ctx;
  v_allowed   boolean;
  v_countries character(2)[];
  v_detail    text;
  v_gate      jsonb;
BEGIN
  IF p_class IS NULL OR p_class NOT IN ('owner', 'staff', 'public', 'reader', 'staff-reader', 'stopped') THEN
    RAISE EXCEPTION 'door_context: unknown class %', coalesce(p_class, 'NULL');
  END IF;
  IF p_class IN ('staff', 'staff-reader') AND (p_resource IS NULL OR p_action IS NULL) THEN
    RAISE EXCEPTION 'door_context: a staff class names its permission';
  END IF;
  IF p_class IN ('reader', 'staff-reader') AND p_dial IS NOT NULL THEN
    RAISE EXCEPTION 'door_context: a reader spends no dial';
  END IF;
  -- F1-7c (INC-1213): the outermost call's kind, for door_refuse. A call that spends a dial is a door, whose shell
  -- reads P0D01, and always marks it; a call with none is a reader and marks it only when nothing is marked yet.
  IF p_dial IS NOT NULL THEN
    PERFORM set_config('door.outer', 'door', true);
  ELSIF coalesce(current_setting('door.outer', true), '') = '' THEN
    PERFORM set_config('door.outer', 'reader', true);
  END IF;
  v_ctx.uid := auth.uid();
  v_ctx.role := auth.role();
  -- A job is not a person: the service role passes every gate and spends no dial.
  IF v_ctx.role = 'service_role' THEN
    RETURN v_ctx;
  END IF;
  -- 1. caller class
  IF v_ctx.uid IS NULL AND p_class <> 'public' THEN
    PERFORM public.door_refuse('notSignedIn');
  END IF;
  -- 2. deactivation (skipped for a signed-out public call: nothing to read)
  -- cursor-s2f1 (contract 14): but for the two doors a stopped account asks, of class stopped
  IF v_ctx.uid IS NOT NULL AND p_class <> 'stopped' AND public.account_is_deactivated(v_ctx.uid) THEN
    PERFORM public.door_refuse('accountDeactivated');
  END IF;
  -- 3. permission with scope, 4. step-up (P0009 kept: the server's 428 and the client's dialog read it)
  IF p_resource IS NOT NULL THEN
    SELECT s.allowed, s.countries, s.detail INTO v_allowed, v_countries, v_detail
      FROM public.has_permission_scoped_core(v_ctx.uid, p_resource, p_action, p_country, p_scope_mode) s;
    IF NOT coalesce(v_allowed, false) THEN
      PERFORM public.door_refuse('permissionDenied', v_detail);
    END IF;
    v_ctx.countries := v_countries;
    -- DEC-461: a staff or staff-reader caller owes a session that used its second factor. After the permission (a member
    -- reads permissionDenied above), before step-up; P0009 is the code every guarded action's step-up dialog cures and
    -- every server route answers as 428. The message names why: no verified factor, or a session that has not used it.
    IF p_class IN ('staff', 'staff-reader') AND NOT public.staff_session_holds(v_ctx.uid, p_resource, p_action) THEN
      IF NOT EXISTS (SELECT 1 FROM auth.mfa_factors f
                      WHERE f.user_id = v_ctx.uid AND f.status::text = 'verified' AND f.factor_type::text = 'totp') THEN
        RAISE EXCEPTION 'step-up required: no verified factor'
          USING ERRCODE = 'P0009', HINT = 'Set up an authenticator app (TOTP) and retry this action.';
      END IF;
      RAISE EXCEPTION 'step-up required'
        USING ERRCODE = 'P0009', HINT = 'Verify a second factor (TOTP) and retry this action.';
    END IF;
    -- a staff reader owes its permission, never a second factor (a read changes nothing)
    IF p_class <> 'staff-reader' THEN
      PERFORM public.require_step_up_if_needed(p_resource, p_action);
    END IF;
  END IF;
  -- 5. dial (rate_gate counts nothing for a signed-out caller)
  IF p_dial IS NOT NULL AND v_ctx.uid IS NOT NULL THEN
    IF p_class = 'stopped' THEN
      v_gate := public.rate_gate_core(p_dial);
    ELSE
      v_gate := public.rate_gate(p_dial);
    END IF;
    v_ctx.dial_remaining := (v_gate ->> 'remaining')::integer;
    v_ctx.resets_at := (v_gate ->> 'resets_at')::timestamptz;
    IF NOT coalesce((v_gate ->> 'allowed')::boolean, false) THEN
      PERFORM public.door_refuse('rateLimited', v_gate ->> 'resets_at');
    END IF;
  END IF;
  RETURN v_ctx;
END $$;
REVOKE ALL ON FUNCTION public.door_context(text, text, text, text, character, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.door_context(text, text, text, text, character, text) TO service_role;
DO $cut_door_context$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.door_context(text,text,text,text,character,text)'::regprocedure)
     IS DISTINCT FROM '82c91411269e6090ef29411ff6fe5ad8' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the new door_context is not the body this file names';
  END IF;
END
$cut_door_context$;
CREATE OR REPLACE FUNCTION public.door_refused(p_door text, p_dial text, p_message text)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path = public
AS $function$
DECLARE
  v_code   text := split_part(coalesce(p_message, ''), ':', 1);
  v_detail text := nullif(substr(coalesce(p_message, ''), length(split_part(coalesce(p_message, ''), ':', 1)) + 2), '');
  v_status text;
BEGIN
  -- INC-844: the sub-transaction rolled the door's count back with its work; count once more, unless the
  -- refusal came before the dial (a gate code) — then nothing was ever counted. C2b (INC-1396): `paused` is a gate
  -- code too — a pause is staff's decision, never the caller's error, so it spends nothing of the caller's.
  IF p_dial IS NOT NULL AND auth.uid() IS NOT NULL
     AND v_code NOT IN ('notSignedIn', 'accountDeactivated', 'permissionDenied', 'stepUpRequired', 'rateLimited', 'paused') THEN
    -- cursor-s2f1 (contract 14): the appeal is a stopped person's own door
    IF p_door = 'my_account_appeal' THEN
      PERFORM public.rate_gate_core(p_dial);
    ELSE
      PERFORM public.rate_gate(p_dial);
    END IF;
  END IF;
  INSERT INTO public.door_refusals (door, code, day, count)
  VALUES (p_door, v_code, current_date, 1)
  ON CONFLICT (door, code, day) DO UPDATE SET count = public.door_refusals.count + 1;
  v_status := public.door_refusal_status(v_code);
  PERFORM set_config('response.status', v_status, true);
  RETURN jsonb_build_object(
    'ok', false,
    'code', 'P0D01',
    'message', p_message,
    'details', NULL,
    'hint', NULL,
    'refusals', jsonb_build_array(jsonb_strip_nulls(jsonb_build_object('reason', v_code, 'detail', v_detail))));
END $function$;
REVOKE ALL ON FUNCTION public.door_refused(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.door_refused(text, text, text) TO service_role;
DO $cut_door_refused$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.door_refused(text,text,text)'::regprocedure)
     IS DISTINCT FROM 'e1ebabf6565c41c1a88e55ca9540502e' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16: the new door_refused is not the body this file names';
  END IF;
END
$cut_door_refused$;

-- ------------------------------------------------------------ 3. the two doors
CREATE FUNCTION public.my_account_state()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $state$
DECLARE
  v_ctx  public.door_ctx;
  v_open public.account_actions%ROWTYPE;
BEGIN
  v_ctx := public.door_context('stopped');
  -- closed by the under-18 rule: that road is its own
  IF EXISTS (SELECT 1 FROM public.minor_pauses m WHERE m.person_id = v_ctx.uid AND m.ended_at IS NULL AND m.closed_at IS NOT NULL) THEN
    RETURN jsonb_build_object('state', 'closed');
  END IF;
  SELECT * INTO v_open FROM public.account_actions a WHERE a.person_id = v_ctx.uid AND a.ended_at IS NULL;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('state', CASE WHEN public.account_is_deactivated(v_ctx.uid) THEN 'closed' ELSE 'active' END);
  END IF;
  RETURN jsonb_build_object('state', 'stopped', 'kind', v_open.kind, 'reason', v_open.reason, 'from', v_open.created_at, 'until', v_open.ends_at,
    'number', v_open.public_number, 'appealed', v_open.appealed_at IS NOT NULL,
    'appealOpen', EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = v_open.appeal_case_id AND c.state <> 'closed'));
END
$state$;
REVOKE ALL ON FUNCTION public.my_account_state() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_account_state() TO authenticated, service_role;

CREATE FUNCTION public.my_account_appeal(p_sentence text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $appeal$
DECLARE
  v_ctx      public.door_ctx;
  v_open     public.account_actions%ROWTYPE;
  v_sentence text;
  v_case     uuid;
BEGIN
  v_ctx := public.door_context('stopped', NULL, NULL, 'appeal');
  -- the person's row, then the case, then the action (THE LOCK ORDER)
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_ctx.uid FOR UPDATE;
  SELECT * INTO v_open FROM public.account_actions a WHERE a.person_id = v_ctx.uid AND a.ended_at IS NULL AND a.kind = 'suspend';
  IF NOT FOUND THEN PERFORM public.door_refuse('notAppealable'); END IF;
  IF v_open.appealed_at IS NOT NULL THEN PERFORM public.door_refuse('alreadyAppealed'); END IF;
  -- the sentence is the person's words, stored as data, cleaned as appeal_listing's is
  v_sentence := btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p_sentence, ''), '[\t\r\n\v\f]+', ' ', 'g'), '[[:cntrl:]]', '', 'g'), ' {2,}', ' ', 'g'));
  IF v_sentence = '' OR char_length(v_sentence) > 500 THEN PERFORM public.door_refuse('badValue', 'sentence'); END IF;
  IF public.text_has_foreign_link(v_sentence) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  v_case := public.account_case_open(v_ctx.uid, 'account', NULL, v_sentence, jsonb_build_object('action', v_open.id));
  -- an appeal of an earlier suspension still open: one case a person
  IF v_case IS NULL THEN PERFORM public.door_refuse('alreadyAppealed'); END IF;
  UPDATE public.account_actions a SET appealed_at = now(), appeal_case_id = v_case WHERE a.id = v_open.id;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('my_account_appeal', 'appeal', SQLERRM);
END
$appeal$;
REVOKE ALL ON FUNCTION public.my_account_appeal(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_account_appeal(text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the grants: rate_gate_core and door_context are no browser role's; the two doors are a signed-in caller's.
--   (b) an active account reads active and cannot appeal; a suspended one reads its suspension, appeals once with one case, and
--       another door still refuses it accountDeactivated; a banned one cannot appeal.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_p      uuid := gen_random_uuid();
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.rate_gate_core(text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.door_context(text,text,text,text,character,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.my_account_state()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.my_account_appeal(text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.my_account_state()'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1r-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, email_confirmed_at, created_at, updated_at)
    VALUES (v_p, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now(), now());
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_got := (public.my_account_state() ->> 'state') || ' ' || coalesce(public.my_account_appeal('scratch words') ->> 'message', 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.account_action_apply(v_p, 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    PERFORM set_config('door.outer', '', true);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_ans := public.my_account_state();
    v_got := v_got || ' ' || (v_ans ->> 'state') || ':' || (v_ans ->> 'kind') || ':' || (v_ans ->> 'appealed');
    v_got := v_got || ' ' || coalesce(public.my_account_appeal(E'scratch\twords\n again') ->> 'message', 'ok');
    v_got := v_got || ' ' || coalesce(public.my_account_appeal('scratch words') ->> 'message', 'ok');
    v_got := v_got || ' ' || (public.my_account_state() ->> 'appealOpen');
    PERFORM set_config('door.outer', '', true);
    BEGIN
      PERFORM public.door_context('owner', NULL, NULL, 'post');
      v_got := v_got || ' passed';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := v_got || ' ' || split_part(SQLERRM, ':', 1);
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT count(*)::text || ':' || min(c.note) FROM public.staff_cases c WHERE c.person_id = v_p AND c.kind = 'account');
    PERFORM public.account_action_apply(v_p, 'ban', NULL, 'scratch reason of a ban', NULL, NULL);
    PERFORM set_config('door.outer', '', true);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_got := v_got || ' ' || (public.my_account_state() ->> 'kind') || ' ' || coalesce(public.my_account_appeal('scratch words') ->> 'message', 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- the ban answered the appeal; the next suspension after a lift is appealed once more, and its lift answers that one
    v_got := v_got || ' ' || (SELECT string_agg(c.state || ':' || c.decision, ',') FROM public.staff_cases c
                               WHERE c.person_id = v_p AND c.kind = 'account');
    PERFORM public.account_action_apply(v_p, 'lift', NULL, 'scratch reason of a lift', NULL, NULL);
    PERFORM public.account_action_apply(v_p, 'suspend', 7, 'scratch reason of a second stop', NULL, NULL);
    PERFORM set_config('door.outer', '', true);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    v_got := v_got || ' ' || coalesce(public.my_account_appeal('scratch words once more') ->> 'message', 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.account_action_apply(v_p, 'lift', NULL, 'scratch reason of a second lift', NULL, NULL);
    v_got := v_got || ' ' || (SELECT string_agg(c.decision, ',' ORDER BY c.decision) || ':' || count(*) FILTER (WHERE c.state <> 'closed')::text
                                FROM public.staff_cases c WHERE c.person_id = v_p AND c.kind = 'account');
    IF v_got IS DISTINCT FROM 'active notAppealable stopped:suspend:false ok alreadyAppealed true accountDeactivated 1:scratch words again ban notAppealable closed:keep ok keep,lift:0' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 16 proof (b): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email = v_tag || '@example.invalid') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 16 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040800') ON CONFLICT DO NOTHING;
