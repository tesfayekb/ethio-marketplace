-- cursor-stage3-set1, file 6 of 6 — THE BOT'S CONNECTION IS AUDITED (brief docs/governance/briefs/cursor-stage3-set1.md, contract 4; INC-1767).
--   site_bot_audit(p_actor, p_code), service-only: the one row the route that connects the site's bot writes for each attempt, as
--   import_gate_audit writes the import gate's: the staff member who asked (services:manage), connected or the code of why not. No address,
--   token, secret or word of the provider is a parameter.
-- e2e-areas: admin-services

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101090400') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 6: the mark 20270101090400 (file 5) must be applied first';
  END IF;
  IF to_regprocedure('public.site_bot_audit(uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 6: the function already exists';
  END IF;
END
$precheck$;

CREATE FUNCTION public.site_bot_audit(p_actor uuid, p_code text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $audit$
BEGIN
  IF p_actor IS NULL OR NOT public.has_permission(p_actor, 'services', 'manage') THEN
    RAISE EXCEPTION 'site_bot_audit: permission denied' USING ERRCODE = '42501';
  END IF;
  IF p_code IS NOT NULL AND p_code NOT IN ('notConfigured', 'providerRefused', 'providerUnavailable') THEN
    RAISE EXCEPTION 'site_bot_audit: unknown outcome' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
  VALUES (p_actor, 'site_bot.connect', 'site_channels', 'telegram_webhook',
          jsonb_strip_nulls(jsonb_build_object('connected', p_code IS NULL, 'code', p_code)));
END
$audit$;
COMMENT ON FUNCTION public.site_bot_audit(uuid, text) IS
  'cursor-stage3-set1 (contract 4): the audit row of one attempt to connect the site''s bot, written by the server for the staff member who asked. Service-only.';
REVOKE ALL ON FUNCTION public.site_bot_audit(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.site_bot_audit(uuid, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) closed to the browser roles; flags and body.
--   (b) a permitted actor's attempts each leave one row with the outcome; a member, no actor and an unknown outcome leave none.
DO $proof$
DECLARE
  v_hex  text := replace(gen_random_uuid()::text, '-', '');
  v_tag  text;
  v_s    uuid := gen_random_uuid();
  v_m    uuid := gen_random_uuid();
  v_got  text;
BEGIN
  IF has_function_privilege('anon', 'public.site_bot_audit(uuid,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.site_bot_audit(uuid,text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.site_bot_audit(uuid,text)'::regprocedure, 'EXECUTE')
     OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.site_bot_audit(uuid,text)'::regprocedure)
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.site_bot_audit(uuid,text)'::regprocedure), chr(13), ''))
        IS DISTINCT FROM 'b51d2e0b787c4ac591d4955ae2dfb1c8' THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 6 proof (a): the grants, flags or body differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-set1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_s, v_m]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-bot', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-bot' AND r.name = 'services' AND p.action = 'manage';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-bot';
    PERFORM public.site_bot_audit(v_s, NULL);
    PERFORM public.site_bot_audit(v_s, 'providerRefused');
    v_got := '';
    BEGIN
      PERFORM public.site_bot_audit(v_m, NULL);
      v_got := v_got || 'member ';
    EXCEPTION WHEN insufficient_privilege THEN
      v_got := v_got || 'no ';
    END;
    BEGIN
      PERFORM public.site_bot_audit(NULL, NULL);
      v_got := v_got || 'nobody ';
    EXCEPTION WHEN insufficient_privilege THEN
      v_got := v_got || 'no ';
    END;
    BEGIN
      PERFORM public.site_bot_audit(v_s, 'other words');
      v_got := v_got || 'unknown ';
    EXCEPTION WHEN invalid_parameter_value THEN
      v_got := v_got || 'no ';
    END;
    v_got := v_got || (SELECT string_agg(a.action || ':' || (a.meta::text), ' ' ORDER BY a.meta ->> 'connected') FROM public.audit_log a
                        WHERE a.actor_id IN (v_s, v_m));
    IF v_got IS DISTINCT FROM 'no no no site_bot.connect:{"code": "providerRefused", "connected": false} site_bot.connect:{"connected": true}' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 6 proof (b): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-set1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-set1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 6 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101090500') ON CONFLICT DO NOTHING;
