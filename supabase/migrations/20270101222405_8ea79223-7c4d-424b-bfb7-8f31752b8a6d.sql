-- cursor-s2f1, file 13 — A BANNED DETAIL IS REFUSED AT SIGN-UP AND AT LINKING (brief docs/governance/briefs/cursor-s2f1.md,
-- contract 17 (a) and (b)).
--   The sign-up hook answers signupRefused for an e-mail, a phone or a provider identity on the ban list, and never says which.
--   An identity added to an account and an e-mail address or a phone changed on one are refused by a trigger on the Auth tables,
--   and telegram_link_take links no banned chat.
-- e2e-areas: auth, telegram

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040400') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13: the mark 20270102040400 must be applied first';
  END IF;
  IF to_regprocedure('public.account_ban_identity_guard()') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.hook_before_user_created(jsonb)'))
     IS DISTINCT FROM '367e8e5ddba9371ac095ab6d794ea6d7' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13: the live hook_before_user_created is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.telegram_link_take(text,bigint)'))
     IS DISTINCT FROM 'd2ec7abb3f776f0b8911c14d636cb377' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13: the live telegram_link_take is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the sign-up hook
CREATE OR REPLACE FUNCTION public.hook_before_user_created(event jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email  text := lower(btrim(coalesce(event->'user'->>'email', '')));
  v_parts  text[];
  v_n      integer;
  v_phone  text := btrim(coalesce(event->'user'->>'phone', ''));
  v_google text;
BEGIN
  -- C2a (Part C): while sign-ups are paused by staff, no account is created, whatever the method or the address.
  IF (public.pause_state() ->> 'signups')::boolean THEN
    RETURN jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'signupsPaused'));
  END IF;
  -- cursor-s2f1 (contract 17 (a)): a detail on the ban list creates nothing, and the answer never says which
  IF event->'user'->'app_metadata'->>'provider' = 'google' THEN
    v_google := coalesce(event->'user'->'user_metadata'->>'provider_id', event->'user'->'user_metadata'->>'sub');
  END IF;
  IF public.ban_mark_hit('email', v_email) IS NOT NULL
     OR public.ban_mark_hit('phone', v_phone) IS NOT NULL
     OR public.ban_mark_hit('google', v_google) IS NOT NULL THEN
    RETURN jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'signupRefused'));
  END IF;
  IF v_email = '' OR position('@' IN v_email) = 0 THEN
    RETURN '{}'::jsonb;
  END IF;
  v_parts := string_to_array(split_part(v_email, '@', 2), '.');
  v_n := coalesce(array_length(v_parts, 1), 0);
  -- The domain and each parent of it with at least two labels: a.b.example.com, b.example.com, example.com.
  FOR i IN 1 .. greatest(v_n - 1, 0) LOOP
    IF EXISTS (SELECT 1 FROM public.blocked_email_domains b
                WHERE b.domain = array_to_string(v_parts[i:v_n], '.')) THEN
      RETURN jsonb_build_object('error', jsonb_build_object(
        'http_code', 403,
        'message', 'disposableEmail: sign-ups from throwaway mail services are not accepted'));
    END IF;
  END LOOP;
  RETURN '{}'::jsonb;
