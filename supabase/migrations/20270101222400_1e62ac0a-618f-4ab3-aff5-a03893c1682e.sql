-- cursor-s2f1, file 8 — ONE RECORD OF EVERY STOP OF AN ACCOUNT (brief docs/governance/briefs/cursor-s2f1.md, contract 10).
--   account_actions: a suspension or a ban, its reason, its end, who made it and from which case, who ended it. At most one open row
--   for a person. Born closed: no visitor and no member reads it. An erasure of the person keeps the row and takes the name off it.
--   profiles.account_status keeps its two values and its readers; the under-18 close keeps its own record and writes no row here.
-- e2e-areas: admin-users

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270101180600') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 8: the mark 20270101180600 must be applied first';
  END IF;
  IF to_regclass('public.account_actions') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 8: already applied';
  END IF;
END
$precheck$;

CREATE TABLE public.account_actions (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- the number the person quotes: eight digits, drawn, so that it counts nothing
  public_number     text NOT NULL UNIQUE
                      DEFAULT lpad(((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint) % 100000000)::text, 8, '0')
                      CHECK (public_number ~ '^[0-9]{8}$'),
  person_id         uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  kind              text NOT NULL CHECK (kind IN ('suspend', 'ban')),
  reason            text NOT NULL CHECK (char_length(reason) BETWEEN 1 AND 500),
  ends_at           timestamptz NULL,
  created_by        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  case_id           uuid NULL REFERENCES public.staff_cases (id) ON DELETE SET NULL,
  appealed_at       timestamptz NULL,
  appeal_case_id    uuid NULL REFERENCES public.staff_cases (id) ON DELETE SET NULL,
  ended_at          timestamptz NULL,
  ended_by          uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  ended_reason      text NULL CHECK (ended_reason IS NULL OR char_length(ended_reason) BETWEEN 1 AND 500),
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  -- a suspension has an end, a ban has none
  CONSTRAINT account_actions_end_shape CHECK ((kind = 'suspend') = (ends_at IS NOT NULL)),
  CONSTRAINT account_actions_ended_shape CHECK (ended_at IS NOT NULL OR (ended_by IS NULL AND ended_reason IS NULL))
);
COMMENT ON TABLE public.account_actions IS
  'cursor-s2f1 (contract 10): every suspension and ban of an account, one open one for a person. Written by account_action_apply and read by its doors. Service role only.';
CREATE UNIQUE INDEX account_actions_open_once ON public.account_actions (person_id) WHERE ended_at IS NULL;
CREATE INDEX account_actions_made_by_idx ON public.account_actions (created_by) WHERE created_by IS NOT NULL;
CREATE INDEX account_actions_ended_by_idx ON public.account_actions (ended_by) WHERE ended_by IS NOT NULL;
CREATE INDEX account_actions_case_idx ON public.account_actions (case_id) WHERE case_id IS NOT NULL;
CREATE INDEX account_actions_appeal_case_idx ON public.account_actions (appeal_case_id) WHERE appeal_case_id IS NOT NULL;
CREATE INDEX account_actions_person_idx ON public.account_actions (person_id, created_at DESC);
CREATE INDEX account_actions_due_idx ON public.account_actions (ends_at) WHERE ended_at IS NULL AND kind = 'suspend';
REVOKE ALL ON public.account_actions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.account_actions TO service_role;
ALTER TABLE public.account_actions ENABLE ROW LEVEL SECURITY;
CREATE POLICY account_actions_deny_select ON public.account_actions FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY account_actions_deny_insert ON public.account_actions FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY account_actions_deny_update ON public.account_actions FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY account_actions_deny_delete ON public.account_actions FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER account_actions_updated_at BEFORE UPDATE ON public.account_actions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) born closed: no browser role holds a privilege, row security is on, four deny policies.
--   (b) one open row for a person; a suspension has an end and a ban none; an open row names nobody who ended it; an erased person's
--       row stays, without the name.
DO $proof$
DECLARE
  v_hex text := replace(gen_random_uuid()::text, '-', '');
  v_tag text;
  v_p   uuid := gen_random_uuid();
  v_a   uuid;
  v_got text := '';
BEGIN
  IF has_table_privilege('anon', 'public.account_actions', 'SELECT') OR has_table_privilege('authenticated', 'public.account_actions', 'SELECT')
     OR has_table_privilege('authenticated', 'public.account_actions', 'INSERT') OR has_table_privilege('authenticated', 'public.account_actions', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.account_actions', 'DELETE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.account_actions'::regclass)
     OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = 'account_actions') <> 4 THEN
    RAISE EXCEPTION 'cursor-s2f1 file 8 proof (a): the table is not born closed';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1h-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_p, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.account_actions (person_id, kind, reason, ends_at) VALUES (v_p, 'suspend', 'scratch', now() + interval '1 day')
    RETURNING id INTO v_a;
    BEGIN
      INSERT INTO public.account_actions (person_id, kind, reason) VALUES (v_p, 'ban', 'scratch');
    EXCEPTION WHEN unique_violation THEN v_got := 'once';
    END;
    BEGIN
      UPDATE public.account_actions SET ends_at = NULL WHERE id = v_a;
    EXCEPTION WHEN check_violation THEN v_got := v_got || ' end';
    END;
    BEGIN
      UPDATE public.account_actions SET ended_reason = 'scratch' WHERE id = v_a;
    EXCEPTION WHEN check_violation THEN v_got := v_got || ' ended';
    END;
    DELETE FROM public.profiles p WHERE p.user_id = v_p
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (SELECT count(*)::text || ':' || coalesce(max(x.person_id::text), 'none') FROM public.account_actions x WHERE x.id = v_a);
    IF v_got IS DISTINCT FROM 'once end ended 1:none' THEN RAISE EXCEPTION 'cursor-s2f1 file 8 proof (b): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '%') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 8 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040000') ON CONFLICT DO NOTHING;
