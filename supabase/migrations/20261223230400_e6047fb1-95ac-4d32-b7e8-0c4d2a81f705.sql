-- e2e-areas: messages, admin-roles, admin-services
-- cursor-stage3-x2 file 5 (docs/governance/briefs/cursor-stage3-x2.md):
--   contracts 4 and 5, CASES AND THEIR LETTERS (DEC-683, DEC-463): the desks and the kinds as rows, staff_cases widened, its
--   letters by one writer and its moves by one mover, the member's and the staff's doors, the typed address with its one
--   confirmation, the replies on their way by mail, and the prune.
-- Chained after the mark 20261224020300; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224020300') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 5: the mark 20261224020300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224020400') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 5: a mark at or past 20261224020400 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.door_refusal_status(text)'::regprocedure)
     IS DISTINCT FROM 'e56f8d74850a4a5343230f5d4052ebfa' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 5: the live door_refusal_status is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dials and the events
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('case_due_days.contact', NULL, 2, 1, 30, false, true),
  ('case_due_days.help', NULL, 2, 1, 30, false, true),
  ('case_due_days.place', NULL, 7, 1, 30, false, true),
  ('case_due_days.privacy', NULL, 14, 1, 30, false, true),
  ('case_due_days.legal', NULL, 7, 1, 30, false, true),
  ('standing_person_days', NULL, 2, 1, 14, false, true),
  ('case_reopen_days', NULL, 14, 1, 60, false, true),
  ('case_retention_days', NULL, 365, 90, 1095, false, true),
  ('contact_confirm_hours', NULL, 48, 1, 168, false, true);
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('case_open', 5, 3600), ('case_reply', 30, 3600);

INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('cases.answered', 'member', NULL, NULL, 20, 'account', 'important', 'account', false),
  ('staff.support_case', 'staff', 'support', 'view', 20, 'staff', 'routine', 'admin', false),
  ('staff.privacy_case', 'staff', 'privacy_requests', 'view', 20, 'staff', 'important', 'admin', false),
  ('staff.legal_case', 'staff', 'legal_requests', 'view', 20, 'staff', 'important', 'admin', false),
  ('staff.standing_case', 'staff', 'standing', 'view', 20, 'staff', 'important', 'admin', false);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled)
-- a staff event's e-mail is switched by the one staff switch, never event by event
SELECT e.event, 'email', e.audience = 'member', true FROM public.notice_events e
 WHERE e.event IN ('cases.answered', 'staff.support_case', 'staff.privacy_case', 'staff.legal_case', 'staff.standing_case');

