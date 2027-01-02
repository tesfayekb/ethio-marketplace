-- cursor-s2f1, file 12 — THE BAN LIST AND ITS ONE READER (brief docs/governance/briefs/cursor-s2f1.md, contracts 16 and 18; DEC-1004).
--   account_bans holds one keyed mark (HMAC-SHA-256 under its own closed secret) for each detail of a banned person: e-mail
--   addresses, phone, Google identity, linked Telegram chat, and the contacts of the profile and of every ad. No plain value is
--   stored and no grant lets anybody read a mark. A ban writes them, a lift deletes them, an erasure keeps them with no name.
--   ban_mark_hit is the one reader: it answers the matched mark's id and counts the hit by day and kind. admin_ban_hits reads the
--   counts under profiles:view. The mailbox providers whose dots or +tag name the same box are rows.
-- e2e-areas: admin-users, auth

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040300') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 12: the mark 20270102040300 must be applied first';
  END IF;
  IF to_regclass('public.account_bans') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 12: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = to_regprocedure('public.account_action_apply(uuid,text,integer,text,uuid,uuid)'))
     IS DISTINCT FROM 'af055c36300e88e4f0c068b70ffcf9c7' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 12: the live account_action_apply is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the secret, the marks, the counts and the providers
CREATE TABLE public.account_ban_secret (
  singleton  boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  secret     bytea NOT NULL CHECK (octet_length(secret) = 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.account_ban_secret IS
  'cursor-s2f1 (contract 16): the one key of the ban list''s marks. Closed to every browser role; read by ban_mark alone.';
CREATE TRIGGER account_ban_secret_updated_at BEFORE UPDATE ON public.account_ban_secret
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.account_bans (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_id  uuid NOT NULL REFERENCES public.account_actions (id) ON DELETE CASCADE,
  kind       text NOT NULL CHECK (kind IN ('email', 'phone', 'google', 'telegram', 'contact')),
  mark       bytea NOT NULL CHECK (octet_length(mark) = 32),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (action_id, kind, mark)
);
COMMENT ON TABLE public.account_bans IS
  'cursor-s2f1 (contract 16): the keyed marks of a standing ban''s details; no plain value. Written by account_action_apply and admin_standing_decide''s allow, read by ban_mark_hit alone. Service role only.';
CREATE INDEX account_bans_mark_idx ON public.account_bans (mark, kind);
CREATE TRIGGER account_bans_updated_at BEFORE UPDATE ON public.account_bans
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.account_ban_hits (
  day        date NOT NULL,
  kind       text NOT NULL CHECK (kind IN ('email', 'phone', 'google', 'telegram', 'contact')),
  count      integer NOT NULL DEFAULT 1 CHECK (count > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (day, kind)
);
COMMENT ON TABLE public.account_ban_hits IS
  'cursor-s2f1 (contract 18): each day''s count of refused details by kind; no person and no value. Service role only.';
CREATE TRIGGER account_ban_hits_updated_at BEFORE UPDATE ON public.account_ban_hits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.mailbox_providers (
  domain      text PRIMARY KEY CHECK (domain = lower(domain) AND domain ~ '^[a-z0-9.-]{3,253}$'),
  mail_domain text NOT NULL CHECK (mail_domain = lower(mail_domain) AND mail_domain ~ '^[a-z0-9.-]{3,253}$'),
  ignores_dots boolean NOT NULL DEFAULT false,
  ignores_plus boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.mailbox_providers IS
  'cursor-s2f1 (contract 16): the mail providers whose addresses name one box in more than one spelling; mail_domain is the domain the spellings are compared under. Service role only.';
CREATE TRIGGER mailbox_providers_updated_at BEFORE UPDATE ON public.mailbox_providers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.mailbox_providers (domain, mail_domain, ignores_dots, ignores_plus) VALUES
  ('gmail.com', 'gmail.com', true, true),
  ('googlemail.com', 'gmail.com', true, true),
  ('outlook.com', 'outlook.com', false, true),
  ('hotmail.com', 'hotmail.com', false, true),
  ('live.com', 'live.com', false, true),
  ('icloud.com', 'icloud.com', false, true),
  ('proton.me', 'proton.me', false, true),
  ('protonmail.com', 'protonmail.com', false, true);

REVOKE ALL ON public.account_ban_secret FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.account_ban_secret TO service_role;
ALTER TABLE public.account_ban_secret ENABLE ROW LEVEL SECURITY;
CREATE POLICY account_ban_secret_deny_select ON public.account_ban_secret FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY account_ban_secret_deny_insert ON public.account_ban_secret FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY account_ban_secret_deny_update ON public.account_ban_secret FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY account_ban_secret_deny_delete ON public.account_ban_secret FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.account_bans FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.account_bans TO service_role;
ALTER TABLE public.account_bans ENABLE ROW LEVEL SECURITY;
CREATE POLICY account_bans_deny_select ON public.account_bans FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY account_bans_deny_insert ON public.account_bans FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY account_bans_deny_update ON public.account_bans FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY account_bans_deny_delete ON public.account_bans FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.account_ban_hits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.account_ban_hits TO service_role;
ALTER TABLE public.account_ban_hits ENABLE ROW LEVEL SECURITY;
CREATE POLICY account_ban_hits_deny_select ON public.account_ban_hits FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY account_ban_hits_deny_insert ON public.account_ban_hits FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY account_ban_hits_deny_update ON public.account_ban_hits FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY account_ban_hits_deny_delete ON public.account_ban_hits FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.mailbox_providers FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.mailbox_providers TO service_role;
ALTER TABLE public.mailbox_providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY mailbox_providers_deny_select ON public.mailbox_providers FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY mailbox_providers_deny_insert ON public.mailbox_providers FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY mailbox_providers_deny_update ON public.mailbox_providers FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY mailbox_providers_deny_delete ON public.mailbox_providers FOR DELETE TO anon, authenticated USING (false);
-- the one row: the table's own key holds it to one, and ban_mark fails closed without it
INSERT INTO public.account_ban_secret (secret) VALUES (extensions.gen_random_bytes(32)) ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------ 2. the mark of a detail, one spelling for each
CREATE FUNCTION public.ban_mark(p_kind text, p_value text)
RETURNS bytea
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $mark$
DECLARE
  v_value text := btrim(coalesce(p_value, ''));
  v_local text;
  v_host  text;
  v_box   public.mailbox_providers%ROWTYPE;
  v_key   bytea;
BEGIN
  IF v_value = '' OR p_kind IS NULL THEN RETURN NULL; END IF;
  IF p_kind = 'email' THEN
    v_value := lower(v_value);
    IF v_value !~ '^[^@]+@[^@]+$' THEN RETURN NULL; END IF;
    v_local := split_part(v_value, '@', 1);
    v_host := split_part(v_value, '@', 2);
    SELECT * INTO v_box FROM public.mailbox_providers b WHERE b.domain = v_host;
    IF FOUND THEN
      IF v_box.ignores_plus THEN v_local := split_part(v_local, '+', 1); END IF;
      IF v_box.ignores_dots THEN v_local := replace(v_local, '.', ''); END IF;
      v_host := v_box.mail_domain;
    END IF;
    v_value := 'email:' || v_local || '@' || v_host;
  ELSIF p_kind IN ('phone', 'contact') AND v_value ~ '^\+?[0-9 ().-]{7,25}$' THEN
    -- a phone in its international form: the digits behind one +
    v_value := 'phone:+' || regexp_replace(v_value, '[^0-9]', '', 'g');
  ELSIF p_kind = 'contact' THEN
    v_value := 'handle:' || lower(regexp_replace(v_value, '^@', ''));
  ELSIF p_kind = 'google' THEN
    v_value := 'google:' || v_value;
  ELSIF p_kind = 'telegram' THEN
    v_value := 'chat:' || v_value;
  ELSE
    RETURN NULL;
  END IF;
  SELECT s.secret INTO v_key FROM public.account_ban_secret s;
  -- a missing secret fails closed
  IF v_key IS NULL THEN RAISE EXCEPTION 'banSecretMissing'; END IF;
  RETURN extensions.hmac(convert_to(v_value, 'UTF8'), v_key, 'sha256');
END
$mark$;
REVOKE ALL ON FUNCTION public.ban_mark(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ban_mark(text, text) TO service_role;

-- the one reader: the matched mark's id, or NULL; a hit is counted, and no lock is taken on a person or an ad
CREATE FUNCTION public.ban_mark_hit(p_kind text, p_value text)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $hit$
DECLARE
  v_mark bytea := public.ban_mark(p_kind, p_value);
  v_id   uuid;
BEGIN
  IF v_mark IS NULL THEN RETURN NULL; END IF;
  -- a phone is one detail, whether it was the account's phone or a contact
  SELECT b.id INTO v_id FROM public.account_bans b
    JOIN public.account_actions a ON a.id = b.action_id AND a.ended_at IS NULL
   WHERE b.mark = v_mark AND (b.kind = p_kind OR (p_kind IN ('phone', 'contact') AND b.kind IN ('phone', 'contact')))
   ORDER BY (b.kind = p_kind) DESC, b.id LIMIT 1;
  IF v_id IS NOT NULL THEN
    INSERT INTO public.account_ban_hits AS h (day, kind) VALUES ((now() AT TIME ZONE 'utc')::date, p_kind)
    ON CONFLICT (day, kind) DO UPDATE SET count = h.count + 1;
  END IF;
  RETURN v_id;
END
$hit$;
REVOKE ALL ON FUNCTION public.ban_mark_hit(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ban_mark_hit(text, text) TO service_role;

-- ------------------------------------------------------------ 3. the staff reader of the counts
CREATE FUNCTION public.admin_ban_hits(p_days integer DEFAULT 30)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $hits$
DECLARE
  v_ctx  public.door_ctx;
  v_rows jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'profiles', 'view', NULL, NULL, 'global');
  IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 90 THEN PERFORM public.door_refuse('badValue', 'days'); END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('day', h.day, 'kind', h.kind, 'count', h.count) ORDER BY h.day DESC, h.kind), '[]'::jsonb)
    INTO v_rows FROM public.account_ban_hits h WHERE h.day > (now() AT TIME ZONE 'utc')::date - p_days;
  RETURN jsonb_build_object('ok', true, 'rows', v_rows);
END
$hits$;
REVOKE ALL ON FUNCTION public.admin_ban_hits(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ban_hits(integer) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. the core writes the marks of a ban and removes a lifted one's
CREATE OR REPLACE FUNCTION public.account_action_apply(p_person uuid, p_action text, p_days integer, p_reason text, p_case uuid, p_by uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $apply$
DECLARE
  v_open   public.account_actions%ROWTYPE;
  v_reason text := btrim(coalesce(p_reason, ''));
  v_status text;
  v_closed boolean;
  v_end    timestamptz;
  v_id     uuid;
  v_ad     record;
  v_n      integer := 0;
BEGIN
  IF p_action IS NULL OR p_action NOT IN ('suspend', 'ban', 'lift') THEN PERFORM public.door_refuse('badValue', 'action'); END IF;
  IF char_length(v_reason) NOT BETWEEN 1 AND 500 THEN PERFORM public.door_refuse('badValue', 'reason'); END IF;
  -- the ads, then the person, then the action (THE LOCK ORDER)
  PERFORM 1 FROM public.listings l WHERE l.seller_id = p_person ORDER BY l.id FOR UPDATE;
  SELECT p.account_status INTO v_status FROM public.profiles p WHERE p.user_id = p_person FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownUser'); END IF;
  IF p_by = p_person THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  IF public.is_super_admin(p_person) THEN PERFORM public.door_refuse('badValue', 'person'); END IF;
  -- an open appeal's case before the action (THE LOCK ORDER): only the appeal writes it, under the person's row
  PERFORM 1 FROM public.staff_cases c
    WHERE c.id = (SELECT a.appeal_case_id FROM public.account_actions a WHERE a.person_id = p_person AND a.ended_at IS NULL)
    FOR UPDATE;
  SELECT * INTO v_open FROM public.account_actions a WHERE a.person_id = p_person AND a.ended_at IS NULL FOR UPDATE;
  -- closed by the under-18 rule: its own record, which no end by time gives back
  v_closed := EXISTS (SELECT 1 FROM public.minor_pauses m WHERE m.person_id = p_person AND m.ended_at IS NULL AND m.closed_at IS NOT NULL);

  IF p_action = 'lift' THEN
    IF v_open.id IS NULL AND v_status <> 'deactivated' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    IF v_open.id IS NOT NULL THEN
      UPDATE public.account_actions a SET ended_at = now(), ended_by = p_by, ended_reason = v_reason WHERE a.id = v_open.id;
    END IF;
    -- an appeal still open is answered by its suspension's end, whoever ends it; the desk closes its own case
    IF v_open.appeal_case_id IS DISTINCT FROM p_case THEN
      PERFORM public.standing_case_close(v_open.appeal_case_id, 'decided', 'lift', p_by, v_reason);
    END IF;
    IF p_by IS NULL AND v_closed THEN
      RETURN jsonb_build_object('action', 'lift', 'id', v_open.id, 'ads', 0);
    END IF;
    IF v_status = 'deactivated' THEN PERFORM public.account_status_set(p_person, 'active', NULL); END IF;
    IF v_open.kind = 'ban' THEN
      DELETE FROM public.account_bans b WHERE b.action_id = v_open.id;
      UPDATE auth.users u SET banned_until = NULL WHERE u.id = p_person;
    END IF;
    -- a suspension's ads come back: to review where the market decides by itself, else to the place they held
    IF v_open.kind = 'suspend' THEN
      FOR v_ad IN SELECT l.id, l.resume_status, l.home_country_code FROM public.listings l
                   WHERE l.stopped_by = v_open.id AND l.status = 'paused' AND l.resume_status IS NOT NULL ORDER BY l.id LOOP
        PERFORM set_config('account.move', v_ad.id::text, true);
        BEGIN
          PERFORM public.transition_listing_core(v_ad.id, CASE WHEN public.dial_in_market('auto_decide.listing', v_ad.home_country_code) = 1
                                                               THEN 'screening' ELSE v_ad.resume_status END);
          v_n := v_n + 1;
        EXCEPTION WHEN raise_exception THEN
          -- the free places were taken meanwhile: the ad stays paused, and its seller opens it again
          IF SQLERRM <> 'noFreeSlot' THEN RAISE; END IF;
        END;
        PERFORM set_config('account.move', '', true);
      END LOOP;
      UPDATE public.listings l SET stopped_by = NULL WHERE l.stopped_by = v_open.id;
    END IF;
    PERFORM public.notify_emit('account.restored', p_person, NULL,
                               'restored:' || coalesce(v_open.id::text, p_person::text || ':' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSUS')),
                               '{}'::jsonb);
    v_id := v_open.id;
  ELSE
    IF p_action = 'suspend' THEN
      IF v_open.id IS NOT NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
      IF p_days IS NULL OR p_days NOT BETWEEN 1 AND 90 THEN PERFORM public.door_refuse('badValue', 'days'); END IF;
      v_end := now() + make_interval(days => p_days);
    ELSE
      IF v_open.kind = 'ban' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
      IF v_open.id IS NOT NULL THEN
        -- a suspension becomes a ban: the one open row is the ban
        UPDATE public.account_actions a SET ended_at = now(), ended_by = p_by, ended_reason = v_reason WHERE a.id = v_open.id;
        -- its appeal is answered too: the person stays stopped
        IF v_open.appeal_case_id IS DISTINCT FROM p_case THEN
          PERFORM public.standing_case_close(v_open.appeal_case_id, 'decided', 'keep', p_by, v_reason);
        END IF;
      END IF;
    END IF;
    INSERT INTO public.account_actions (person_id, kind, reason, ends_at, created_by, case_id, home_country_code)
    VALUES (p_person, p_action, v_reason, v_end, p_by, p_case,
            (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = p_person))
    RETURNING id INTO v_id;
    -- an account the under-18 rule closed keeps that reason
    IF NOT v_closed THEN PERFORM public.account_status_set(p_person, 'deactivated', v_reason); END IF;
    IF p_action = 'ban' THEN
      -- the Auth service refuses the sign-in from now on, and every session ends with it
      UPDATE auth.users u SET banned_until = timestamptz '2999-12-31 00:00:00+00' WHERE u.id = p_person;
      DELETE FROM auth.sessions s WHERE s.user_id = p_person;
      -- the ban list (contract 16): a mark of each detail, from the account, its profile and every ad
      INSERT INTO public.account_bans (action_id, kind, mark)
      SELECT DISTINCT v_id, d.kind, public.ban_mark(d.kind, d.value)
        FROM (SELECT 'email' AS kind, u.email::text AS value FROM auth.users u WHERE u.id = p_person
              UNION ALL SELECT 'email', i.identity_data ->> 'email' FROM auth.identities i WHERE i.user_id = p_person
              UNION ALL SELECT 'phone', u.phone::text FROM auth.users u WHERE u.id = p_person
              UNION ALL SELECT 'google', i.provider_id FROM auth.identities i WHERE i.user_id = p_person AND i.provider = 'google'
              UNION ALL SELECT 'telegram', t.chat_id::text FROM public.telegram_links t WHERE t.user_id = p_person
              UNION ALL SELECT 'contact', c.value FROM public.profiles p, LATERAL (VALUES (p.contact_phone), (p.contact_telegram)) c(value)
                         WHERE p.user_id = p_person
              UNION ALL SELECT 'contact', l.contact_pref -> k.key ->> 'value'
                          FROM public.listings l, unnest(ARRAY['phone', 'phone2', 'telegram', 'whatsapp']) k(key)
                         WHERE l.seller_id = p_person) d
       WHERE public.ban_mark(d.kind, d.value) IS NOT NULL
      ON CONFLICT (action_id, kind, mark) DO NOTHING;
    END IF;
    -- the ads follow: a suspension pauses the live ones; a ban removes all but the held and the refused, which stay as evidence
    FOR v_ad IN SELECT l.id FROM public.listings l
                 WHERE l.seller_id = p_person
                   AND l.status = ANY (CASE WHEN p_action = 'suspend' THEN ARRAY['active', 'reduced']
                                            ELSE ARRAY['screening', 'active', 'reduced', 'paused', 'closed', 'sold', 'expired'] END)
                 ORDER BY l.id LOOP
      PERFORM set_config('account.move', v_ad.id::text, true);
      PERFORM public.transition_listing_core(v_ad.id, CASE WHEN p_action = 'suspend' THEN 'paused' ELSE 'removed' END);
      IF p_action = 'suspend' THEN
        UPDATE public.listings l SET stopped_by = v_id WHERE l.id = v_ad.id;
      END IF;
      PERFORM set_config('account.move', '', true);
      v_n := v_n + 1;
    END LOOP;
    IF p_action = 'suspend' THEN
      PERFORM public.notify_emit('account.suspended', p_person, NULL, 'suspended:' || v_id::text,
                                 jsonb_build_object('action', v_id::text, 'state', to_char(v_end AT TIME ZONE 'utc', 'YYYY-MM-DD')));
    END IF;
  END IF;
  PERFORM public.log_audit('account.' || p_action, 'profiles', p_person::text,
                           jsonb_build_object('action', v_id, 'days', p_days, 'reason', v_reason, 'ads', v_n));
  RETURN jsonb_build_object('action', p_action, 'id', v_id, 'ads', v_n);
END
$apply$;
REVOKE ALL ON FUNCTION public.account_action_apply(uuid, text, integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_action_apply(uuid, text, integer, text, uuid, uuid) TO service_role;
DO $cut_core$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.account_action_apply(uuid,text,integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '73d2f716ccbd4306c945bba21edcb4ea' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 12: the new account_action_apply is not the body this file names';
  END IF;
END
$cut_core$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) every table closed to a browser role, the reader and the mark the service's alone; the providers' rows.
--   (b) a ban of a scratch person writes each detail's mark; another spelling of the address is found, the plain value nowhere.
--   (c) each find is counted by kind; a caller without profiles:view is refused the counts; a lift removes the marks and finds nothing.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_p      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_mail   text;
  v_phone  text;
  v_got    text := '';
  v_n      integer;
BEGIN
  IF has_table_privilege('authenticated', 'public.account_bans', 'SELECT')
     OR has_table_privilege('anon', 'public.account_ban_secret', 'SELECT')
     OR has_table_privilege('authenticated', 'public.account_ban_hits', 'SELECT')
     OR has_table_privilege('authenticated', 'public.mailbox_providers', 'INSERT')
     OR has_function_privilege('authenticated', 'public.ban_mark_hit(text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.ban_mark(text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_ban_hits(integer)'::regprocedure, 'EXECUTE')
     OR (SELECT count(*) FROM public.mailbox_providers b WHERE b.domain IN ('gmail.com', 'googlemail.com') AND b.ignores_dots) <> 2 THEN
    RAISE EXCEPTION 'cursor-s2f1 file 12 proof (a): the grants or the providers differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1l-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_mail := replace(v_tag, '-', '.') || '@googlemail.com';
    v_phone := '+999' || lpad((('x' || substr(v_hex, 1, 7))::bit(28)::integer)::text, 9, '0');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 12 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, phone, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_p, v_mail, substr(v_phone, 2), '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_s, v_tag || '-s@example.invalid', NULL, '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, created_at, updated_at)
    VALUES (gen_random_uuid(), v_p, 'google', v_tag, jsonb_build_object('sub', v_tag, 'email', v_mail), now(), now());
    INSERT INTO public.telegram_links (user_id, chat_id) VALUES (v_p, -('x' || substr(v_hex, 8, 12))::bit(48)::bigint);
    UPDATE public.profiles p SET contact_telegram = replace(v_tag, '-', '_') || '_h' WHERE p.user_id = v_p
      AND EXISTS (SELECT 1 FROM auth.identities i WHERE i.user_id = p.user_id AND i.provider_id LIKE 'e2e-mig-%');
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 price_mode, price_amount, price_currency, contact_pref)
    VALUES (v_ad, v_p, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'draft', 'fixed', 100, v_cur,
            jsonb_build_object('messages', true, 'phone2', jsonb_build_object('show', false, 'value', v_phone || '1'),
                               'telegram', jsonb_build_object('show', true, 'value', '@' || replace(v_tag, '-', '_') || '_ad')));

    PERFORM public.account_action_apply(v_p, 'ban', NULL, 'scratch reason of a ban', NULL, NULL);
    SELECT string_agg(k.kind || ':' || k.n, ',' ORDER BY k.kind) INTO v_got
      FROM (SELECT b.kind, count(*) AS n FROM public.account_bans b JOIN public.account_actions a ON a.id = b.action_id
             WHERE a.person_id = v_p GROUP BY b.kind) k;
    IF v_got IS DISTINCT FROM 'contact:3,email:1,google:1,phone:1,telegram:1' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 12 proof (b): the marks are %', v_got;
    END IF;
    SELECT coalesce(sum(h.count), 0) INTO v_n FROM public.account_ban_hits h;
    v_got := (public.ban_mark_hit('email', upper(replace(v_tag, '-', '') || '+new' || '@Gmail.com')) IS NOT NULL)::text
             || (public.ban_mark_hit('phone', substr(v_phone, 2)) IS NOT NULL)::text
             || (public.ban_mark_hit('contact', v_phone || '1') IS NOT NULL)::text
             || (public.ban_mark_hit('contact', upper(replace(v_tag, '-', '_')) || '_AD') IS NOT NULL)::text
             || (public.ban_mark_hit('contact', v_phone || '9') IS NOT NULL)::text
             || (public.ban_mark_hit('email', v_tag || '-s@example.invalid') IS NOT NULL)::text;
    IF v_got IS DISTINCT FROM 'truetruetruetruefalsefalse'
       OR (SELECT coalesce(sum(h.count), 0) FROM public.account_ban_hits h) - v_n <> 4 THEN
      RAISE EXCEPTION 'cursor-s2f1 file 12 proof (c): % with % counted', v_got, (SELECT sum(h.count) FROM public.account_ban_hits h) - v_n;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated')::text, true);
    PERFORM set_config('door.outer', '', true);
    BEGIN
      PERFORM public.admin_ban_hits(7);
      v_got := 'passed';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN
      v_got := split_part(SQLERRM::jsonb ->> 'message', ':', 1);
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.account_action_apply(v_p, 'lift', NULL, 'scratch reason of a lift', NULL, NULL);
    IF v_got IS DISTINCT FROM 'permissionDenied'
       OR public.ban_mark_hit('email', v_mail) IS NOT NULL
       OR EXISTS (SELECT 1 FROM public.account_bans b JOIN public.account_actions a ON a.id = b.action_id WHERE a.person_id = v_p) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 12 proof (c): % after the lift', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 12 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040400') ON CONFLICT DO NOTHING;
