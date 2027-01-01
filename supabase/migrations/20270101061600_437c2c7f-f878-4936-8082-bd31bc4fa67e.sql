-- cursor-stage3-set1, file 1 of 6 — THE MESSAGING SETTING AND ITS TWO DOORS (brief docs/governance/briefs/cursor-stage3-set1.md,
-- contracts 1 and 2; DEC-677, INC-1701).
--   1. messaging_prefs: one row per person (the key, following the profile), seen_marks true unless the person switched the marks off, the
--      person's market as the other stores keep it, two timestamps. Born closed: row security on, four deny policies, no grant to a visitor
--      or a member. A person with no row has the default.
--   2. my_messaging_prefs(), class signed-in-reader: the caller's own {"seen_marks": true|false}.
--   3. my_messaging_pref_set(p_key, p_on), class owner, the dial notice_pref (the one my_notice_pref_set spends): writes the caller's own row;
--      the one key is seen_marks, any other refuses badValue:key. Logged as my_notice_pref_set is: it writes no audit row.
-- e2e-areas: messages

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101050000') THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 1: the mark 20270101050000 (cursor-stage3-sec1) must be applied first';
  END IF;
  IF to_regclass('public.messaging_prefs') IS NOT NULL OR to_regprocedure('public.my_messaging_prefs()') IS NOT NULL
     OR to_regprocedure('public.my_messaging_pref_set(text,boolean)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 1: the setting or one of its doors already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'notice_pref')
     OR to_regprocedure('public.door_context(text,text,text,text,character,text)') IS NULL
     OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 1: the dial notice_pref or the door shell is missing';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the setting
CREATE TABLE public.messaging_prefs (
  user_id           uuid        PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  seen_marks        boolean     NOT NULL DEFAULT true,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.messaging_prefs IS
  'cursor-stage3-set1 (contract 1): a person''s own messaging settings, one row per person who set one; no row is the default. seen_marks false: neither side of the person''s conversations reads the Seen mark (conversation_messages). Service-only; written by my_messaging_pref_set.';
REVOKE ALL ON public.messaging_prefs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.messaging_prefs TO service_role;
ALTER TABLE public.messaging_prefs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messaging_prefs_deny_select" ON public.messaging_prefs FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "messaging_prefs_deny_insert" ON public.messaging_prefs FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "messaging_prefs_deny_update" ON public.messaging_prefs FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "messaging_prefs_deny_delete" ON public.messaging_prefs FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER update_messaging_prefs_updated_at
  BEFORE UPDATE ON public.messaging_prefs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. what the caller has set
CREATE FUNCTION public.my_messaging_prefs()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  RETURN jsonb_build_object('seen_marks',
           coalesce((SELECT p.seen_marks FROM public.messaging_prefs p WHERE p.user_id = v_ctx.uid), true));
END
$function$;

-- ------------------------------------------------------------ 3. the one writer
CREATE FUNCTION public.my_messaging_pref_set(p_key text, p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'notice_pref');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_key IS DISTINCT FROM 'seen_marks' THEN PERFORM public.door_refuse('badValue', 'key'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  INSERT INTO public.messaging_prefs (user_id, seen_marks, home_country_code)
  VALUES (v_ctx.uid, p_on, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
  ON CONFLICT (user_id) DO UPDATE SET seen_marks = EXCLUDED.seen_marks;
  RETURN jsonb_build_object('seen_marks', p_on);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('my_messaging_pref_set', 'notice_pref', SQLERRM);
END
$function$;

COMMENT ON FUNCTION public.my_messaging_prefs() IS
  'cursor-stage3-set1 (contract 2): the caller''s own messaging settings, {"seen_marks": true|false}; no row answers the default.';
COMMENT ON FUNCTION public.my_messaging_pref_set(text, boolean) IS
  'cursor-stage3-set1 (contract 2): sets the caller''s own setting; the one key is seen_marks. Spends notice_pref; writes the caller''s own messaging_prefs row only and no audit row, as my_notice_pref_set.';

REVOKE ALL ON FUNCTION public.my_messaging_prefs() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_messaging_prefs() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_messaging_pref_set(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_messaging_pref_set(text, boolean) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the table closed to the browser roles, row security on, its four deny policies; each door's grants, flags and body.
--   (b) the reader answers the default with no row; the setter switches off and on, each read back; the row's market is the person's.
--   (c) badValue:key and badValue:on change nothing; a caller with no session is refused; another person's setting is not touched.
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_a     uuid := gen_random_uuid();
  v_b     uuid := gen_random_uuid();
  v_got   text;
  v_ans   jsonb;
  v_fn    text;
  v_i     integer;
  v_fns   text[] := ARRAY['my_messaging_prefs()', 'my_messaging_pref_set(text,boolean)'];
  v_md5s  text[] := ARRAY['fe16ecd2012fb4e66223ddfda1e0e64f', 'f64bdaab6e278805b940b9208e59e940'];
  v_vol   text[] := ARRAY['s', 'v'];
BEGIN
  IF has_table_privilege('anon', 'public.messaging_prefs', 'SELECT') OR has_table_privilege('authenticated', 'public.messaging_prefs', 'SELECT')
     OR has_table_privilege('authenticated', 'public.messaging_prefs', 'INSERT') OR has_table_privilege('authenticated', 'public.messaging_prefs', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.messaging_prefs', 'DELETE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.messaging_prefs'::regclass)
     OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'messaging_prefs') <> 4 THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 1 proof (a): messaging_prefs is not closed to the browser roles';
  END IF;
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT p.proacl FROM pg_proc p WHERE p.oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 1 proof (a): the grants, flags or body of % differ', v_fn;
    END IF;
  END LOOP;
  BEGIN
    v_tag := 'e2e-mig-set1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 1 proof: the scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- (b) the default, off, on
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated')::text, true);
    v_got := public.my_messaging_prefs() ->> 'seen_marks';
    v_ans := public.my_messaging_pref_set('seen_marks', false);
    v_got := v_got || ' ' || (v_ans ->> 'seen_marks') || ' ' || (public.my_messaging_prefs() ->> 'seen_marks')
             || ' ' || (SELECT p.home_country_code = v_code FROM public.messaging_prefs p WHERE p.user_id = v_a)::text;
    v_ans := public.my_messaging_pref_set('seen_marks', true);
    v_got := v_got || ' ' || (public.my_messaging_prefs() ->> 'seen_marks');
    IF v_got IS DISTINCT FROM 'true false false true true' THEN RAISE EXCEPTION 'cursor-stage3-set1 file 1 proof (b): %', v_got; END IF;
    -- (c) the refusals write nothing; the other person is untouched
    PERFORM public.my_messaging_pref_set('seen_marks', false);
    v_got := (public.my_messaging_pref_set('read_marks', true) ->> 'message') || ' ' || (public.my_messaging_pref_set(NULL, true) ->> 'message')
             || ' ' || (public.my_messaging_pref_set('seen_marks', NULL) ->> 'message') || ' ' || (public.my_messaging_prefs() ->> 'seen_marks');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated')::text, true);
    v_got := v_got || ' ' || (public.my_messaging_prefs() ->> 'seen_marks');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.my_messaging_pref_set('seen_marks', false) ->> 'message')
             || ' ' || (SELECT count(*) FROM public.messaging_prefs p WHERE p.user_id IN (v_a, v_b))::text;
    IF v_got IS DISTINCT FROM 'badValue:key badValue:key badValue:on false true notSignedIn 1' THEN
      RAISE EXCEPTION 'cursor-stage3-set1 file 1 proof (c): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-set1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-set1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-set1 file 1 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270101090000') ON CONFLICT DO NOTHING;