-- ------------------------------------------------------------ 2. the desks and the kinds: each is a row
CREATE TABLE public.staff_desks (
  desk        text PRIMARY KEY CHECK (desk ~ '^[a-z][a-z_]{1,31}$'),
  -- the resource whose view and work the desk's doors ask
  resource    text NOT NULL,
  -- a desk whose cases are letters between a person and the desk; the standing desk's are decisions
  has_letters boolean NOT NULL,
  alert_event text NOT NULL REFERENCES public.notice_events (event) ON DELETE RESTRICT,
  sort        integer NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.staff_desks IS
  'cursor-stage3-x2 (DEC-683): the desks a case can stand at, each with the resource its doors ask. Service role only.';
CREATE INDEX staff_desks_alert_event_idx ON public.staff_desks (alert_event);
REVOKE ALL ON public.staff_desks FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.staff_desks TO service_role;
ALTER TABLE public.staff_desks ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_desks_deny_select ON public.staff_desks FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY staff_desks_deny_insert ON public.staff_desks FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY staff_desks_deny_update ON public.staff_desks FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY staff_desks_deny_delete ON public.staff_desks FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER staff_desks_updated_at BEFORE UPDATE ON public.staff_desks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.staff_desks (desk, resource, has_letters, alert_event, sort) VALUES
  ('support', 'support', true, 'staff.support_case', 10),
  ('privacy', 'privacy_requests', true, 'staff.privacy_case', 20),
  ('legal', 'legal_requests', true, 'staff.legal_case', 30),
  ('standing', 'standing', false, 'staff.standing_case', 40);

CREATE TABLE public.staff_case_kinds (
  kind         text PRIMARY KEY CHECK (kind ~ '^[a-z][a-z_]{1,31}$'),
  desk         text NOT NULL REFERENCES public.staff_desks (desk) ON DELETE RESTRICT,
  -- whether a signed-in person opens one through case_open
  member_opens boolean NOT NULL,
  -- the dials of its due time and of how long it is kept once closed
  due_dial     text NOT NULL,
  keep_dial    text NOT NULL DEFAULT 'case_retention_days',
  sort         integer NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.staff_case_kinds IS
  'cursor-stage3-x2 (DEC-683): the kinds of case, each with its desk and its dials. Service role only.';
CREATE INDEX staff_case_kinds_desk_idx ON public.staff_case_kinds (desk);
REVOKE ALL ON public.staff_case_kinds FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.staff_case_kinds TO service_role;
ALTER TABLE public.staff_case_kinds ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_case_kinds_deny_select ON public.staff_case_kinds FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY staff_case_kinds_deny_insert ON public.staff_case_kinds FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY staff_case_kinds_deny_update ON public.staff_case_kinds FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY staff_case_kinds_deny_delete ON public.staff_case_kinds FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER staff_case_kinds_updated_at BEFORE UPDATE ON public.staff_case_kinds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.staff_case_kinds (kind, desk, member_opens, due_dial, sort) VALUES
  ('contact', 'support', false, 'case_due_days.contact', 10),
  ('help', 'support', true, 'case_due_days.help', 20),
  ('place', 'support', true, 'case_due_days.place', 30),
  ('privacy', 'privacy', true, 'case_due_days.privacy', 40),
  ('legal', 'legal', false, 'case_due_days.legal', 50),
  ('strikes', 'standing', false, 'standing_person_days', 60),
  ('report', 'standing', false, 'standing_person_days', 70);

-- ------------------------------------------------------------ 3. the cases widen
ALTER TABLE public.staff_cases
  DROP CONSTRAINT staff_cases_kind_check,
  DROP CONSTRAINT staff_cases_state_check,
  DROP CONSTRAINT staff_cases_shape,
  DROP CONSTRAINT staff_cases_closing,
  ALTER COLUMN person_id DROP NOT NULL,
  ADD COLUMN desk            text NULL REFERENCES public.staff_desks (desk) ON DELETE RESTRICT,
  ADD COLUMN subject         text NULL CHECK (char_length(subject) BETWEEN 1 AND 120),
  ADD COLUMN owner_id        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  ADD COLUMN due_at          timestamptz NULL,
  ADD COLUMN language        text NULL CHECK (language ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$'),
  ADD COLUMN urgency         text NULL CHECK (urgency IN ('low', 'normal', 'high')),
  ADD COLUMN summary         text NULL CHECK (char_length(summary) BETWEEN 1 AND 280),
  ADD COLUMN facts           jsonb NULL CHECK (jsonb_typeof(facts) = 'object'),
  ADD COLUMN client_id       uuid NULL,
  ADD COLUMN last_seq        bigint NOT NULL DEFAULT 0,
  ADD COLUMN last_letter_at  timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN person_seen_seq bigint NOT NULL DEFAULT 0,
  ADD COLUMN closed_by       uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  ADD COLUMN closed_note     text NULL CHECK (char_length(closed_note) BETWEEN 1 AND 280);
UPDATE public.staff_cases c SET desk = k.desk, last_letter_at = c.created_at,
       due_at = c.created_at + make_interval(days => d.value::integer)
  FROM public.staff_case_kinds k JOIN public.screening_dials d ON d.dial = k.due_dial AND d.country_code IS NULL
 WHERE k.kind = c.kind;
ALTER TABLE public.staff_cases
  ALTER COLUMN desk SET NOT NULL,
  ALTER COLUMN due_at SET NOT NULL,
  ADD CONSTRAINT staff_cases_kind_fkey FOREIGN KEY (kind) REFERENCES public.staff_case_kinds (kind) ON DELETE RESTRICT,
  ADD CONSTRAINT staff_cases_state_check CHECK (
    CASE WHEN desk = 'standing' THEN state IN ('review', 'open', 'closed')
         ELSE state IN ('new', 'assigned', 'waiting', 'answered', 'closed') END),
  ADD CONSTRAINT staff_cases_shape CHECK (
    (kind = 'strikes') = (track IS NOT NULL) AND (kind = 'report' OR state <> 'review')
    AND (desk = 'standing') = (subject IS NULL)
    -- a case without a person is a signed-out Contact case
    AND (person_id IS NOT NULL OR kind = 'contact')
    AND (state <> 'assigned' OR owner_id IS NOT NULL OR desk = 'standing')),
  ADD CONSTRAINT staff_cases_closing CHECK (
    (state = 'closed') = (closed_at IS NOT NULL)
    AND CASE WHEN desk = 'standing' THEN (state = 'closed') = (outcome IS NOT NULL) ELSE outcome IS NULL END
    AND (closed_note IS NULL OR state = 'closed'));
CREATE UNIQUE INDEX staff_cases_client_once_idx ON public.staff_cases (client_id, person_id) NULLS NOT DISTINCT WHERE client_id IS NOT NULL;
CREATE INDEX staff_cases_desk_idx ON public.staff_cases (desk, last_letter_at DESC, id DESC);
CREATE INDEX staff_cases_mine_idx ON public.staff_cases (person_id, last_letter_at DESC, id DESC);
CREATE INDEX staff_cases_owner_idx ON public.staff_cases (owner_id);
CREATE INDEX staff_cases_kind_idx ON public.staff_cases (kind);
CREATE INDEX staff_cases_closed_by_idx ON public.staff_cases (closed_by);
COMMENT ON TABLE public.staff_cases IS
  'cursor-stage3-x2 (DEC-683), widening stage 3 x1''s: a case at one desk. The support, privacy and legal desks'' cases carry letters and move new, assigned, waiting, answered, closed through case_move alone; the standing desk''s (a fourth strike, a report) keep review, open, closed and an outcome. Service role only.';
-- an owner who leaves takes no case with them: it is anyone's again
CREATE FUNCTION public.staff_case_owner_gone()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $gone$
BEGIN
  NEW.state := 'new';
  PERFORM public.log_audit('case.owner_gone', 'staff_cases', NEW.id::text, jsonb_build_object('old', jsonb_build_object('state', OLD.state), 'new', jsonb_build_object('state', 'new')));
  RETURN NEW;
END
$gone$;
COMMENT ON FUNCTION public.staff_case_owner_gone() IS
  'cursor-stage3-x2: an assigned case whose owner''s account is gone is new again.';
REVOKE ALL ON FUNCTION public.staff_case_owner_gone() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER staff_cases_owner_gone BEFORE UPDATE OF owner_id ON public.staff_cases
  FOR EACH ROW WHEN (NEW.owner_id IS NULL AND OLD.owner_id IS NOT NULL AND NEW.state = 'assigned')
  EXECUTE FUNCTION public.staff_case_owner_gone();

-- ------------------------------------------------------------ 4. the letters, the typed addresses, the mails
CREATE TABLE public.staff_case_letters (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id           uuid NOT NULL REFERENCES public.staff_cases (id) ON DELETE CASCADE,
  seq               bigint NOT NULL CHECK (seq >= 1),
  author            text NOT NULL CHECK (author IN ('person', 'staff', 'assistant', 'system')),
  author_id         uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  internal          boolean NOT NULL DEFAULT false,
  body              text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
  client_id         uuid NOT NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_case_letters_seq_once UNIQUE (case_id, seq),
  CONSTRAINT staff_case_letters_client_once UNIQUE (case_id, client_id),
  CONSTRAINT staff_case_letters_internal_check CHECK (NOT internal OR author <> 'person')
);
COMMENT ON TABLE public.staff_case_letters IS
  'cursor-stage3-x2 (DEC-683): the letters of a case, numbered in it; an internal one is staff''s own note, never answered to its person. Written by case_letter_write alone (CF-CASE-1). Service role only.';
CREATE INDEX staff_case_letters_author_idx ON public.staff_case_letters (author_id);
REVOKE ALL ON public.staff_case_letters FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.staff_case_letters TO service_role;
ALTER TABLE public.staff_case_letters ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_case_letters_deny_select ON public.staff_case_letters FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY staff_case_letters_deny_insert ON public.staff_case_letters FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY staff_case_letters_deny_update ON public.staff_case_letters FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY staff_case_letters_deny_delete ON public.staff_case_letters FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER staff_case_letters_updated_at BEFORE UPDATE ON public.staff_case_letters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.staff_case_addresses (
  case_id           uuid PRIMARY KEY REFERENCES public.staff_cases (id) ON DELETE CASCADE,
  email             text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 254 AND email = lower(email) AND email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  confirmed_at      timestamptz NULL,
  -- a staff member who vouched; null when the person's own link confirmed it
  confirmed_by      uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  confirmed_note    text NULL CHECK (char_length(confirmed_note) BETWEEN 1 AND 280),
  -- the one-time link's hash and its end; null once used
  token_hash        text NULL UNIQUE CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  token_ends_at     timestamptz NULL,
  mailed_at         timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_case_addresses_token_check CHECK ((token_hash IS NULL) = (token_ends_at IS NULL))
);
COMMENT ON TABLE public.staff_case_addresses IS
  'cursor-stage3-x2 (DEC-463): the address a signed-out person typed, removed with its case; nothing but the one fixed confirmation is mailed to it before it confirms. Service role only.';
CREATE INDEX staff_case_addresses_email_idx ON public.staff_case_addresses (email);
CREATE INDEX staff_case_addresses_confirmed_by_idx ON public.staff_case_addresses (confirmed_by);
REVOKE ALL ON public.staff_case_addresses FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.staff_case_addresses TO service_role;
ALTER TABLE public.staff_case_addresses ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_case_addresses_deny_select ON public.staff_case_addresses FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY staff_case_addresses_deny_insert ON public.staff_case_addresses FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY staff_case_addresses_deny_update ON public.staff_case_addresses FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY staff_case_addresses_deny_delete ON public.staff_case_addresses FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER staff_case_addresses_updated_at BEFORE UPDATE ON public.staff_case_addresses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.staff_case_mails (
  letter_id         uuid PRIMARY KEY REFERENCES public.staff_case_letters (id) ON DELETE CASCADE,
  state             text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'claimed', 'sent', 'failed')),
  tries             smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  lease_until       timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_case_mails_lease_check CHECK ((state = 'claimed') = (lease_until IS NOT NULL))
);
COMMENT ON TABLE public.staff_case_mails IS
  'cursor-stage3-x2 (contract 5): a staff reply on its way to a confirmed typed address: claimed by the minute job, three tries, then failed and shown to staff. Service role only.';
CREATE INDEX staff_case_mails_waiting_idx ON public.staff_case_mails (created_at) WHERE state IN ('queued', 'claimed');
REVOKE ALL ON public.staff_case_mails FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.staff_case_mails TO service_role;
ALTER TABLE public.staff_case_mails ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_case_mails_deny_select ON public.staff_case_mails FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY staff_case_mails_deny_insert ON public.staff_case_mails FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY staff_case_mails_deny_update ON public.staff_case_mails FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY staff_case_mails_deny_delete ON public.staff_case_mails FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER staff_case_mails_updated_at BEFORE UPDATE ON public.staff_case_mails
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 5. the cores
CREATE FUNCTION public.staff_desk_resource(p_desk text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $resource$
  -- a desk that does not exist is judged as the first one: the caller learns nothing from asking
  SELECT coalesce((SELECT d.resource FROM public.staff_desks d WHERE d.desk = p_desk),
                  (SELECT d.resource FROM public.staff_desks d ORDER BY d.sort LIMIT 1))
$resource$;
COMMENT ON FUNCTION public.staff_desk_resource(text) IS
  'cursor-stage3-x2: the resource whose view and work a desk''s doors ask: the one place a case''s door reads its permission''s resource from.';
REVOKE ALL ON FUNCTION public.staff_desk_resource(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_desk_resource(text) TO service_role;

CREATE FUNCTION public.case_text(p_text text, p_max integer, p_lines boolean)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $text$
  -- the text without the space around it; NULL when it is empty, too long or holds a control character (a letter may hold lines)
  SELECT CASE WHEN char_length(t.v) BETWEEN 1 AND p_max
                AND CASE WHEN p_lines THEN translate(t.v, chr(9) || chr(10) || chr(13), '') ELSE t.v END !~ '[[:cntrl:]]'
              THEN t.v END
    FROM (SELECT regexp_replace(p_text, '^[[:space:]]+|[[:space:]]+$', '', 'g') AS v) t
$text$;
COMMENT ON FUNCTION public.case_text(text, integer, boolean) IS
  'cursor-stage3-x2: a typed text of a case, trimmed, or NULL when it is none.';
REVOKE ALL ON FUNCTION public.case_text(text, integer, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_text(text, integer, boolean) TO service_role;

CREATE FUNCTION public.case_due(p_kind text, p_at timestamptz)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $due$
  SELECT p_at + make_interval(days => d.value::integer)
    FROM public.staff_case_kinds k JOIN public.screening_dials d ON d.dial = k.due_dial AND d.country_code IS NULL
   WHERE k.kind = p_kind
$due$;
COMMENT ON FUNCTION public.case_due(text, timestamp with time zone) IS
  'cursor-stage3-x2: when a case of this kind is due, by its kind''s dial.';
REVOKE ALL ON FUNCTION public.case_due(text, timestamp with time zone) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_due(text, timestamp with time zone) TO service_role;

CREATE FUNCTION public.staff_case_born()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $born$
BEGIN
  SELECT k.desk INTO NEW.desk FROM public.staff_case_kinds k WHERE k.kind = NEW.kind;
  NEW.due_at := coalesce(NEW.due_at, public.case_due(NEW.kind, NEW.created_at));
  RETURN NEW;
END
$born$;
COMMENT ON FUNCTION public.staff_case_born() IS
  'cursor-stage3-x2: a case is born at its kind''s desk with its kind''s due time, whichever function writes it.';
REVOKE ALL ON FUNCTION public.staff_case_born() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER staff_cases_born BEFORE INSERT ON public.staff_cases
  FOR EACH ROW EXECUTE FUNCTION public.staff_case_born();
CREATE FUNCTION public.staff_case_alert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $alert$
BEGIN
  PERFORM public.notify_emit(d.alert_event, NULL, NEW.home_country_code, 'case:' || NEW.id::text || ':' || NEW.last_seq::text,
                             jsonb_build_object('case', NEW.id::text))
     FROM public.staff_desks d WHERE d.desk = NEW.desk;
  RETURN NULL;
END
$alert$;
COMMENT ON FUNCTION public.staff_case_alert() IS
  'cursor-stage3-x2 (contract 10): a case that comes to stand for a desk''s staff tells them once; no letter''s text travels.';
REVOKE ALL ON FUNCTION public.staff_case_alert() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER staff_cases_alert AFTER INSERT ON public.staff_cases
  FOR EACH ROW WHEN (NEW.state IN ('new', 'open')) EXECUTE FUNCTION public.staff_case_alert();
CREATE TRIGGER staff_cases_alert_again AFTER UPDATE OF state ON public.staff_cases
  FOR EACH ROW WHEN (NEW.state IN ('new', 'open') AND OLD.state IN ('review', 'closed', 'waiting', 'answered')) EXECUTE FUNCTION public.staff_case_alert();

CREATE FUNCTION public.case_letter_write(p_case uuid, p_author text, p_author_id uuid, p_internal boolean, p_body text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $letter$
DECLARE
  v_case public.staff_cases%ROWTYPE;
  v_have public.staff_case_letters%ROWTYPE;
  v_id   uuid;
BEGIN
  -- the case's row is held first: two letters of one case never take one number
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case FOR UPDATE;
  IF NOT FOUND OR p_client IS NULL THEN
    RAISE EXCEPTION 'case_letter_write: a letter names its case and the client''s id';
  END IF;
  SELECT l.* INTO v_have FROM public.staff_case_letters l WHERE l.case_id = p_case AND l.client_id = p_client;
  IF FOUND THEN
    -- the id is one send's: another writer's letter, or a note, is no retry of this one
    IF v_have.author <> p_author OR v_have.author_id IS DISTINCT FROM p_author_id OR v_have.internal <> p_internal THEN
      PERFORM public.door_refuse('badValue', 'client');
    END IF;
    RETURN jsonb_build_object('letter', v_have.id, 'seq', v_have.seq, 'again', true);
  END IF;
  UPDATE public.staff_cases c
     SET last_seq = c.last_seq + 1,
         last_letter_at = CASE WHEN p_internal THEN c.last_letter_at ELSE clock_timestamp() END,
         -- the person has seen what they wrote themselves
         person_seen_seq = CASE WHEN p_author = 'person' THEN c.last_seq + 1 ELSE c.person_seen_seq END
   WHERE c.id = p_case
  RETURNING c.* INTO v_case;
  INSERT INTO public.staff_case_letters (case_id, seq, author, author_id, internal, body, client_id, home_country_code)
  VALUES (p_case, v_case.last_seq, p_author, p_author_id, p_internal, p_body, p_client, v_case.home_country_code)
  RETURNING id INTO v_id;
  RETURN jsonb_build_object('letter', v_id, 'seq', v_case.last_seq, 'again', false);
END
$letter$;
COMMENT ON FUNCTION public.case_letter_write(uuid, text, uuid, boolean, text, uuid) IS
  'cursor-stage3-x2 (contract 4): the one writer of a case''s letters (CF-CASE-1); a retry with the client''s own id answers the letter that stands.';
REVOKE ALL ON FUNCTION public.case_letter_write(uuid, text, uuid, boolean, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_letter_write(uuid, text, uuid, boolean, text, uuid) TO service_role;

CREATE FUNCTION public.case_move(p_case uuid, p_state text, p_owner uuid, p_act text, p_note text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $move$
DECLARE
  v_old public.staff_cases%ROWTYPE;
BEGIN
  SELECT c.* INTO v_old FROM public.staff_cases c WHERE c.id = p_case FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'case_move: no such case';
  END IF;
  UPDATE public.staff_cases c
     SET state = p_state,
         owner_id = p_owner,
         -- a case that turns back to its staff has a new due time
         due_at = CASE WHEN p_state IN ('new', 'assigned') AND v_old.state IN ('waiting', 'answered', 'closed') THEN public.case_due(c.kind, now()) ELSE c.due_at END,
         closed_at = CASE WHEN p_state = 'closed' THEN now() END,
         closed_by = CASE WHEN p_state = 'closed' THEN auth.uid() END,
         closed_note = CASE WHEN p_state = 'closed' THEN p_note END
   WHERE c.id = p_case;
  PERFORM public.log_audit(p_act, 'staff_cases', p_case::text, jsonb_strip_nulls(jsonb_build_object(
    'old', jsonb_build_object('state', v_old.state, 'owner', v_old.owner_id),
    'new', jsonb_build_object('state', p_state, 'owner', p_owner))));
END
$move$;
COMMENT ON FUNCTION public.case_move(uuid, text, uuid, text, text) IS
  'cursor-stage3-x2 (contract 4): the one mover of a case at the support, privacy and legal desks: its state, owner, due time and closing, with the audit row.';
REVOKE ALL ON FUNCTION public.case_move(uuid, text, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_move(uuid, text, uuid, text, text) TO service_role;

CREATE FUNCTION public.case_start(p_kind text, p_person uuid, p_subject text, p_text text, p_client uuid, p_facts jsonb, p_language text)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $start$
DECLARE
  v_id uuid;
BEGIN
  -- a retry with the client's own id answers the case that stands, a signed-out person's too
  SELECT c.id INTO v_id FROM public.staff_cases c WHERE c.client_id = p_client AND c.person_id IS NOT DISTINCT FROM p_person;
  IF FOUND THEN
    RETURN v_id;
  END IF;
  INSERT INTO public.staff_cases (kind, person_id, subject, state, facts, client_id, language, home_country_code)
  VALUES (p_kind, p_person, p_subject, 'new', p_facts, p_client, p_language,
          (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = p_person))
  ON CONFLICT DO NOTHING
  RETURNING id INTO v_id;
  IF v_id IS NULL THEN
    -- the same send, committed a moment earlier by another connection
    SELECT c.id INTO STRICT v_id FROM public.staff_cases c WHERE c.client_id = p_client AND c.person_id IS NOT DISTINCT FROM p_person;
    RETURN v_id;
  END IF;
  PERFORM public.case_letter_write(v_id, 'person', p_person, false, p_text, p_client);
  PERFORM public.log_audit('case.open', 'staff_cases', v_id::text, jsonb_build_object('kind', p_kind));
  RETURN v_id;
END
$start$;
COMMENT ON FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text) IS
  'cursor-stage3-x2 (contract 4): the one opener of a case with letters: the case, its first letter, its audit row; its desk''s staff are told by the case''s own trigger.';
REVOKE ALL ON FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text) TO service_role;

CREATE FUNCTION public.staff_holders(p_resource text, p_action text, p_country character)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $holders$
  SELECT DISTINCT ur.user_id
    FROM public.user_roles ur
   WHERE ur.role_id IN (
           SELECT r.id FROM public.roles r
            WHERE r.name = 'super_admin'
               OR EXISTS (SELECT 1 FROM public.role_permissions rp
                            JOIN public.permissions p ON p.id = rp.permission_id
                            JOIN public.resources res ON res.id = p.resource_id
                           WHERE rp.role_id IN (SELECT public.get_role_hierarchy(r.id)) AND res.name = p_resource AND p.action = p_action))
     AND EXISTS (SELECT 1 FROM public.has_permission_scoped_core(ur.user_id, p_resource, p_action, NULL::character, 'filter') s
                  WHERE s.allowed AND (s.countries IS NULL OR p_country = ANY (s.countries)))
$holders$;
COMMENT ON FUNCTION public.staff_holders(text, text, character) IS
  'cursor-stage3-x2: who holds a permission over a country (NULL: over every country), in the form notify_emit tells a staff event by.';
REVOKE ALL ON FUNCTION public.staff_holders(text, text, character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.staff_holders(text, text, character) TO service_role;


-- ------------------------------------------------------------ 6. the statuses of this set's refusals
CREATE OR REPLACE FUNCTION public.door_refusal_status(p_code text)
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path = public
AS $fn$
  SELECT CASE p_code
           WHEN 'notSignedIn' THEN '401'
           WHEN 'permissionDenied' THEN '403'
           WHEN 'accountDeactivated' THEN '403'
           WHEN 'stepUpRequired' THEN '428'
           WHEN 'rateLimited' THEN '429'
           WHEN 'attributeNotFound' THEN '404'
           WHEN 'caseNotFound' THEN '404'
           WHEN 'codeUnknown' THEN '404'
           WHEN 'memberNotFound' THEN '404'
           WHEN 'messageNotFound' THEN '404'
           WHEN 'phraseNotFound' THEN '404'
           WHEN 'shopNotFound' THEN '404'
           WHEN 'categoryNotFound' THEN '404'
           WHEN 'changeGone' THEN '404'
           WHEN 'listingNotAvailable' THEN '404'
           WHEN 'listingNotFound' THEN '404'
           WHEN 'locationMissing' THEN '404'
           WHEN 'noActiveSession' THEN '404'
           WHEN 'noProfile' THEN '404'
           WHEN 'notYourListing' THEN '404'
           WHEN 'notYours' THEN '404'
           WHEN 'overrideNotFound' THEN '404'
           WHEN 'ownerDeleted' THEN '404'
           WHEN 'parentMissing' THEN '404'
           WHEN 'photoGone' THEN '404'
           WHEN 'photoNotFound' THEN '404'
           WHEN 'priceNotFound' THEN '404'
           WHEN 'reviewGone' THEN '404'
           WHEN 'unknownAttribute' THEN '404'
           WHEN 'unknownBatch' THEN '404'
           WHEN 'unknownCategory' THEN '404'
           WHEN 'unknownCountry' THEN '404'
           WHEN 'unknownEntity' THEN '404'
           WHEN 'unknownFeature' THEN '404'
           WHEN 'unknownKey' THEN '404'
           WHEN 'unknownPackage' THEN '404'
           WHEN 'unknownPermission' THEN '404'
           WHEN 'unknownPointer' THEN '404'
           WHEN 'unknownRole' THEN '404'
           WHEN 'unknownTranslation' THEN '404'
           WHEN 'unknownUser' THEN '404'
           WHEN 'unknownVersion' THEN '404'
           WHEN 'alreadyActive' THEN '409'
           WHEN 'addressUnconfirmed' THEN '409'
           WHEN 'caseClosed' THEN '409'
           WHEN 'caseTaken' THEN '409'
           WHEN 'notReady' THEN '409'
           WHEN 'ownerStays' THEN '409'
           WHEN 'severeStays' THEN '409'
           WHEN 'shopExists' THEN '409'
           WHEN 'alreadyLinked' THEN '409'
           WHEN 'alreadyReported' THEN '409'
           WHEN 'batchAlreadyUndone' THEN '409'
           WHEN 'categoryInactive' THEN '409'
           WHEN 'draftNotEdited' THEN '409'
           WHEN 'illegalTransition' THEN '409'
           WHEN 'importRunning' THEN '409'
           WHEN 'inReview' THEN '409'
           WHEN 'languagePublished' THEN '409'
           WHEN 'listingChanged' THEN '409'
           WHEN 'listingNotEditable' THEN '409'
           WHEN 'listingRemoved' THEN '409'
           WHEN 'notADraft' THEN '409'
           WHEN 'notCopied' THEN '409'
           WHEN 'notDraft' THEN '409'
           WHEN 'notInForce' THEN '409'
           WHEN 'notLive' THEN '409'
           WHEN 'notPaused' THEN '409'
           WHEN 'notPublished' THEN '409'
           WHEN 'nothingToUndo' THEN '409'
           WHEN 'parentInactive' THEN '409'
           WHEN 'photoRemovalFinal' THEN '409'
           WHEN 'photosSoonNotEditable' THEN '409'
           WHEN 'pinNotEditable' THEN '409'
           WHEN 'priceEnded' THEN '409'
           WHEN 'renewFirst' THEN '409'
           WHEN 'seasonEnded' THEN '409'
           WHEN 'sessionActive' THEN '409'
           WHEN 'noRate' THEN '409'
           ELSE '400'
         END
$fn$;

-- ------------------------------------------------------------ 7. the member's doors
CREATE FUNCTION public.case_open(p_kind text, p_subject text, p_text text, p_client uuid, p_facts jsonb DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $open$
DECLARE
  v_ctx     public.door_ctx;
  v_subject text := public.case_text(p_subject, 120, false);
  v_text    text := public.case_text(p_text, 4000, true);
  v_place   text;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'case_open');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_kind IS NULL OR NOT EXISTS (SELECT 1 FROM public.staff_case_kinds k WHERE k.kind = p_kind AND k.member_opens) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF v_subject IS NULL THEN PERFORM public.door_refuse('badValue', 'subject'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  -- a place request carries the country and the place's name as typed, and nothing else; no other kind carries facts
  IF p_kind = 'place' THEN
    v_place := CASE WHEN jsonb_typeof(p_facts -> 'place') = 'string' THEN public.case_text(p_facts ->> 'place', 120, false) END;
    IF p_facts IS NULL OR jsonb_typeof(p_facts) <> 'object' OR (p_facts - 'country' - 'place') <> '{}'::jsonb OR v_place IS NULL
       OR NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = p_facts ->> 'country') THEN
      PERFORM public.door_refuse('badValue', 'facts');
    END IF;
  ELSIF p_facts IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'facts');
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', public.case_start(
    p_kind, v_ctx.uid, v_subject, v_text, p_client,
    CASE WHEN p_kind = 'place' THEN jsonb_build_object('country', p_facts ->> 'country', 'place', v_place) END, NULL));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_open', 'case_open', SQLERRM);
END
$open$;
COMMENT ON FUNCTION public.case_open(text, text, text, uuid, jsonb) IS
  'cursor-stage3-x2 (contract 4): a signed-in person''s case with a desk: help, privacy or a place request.';
REVOKE ALL ON FUNCTION public.case_open(text, text, text, uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_open(text, text, text, uuid, jsonb) TO authenticated, service_role;

CREATE FUNCTION public.case_reply(p_case uuid, p_text text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $reply$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_text text := public.case_text(p_text, 4000, true);
  v_new  uuid;
  v_out  jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'case_reply');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c JOIN public.staff_desks d ON d.desk = c.desk AND d.has_letters
   WHERE c.id = p_case AND c.person_id = v_ctx.uid FOR UPDATE OF c;
  IF NOT FOUND THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  -- past the reopening days the letter opens a new case of the same kind and subject
  IF v_case.state = 'closed' AND v_case.closed_at < now() - make_interval(days => (
       SELECT d.value::integer FROM public.screening_dials d WHERE d.dial = 'case_reopen_days' AND d.country_code IS NULL))
     AND NOT EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = v_case.id AND l.client_id = p_client) THEN
    v_new := public.case_start(v_case.kind, v_ctx.uid, v_case.subject, v_text, p_client, v_case.facts, v_case.language);
    RETURN jsonb_build_object('ok', true, 'case', v_new, 'seq', 1, 'opened', true);
  END IF;
  v_out := public.case_letter_write(v_case.id, 'person', v_ctx.uid, false, v_text, p_client);
  IF NOT (v_out ->> 'again')::boolean THEN
    IF v_case.state = 'closed' THEN
      PERFORM public.case_move(v_case.id, 'new', NULL, 'case.reopen');
    ELSIF v_case.state IN ('waiting', 'answered') THEN
      PERFORM public.case_move(v_case.id, CASE WHEN v_case.owner_id IS NULL THEN 'new' ELSE 'assigned' END, v_case.owner_id, 'case.reply');
    ELSE
      PERFORM public.log_audit('case.letter', 'staff_cases', v_case.id::text, jsonb_build_object('seq', (v_out ->> 'seq')::bigint));
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case.id, 'seq', (v_out ->> 'seq')::bigint, 'opened', false);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_reply', 'case_reply', SQLERRM);
END
$reply$;
COMMENT ON FUNCTION public.case_reply(uuid, text, uuid) IS
  'cursor-stage3-x2 (contract 4): the person writes again on their own case; a closed one reopens within case_reopen_days, else the letter opens a new case.';
REVOKE ALL ON FUNCTION public.case_reply(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_reply(uuid, text, uuid) TO authenticated, service_role;

CREATE FUNCTION public.case_seen(p_case uuid, p_seq bigint)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $seen$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'conversation_mark');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_seq IS NULL OR p_seq < 0 THEN PERFORM public.door_refuse('badValue', 'seq'); END IF;
  UPDATE public.staff_cases c SET person_seen_seq = greatest(c.person_seen_seq, least(p_seq, c.last_seq))
   WHERE c.id = p_case AND c.person_id = v_ctx.uid AND c.subject IS NOT NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_seen', 'conversation_mark', SQLERRM);
END
$seen$;
COMMENT ON FUNCTION public.case_seen(uuid, bigint) IS
  'cursor-stage3-x2: the person has read their case up to this letter, in the form of conversation_seen: a reader moves no mark.';
REVOKE ALL ON FUNCTION public.case_seen(uuid, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_seen(uuid, bigint) TO authenticated, service_role;

CREATE FUNCTION public.my_cases(p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $mine$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  WITH page AS (
    SELECT c.*, row_number() OVER (ORDER BY c.last_letter_at DESC, c.id DESC) AS rn
      FROM public.staff_cases c
     WHERE c.person_id = v_ctx.uid AND c.subject IS NOT NULL
       AND (p_before IS NULL OR (c.last_letter_at, c.id) < (p_before, p_before_id))
     ORDER BY c.last_letter_at DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.kind, 'subject', g.subject, 'state', g.state, 'at', g.created_at, 'last_letter_at', g.last_letter_at,
             'unread', (SELECT count(*) FROM public.staff_case_letters l
                         WHERE l.case_id = g.id AND NOT l.internal AND l.author <> 'person' AND l.seq > g.person_seen_seq)) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$mine$;
COMMENT ON FUNCTION public.my_cases(timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 4): the caller''s own cases, newest letter first; never an owner, a note or a summary.';
REVOKE ALL ON FUNCTION public.my_cases(timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_cases(timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.my_case(p_case uuid, p_after bigint DEFAULT 0, p_limit integer DEFAULT 50)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $mycase$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_out  jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_after IS NULL OR p_after < 0 OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 100 THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.person_id = v_ctx.uid AND c.subject IS NOT NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  WITH page AS (
    SELECT l.seq, l.author, l.body, l.created_at, row_number() OVER (ORDER BY l.seq) AS rn
      FROM public.staff_case_letters l
     WHERE l.case_id = v_case.id AND NOT l.internal AND l.seq > p_after ORDER BY l.seq LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'id', v_case.id, 'kind', v_case.kind, 'subject', v_case.subject, 'state', v_case.state, 'at', v_case.created_at,
           'facts', v_case.facts, 'seen', v_case.person_seen_seq,
           'letters', coalesce(jsonb_agg(jsonb_build_object('seq', g.seq, 'author', g.author, 'text', g.body, 'at', g.created_at) ORDER BY g.seq)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$mycase$;
COMMENT ON FUNCTION public.my_case(uuid, bigint, integer) IS
  'cursor-stage3-x2 (contract 4): one of the caller''s own cases with its letters, internal notes never among them (CF-CASE-2).';
REVOKE ALL ON FUNCTION public.my_case(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_case(uuid, bigint, integer) TO authenticated, service_role;


-- ------------------------------------------------------------ 8. the staff's readers: each asks the resource of the desk
CREATE FUNCTION public.admin_cases(p_desk text, p_state text DEFAULT NULL, p_mine boolean DEFAULT false,
                                   p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', public.staff_desk_resource(p_desk), 'view', NULL, NULL, 'filter');
  IF NOT EXISTS (SELECT 1 FROM public.staff_desks d WHERE d.desk = p_desk AND d.has_letters) THEN PERFORM public.door_refuse('badValue', 'desk'); END IF;
  IF p_state IS NOT NULL AND p_state NOT IN ('new', 'assigned', 'waiting', 'answered', 'closed') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF p_mine IS NULL OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  WITH page AS (
    SELECT c.*, row_number() OVER (ORDER BY c.last_letter_at DESC, c.id DESC) AS rn
      FROM public.staff_cases c
     WHERE c.desk = p_desk
       -- no state named: every case that is not closed
       AND CASE WHEN p_state IS NULL THEN c.state <> 'closed' ELSE c.state = p_state END
       AND (NOT p_mine OR c.owner_id = auth.uid())
       AND (v_ctx.countries IS NULL OR c.home_country_code = ANY (v_ctx.countries))
       AND (p_before IS NULL OR (c.last_letter_at, c.id) < (p_before, p_before_id))
     ORDER BY c.last_letter_at DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.kind, 'desk', g.desk, 'state', g.state, 'subject', g.subject, 'country', g.home_country_code,
             'owner', g.owner_id, 'owner_name', o.display_name, 'due_at', g.due_at,
             'unconfirmed', a.case_id IS NOT NULL AND a.confirmed_at IS NULL,
             'urgency', g.urgency, 'language', g.language, 'summary', g.summary, 'at', g.created_at, 'last_letter_at', g.last_letter_at) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g
    LEFT JOIN public.profiles o ON o.user_id = g.owner_id
    LEFT JOIN public.staff_case_addresses a ON a.case_id = g.id;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_cases(text, text, boolean, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 4): a desk''s cases in the caller''s countries, newest letter first.';
REVOKE ALL ON FUNCTION public.admin_cases(text, text, boolean, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cases(text, text, boolean, timestamp with time zone, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_case(p_case uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $one$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL;
  v_ctx := public.door_context('staff-reader', public.staff_desk_resource(v_case.desk), 'view', NULL, v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  RETURN jsonb_build_object(
    'id', v_case.id, 'kind', v_case.kind, 'desk', v_case.desk, 'state', v_case.state, 'subject', v_case.subject, 'country', v_case.home_country_code,
    'owner', v_case.owner_id, 'owner_name', (SELECT o.display_name FROM public.profiles o WHERE o.user_id = v_case.owner_id),
    'due_at', v_case.due_at, 'urgency', v_case.urgency, 'language', v_case.language, 'summary', v_case.summary, 'facts', v_case.facts,
    'at', v_case.created_at, 'last_letter_at', v_case.last_letter_at,
    'closed_at', v_case.closed_at, 'closed_note', v_case.closed_note,
    'closed_by_name', (SELECT o.display_name FROM public.profiles o WHERE o.user_id = v_case.closed_by),
    'person', v_case.person_id, 'person_name', public.seller_public_alias(v_case.person_id),
    -- a signed-out person's typed address, which a staff member who vouches for it must be able to read
    'address', (SELECT jsonb_build_object('email', a.email, 'confirmed_at', a.confirmed_at, 'vouched', a.confirmed_by IS NOT NULL)
                  FROM public.staff_case_addresses a WHERE a.case_id = v_case.id),
    'unconfirmed', EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = v_case.id AND a.confirmed_at IS NULL),
    -- the newest two hundred, in their order
    'letters', coalesce((
      SELECT jsonb_agg(jsonb_build_object('seq', l.seq, 'author', l.author, 'author_name', w.display_name, 'internal', l.internal, 'text', l.body,
                                          'at', l.created_at, 'mail', m.state) ORDER BY l.seq)
        FROM (SELECT x.* FROM public.staff_case_letters x WHERE x.case_id = v_case.id ORDER BY x.seq DESC LIMIT 200) l
        LEFT JOIN public.profiles w ON w.user_id = l.author_id AND l.author = 'staff'
        LEFT JOIN public.staff_case_mails m ON m.letter_id = l.id), '[]'::jsonb));
END
$one$;
COMMENT ON FUNCTION public.admin_case(uuid) IS
  'cursor-stage3-x2 (contract 4): one case of a desk with its person''s public name and its letters, notes included.';
REVOKE ALL ON FUNCTION public.admin_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case(uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_case_counts()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $counts$
DECLARE
  v_ctx  public.door_ctx;
  v_desk public.staff_desks%ROWTYPE;
  v_may  record;
  v_out  jsonb := '[]'::jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'admin_panel', 'access', NULL, NULL, 'filter');
  -- each desk the caller may see, in the caller's countries of that desk's own permission; no case's words
  FOR v_desk IN SELECT * FROM public.staff_desks ORDER BY sort LOOP
    SELECT s.allowed, s.countries INTO v_may FROM public.has_permission_scoped_core(v_ctx.uid, v_desk.resource, 'view', NULL, 'filter') s;
    IF NOT coalesce(v_may.allowed, false) OR NOT public.staff_session_holds(v_ctx.uid, v_desk.resource, 'view') THEN CONTINUE; END IF;
    v_out := v_out || (
      SELECT jsonb_build_object('desk', v_desk.desk, 'open', count(*),
                                'due_today', count(*) FILTER (WHERE c.due_at >= now() AND c.due_at < now() + interval '1 day'),
                                'overdue', count(*) FILTER (WHERE c.due_at < now()))
        FROM public.staff_cases c
       WHERE c.desk = v_desk.desk AND c.state IN ('new', 'assigned', 'open')
         AND (v_may.countries IS NULL OR c.home_country_code = ANY (v_may.countries)));
  END LOOP;
  RETURN v_out;
END
$counts$;
COMMENT ON FUNCTION public.admin_case_counts() IS
  'cursor-stage3-x2 (contract 4): for each desk the caller may see: how many cases wait for its staff, how many are due within a day and how many are overdue.';
REVOKE ALL ON FUNCTION public.admin_case_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_counts() TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_staff(p_desk text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $deskstaff$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff-reader', public.staff_desk_resource(p_desk), 'view', NULL, NULL, 'filter');
  IF NOT EXISTS (SELECT 1 FROM public.staff_desks d WHERE d.desk = p_desk AND d.has_letters) THEN PERFORM public.door_refuse('badValue', 'desk'); END IF;
  -- who may work the desk in at least one country the caller sees
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('id', pr.user_id, 'name', pr.display_name) ORDER BY pr.display_name, pr.user_id)
      FROM public.profiles pr
     WHERE pr.user_id IN (
       SELECT h FROM unnest(coalesce(v_ctx.countries, ARRAY[NULL]::character(2)[])) k, public.staff_holders(public.staff_desk_resource(p_desk), 'work', k) h
       UNION
       -- a caller of every country also hands to staff of one country
       SELECT ur.user_id FROM public.user_roles ur, public.has_permission_scoped_core(ur.user_id, public.staff_desk_resource(p_desk), 'work', NULL, 'filter') s
        WHERE v_ctx.countries IS NULL AND ur.scope_type = 'country' AND s.allowed)), '[]'::jsonb);
END
$deskstaff$;
COMMENT ON FUNCTION public.admin_desk_staff(text) IS
  'cursor-stage3-x2 (contract 4): the id and name of each person who may work a desk, for the assign control.';
REVOKE ALL ON FUNCTION public.admin_desk_staff(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_staff(text) TO authenticated, service_role;


-- ------------------------------------------------------------ 9. the staff's doors
CREATE FUNCTION public.admin_case_take(p_case uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $take$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
  IF v_case.owner_id = v_ctx.uid THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- another person's case is handed over (admin_case_assign), never taken from under them
  IF v_case.owner_id IS NOT NULL THEN PERFORM public.door_refuse('caseTaken'); END IF;
  PERFORM public.case_move(v_case.id, CASE WHEN v_case.state = 'new' THEN 'assigned' ELSE v_case.state END, v_ctx.uid, 'case.take');
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_take', 'staff_moderation', SQLERRM);
END
$take$;
COMMENT ON FUNCTION public.admin_case_take(uuid) IS
  'cursor-stage3-x2 (contract 4): the caller becomes the case''s owner.';
REVOKE ALL ON FUNCTION public.admin_case_take(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_take(uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_case_assign(p_case uuid, p_staff uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $assign$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF p_staff IS NULL THEN PERFORM public.door_refuse('badValue', 'staff'); END IF;
  IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
  -- only to a person who may work this desk in the case's own country
  IF NOT EXISTS (SELECT 1 FROM public.staff_holders(public.staff_desk_resource(v_case.desk), 'work', v_case.home_country_code) h WHERE h = p_staff) THEN
    PERFORM public.door_refuse('permissionDenied', 'staff');
  END IF;
  IF v_case.owner_id = p_staff THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  PERFORM public.case_move(v_case.id, CASE WHEN v_case.state = 'new' THEN 'assigned' ELSE v_case.state END, p_staff, 'case.assign');
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_assign', 'staff_moderation', SQLERRM);
END
$assign$;
COMMENT ON FUNCTION public.admin_case_assign(uuid, uuid) IS
  'cursor-stage3-x2 (contract 4): the case is handed to a person who may work its desk.';
REVOKE ALL ON FUNCTION public.admin_case_assign(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_assign(uuid, uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_case_reply(p_case uuid, p_text text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $answer$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_text text := public.case_text(p_text, 4000, true);
  v_out  jsonb;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  -- a retry of a reply that stands answers it, whatever happened to the case since
  IF NOT EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = v_case.id AND l.client_id = p_client) THEN
    IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
    IF v_case.person_id IS NULL AND NOT EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = v_case.id AND a.confirmed_at IS NOT NULL) THEN
      PERFORM public.door_refuse('addressUnconfirmed');
    END IF;
  END IF;
  v_out := public.case_letter_write(v_case.id, 'staff', v_ctx.uid, false, v_text, p_client);
  IF NOT (v_out ->> 'again')::boolean THEN
    -- a case nobody owns is the replier's
    PERFORM public.case_move(v_case.id, 'answered', coalesce(v_case.owner_id, v_ctx.uid), 'case.answer');
    IF v_case.person_id IS NOT NULL THEN
      PERFORM public.notify_emit('cases.answered', v_case.person_id, NULL, 'case:' || v_case.id::text || ':' || (v_out ->> 'seq'),
                                 jsonb_build_object('case', v_case.id::text));
    ELSE
      INSERT INTO public.staff_case_mails (letter_id, home_country_code) VALUES ((v_out ->> 'letter')::uuid, v_case.home_country_code);
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'seq', (v_out ->> 'seq')::bigint);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_reply', 'staff_moderation', SQLERRM);
END
$answer$;
COMMENT ON FUNCTION public.admin_case_reply(uuid, text, uuid) IS
  'cursor-stage3-x2 (contracts 4 and 5): a staff reply: the person is told by a notice, or a signed-out person''s confirmed address is mailed by the minute job.';
REVOKE ALL ON FUNCTION public.admin_case_reply(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_reply(uuid, text, uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_case_note(p_case uuid, p_text text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $note$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_text text := public.case_text(p_text, 4000, true);
  v_out  jsonb;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  v_out := public.case_letter_write(v_case.id, 'staff', v_ctx.uid, true, v_text, p_client);
  IF NOT (v_out ->> 'again')::boolean THEN
    PERFORM public.log_audit('case.note', 'staff_cases', v_case.id::text, jsonb_build_object('seq', (v_out ->> 'seq')::bigint));
  END IF;
  RETURN jsonb_build_object('ok', true, 'seq', (v_out ->> 'seq')::bigint);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_note', 'staff_moderation', SQLERRM);
END
$note$;
COMMENT ON FUNCTION public.admin_case_note(uuid, text, uuid) IS
  'cursor-stage3-x2 (contract 4): a note among staff: it tells nobody and moves nothing.';
REVOKE ALL ON FUNCTION public.admin_case_note(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_note(uuid, text, uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_case_state(p_case uuid, p_state text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $state$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_note text := public.case_text(p_note, 280, true);
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF p_state IS NULL OR p_state NOT IN ('waiting', 'closed') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF v_case.state = p_state THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
  IF v_note IS NULL AND (p_state = 'closed' OR p_note IS NOT NULL) THEN PERFORM public.door_refuse('badValue', 'note'); END IF;
  PERFORM public.case_move(v_case.id, p_state, v_case.owner_id, 'case.state', v_note);
  -- the note stays with the case as staff's own letter, whatever the case does next
  IF v_note IS NOT NULL THEN PERFORM public.case_letter_write(v_case.id, 'staff', v_ctx.uid, true, v_note, gen_random_uuid()); END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_state', 'staff_moderation', SQLERRM);
END
$state$;
COMMENT ON FUNCTION public.admin_case_state(uuid, text, text) IS
  'cursor-stage3-x2 (contract 4): the case waits on its person, or closes with a note.';
REVOKE ALL ON FUNCTION public.admin_case_state(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_state(uuid, text, text) TO authenticated, service_role;

CREATE FUNCTION public.admin_case_confirm_address(p_case uuid, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $vouch$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_addr public.staff_case_addresses%ROWTYPE;
  v_note text := public.case_text(p_note, 280, true);
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.subject IS NOT NULL FOR UPDATE;
  v_ctx := public.door_context('staff', public.staff_desk_resource(v_case.desk), 'work', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF v_note IS NULL THEN PERFORM public.door_refuse('badValue', 'note'); END IF;
  SELECT a.* INTO v_addr FROM public.staff_case_addresses a WHERE a.case_id = v_case.id FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'address'); END IF;
  IF v_addr.confirmed_at IS NOT NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.staff_case_addresses
     SET confirmed_at = now(), confirmed_by = v_ctx.uid, confirmed_note = v_note, token_hash = NULL, token_ends_at = NULL
   WHERE case_id = v_case.id;
  -- a link already mailed to this address goes on for the address's other cases
  UPDATE public.staff_case_addresses o SET token_hash = v_addr.token_hash, token_ends_at = v_addr.token_ends_at, mailed_at = v_addr.mailed_at
   WHERE v_addr.token_hash IS NOT NULL
     AND o.case_id = (SELECT x.case_id FROM public.staff_case_addresses x WHERE x.email = v_addr.email AND x.confirmed_at IS NULL ORDER BY x.created_at, x.case_id LIMIT 1);
  -- the address itself stays out of the audit trail: it goes with its case
  PERFORM public.log_audit('case.address_confirm', 'staff_cases', v_case.id::text, jsonb_build_object('note', v_note));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_case_confirm_address', 'staff_moderation', SQLERRM);
END
$vouch$;
COMMENT ON FUNCTION public.admin_case_confirm_address(uuid, text) IS
  'cursor-stage3-x2 (contract 5): a staff member vouches for a typed address, with a note.';
REVOKE ALL ON FUNCTION public.admin_case_confirm_address(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case_confirm_address(uuid, text) TO authenticated, service_role;


-- ------------------------------------------------------------ 10. the contact route's own functions, the mails, the prune: the service role alone
CREATE FUNCTION public.case_contact_open(p_person uuid, p_email text, p_subject text, p_text text, p_language text, p_token_hash text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $contact$
DECLARE
  v_subject text := public.case_text(p_subject, 120, false);
  v_text    text := public.case_text(p_text, 4000, true);
  v_email   text := lower(btrim(p_email));
  v_hours   integer;
  v_mail    boolean;
  v_id      uuid;
BEGIN
  IF v_subject IS NULL OR v_text IS NULL OR p_client IS NULL
     OR (p_person IS NULL) = (p_email IS NULL) OR (p_email IS NULL) <> (p_token_hash IS NULL) THEN
    RAISE EXCEPTION 'case_contact_open: a signed-in person, or a typed address with its link';
  END IF;
  IF p_person IS NOT NULL THEN
    RETURN jsonb_build_object('case', public.case_start('contact', p_person, v_subject, v_text, p_client, NULL, p_language), 'mail', false);
  END IF;
  SELECT d.value::integer INTO STRICT v_hours FROM public.screening_dials d WHERE d.dial = 'contact_confirm_hours' AND d.country_code IS NULL;
  -- one confirmation mail for an address while its link lives: the link confirms every case the address opened
  PERFORM pg_advisory_xact_lock(hashtextextended('case_contact:' || v_email, 0));
  v_mail := NOT EXISTS (SELECT 1 FROM public.staff_case_addresses a
                         WHERE a.email = v_email AND a.confirmed_at IS NULL AND a.token_ends_at > now()
                           -- mailed, or on its way now; one whose sender died is sent again
                           AND (a.mailed_at IS NOT NULL OR a.updated_at > now() - interval '10 minutes'));
  v_id := public.case_start('contact', NULL, v_subject, v_text, p_client, NULL, p_language);
  INSERT INTO public.staff_case_addresses (case_id, email, token_hash, token_ends_at)
  VALUES (v_id, v_email, CASE WHEN v_mail THEN p_token_hash END, CASE WHEN v_mail THEN now() + make_interval(hours => v_hours) END)
  -- the same send again: its own row, a fresh link only when none lives
  ON CONFLICT (case_id) DO UPDATE SET token_hash = EXCLUDED.token_hash, token_ends_at = EXCLUDED.token_ends_at, mailed_at = NULL
    WHERE v_mail AND staff_case_addresses.confirmed_at IS NULL AND staff_case_addresses.email = EXCLUDED.email;
  v_mail := v_mail AND FOUND;
  RETURN jsonb_build_object('case', v_id, 'mail', v_mail);
END
$contact$;
COMMENT ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid) IS
  'cursor-stage3-x2 (contract 5): the Contact page''s case: a signed-in person''s, or a signed-out one''s with its typed address unconfirmed; answers whether the one confirmation mail is to be sent.';
REVOKE ALL ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid) TO service_role;

CREATE FUNCTION public.case_contact_mailed(p_case uuid, p_sent boolean)
RETURNS boolean
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $mailed$
  WITH done AS (
    UPDATE public.staff_case_addresses a
       SET mailed_at = CASE WHEN p_sent THEN now() END,
           token_hash = CASE WHEN p_sent THEN a.token_hash END, token_ends_at = CASE WHEN p_sent THEN a.token_ends_at END
     WHERE a.case_id = p_case AND a.token_hash IS NOT NULL AND a.mailed_at IS NULL RETURNING 1)
  SELECT EXISTS (SELECT 1 FROM done)
$mailed$;
COMMENT ON FUNCTION public.case_contact_mailed(uuid, boolean) IS
  'cursor-stage3-x2 (contract 5): the confirmation mail left, or failed: a failed one''s link ends, so the address''s next send mails again.';
REVOKE ALL ON FUNCTION public.case_contact_mailed(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_contact_mailed(uuid, boolean) TO service_role;

CREATE FUNCTION public.case_address_confirm(p_token_hash text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $confirm$
DECLARE
  v_email text;
BEGIN
  SELECT a.email INTO v_email FROM public.staff_case_addresses a
   WHERE a.token_hash = p_token_hash AND a.token_ends_at > now() AND a.confirmed_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  UPDATE public.staff_case_addresses SET confirmed_at = now(), token_hash = NULL, token_ends_at = NULL
   WHERE email = v_email AND confirmed_at IS NULL;
  RETURN true;
END
$confirm$;
COMMENT ON FUNCTION public.case_address_confirm(text) IS
  'cursor-stage3-x2 (contract 5): a live one-time link confirms its address, once; the route says the same words whatever this answers.';
REVOKE ALL ON FUNCTION public.case_address_confirm(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_address_confirm(text) TO service_role;

CREATE FUNCTION public.case_mail_claim(p_limit integer)
RETURNS TABLE (letter uuid, email text, subject text, body text, language text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- a claim whose three tries ran out without a word is failed, for staff to see
  UPDATE public.staff_case_mails m SET state = 'failed', lease_until = NULL WHERE m.state = 'claimed' AND m.lease_until < now() AND m.tries >= 3;
  RETURN QUERY
  WITH due AS (
    SELECT m.letter_id FROM public.staff_case_mails m
     WHERE m.state = 'queued' OR (m.state = 'claimed' AND m.lease_until < now())
     ORDER BY m.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 50) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.staff_case_mails m SET state = 'claimed', tries = m.tries + 1, lease_until = now() + interval '5 minutes'
      FROM due WHERE m.letter_id = due.letter_id RETURNING m.letter_id)
  SELECT l.id, a.email, c.subject, l.body, c.language
    FROM taken t
    JOIN public.staff_case_letters l ON l.id = t.letter_id
    JOIN public.staff_cases c ON c.id = l.case_id
    JOIN public.staff_case_addresses a ON a.case_id = c.id AND a.confirmed_at IS NOT NULL
   WHERE NOT l.internal AND l.author = 'staff';
END
$claim$;
COMMENT ON FUNCTION public.case_mail_claim(integer) IS
  'cursor-stage3-x2 (contract 5): the minute job claims the staff replies that wait for a confirmed typed address, each for five minutes and three tries.';
REVOKE ALL ON FUNCTION public.case_mail_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_mail_claim(integer) TO service_role;

CREATE FUNCTION public.case_mail_record(p_letter uuid, p_sent boolean)
RETURNS boolean
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $record$
  WITH done AS (
    UPDATE public.staff_case_mails m
       SET state = CASE WHEN p_sent THEN 'sent' WHEN m.tries >= 3 THEN 'failed' ELSE 'queued' END, lease_until = NULL
     WHERE m.letter_id = p_letter AND m.state = 'claimed' RETURNING 1)
  SELECT EXISTS (SELECT 1 FROM done)
$record$;
COMMENT ON FUNCTION public.case_mail_record(uuid, boolean) IS
  'cursor-stage3-x2 (contract 5): what became of a claimed mail.';
REVOKE ALL ON FUNCTION public.case_mail_record(uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_mail_record(uuid, boolean) TO service_role;

CREATE FUNCTION public.cases_prune()
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $prune$
DECLARE
  v_count integer;
BEGIN
  DELETE FROM public.staff_cases c
   USING public.staff_case_kinds k, public.screening_dials d
   WHERE k.kind = c.kind AND d.dial = k.keep_dial AND d.country_code IS NULL
     AND c.state = 'closed' AND c.closed_at < now() - make_interval(days => d.value::integer);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END
$prune$;
COMMENT ON FUNCTION public.cases_prune() IS
  'cursor-stage3-x2 (contract 4): closed cases past their kind''s keeping time go, with their letters and typed address; its heartbeat is job_run''s row.';
REVOKE ALL ON FUNCTION public.cases_prune() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cases_prune() TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('cases-prune', 'sql', 'cases_prune', 86400);
DO $cron$ BEGIN PERFORM cron.schedule('cases-prune', '23 5 * * *', 'SELECT public.job_run(''cases-prune'')'); END $cron$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.door_refusal_status(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.door_refusal_status(text) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-5
-- (a) a case through every state and each refused move; (b) the note and the owner absent from the member's readers, another person's case refused;
-- (c) a reopening inside and outside the window; (d) staff of another desk and of none refused; (e) the typed address: unconfirmed refused, its one
-- mail, its link once, a vouched one answered; (f) the retry; (g) the prune
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_p      uuid := gen_random_uuid();
  v_q      uuid := gen_random_uuid();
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
  v_k      uuid := gen_random_uuid();
  v_mail   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_p, v_q, v_w]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c, v_s, v_p, v_q, v_w) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_p, v_q, v_w]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_p, v_q, v_w]) u, unnest(ARRAY['case_open', 'case_reply', 'conversation_mark', 'staff_moderation']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sup', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-sup' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-sup';
    INSERT INTO public.countries (code, name_en, is_active) VALUES ('XY', v_tag || ' other', true);
    INSERT INTO public.markets (country_code, status) VALUES ('XY', 'open') ON CONFLICT DO NOTHING;
    UPDATE public.user_directory d SET home_country_code = v_code WHERE d.user_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_w, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_w, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_w, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-here', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-here' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_w, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-here';
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_q, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_q, v_q, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_q, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-there', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-there' AND (r.name, p.action) IN (('support', 'view'), ('support', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_q, o.id, 'country', 'XY' FROM public.roles o WHERE o.name = v_tag || '-there';
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_p, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_p, v_p, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_p, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-pri', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-pri' AND (r.name, p.action) IN (('privacy_requests', 'view'), ('privacy_requests', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_p, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-pri';
    v_mail := v_tag || '-typed@example.invalid';
    -- (a) (f)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.case_open('help', ' How do I renew? ', 'My ad ended.', v_k) ->> 'case')::uuid;
    v_got := ((public.case_open('help', 'How do I renew?', 'My ad ended.', v_k) ->> 'case')::uuid = v_case)::text;
    v_got := v_got || ' ' || (public.case_open('contact', 'x', 'y', gen_random_uuid()) ->> 'message');
    v_got := v_got || ' ' || (public.case_open('place', 'x', 'y', gen_random_uuid(), '{"country":"XZ"}') ->> 'message');
    v_got := v_got || ' ' || (public.case_open('place', 'x', 'y', gen_random_uuid(), jsonb_build_object('country', v_code, 'place', 'Old town')) ->> 'ok');
    v_got := v_got || ' ' || (public.case_open('help', 'x', 'y', gen_random_uuid(), '{"a":1}') ->> 'message');
    IF v_got IS DISTINCT FROM 'true badValue:kind badValue:facts true badValue:facts' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (a): the openings answered %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_cases('support') #>> '{rows,1,subject}');
    v_got := v_got || ' ' || (public.admin_case_take(v_case) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case_take(v_case) ->> 'message');
    v_got := v_got || ' ' || (public.admin_case_note(v_case, 'looks like the old plan', gen_random_uuid()) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case_reply(v_case, 'Press Renew.', v_k) ->> 'message');
    -- staff of another country read none of it and are refused every move; staff of its own country may not take an owned case
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_q::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_q::text)::text, true);
    v_state := jsonb_array_length(public.admin_cases('support') -> 'rows') || ' ' || (public.admin_case_take(v_case) ->> 'message') || ' ' || (public.admin_case_reply(v_case, 'x', gen_random_uuid()) ->> 'message')
            || ' ' || (public.admin_case_state(v_case, 'closed', 'x') ->> 'message') || ' ' || (public.admin_case_note(v_case, 'x', gen_random_uuid()) ->> 'message');
    BEGIN
      PERFORM public.admin_case(v_case);
      v_state := v_state || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN v_state := v_state || ' ' || (SQLERRM::jsonb ->> 'message');
    WHEN SQLSTATE 'P0D01' THEN v_state := v_state || ' ' || SQLERRM;
    END;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_w::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_w::text)::text, true);
    v_state := v_state || ' ' || (public.admin_case_take(v_case) ->> 'message') || ' ' || (public.admin_case(v_case) ->> 'state');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_state := v_state || ' ' || (public.admin_case_assign(v_case, v_q) ->> 'message') || ' ' || (public.admin_case_assign(v_case, v_w) ->> 'ok');
    v_state := v_state || ' ' || (SELECT (c.owner_id = v_w)::text || ' ' || c.state FROM public.staff_cases c WHERE c.id = v_case);
    v_state := v_state || ' ' || (public.admin_case_assign(v_case, v_s) ->> 'ok');
    IF v_state IS DISTINCT FROM '0 permissionDenied:scope permissionDenied:scope permissionDenied:scope permissionDenied:scope permissionDenied:scope caseTaken assigned permissionDenied:staff true true assigned true' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (d): by country and owner the staff were answered %', v_state;
    END IF;
  END;
  BEGIN
    -- the opener's own client id is no retry of a staff reply: refused, nothing written
    IF v_got IS DISTINCT FROM 'How do I renew? true nothingChanged true badValue:client' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (a): the staff''s first moves answered %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (public.admin_case_reply(v_case, 'Press Renew.', gen_random_uuid()) ->> 'seq');
    v_got := v_got || ' ' || (public.admin_case(v_case) ->> 'state');
    v_got := v_got || ' ' || jsonb_array_length(public.admin_case(v_case) -> 'letters');
    v_got := v_got || ' ' || (public.admin_case_assign(v_case, v_p) ->> 'message');
    v_got := v_got || ' ' || (public.admin_case_state(v_case, 'waiting') ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case_state(v_case, 'closed') ->> 'message');
    v_got := v_got || ' ' || (public.admin_case_state(v_case, 'new', 'x') ->> 'message');
    IF v_got IS DISTINCT FROM '3 answered 3 permissionDenied:staff true badValue:note badValue:state' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (a): the staff''s moves answered %', v_got; END IF;
    v_got := (SELECT count(*) FROM public.notices n WHERE n.event = 'cases.answered' AND n.user_id = v_a);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log g WHERE g.entity_id = v_case::text AND g.action LIKE 'case.%');
    IF v_got IS DISTINCT FROM '1 7' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (a): notices and audit rows %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_ans := public.my_case(v_case);
    v_got := jsonb_array_length(v_ans -> 'letters');
    v_got := v_got || ' ' || (v_ans::text LIKE '%old plan%')::text;
    v_got := v_got || ' ' || (v_ans ? 'owner' OR v_ans ? 'summary')::text;
    v_got := v_got || ' ' || (SELECT r ->> 'unread' FROM jsonb_array_elements(public.my_cases() -> 'rows') r WHERE r ->> 'id' = v_case::text);
    v_got := v_got || ' ' || (public.case_seen(v_case, 3) ->> 'ok');
    v_got := v_got || ' ' || (SELECT r ->> 'unread' FROM jsonb_array_elements(public.my_cases() -> 'rows') r WHERE r ->> 'id' = v_case::text);
    IF v_got IS DISTINCT FROM '2 false false 1 true 0' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (b): the member read %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    v_got := (public.case_reply(v_case, 'hello', gen_random_uuid()) ->> 'message');
    v_got := v_got || ' ' || (public.case_seen(v_case, 1) ->> 'message');
    BEGIN
      PERFORM public.my_case(v_case);
      v_got := v_got || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN v_got := v_got || ' ' || (SQLERRM::jsonb ->> 'message');
    WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
    END;
    IF v_got IS DISTINCT FROM 'caseNotFound caseNotFound caseNotFound' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (b): a stranger was answered %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := (public.case_reply(v_case, 'It worked, thanks.', gen_random_uuid()) ->> 'opened');
    v_got := v_got || ' ' || (public.my_case(v_case) ->> 'state');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_state(v_case, 'closed', 'solved') ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case_reply(v_case, 'x', gen_random_uuid()) ->> 'message');
    v_got := v_got || ' ' || (public.admin_case_take(v_case) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || (public.case_reply(v_case, 'One more thing.', gen_random_uuid()) ->> 'opened');
    v_got := v_got || ' ' || (public.my_case(v_case) ->> 'state');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_state(v_case, 'closed', 'solved again') ->> 'ok');
    UPDATE public.staff_cases SET closed_at = now() - interval '15 days' WHERE id = v_case;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_ans := public.case_reply(v_case, 'It broke again.', gen_random_uuid());
    v_two := (v_ans ->> 'case')::uuid;
    v_got := v_got || ' ' || (v_ans ->> 'opened');
    v_got := v_got || ' ' || (v_two <> v_case)::text;
    v_got := v_got || ' ' || (public.my_case(v_two) ->> 'subject');
    v_got := v_got || ' ' || (public.my_case(v_case) ->> 'state');
    IF v_got IS DISTINCT FROM 'false assigned true caseClosed caseClosed false new true true true How do I renew? closed' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (c): %', v_got; END IF;
    -- (d)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_p::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_p::text)::text, true);
    v_got := (public.admin_case_take(v_two) ->> 'message');
    BEGIN
      PERFORM public.admin_cases('support');
      v_got := v_got || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' THEN v_got := v_got || ' ' || (SQLERRM::jsonb ->> 'message');
    WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
    END;
    v_got := v_got || ' ' || jsonb_array_length(public.admin_cases('privacy') -> 'rows');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_note(v_two, 'x', gen_random_uuid()) ->> 'message');
    IF v_got IS DISTINCT FROM 'permissionDenied permissionDenied 0 permissionDenied' OR (SELECT state FROM public.staff_cases WHERE id = v_two) <> 'new'
       OR (SELECT count(*) FROM public.staff_case_letters l WHERE l.case_id = v_two) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (d): %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := (SELECT string_agg(r ->> 'name', ',') FROM jsonb_array_elements(public.admin_desk_staff('support')) r WHERE (r ->> 'id')::uuid IN (v_s, v_p));
    IF (SELECT count(*) FROM jsonb_array_elements(public.admin_desk_staff('support')) r WHERE (r ->> 'id')::uuid IN (v_s, v_p)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (d): the support desk''s staff read %', v_got;
    END IF;
    -- (e)
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- the same send twice while its mail is on its way: one case, one letter, one mail; a mail that failed is sent again by the next send
    v_k := gen_random_uuid();
    v_ans := public.case_contact_open(NULL, upper(v_mail), 'A question', 'Is this the right place?', NULL, repeat('e', 64), v_k);
    v_case := (v_ans ->> 'case')::uuid;
    v_got := (v_ans ->> 'mail');
    v_ans := public.case_contact_open(NULL, v_mail, 'A question', 'Is this the right place?', NULL, repeat('f', 64), v_k);
    v_got := v_got || ' ' || ((v_ans ->> 'case')::uuid = v_case)::text;
    v_got := v_got || ' ' || (v_ans ->> 'mail');
    v_got := v_got || ' ' || public.case_contact_mailed(v_case, false)::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_letters l WHERE l.case_id = v_case);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_addresses a WHERE a.email = v_mail);
    IF v_got IS DISTINCT FROM 'true true false true 1 1' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (e): the same send twice answered %', v_got; END IF;
    v_ans := public.case_contact_open(NULL, upper(v_mail), 'A question', 'Is this the right place?', NULL, repeat('a', 64), v_k);
    v_got := (v_ans ->> 'mail');
    v_got := v_got || ' ' || public.case_contact_mailed(v_case, true)::text;
    v_ans := public.case_contact_open(NULL, v_mail, 'Another', 'And this?', NULL, repeat('b', 64), gen_random_uuid());
    v_two := (v_ans ->> 'case')::uuid;
    v_got := v_got || ' ' || (v_ans ->> 'mail');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_reply(v_case, 'Yes.', gen_random_uuid()) ->> 'message');
    v_got := v_got || ' ' || (public.admin_case(v_case) ->> 'unconfirmed');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.case_address_confirm(repeat('c', 64))::text;
    v_got := v_got || ' ' || public.case_address_confirm(repeat('a', 64))::text;
    v_got := v_got || ' ' || public.case_address_confirm(repeat('a', 64))::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_reply(v_case, 'Yes.', gen_random_uuid()) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_case(v_two) ->> 'unconfirmed');
    v_got := v_got || ' ' || (public.admin_case_confirm_address(v_two, 'called them') ->> 'message');
    IF v_got IS DISTINCT FROM 'true true false addressUnconfirmed true false true false true false nothingChanged' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (e): %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (SELECT count(*) || ' ' || max(m.body) || ' ' || bool_and(m.email = v_mail)::text FROM public.case_mail_claim(10) m WHERE m.email = v_mail);
    v_got := v_got || ' ' || (SELECT bool_and(public.case_mail_record(m.letter_id, false))::text FROM public.staff_case_mails m JOIN public.staff_case_letters l ON l.id = m.letter_id WHERE l.case_id = v_case);
    v_got := v_got || ' ' || (SELECT m.state || ' ' || m.tries FROM public.staff_case_mails m JOIN public.staff_case_letters l ON l.id = m.letter_id WHERE l.case_id = v_case);
    v_two := (public.case_contact_open(NULL, 'v-' || v_mail, 'Third', 'x', NULL, repeat('d', 64), gen_random_uuid()) ->> 'case')::uuid;
    PERFORM public.case_contact_open(NULL, 'v-' || v_mail, 'Fourth', 'x', NULL, repeat('9', 64), gen_random_uuid());
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_case_confirm_address(v_two, '') ->> 'message') || ' ' || (public.admin_case_confirm_address(v_two, 'called them') ->> 'ok')
          || ' ' || (public.admin_case_reply(v_two, 'Hello.', gen_random_uuid()) ->> 'ok')
          -- the mailed link goes on for the address's other case
          || ' ' || public.case_address_confirm(repeat('d', 64))::text;
    IF v_got IS DISTINCT FROM '1 Yes. true true queued 1 badValue:note true true true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (e): the mail and the vouched address %', v_got; END IF;
    -- (g)
    PERFORM public.admin_case_state(v_two, 'closed', 'done');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.staff_cases SET closed_at = now() - interval '366 days' WHERE id = v_two;
    PERFORM public.cases_prune();
    v_got := (SELECT count(*) FROM public.staff_cases c WHERE c.id IN (v_case, v_two));
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_addresses a WHERE a.case_id = v_two);
    IF v_got IS DISTINCT FROM '1 0' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof (g): the prune left %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f5-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-5
INSERT INTO public.migration_marks (version) VALUES ('20261224020400') ON CONFLICT DO NOTHING;