END $function$;
REVOKE ALL ON FUNCTION public.hook_before_user_created(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hook_before_user_created(jsonb) TO supabase_auth_admin;
DO $cut_hook_before_user_created$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.hook_before_user_created(jsonb)'::regprocedure)
     IS DISTINCT FROM 'cb5c78732f02dc943a900b56667d5dbb' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13: the new hook_before_user_created is not the body this file names';
  END IF;
END
$cut_hook_before_user_created$;

-- ------------------------------------------------------------ 2. an identity linked, an address or a phone changed
CREATE FUNCTION public.account_ban_identity_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $identity$
BEGIN
  IF (NEW.provider = 'google' AND public.ban_mark_hit('google', NEW.provider_id) IS NOT NULL)
     OR public.ban_mark_hit('email', NEW.identity_data ->> 'email') IS NOT NULL
     OR public.ban_mark_hit('phone', NEW.identity_data ->> 'phone') IS NOT NULL THEN
    RAISE EXCEPTION 'signupRefused';
  END IF;
  RETURN NEW;
END
$identity$;
REVOKE ALL ON FUNCTION public.account_ban_identity_guard() FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.account_ban_change_guard()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $change$
BEGIN
  IF (NEW.email IS DISTINCT FROM OLD.email AND public.ban_mark_hit('email', NEW.email) IS NOT NULL)
     OR (NEW.email_change IS DISTINCT FROM OLD.email_change AND public.ban_mark_hit('email', NEW.email_change) IS NOT NULL)
     OR (NEW.phone IS DISTINCT FROM OLD.phone AND public.ban_mark_hit('phone', NEW.phone) IS NOT NULL)
     OR (NEW.phone_change IS DISTINCT FROM OLD.phone_change AND public.ban_mark_hit('phone', NEW.phone_change) IS NOT NULL) THEN
    RAISE EXCEPTION 'signupRefused';
  END IF;
  RETURN NEW;
END
$change$;
REVOKE ALL ON FUNCTION public.account_ban_change_guard() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER account_ban_identity BEFORE INSERT ON auth.identities
  FOR EACH ROW EXECUTE FUNCTION public.account_ban_identity_guard();
CREATE TRIGGER account_ban_change BEFORE UPDATE OF email, email_change, phone, phone_change ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.account_ban_change_guard();

-- ------------------------------------------------------------ 3. the chat a code is sent from
CREATE OR REPLACE FUNCTION public.telegram_link_take(p_code text, p_chat bigint)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $take$
DECLARE
  v_code  public.telegram_codes%ROWTYPE;
  v_other uuid;
BEGIN
  IF p_chat IS NULL OR p_code IS NULL OR p_code !~ '^[A-Za-z0-9_-]{32}$' THEN
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  -- one chat at a time: two codes sent from it at once are taken one after the other
  PERFORM pg_advisory_xact_lock(hashtextextended('telegram_chat:' || p_chat::text, 0));
  SELECT * INTO v_code FROM public.telegram_codes c WHERE c.code_hash = public.telegram_code_hash(p_code) FOR UPDATE;
  IF NOT FOUND OR (v_code.used_at IS NULL AND v_code.ends_at <= now()) OR public.account_is_deactivated(v_code.user_id) THEN
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  IF v_code.used_at IS NOT NULL THEN
    -- the same message delivered again is answered as before; anyone else's use of it links nobody
    IF EXISTS (SELECT 1 FROM public.telegram_links l WHERE l.user_id = v_code.user_id AND l.chat_id = p_chat) THEN
      RETURN jsonb_build_object('linked', true, 'language', public.telegram_language(v_code.user_id));
    END IF;
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  -- cursor-s2f1 (contract 17 (b)): a chat on the ban list links nobody
  IF public.ban_mark_hit('telegram', p_chat::text) IS NOT NULL THEN
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  -- the chat moves to the account that proved the code; the other account's link ends
  SELECT l.user_id INTO v_other FROM public.telegram_links l WHERE l.chat_id = p_chat AND l.user_id <> v_code.user_id;
  IF FOUND THEN PERFORM public.telegram_link_drop(v_other); END IF;
  UPDATE public.telegram_codes c SET used_at = now() WHERE c.user_id = v_code.user_id;
  INSERT INTO public.telegram_links (user_id, chat_id, home_country_code)
  VALUES (v_code.user_id, p_chat, v_code.home_country_code)
  ON CONFLICT (user_id) DO UPDATE SET chat_id = EXCLUDED.chat_id, linked_at = clock_timestamp(),
                                      home_country_code = EXCLUDED.home_country_code;
  RETURN jsonb_build_object('linked', true, 'language', public.telegram_language(v_code.user_id));
END
$take$;
REVOKE ALL ON FUNCTION public.telegram_link_take(text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_link_take(text, bigint) TO service_role;
DO $cut_telegram_link_take$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.telegram_link_take(text,bigint)'::regprocedure)
     IS DISTINCT FROM '408871e532739b3de8ee777dc072fd16' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13: the new telegram_link_take is not the body this file names';
  END IF;
END
$cut_telegram_link_take$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the guards and the two functions are no browser role's; the hook stays the Auth service's.
--   (b) the hook refuses a banned address in another spelling, phone and Google identity, and lets a clean one pass.
--   (c) a banned identity, address or phone is refused on another account, and a banned chat links nobody; after a lift all pass.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_p      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_mail   text;
  v_phone  text;
  v_chat   bigint;
  v_code   text;
  v_got    text := '';
  v_try    text;
BEGIN
  IF has_function_privilege('authenticated', 'public.account_ban_identity_guard()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.account_ban_change_guard()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.hook_before_user_created(jsonb)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('supabase_auth_admin', 'public.hook_before_user_created(jsonb)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.telegram_link_take(text,bigint)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1m-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_mail := replace(v_tag, '-', '.') || '@googlemail.com';
    v_phone := '+999' || lpad((('x' || substr(v_hex, 1, 7))::bit(28)::integer)::text, 9, '0');
    v_chat := -('x' || substr(v_hex, 8, 12))::bit(48)::bigint;
    v_code := substr(v_hex, 1, 32);
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    INSERT INTO auth.users (id, email, phone, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_p, v_mail, substr(v_phone, 2), '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_o, v_tag || '-o@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, created_at, updated_at)
    VALUES (gen_random_uuid(), v_p, 'google', v_tag, jsonb_build_object('sub', v_tag), now(), now());
    INSERT INTO public.telegram_links (user_id, chat_id) VALUES (v_p, v_chat);
    PERFORM public.account_action_apply(v_p, 'ban', NULL, 'scratch reason of a ban', NULL, NULL);

    v_got := coalesce(public.hook_before_user_created(jsonb_build_object('user', jsonb_build_object(
               'email', upper(replace(v_tag, '-', '') || '+x' || '@gmail.com')))) #>> '{error,message}', '-')
      || ' ' || coalesce(public.hook_before_user_created(jsonb_build_object('user', jsonb_build_object('phone', substr(v_phone, 2)))) #>> '{error,message}', '-')
      || ' ' || coalesce(public.hook_before_user_created(jsonb_build_object('user', jsonb_build_object(
               'email', v_tag || '-new@example.invalid', 'app_metadata', jsonb_build_object('provider', 'google'),
               'user_metadata', jsonb_build_object('provider_id', v_tag)))) #>> '{error,message}', '-')
      || ' ' || (public.hook_before_user_created(jsonb_build_object('user', jsonb_build_object('email', v_tag || '-new@example.invalid')))
                   #>> '{error,message}' IS DISTINCT FROM 'signupRefused')::text;
    IF v_got IS DISTINCT FROM 'signupRefused signupRefused signupRefused true' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 13 proof (b): %', v_got;
    END IF;

    v_got := '';
    FOREACH v_try IN ARRAY ARRAY['identity', 'email', 'phone'] LOOP
      BEGIN
        IF v_try = 'identity' THEN
          INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, created_at, updated_at)
          VALUES (gen_random_uuid(), v_o, 'google', v_tag, jsonb_build_object('sub', v_tag), now(), now());
        ELSIF v_try = 'email' THEN
          UPDATE auth.users u SET email_change = replace(v_tag, '-', '') || '@gmail.com' WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%';
        ELSE
          UPDATE auth.users u SET phone = substr(v_phone, 2) WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%';
        END IF;
        v_got := v_got || v_try || ':passed ';
      EXCEPTION WHEN raise_exception THEN
        v_got := v_got || v_try || ':' || SQLERRM || ' ';
      END;
    END LOOP;
    INSERT INTO public.telegram_codes (user_id, code_hash, ends_at) VALUES (v_o, public.telegram_code_hash(v_code), now() + interval '10 minutes');
    v_got := v_got || (public.telegram_link_take(v_code, v_chat) ->> 'linked');
    IF v_got IS DISTINCT FROM 'identity:signupRefused email:signupRefused phone:signupRefused false' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 13 proof (c): %', v_got;
    END IF;
    PERFORM public.account_action_apply(v_p, 'lift', NULL, 'scratch reason of a lift', NULL, NULL);
    UPDATE auth.users u SET email_change = replace(v_tag, '-', '') || '@gmail.com' WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%';
    v_got := public.telegram_link_take(v_code, v_chat) ->> 'linked';
    IF v_got IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 13 proof (c): after the lift %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.id IN (v_p, v_o) AND u.email LIKE '%e2e%mig%') OR v_tag NOT LIKE 'e2e-mig-%' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 13 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040500') ON CONFLICT DO NOTHING;
