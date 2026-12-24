-- e2e-areas: messages, posting, admin-safety
-- cursor-stage3-x2 file 11 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 11, THE UNDER-18 RULE (DEC-715, DEC-725, DEC-726): the word check's phrases as rows, one check per person and text,
--   a pause that stands only on the person's own quoted words, its appeal, and the limits of one whose reports prove unfounded.
--   The adult age is a dial, the market's switch ships at 0, the AI feature age_check ships off.
-- Chained after the mark 20261224030900; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224030900') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the mark 20261224030900 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224031000') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: a mark at or past 20261224031000 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_frozen(uuid)'::regprocedure)
     IS DISTINCT FROM 'd3f4b7f804f72f78f9547eb096e48773' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live message_frozen is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.standing_state(uuid,timestamptz)'::regprocedure)
     IS DISTINCT FROM '6724810627feaa61b506b89f41893e28' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live standing_state is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.standing_apply(uuid,text,text,uuid,text,timestamptz)'::regprocedure)
     IS DISTINCT FROM 'b0e823247d86e84e7ae91f3ea35ee3e9' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live standing_apply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_posting_gate(uuid)'::regprocedure)
     IS DISTINCT FROM 'c441f8b0e218064e1598d5de1e55e372' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live screening_posting_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM '11b9758dcd252cd6b19255b71f6e467d' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live message_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_messaging(text)'::regprocedure)
     IS DISTINCT FROM 'a9d327fbd398e289ab7c136a946194d5' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live listing_messaging is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_report(uuid,bigint,text,text)'::regprocedure)
     IS DISTINCT FROM '4f8113fd49bad082bb036a878bff86be' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live conversation_report is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_report_settle(uuid,boolean)'::regprocedure)
     IS DISTINCT FROM '862bb28185218f47ba94b7f50e98bd5d' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11: the live message_report_settle is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dials, the notice, the kind of case
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  -- the adult age, wherever a rule names one; a market's row may set its own
  ('standing_min_age', NULL, 18, 13, 25, false, true),
  -- the market's switch of the age check: 0 records what the AI answers and lets nothing follow from it
  ('auto_decide.minor', NULL, 0, 0, 1, true, true),
  ('minor_unfounded_reason', NULL, 3, 1, 20, false, true),
  ('minor_unfounded_report', NULL, 5, 1, 50, false, true),
  ('minor_unfounded_window_days', NULL, 90, 1, 365, false, true),
  ('minor_report_pause_days', NULL, 30, 1, 365, false, true);
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('standing.paused', 'member', NULL, NULL, 20, 'account', 'important', 'account', true);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES ('standing.paused', 'email', false, true);

INSERT INTO public.staff_case_kinds (kind, desk, member_opens, due_dial, sort) VALUES ('minor', 'standing', false, 'standing_person_days', 90);
ALTER TABLE public.staff_cases
  DROP CONSTRAINT staff_cases_shape,
  -- what was decided, beside the outcome its reporter hears
  ADD COLUMN decision text NULL CHECK (decision IN ('ban', 'suspend', 'clear', 'confirm', 'pause', 'release')),
  ADD CONSTRAINT staff_cases_shape CHECK (
    (kind = 'strikes') = (track IS NOT NULL) AND (kind IN ('report', 'minor') OR state <> 'review')
    AND (desk = 'standing') = (subject IS NULL)
    AND (person_id IS NOT NULL OR kind = 'contact')
    AND (state <> 'assigned' OR owner_id IS NOT NULL OR desk = 'standing')),
  ADD CONSTRAINT staff_cases_decision_closed CHECK (decision IS NULL OR (desk = 'standing' AND state = 'closed'));
CREATE INDEX staff_cases_unfounded_idx ON public.staff_cases (reporter_id, closed_at) WHERE reason = 'minor' AND decision = 'clear';

-- ------------------------------------------------------------ 2. the word check's phrases: rows, never code
CREATE TABLE public.age_phrases (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  language     text NOT NULL REFERENCES public.languages (code) ON DELETE CASCADE,
  kind         text NOT NULL CHECK (kind IN ('age', 'school')),
  -- the words a person says of themselves, lower case, {n} where the number stands: an age has one, a school word at most one
  form         text NOT NULL CHECK (char_length(form) BETWEEN 4 AND 120 AND form = lower(form)
                                    AND (char_length(form) - char_length(replace(form, '{n}', ''))) / 3 BETWEEN CASE WHEN kind = 'age' THEN 1 ELSE 0 END AND 1),
  -- null: every market; a word only one country's schools use carries it
  country_code character(2) NULL REFERENCES public.countries (code) ON DELETE CASCADE,
  is_on        boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT age_phrases_once UNIQUE NULLS NOT DISTINCT (language, kind, form, country_code)
);
COMMENT ON TABLE public.age_phrases IS
  'cursor-stage3-x2 (DEC-726): the first-person phrases the word check looks for, per language and market, as data: with no row it finds nothing. Service role only.';
CREATE INDEX age_phrases_country_idx ON public.age_phrases (country_code);
REVOKE ALL ON public.age_phrases FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.age_phrases TO service_role;
ALTER TABLE public.age_phrases ENABLE ROW LEVEL SECURITY;
CREATE POLICY age_phrases_deny_select ON public.age_phrases FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY age_phrases_deny_insert ON public.age_phrases FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY age_phrases_deny_update ON public.age_phrases FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY age_phrases_deny_delete ON public.age_phrases FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER age_phrases_updated_at BEFORE UPDATE ON public.age_phrases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
-- the two languages that have shipped words today, by their roles
INSERT INTO public.age_phrases (language, kind, form)
SELECT public.language_code(x.role), x.kind, x.form FROM (VALUES
  ('base', 'age', 'i am {n}'), ('base', 'age', 'i''m {n}'), ('base', 'age', 'im {n}'),
  ('base', 'age', 'i am only {n}'), ('base', 'age', 'i''m only {n}'), ('base', 'age', 'my age is {n}'),
  ('base', 'age', 'i just turned {n}'),
  ('base', 'school', 'i am in grade {n}'), ('base', 'school', 'i''m in grade {n}'), ('base', 'school', 'im in grade {n}'),
  ('base', 'school', 'i am in {n}th grade'), ('base', 'school', 'i''m in {n}th grade'),
  ('base', 'school', 'i am a grade {n} student'), ('base', 'school', 'i''m a grade {n} student'),
  ('base', 'school', 'i am in high school'), ('base', 'school', 'i''m in high school'),
  ('pair', 'age', '{n} ዓመቴ ነው'), ('pair', 'age', '{n} አመቴ ነው'),
  ('pair', 'age', 'ዕድሜዬ {n} ነው'), ('pair', 'age', 'እድሜዬ {n} ነው'),
  ('pair', 'age', '{n} ዓመት ልጅ ነኝ'), ('pair', 'age', '{n} አመት ልጅ ነኝ'),
  ('pair', 'age', '{n} ዓመት ሆነኝ'), ('pair', 'age', '{n} አመት ሆነኝ'),
  ('pair', 'school', '{n}ኛ ክፍል ነኝ'), ('pair', 'school', '{n}ኛ ክፍል ተማሪ ነኝ'), ('pair', 'school', '{n}ኛ ክፍል እማራለሁ')) x (role, kind, form)
 WHERE EXISTS (SELECT 1 FROM public.languages l WHERE l.code = public.language_code(x.role));

-- ------------------------------------------------------------ 3. the texts waiting for the word check
CREATE TABLE public.age_word_queue (
  item_kind  text NOT NULL CHECK (item_kind IN ('message', 'listing')),
  item_id    uuid NOT NULL,
  -- a text changed while it is being read waits again
  turn       uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_kind, item_id)
);
COMMENT ON TABLE public.age_word_queue IS
  'cursor-stage3-x2 (contract 11): the delivered messages and live ads whose words the word check has not read. The minute job empties it. Service role only.';
CREATE INDEX age_word_queue_created_idx ON public.age_word_queue (created_at);
REVOKE ALL ON public.age_word_queue FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.age_word_queue TO service_role;
ALTER TABLE public.age_word_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY age_word_queue_deny_select ON public.age_word_queue FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY age_word_queue_deny_insert ON public.age_word_queue FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY age_word_queue_deny_update ON public.age_word_queue FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY age_word_queue_deny_delete ON public.age_word_queue FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER age_word_queue_updated_at BEFORE UPDATE ON public.age_word_queue
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE FUNCTION public.age_word_wait()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $wait$
BEGIN
  INSERT INTO public.age_word_queue (item_kind, item_id) VALUES (TG_ARGV[0], NEW.id)
  ON CONFLICT (item_kind, item_id) DO UPDATE SET turn = gen_random_uuid();
  RETURN NULL;
END
$wait$;
COMMENT ON FUNCTION public.age_word_wait() IS
  'cursor-stage3-x2 (contract 11): a person''s delivered message, or a live ad''s new words, waits for the word check.';
REVOKE ALL ON FUNCTION public.age_word_wait() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER messages_age_words_new AFTER INSERT ON public.messages
  FOR EACH ROW WHEN (NEW.state = 'delivered' AND NEW.author_kind = 'person') EXECUTE FUNCTION public.age_word_wait('message');
CREATE TRIGGER messages_age_words AFTER UPDATE OF state ON public.messages
  FOR EACH ROW WHEN (NEW.state = 'delivered' AND OLD.state IS DISTINCT FROM 'delivered' AND NEW.author_kind = 'person') EXECUTE FUNCTION public.age_word_wait('message');
CREATE TRIGGER listings_age_words_new AFTER INSERT ON public.listings
  FOR EACH ROW WHEN (NEW.status IN ('active', 'reduced')) EXECUTE FUNCTION public.age_word_wait('listing');
CREATE TRIGGER listings_age_words AFTER UPDATE OF status, title, description ON public.listings
  FOR EACH ROW WHEN (NEW.status IN ('active', 'reduced')
                     AND (OLD.status NOT IN ('active', 'reduced') OR NEW.title IS DISTINCT FROM OLD.title OR NEW.description IS DISTINCT FROM OLD.description))
  EXECUTE FUNCTION public.age_word_wait('listing');

-- ------------------------------------------------------------ 4. the check, the pause, the appeal
CREATE TABLE public.age_checks (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source            text NOT NULL CHECK (source IN ('report', 'words')),
  person_id         uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  item_kind         text NOT NULL CHECK (item_kind IN ('message', 'listing')),
  item_id           uuid NOT NULL,
  text_hash         text NOT NULL CHECK (text_hash ~ '^[0-9a-f]{64}$'),
  case_id           uuid NULL UNIQUE REFERENCES public.staff_cases (id) ON DELETE SET NULL,
  home_country_code character(2) NOT NULL,
  -- waiting: the AI has not answered; person: a person decides; closed: decided
  state             text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'person', 'closed')),
  outcome           text NULL CHECK (outcome IN ('pause', 'clear')),
  decided_by_ai     boolean NULL,
  decided_by        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  decided_at        timestamptz NULL,
  ai_outcome        text NULL,
  ai_reason         text NULL,
  ai_quote          text NULL CHECK (char_length(ai_quote) <= 280),
  ai_note           text NULL CHECK (char_length(ai_note) <= 280),
  ai_version        text NULL CHECK (char_length(ai_version) BETWEEN 1 AND 60),
  ai_model          text NULL CHECK (char_length(ai_model) BETWEEN 1 AND 100),
  ai_at             timestamptz NULL,
  -- true: the market's switch was off, and nobody was paused or released by it
  ai_shadow         boolean NULL,
  tries             smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  claim             uuid NULL,
  lease_until       timestamptz NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  -- once per person and text, wherever they wrote it
  CONSTRAINT age_checks_once UNIQUE (person_id, text_hash),
  CONSTRAINT age_checks_closing CHECK ((state = 'closed') = (outcome IS NOT NULL) AND (outcome IS NOT NULL) = (decided_at IS NOT NULL)),
  CONSTRAINT age_checks_ai_check CHECK (ai_outcome IS NULL OR ai_outcome IN ('pause', 'clear', 'unsure'))
);
COMMENT ON TABLE public.age_checks IS
  'cursor-stage3-x2 (DEC-725): one check of one person''s one text, opened by a report or by the word check: what the AI answered, whole, and what was decided by whom. Service role only.';
CREATE INDEX age_checks_person_idx ON public.age_checks (person_id, created_at DESC);
CREATE INDEX age_checks_waiting_idx ON public.age_checks (created_at) WHERE state = 'waiting';
CREATE INDEX age_checks_decided_idx ON public.age_checks (decided_at DESC, id DESC) WHERE decided_by_ai;
CREATE INDEX age_checks_decided_by_idx ON public.age_checks (decided_by);
REVOKE ALL ON public.age_checks FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.age_checks TO service_role;
ALTER TABLE public.age_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY age_checks_deny_select ON public.age_checks FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY age_checks_deny_insert ON public.age_checks FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY age_checks_deny_update ON public.age_checks FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY age_checks_deny_delete ON public.age_checks FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER age_checks_updated_at BEFORE UPDATE ON public.age_checks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.minor_pauses (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id         uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  check_id          uuid NOT NULL REFERENCES public.age_checks (id) ON DELETE CASCADE,
  -- the person's own words it stands on, found by minor_quote_ok
  quote             text NOT NULL CHECK (char_length(quote) BETWEEN 1 AND 280),
  by_ai             boolean NOT NULL,
  started_by        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  reason            text NULL CHECK (char_length(reason) BETWEEN 1 AND 280),
  home_country_code character(2) NOT NULL,
  ended_at          timestamptz NULL,
  ended_by_ai       boolean NULL,
  ended_by          uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  ended_reason      text NULL CHECK (char_length(ended_reason) BETWEEN 1 AND 280),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT minor_pauses_ending CHECK ((ended_at IS NULL) = (ended_by_ai IS NULL))
);
COMMENT ON TABLE public.minor_pauses IS
  'cursor-stage3-x2 (DEC-725): a person''s posting and messaging stopped because their own words state an age under the adult age; it closes and deletes nothing, and leaves no strike. Written by minor_pause_write, minor_pause_end and, to put one back, minor_pause_resume alone; the first and the last ask minor_quote_ok. Service role only.';
CREATE UNIQUE INDEX minor_pauses_live_idx ON public.minor_pauses (person_id) WHERE ended_at IS NULL;
CREATE INDEX minor_pauses_person_idx ON public.minor_pauses (person_id, created_at DESC);
CREATE INDEX minor_pauses_check_idx ON public.minor_pauses (check_id);
CREATE INDEX minor_pauses_started_by_idx ON public.minor_pauses (started_by);
CREATE INDEX minor_pauses_ended_by_idx ON public.minor_pauses (ended_by);
REVOKE ALL ON public.minor_pauses FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.minor_pauses TO service_role;
ALTER TABLE public.minor_pauses ENABLE ROW LEVEL SECURITY;
CREATE POLICY minor_pauses_deny_select ON public.minor_pauses FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY minor_pauses_deny_insert ON public.minor_pauses FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY minor_pauses_deny_update ON public.minor_pauses FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY minor_pauses_deny_delete ON public.minor_pauses FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER minor_pauses_updated_at BEFORE UPDATE ON public.minor_pauses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.minor_appeals (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pause_id          uuid NOT NULL REFERENCES public.minor_pauses (id) ON DELETE CASCADE,
  -- 1: read by the AI; 2: decided by a person
  level             smallint NOT NULL CHECK (level IN (1, 2)),
  statement         text NOT NULL CHECK (char_length(statement) BETWEEN 10 AND 500),
  -- left: the AI gave no answer that stands (late, failed, switched off, or a shadow), and a person decides
  state             text NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'granted', 'kept', 'left')),
  decided_by        uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  decided_reason    text NULL CHECK (char_length(decided_reason) BETWEEN 1 AND 280),
  decided_at        timestamptz NULL,
  ai_outcome        text NULL,
  ai_reason         text NULL,
  ai_quote          text NULL CHECK (char_length(ai_quote) <= 280),
  ai_note           text NULL CHECK (char_length(ai_note) <= 280),
  ai_version        text NULL CHECK (char_length(ai_version) BETWEEN 1 AND 60),
  ai_model          text NULL CHECK (char_length(ai_model) BETWEEN 1 AND 100),
  ai_at             timestamptz NULL,
  -- true: the market's switch was off, and nobody was paused or released by it
  ai_shadow         boolean NULL,
  tries             smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3),
  claim             uuid NULL,
  lease_until       timestamptz NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT minor_appeals_once UNIQUE (pause_id, level),
  CONSTRAINT minor_appeals_closing CHECK ((state = 'open') = (decided_at IS NULL)),
  CONSTRAINT minor_appeals_ai_check CHECK (ai_outcome IS NULL OR ai_outcome IN ('grant', 'keep'))
);
COMMENT ON TABLE public.minor_appeals IS
  'cursor-stage3-x2 (DEC-725): the appeal of a pause, one per level, a typed statement and nothing else: what the AI answered, whole, and what was decided by whom. Service role only.';
CREATE INDEX minor_appeals_waiting_idx ON public.minor_appeals (created_at) WHERE level = 1 AND state = 'open';
CREATE INDEX minor_appeals_decided_by_idx ON public.minor_appeals (decided_by);
CREATE INDEX minor_appeals_decided_idx ON public.minor_appeals (decided_at DESC, id DESC) WHERE level = 1;
REVOKE ALL ON public.minor_appeals FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.minor_appeals TO service_role;
ALTER TABLE public.minor_appeals ENABLE ROW LEVEL SECURITY;
CREATE POLICY minor_appeals_deny_select ON public.minor_appeals FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY minor_appeals_deny_insert ON public.minor_appeals FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY minor_appeals_deny_update ON public.minor_appeals FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY minor_appeals_deny_delete ON public.minor_appeals FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER minor_appeals_updated_at BEFORE UPDATE ON public.minor_appeals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 5. a person's own words, and the one quote check
CREATE FUNCTION public.age_item(p_kind text, p_item uuid)
RETURNS TABLE (person_id uuid, words text, conversation_id uuid, seq bigint, country character(2))
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $item$
  SELECT m.sender_id, m.body, m.conversation_id, m.seq, m.country_code FROM public.messages m
   WHERE p_kind = 'message' AND m.id = p_item AND m.author_kind = 'person' AND m.sender_id IS NOT NULL
  UNION ALL
  SELECT l.seller_id, l.title || chr(10) || coalesce(l.description, ''), NULL, NULL, l.home_country_code FROM public.listings l
   WHERE p_kind = 'listing' AND l.id = p_item
$item$;
COMMENT ON FUNCTION public.age_item(text, uuid) IS
  'cursor-stage3-x2 (contract 11): the person''s own words in a message or in an ad''s title and description, and whose they are.';
REVOKE ALL ON FUNCTION public.age_item(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.age_item(text, uuid) TO service_role;

CREATE FUNCTION public.minor_quote_ok(p_person uuid, p_quote text, p_kind text, p_item uuid, p_conversation uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $quote$
  -- word for word: the quote as it stands, and never the middle of a longer number or word ("15" is not in "150"), in any script; a number
  -- may touch a letter of a script that joins its words to it
  SELECT coalesce(char_length(btrim(p_quote)) BETWEEN 1 AND 280 AND EXISTS (
    SELECT 1 FROM (
      SELECT i.words FROM public.age_item(p_kind, p_item) i WHERE i.person_id = p_person
      UNION ALL
      SELECT m.body FROM public.messages m WHERE m.conversation_id = p_conversation AND m.sender_id = p_person AND m.author_kind = 'person') w
     WHERE w.words ~ (CASE WHEN btrim(p_quote) ~ '^[0-9]' THEN '(^|[^0-9A-Za-z])' WHEN btrim(p_quote) ~ '^[[:alpha:]]' THEN '(^|[^[:alnum:]])' ELSE '' END
                      || regexp_replace(btrim(p_quote), '([][\\^$.|?*+(){}-])', '\\\1', 'g')
                      || CASE WHEN btrim(p_quote) ~ '[0-9]$' THEN '($|[^0-9A-Za-z])' WHEN btrim(p_quote) ~ '[[:alpha:]]$' THEN '($|[^[:alnum:]])' ELSE '' END)), false)
$quote$;
COMMENT ON FUNCTION public.minor_quote_ok(uuid, text, text, uuid, uuid) IS
  'cursor-stage3-x2 (contract 11, CF-AGE-1): whether a quote stands word for word in the person''s own message or ad, or, for a person of the staff, in their own messages of the case''s conversation. Both writers of a pause ask it.';
REVOKE ALL ON FUNCTION public.minor_quote_ok(uuid, text, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_quote_ok(uuid, text, text, uuid, uuid) TO service_role;

CREATE FUNCTION public.minor_paused(p_person uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $paused$
  SELECT EXISTS (SELECT 1 FROM public.minor_pauses p WHERE p.person_id = p_person AND p.ended_at IS NULL)
$paused$;
COMMENT ON FUNCTION public.minor_paused(uuid) IS
  'cursor-stage3-x2 (contract 11): whether a person is paused by the under-18 rule now.';
REVOKE ALL ON FUNCTION public.minor_paused(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_paused(uuid) TO service_role;

CREATE FUNCTION public.minor_state(p_person uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $state$
  SELECT jsonb_build_object('code', 'minor', 'quote', p.quote, 'by', CASE WHEN p.by_ai THEN 'ai' ELSE 'person' END, 'at', p.created_at,
           'appeal', CASE WHEN a.id IS NULL THEN NULL WHEN a.state = 'open' AND a.level = 1 THEN 'reading' WHEN a.state = 'open' THEN 'person' ELSE 'kept' END,
           'can_appeal', a.id IS NULL AND now() <= w.last_day, 'last_day', w.last_day)
    FROM public.minor_pauses p
    CROSS JOIN LATERAL (SELECT p.created_at + make_interval(days => public.screening_dial('appeal.window_days', p.home_country_code)::integer) AS last_day) w
    LEFT JOIN LATERAL (SELECT x.* FROM public.minor_appeals x WHERE x.pause_id = p.id ORDER BY x.level DESC LIMIT 1) a ON true
   WHERE p.person_id = p_person AND p.ended_at IS NULL
$state$;
COMMENT ON FUNCTION public.minor_state(uuid) IS
  'cursor-stage3-x2 (contract 11): a live pause as its person reads it: their quoted words, who decided, and where the appeal stands. Null when there is none.';
REVOKE ALL ON FUNCTION public.minor_state(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_state(uuid) TO service_role;


-- ------------------------------------------------------------ 6. a standing case's close, and the case of a check
CREATE FUNCTION public.standing_case_close(p_case uuid, p_outcome text, p_decision text, p_by uuid, p_note text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_case public.staff_cases%ROWTYPE;
BEGIN
  UPDATE public.staff_cases c
     SET state = 'closed', outcome = p_outcome, decision = p_decision, closed_at = now(), closed_by = p_by, closed_note = p_note
   WHERE c.id = p_case AND c.desk = 'standing' AND c.state <> 'closed' RETURNING c.* INTO v_case;
  -- the reporter hears once how their report ended, whoever ended it
  IF v_case.kind = 'report' AND v_case.reporter_id IS NOT NULL THEN
    PERFORM public.notify_emit('messages.report_closed', v_case.reporter_id, NULL, 'report:' || v_case.id::text,
                               jsonb_build_object('case', v_case.id::text, 'decision', p_outcome));
  END IF;
END
$core$;
COMMENT ON FUNCTION public.standing_case_close(uuid, text, text, uuid, text) IS
  'cursor-stage3-x2 (contract 11): the one close of a standing desk''s case, with its reporter''s notice.';
REVOKE ALL ON FUNCTION public.standing_case_close(uuid, text, text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_case_close(uuid, text, text, uuid, text) TO service_role;

CREATE FUNCTION public.minor_case_check(p_case uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $check$
  SELECT k.id FROM public.staff_cases c
    LEFT JOIN LATERAL public.age_item('message', c.message_id) i ON c.reason = 'minor'
    JOIN public.age_checks k ON k.case_id = c.id
      OR (c.reason = 'minor' AND k.person_id = c.person_id
          AND ((k.item_kind = 'message' AND k.item_id = c.message_id) OR k.text_hash = encode(sha256(convert_to(i.words, 'UTF8')), 'hex')))
   WHERE c.id = p_case ORDER BY (k.case_id = c.id) DESC NULLS LAST, k.created_at DESC LIMIT 1
$check$;
COMMENT ON FUNCTION public.minor_case_check(uuid) IS
  'cursor-stage3-x2 (contract 11): the one check a case stands on: its own, or the one of the same person''s same words, reported again or elsewhere.';
REVOKE ALL ON FUNCTION public.minor_case_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_case_check(uuid) TO service_role;

CREATE FUNCTION public.minor_case_close(p_check uuid, p_decision text, p_by uuid, p_note text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_case  uuid;
BEGIN
  UPDATE public.age_checks k
     SET state = 'closed', outcome = coalesce(k.outcome, CASE WHEN p_decision = 'pause' THEN 'pause' ELSE 'clear' END),
         decided_by_ai = coalesce(k.decided_by_ai, p_by IS NULL), decided_by = coalesce(k.decided_by, p_by), decided_at = coalesce(k.decided_at, now()),
         claim = NULL, lease_until = NULL
   WHERE k.id = p_check RETURNING k.* INTO v_check;
  -- the check's own case, and every other report of the same words for the same reason
  FOR v_case IN SELECT c.id FROM public.staff_cases c
                 WHERE c.state <> 'closed' AND c.person_id = v_check.person_id AND c.reason = 'minor' AND public.minor_case_check(c.id) = p_check ORDER BY c.id LOOP
    PERFORM public.standing_case_close(v_case, CASE WHEN p_decision = 'pause' THEN 'confirmed' ELSE 'cleared' END, p_decision, p_by, p_note);
  END LOOP;
END
$core$;
COMMENT ON FUNCTION public.minor_case_close(uuid, text, uuid, text) IS
  'cursor-stage3-x2 (contract 11): closes a check and the cases that stand on it; clear leaves no mark on the person.';
REVOKE ALL ON FUNCTION public.minor_case_close(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_case_close(uuid, text, uuid, text) TO service_role;

CREATE FUNCTION public.minor_to_person(p_check uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_item  record;
  v_due   timestamptz;
BEGIN
  -- the person's row before their check and their case, as every writer of either holds it
  PERFORM 1 FROM public.profiles p WHERE p.user_id = (SELECT k.person_id FROM public.age_checks k WHERE k.id = p_check) FOR UPDATE;
  UPDATE public.age_checks k SET state = CASE WHEN k.state = 'waiting' THEN 'person' ELSE k.state END, claim = NULL, lease_until = NULL
   WHERE k.id = p_check RETURNING k.* INTO v_check;
  v_due := now() + make_interval(days => public.screening_dial('standing_person_days', v_check.home_country_code)::integer);
  -- its case stands for the desk's staff now, alerted by the case's own trigger; its number moves so that each time is told
  UPDATE public.staff_cases c
     SET state = 'open', due_at = v_due, last_seq = c.last_seq + 1, closed_at = NULL, outcome = NULL, decision = NULL, closed_by = NULL, closed_note = NULL
   WHERE c.id = v_check.case_id AND c.state <> 'open';
  -- every other report of these words that was closed as unfounded waits with it again, and counts against no reporter meanwhile
  UPDATE public.staff_cases c
     SET state = 'review', closed_at = NULL, outcome = NULL, decision = NULL, closed_by = NULL, closed_note = NULL
   WHERE c.person_id = v_check.person_id AND c.kind = 'report' AND c.reason = 'minor' AND c.state = 'closed' AND c.decision = 'clear'
     AND c.id IS DISTINCT FROM v_check.case_id AND public.minor_case_check(c.id) = p_check;
  IF v_check.case_id IS NULL THEN
    -- its first case was closed long ago and is gone
    SELECT * INTO v_item FROM public.age_item(v_check.item_kind, v_check.item_id);
    WITH made AS (
      INSERT INTO public.staff_cases (kind, person_id, conversation_id, message_id, reason, state, due_at, home_country_code)
      VALUES ('minor', v_check.person_id, v_item.conversation_id, CASE WHEN v_check.item_kind = 'message' AND v_item.person_id IS NOT NULL THEN v_check.item_id END, 'minor', 'open', v_due, v_check.home_country_code)
      RETURNING id)
    UPDATE public.age_checks k SET case_id = made.id FROM made WHERE k.id = p_check;
  END IF;
END
$core$;
COMMENT ON FUNCTION public.minor_to_person(uuid) IS
  'cursor-stage3-x2 (contract 11): a check, or the appeal of its pause, waits for a person: its case is open, due within standing_person_days.';
REVOKE ALL ON FUNCTION public.minor_to_person(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_to_person(uuid) TO service_role;

CREATE FUNCTION public.minor_case_open(p_source text, p_kind text, p_item uuid, p_case uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_item  record;
  v_hash  text;
  v_check public.age_checks%ROWTYPE;
  v_case  uuid := p_case;
  v_end   text;
BEGIN
  SELECT * INTO v_item FROM public.age_item(p_kind, p_item);
  -- a paused person writes nothing new, and what they wrote before is judged with the pause that stands
  IF NOT FOUND OR (p_source = 'words' AND public.minor_paused(v_item.person_id)) THEN
    RETURN NULL;
  END IF;
  v_hash := encode(sha256(convert_to(v_item.words, 'UTF8')), 'hex');
  INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code)
  VALUES (p_source, v_item.person_id, p_kind, p_item, v_hash, v_item.country)
  ON CONFLICT ON CONSTRAINT age_checks_once DO NOTHING RETURNING * INTO v_check;
  IF NOT FOUND THEN
    -- these words had their check: a later report of them ends as it stands now, or waits with it while its case is open
    SELECT * INTO v_check FROM public.age_checks k WHERE k.person_id = v_item.person_id AND k.text_hash = v_hash FOR UPDATE;
    IF p_case IS NOT NULL AND v_check.state = 'closed' AND NOT EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = v_check.case_id AND c.state <> 'closed') THEN
      -- by the pause itself: it lives, it was ended, or there was none
      v_end := coalesce((SELECT CASE WHEN p.ended_at IS NULL THEN 'pause' ELSE 'release' END FROM public.minor_pauses p
                          WHERE p.check_id = v_check.id ORDER BY (p.ended_at IS NULL) DESC LIMIT 1), 'clear');
      PERFORM public.standing_case_close(p_case, CASE WHEN v_end = 'pause' THEN 'confirmed' ELSE 'cleared' END, v_end, NULL, NULL);
    END IF;
    RETURN NULL;
  END IF;
  IF v_case IS NULL THEN
    INSERT INTO public.staff_cases (kind, person_id, conversation_id, message_id, reason, state, home_country_code)
    VALUES ('minor', v_item.person_id, v_item.conversation_id, CASE WHEN p_kind = 'message' THEN p_item END, 'minor', 'review', v_item.country)
    RETURNING id INTO v_case;
  END IF;
  UPDATE public.age_checks k SET case_id = v_case WHERE k.id = v_check.id;
  RETURN v_check.id;
END
$core$;
COMMENT ON FUNCTION public.minor_case_open(text, text, uuid, uuid) IS
  'cursor-stage3-x2 (contract 11): opens the one case of a person''s one text, by a report or by the word check. It pauses nobody.';
REVOKE ALL ON FUNCTION public.minor_case_open(text, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_case_open(text, text, uuid, uuid) TO service_role;


-- ------------------------------------------------------------ 7. the pause's two writers
CREATE FUNCTION public.minor_pause_write(p_check uuid, p_quote text, p_by uuid, p_reason text)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_conv  uuid;
  v_id    uuid;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  -- a person of the staff reads the whole conversation, so their evidence may stand in another of the person's own messages there
  IF p_by IS NOT NULL THEN
    SELECT i.conversation_id INTO v_conv FROM public.age_item(v_check.item_kind, v_check.item_id) i;
  END IF;
  IF NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id, v_conv) THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, started_by, reason, home_country_code)
  VALUES (v_check.person_id, p_check, btrim(p_quote), p_by IS NULL, p_by, p_reason, v_check.home_country_code)
  ON CONFLICT (person_id) WHERE ended_at IS NULL DO NOTHING RETURNING id INTO v_id;
  IF v_id IS NOT NULL THEN
    PERFORM public.notify_emit('standing.paused', v_check.person_id, NULL, 'pause:' || v_id::text, jsonb_build_object('state', 'paused'));
  ELSE
    SELECT p.id INTO v_id FROM public.minor_pauses p WHERE p.person_id = v_check.person_id AND p.ended_at IS NULL;
  END IF;
  PERFORM public.minor_case_close(p_check, 'pause', p_by, p_reason);
  RETURN v_id;
END
$core$;
COMMENT ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) IS
  'cursor-stage3-x2 (contract 11): pauses a person on their own quoted words, by the AI (no p_by) or by a person of the staff; null when the quote is not in their words.';
REVOKE ALL ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_write(uuid, text, uuid, text) TO service_role;

CREATE FUNCTION public.minor_pause_end(p_pause uuid, p_by uuid, p_reason text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_pause public.minor_pauses%ROWTYPE;
BEGIN
  UPDATE public.minor_pauses p SET ended_at = now(), ended_by_ai = p_by IS NULL, ended_by = p_by, ended_reason = p_reason
   WHERE p.id = p_pause AND p.ended_at IS NULL RETURNING p.* INTO v_pause;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  UPDATE public.minor_appeals a SET state = 'granted', decided_by = p_by, decided_reason = CASE WHEN p_by IS NOT NULL THEN p_reason END, decided_at = now(), claim = NULL, lease_until = NULL
   WHERE a.pause_id = p_pause AND a.state = 'open';
  PERFORM public.minor_case_close(v_pause.check_id, 'release', p_by, p_reason);
  PERFORM public.notify_emit('appeal.result', v_pause.person_id, NULL, 'pause:' || p_pause::text || ':' || floor(extract(epoch FROM clock_timestamp()))::bigint::text,
                             jsonb_build_object('kind', 'minor', 'state', 'granted'));
  RETURN true;
END
$core$;
COMMENT ON FUNCTION public.minor_pause_end(uuid, uuid, text) IS
  'cursor-stage3-x2 (contract 11): ends a pause, by the AI''s grant or by a person, leaving no strike, and tells its person.';
REVOKE ALL ON FUNCTION public.minor_pause_end(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_pause_end(uuid, uuid, text) TO service_role;


-- ------------------------------------------------------------ 8. the minute job's own functions: the words, the check, the appeal
CREATE FUNCTION public.age_check_on()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $on$
  SELECT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = 'age_check' AND f.enabled)
$on$;
COMMENT ON FUNCTION public.age_check_on() IS
  'cursor-stage3-x2 (contract 11): whether the feature age_check is on now; off, every check and appeal is a person''s.';
REVOKE ALL ON FUNCTION public.age_check_on() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.age_check_on() TO service_role;

CREATE FUNCTION public.age_words_next(p_limit integer)
RETURNS TABLE (item_kind text, item_id uuid, turn uuid, words text, min_age integer, phrases jsonb)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $next$
  SELECT q.item_kind, q.item_id, q.turn, i.words, public.screening_dial('standing_min_age', i.country)::integer,
         -- the rows for the text's language, as its judge read it (every language where none did), and the case's country
         coalesce((SELECT jsonb_agg(jsonb_build_object('kind', p.kind, 'form', p.form) ORDER BY p.id) FROM public.age_phrases p
                    WHERE p.is_on AND (p.country_code IS NULL OR p.country_code = i.country)
                      AND (v.language IS NULL OR p.language = v.language OR NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = v.language))), '[]'::jsonb)
    FROM (SELECT x.* FROM public.age_word_queue x ORDER BY x.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 500)) q
    LEFT JOIN LATERAL public.age_item(q.item_kind, q.item_id) i ON true
    LEFT JOIN LATERAL (SELECT d.language FROM public.screening_verdicts d WHERE d.item_kind = q.item_kind AND d.item_id = q.item_id AND d.language IS NOT NULL
                        ORDER BY d.created_at DESC, d.id DESC LIMIT 1) v ON true
$next$;
COMMENT ON FUNCTION public.age_words_next(integer) IS
  'cursor-stage3-x2 (contract 11): the next texts for the word check, each with the adult age and the phrases that apply to it; no words for a text that is gone.';
REVOKE ALL ON FUNCTION public.age_words_next(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.age_words_next(integer) TO service_role;

CREATE FUNCTION public.age_words_done(p_kind text, p_item uuid, p_turn uuid, p_found boolean)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
BEGIN
  -- found: the ad, then the conversation, before the rows that hang on them and on the person, as a judge's answer about the same words holds them
  IF p_found IS TRUE THEN
    PERFORM 1 FROM public.listings l WHERE l.id = CASE p_kind WHEN 'listing' THEN p_item
      ELSE (SELECT c.listing_id FROM public.messages m JOIN public.conversations c ON c.id = m.conversation_id WHERE m.id = p_item) END FOR KEY SHARE;
    PERFORM 1 FROM public.conversations c WHERE p_kind = 'message' AND c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_item) FOR KEY SHARE;
  END IF;
  DELETE FROM public.age_word_queue q WHERE q.item_kind = p_kind AND q.item_id = p_item AND q.turn = p_turn;
  IF NOT FOUND OR p_found IS NOT TRUE THEN
    RETURN NULL;
  END IF;
  RETURN public.minor_case_open('words', p_kind, p_item);
END
$core$;
COMMENT ON FUNCTION public.age_words_done(text, uuid, uuid, boolean) IS
  'cursor-stage3-x2 (contract 11): a text the word check has read; found, its case opens. A text changed meanwhile waits again.';
REVOKE ALL ON FUNCTION public.age_words_done(text, uuid, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.age_words_done(text, uuid, uuid, boolean) TO service_role;

CREATE FUNCTION public.minor_check_claim(p_limit integer)
RETURNS TABLE (id uuid, claim uuid, own text, before text, min_age integer)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
DECLARE
  v_off    boolean := NOT public.age_check_on();
  v_check  uuid;
  v_person uuid;
BEGIN
  -- switched off, or its tries used up: a person decides, and nobody is paused meanwhile
  FOR v_check, v_person IN SELECT k.id, k.person_id FROM public.age_checks k
    WHERE k.state = 'waiting' AND (v_off OR (k.tries >= 3 AND (k.lease_until IS NULL OR k.lease_until < now()))) ORDER BY k.created_at LOOP
    -- someone decides about them this moment: the next minute reads it again
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_person FOR UPDATE SKIP LOCKED;
    IF FOUND AND EXISTS (SELECT 1 FROM public.age_checks k WHERE k.id = v_check AND k.state = 'waiting') THEN
      PERFORM public.minor_to_person(v_check);
    END IF;
  END LOOP;
  IF v_off THEN
    RETURN;
  END IF;
  RETURN QUERY
  WITH due AS (
    SELECT k.id FROM public.age_checks k WHERE k.state = 'waiting' AND k.tries < 3 AND (k.lease_until IS NULL OR k.lease_until < now())
     ORDER BY k.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.age_checks k SET tries = k.tries + 1, claim = gen_random_uuid(), lease_until = now() + interval '3 minutes' FROM due WHERE k.id = due.id RETURNING k.*)
  SELECT t.id, t.claim, i.words,
         -- the other person's last message before it, so that "15" after "how old are you?" can be read
         (SELECT m.body FROM public.messages m WHERE m.conversation_id = i.conversation_id AND m.seq < i.seq AND m.sender_id IS DISTINCT FROM t.person_id
             AND m.state = 'delivered' ORDER BY m.seq DESC LIMIT 1),
         public.screening_dial('standing_min_age', t.home_country_code)::integer
    FROM taken t LEFT JOIN LATERAL public.age_item(t.item_kind, t.item_id) i ON true;
END
$claim$;
COMMENT ON FUNCTION public.minor_check_claim(integer) IS
  'cursor-stage3-x2 (contract 11): the checks the task minor_check reads now: the person''s own words, the message they answered and the adult age, nothing else of either person.';
REVOKE ALL ON FUNCTION public.minor_check_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_claim(integer) TO service_role;

CREATE FUNCTION public.minor_check_failed(p_check uuid, p_claim uuid, p_final boolean DEFAULT false)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_tries smallint;
BEGIN
  PERFORM 1 FROM public.profiles p WHERE p.user_id = (SELECT k.person_id FROM public.age_checks k WHERE k.id = p_check) FOR UPDATE;
  UPDATE public.age_checks k SET claim = NULL, lease_until = NULL WHERE k.id = p_check AND k.state = 'waiting' AND k.claim = p_claim RETURNING k.tries INTO v_tries;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  IF p_final OR v_tries >= 3 THEN
    PERFORM public.minor_to_person(p_check);
    RETURN 'person';
  END IF;
  RETURN 'failed';
END
$core$;
COMMENT ON FUNCTION public.minor_check_failed(uuid, uuid, boolean) IS
  'cursor-stage3-x2 (contract 11): a try of minor_check that gave no answer that stands: read again, or after three tries, or with the budget spent (p_final), left to a person.';
REVOKE ALL ON FUNCTION public.minor_check_failed(uuid, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_failed(uuid, uuid, boolean) TO service_role;

CREATE FUNCTION public.minor_check_record(p_check uuid, p_claim uuid, p_outcome text, p_quote text, p_reason text, p_note text, p_version text, p_model text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_off   boolean;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check AND k.state = 'waiting' AND k.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  -- an answer after its lease, or with the feature switched off meanwhile, decides nothing: a person does
  IF v_check.lease_until IS NULL OR v_check.lease_until <= now() OR NOT public.age_check_on() THEN
    RETURN public.minor_check_failed(p_check, p_claim, true);
  END IF;
  -- the rule is held here: a pause stands only on the person's own statement about themselves, quoted word for word
  IF p_outcome IS NULL OR p_outcome NOT IN ('pause', 'clear', 'unsure') OR p_reason IS NULL OR p_reason NOT IN ('ownAge', 'ownGrade', 'someoneElse', 'notStated')
     OR (p_outcome = 'pause' AND (p_reason NOT IN ('ownAge', 'ownGrade') OR NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id))) THEN
    RETURN public.minor_check_failed(p_check, p_claim);
  END IF;
  v_off := public.screening_dial('auto_decide.minor', v_check.home_country_code) = 0;
  UPDATE public.age_checks k
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_quote = nullif(left(btrim(p_quote), 280), ''), ai_note = nullif(left(btrim(p_note), 280), ''),
         ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
   WHERE k.id = p_check;
  IF v_off OR p_outcome = 'unsure' THEN
    PERFORM public.minor_to_person(p_check);
    RETURN CASE WHEN v_off THEN 'shadow' ELSE 'person' END;
  END IF;
  IF p_outcome = 'pause' THEN
    PERFORM public.minor_pause_write(p_check, p_quote, NULL, NULL);
    RETURN 'paused';
  END IF;
  PERFORM public.minor_case_close(p_check, 'clear', NULL, NULL);
  RETURN 'cleared';
END
$core$;
COMMENT ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) IS
  'cursor-stage3-x2 (contract 11): what minor_check answered, kept whole: a pause, a clear, or a person''s case; a shadow where the market''s switch is off.';
REVOKE ALL ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) TO service_role;

CREATE FUNCTION public.minor_appeal_to_person(p_pause uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_pause public.minor_pauses%ROWTYPE;
BEGIN
  INSERT INTO public.minor_appeals (pause_id, level, statement) SELECT a.pause_id, 2, a.statement FROM public.minor_appeals a WHERE a.pause_id = p_pause AND a.level = 1
  ON CONFLICT ON CONSTRAINT minor_appeals_once DO NOTHING;
  SELECT * INTO v_pause FROM public.minor_pauses p WHERE p.id = p_pause;
  PERFORM public.minor_to_person(v_pause.check_id);
  PERFORM public.notify_emit('appeal.result', v_pause.person_id, NULL, 'pause:' || p_pause::text || ':person', jsonb_build_object('kind', 'minor', 'state', 'person'));
END
$core$;
COMMENT ON FUNCTION public.minor_appeal_to_person(uuid) IS
  'cursor-stage3-x2 (contract 11): an appeal goes to a person by itself: the second level, the case open and due, its person told.';
REVOKE ALL ON FUNCTION public.minor_appeal_to_person(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_to_person(uuid) TO service_role;

CREATE FUNCTION public.minor_appeal_claim(p_limit integer)
RETURNS TABLE (id uuid, claim uuid, quoted text, before text, statement text, min_age integer)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
DECLARE
  v_off    boolean := NOT public.age_check_on();
  v_pause  uuid;
  v_person uuid;
BEGIN
  FOR v_pause, v_person IN SELECT p.id, p.person_id FROM public.minor_appeals a JOIN public.minor_pauses p ON p.id = a.pause_id
    WHERE a.level = 1 AND a.state = 'open' AND (v_off OR (a.tries >= 3 AND (a.lease_until IS NULL OR a.lease_until < now()))) ORDER BY a.created_at LOOP
    -- the person's row first; someone decides about them this moment: the next minute reads it again
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_person FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    UPDATE public.minor_appeals a SET state = 'left', decided_at = now(), claim = NULL, lease_until = NULL WHERE a.pause_id = v_pause AND a.level = 1 AND a.state = 'open';
    IF FOUND THEN
      PERFORM public.minor_appeal_to_person(v_pause);
    END IF;
  END LOOP;
  IF v_off THEN
    RETURN;
  END IF;
  RETURN QUERY
  WITH due AS (
    SELECT a.id FROM public.minor_appeals a WHERE a.level = 1 AND a.state = 'open' AND a.tries < 3 AND (a.lease_until IS NULL OR a.lease_until < now())
     ORDER BY a.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.minor_appeals a SET tries = a.tries + 1, claim = gen_random_uuid(), lease_until = now() + interval '3 minutes' FROM due WHERE a.id = due.id RETURNING a.*)
  SELECT t.id, t.claim, p.quote,
         (SELECT m.body FROM public.messages m WHERE m.conversation_id = i.conversation_id AND m.seq < i.seq AND m.sender_id IS DISTINCT FROM p.person_id
             AND m.state = 'delivered' ORDER BY m.seq DESC LIMIT 1),
         t.statement, public.screening_dial('standing_min_age', p.home_country_code)::integer
    FROM taken t JOIN public.minor_pauses p ON p.id = t.pause_id JOIN public.age_checks k ON k.id = p.check_id
    LEFT JOIN LATERAL public.age_item(k.item_kind, k.item_id) i ON true;
END
$claim$;
COMMENT ON FUNCTION public.minor_appeal_claim(integer) IS
  'cursor-stage3-x2 (contract 11): the appeals the task minor_appeal reads now: the quoted words, the message they answered, the statement and the adult age.';
REVOKE ALL ON FUNCTION public.minor_appeal_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_claim(integer) TO service_role;

CREATE FUNCTION public.minor_appeal_failed(p_appeal uuid, p_claim uuid, p_final boolean DEFAULT false)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_a public.minor_appeals%ROWTYPE;
BEGIN
  PERFORM 1 FROM public.profiles f WHERE f.user_id = (SELECT p.person_id FROM public.minor_pauses p JOIN public.minor_appeals a ON a.pause_id = p.id WHERE a.id = p_appeal) FOR UPDATE;
  UPDATE public.minor_appeals a SET claim = NULL, lease_until = NULL WHERE a.id = p_appeal AND a.level = 1 AND a.state = 'open' AND a.claim = p_claim RETURNING * INTO v_a;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  IF p_final OR v_a.tries >= 3 THEN
    UPDATE public.minor_appeals a SET state = 'left', decided_at = now() WHERE a.id = p_appeal;
    PERFORM public.minor_appeal_to_person(v_a.pause_id);
    RETURN 'person';
  END IF;
  RETURN 'failed';
END
$core$;
COMMENT ON FUNCTION public.minor_appeal_failed(uuid, uuid, boolean) IS
  'cursor-stage3-x2 (contract 11): a try of minor_appeal that gave no answer that stands: read again, or left to a person.';
REVOKE ALL ON FUNCTION public.minor_appeal_failed(uuid, uuid, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_failed(uuid, uuid, boolean) TO service_role;

CREATE FUNCTION public.minor_appeal_record(p_appeal uuid, p_claim uuid, p_outcome text, p_reason text, p_note text, p_version text, p_model text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_a     public.minor_appeals%ROWTYPE;
  v_pause public.minor_pauses%ROWTYPE;
  v_off   boolean;
BEGIN
  SELECT p.* INTO v_pause FROM public.minor_pauses p JOIN public.minor_appeals a ON a.pause_id = p.id WHERE a.id = p_appeal;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_pause.person_id FOR UPDATE;
  SELECT * INTO v_a FROM public.minor_appeals a WHERE a.id = p_appeal AND a.level = 1 AND a.state = 'open' AND a.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  IF v_a.lease_until IS NULL OR v_a.lease_until <= now() OR NOT public.age_check_on() THEN
    RETURN public.minor_appeal_failed(p_appeal, p_claim, true);
  END IF;
  -- grant and confirmed go together, and only together
  IF p_outcome IS NULL OR p_outcome NOT IN ('grant', 'keep') OR p_reason IS NULL OR p_reason NOT IN ('confirmed', 'notStated', 'contradicts', 'notExplained')
     OR (p_outcome = 'grant') <> (p_reason = 'confirmed') THEN
    RETURN public.minor_appeal_failed(p_appeal, p_claim);
  END IF;
  v_off := public.screening_dial('auto_decide.minor', v_pause.home_country_code) = 0;
  UPDATE public.minor_appeals a
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_note = nullif(left(btrim(p_note), 280), ''), ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
   WHERE a.id = p_appeal;
  IF p_outcome = 'grant' AND NOT v_off THEN
    PERFORM public.minor_pause_end(v_pause.id, NULL, nullif(left(btrim(p_note), 280), ''));
    RETURN 'granted';
  END IF;
  UPDATE public.minor_appeals a SET state = CASE WHEN v_off THEN 'left' ELSE 'kept' END, decided_at = now(), claim = NULL, lease_until = NULL WHERE a.id = p_appeal;
  PERFORM public.minor_appeal_to_person(v_pause.id);
  RETURN CASE WHEN v_off THEN 'shadow' ELSE 'person' END;
END
$core$;
COMMENT ON FUNCTION public.minor_appeal_record(uuid, uuid, text, text, text, text, text) IS
  'cursor-stage3-x2 (contract 11): what minor_appeal answered, kept whole: a grant ends the pause at once; a keep, or a shadow, goes to a person by itself.';
REVOKE ALL ON FUNCTION public.minor_appeal_record(uuid, uuid, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_record(uuid, uuid, text, text, text, text, text) TO service_role;


-- ------------------------------------------------------------ 9. the member's appeal
CREATE FUNCTION public.minor_appeal_open(p_statement text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_pause public.minor_pauses%ROWTYPE;
  v_text  text := public.case_text(p_statement, 500, true);
  v_again boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF v_text IS NULL OR char_length(v_text) < 10 THEN PERFORM public.door_refuse('badValue', 'statement'); END IF;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_ctx.uid FOR UPDATE;
  SELECT * INTO v_pause FROM public.minor_pauses p WHERE p.person_id = v_ctx.uid AND p.ended_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('notRefused'); END IF;
  IF EXISTS (SELECT 1 FROM public.minor_appeals a WHERE a.pause_id = v_pause.id) THEN PERFORM public.door_refuse('alreadyAppealed'); END IF;
  IF now() > v_pause.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_pause.home_country_code)::integer) THEN
    PERFORM public.door_refuse('appealWindowClosed');
  END IF;
  -- paused again after the AI released them once: a person reads this one
  v_again := EXISTS (SELECT 1 FROM public.minor_pauses p WHERE p.person_id = v_ctx.uid AND p.id <> v_pause.id AND p.ended_by_ai);
  INSERT INTO public.minor_appeals (pause_id, level, statement, state, decided_at)
  VALUES (v_pause.id, 1, v_text, CASE WHEN v_again THEN 'left' ELSE 'open' END, CASE WHEN v_again THEN now() END);
  IF v_again THEN
    PERFORM public.minor_appeal_to_person(v_pause.id);
  END IF;
  RETURN jsonb_build_object('ok', true, 'appeal', CASE WHEN v_again THEN 'person' ELSE 'reading' END);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('minor_appeal_open', 'appeal', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.minor_appeal_open(text) IS
  'cursor-stage3-x2 (contract 11): the caller''s own typed appeal of their own live pause; no document, photo or date of birth is asked for or kept.';
REVOKE ALL ON FUNCTION public.minor_appeal_open(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.minor_appeal_open(text) TO authenticated, service_role;


-- ------------------------------------------------------------ 10. what a pause and a closed track stop
ALTER TABLE public.standing_limits ADD COLUMN for_good boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.standing_limits.for_good IS
  'cursor-stage3-x2 (contract 11): the track is closed for good, by a person''s decision on a strikes case; ends_at is infinity.';
CREATE OR REPLACE FUNCTION public.message_frozen(p_sender uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $frozen$
  -- DEC-454: the state the posting gate reads (screening_posting_gate's own test: an ad of the person held with the severe mark, in a market
  -- whose switch is on), or a message of the person hidden by a hold that no later decision on it has replaced
  -- INC-1642 (DEC-642 (4)): a hold stops its sender when a person placed it or when it names a severe code, read as the routing core reads it
  -- (this verdict or an earlier pass of the same job and content); the judges' hold that names no rule hides the message and stops no one
  SELECT EXISTS (SELECT 1 FROM public.listings l
                  WHERE l.seller_id = p_sender AND l.status = 'held'
                    AND coalesce(l.screening->>'severe','false') = 'true'
                    AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0)
      OR EXISTS (SELECT 1 FROM public.messages m
                  CROSS JOIN LATERAL (SELECT v.decision, v.pass, v.codes, v.job_id, v.fingerprint FROM public.screening_verdicts v
                                       WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                                       ORDER BY v.created_at DESC, v.id DESC LIMIT 1) nv
                  WHERE m.sender_id = p_sender AND m.state = 'hidden' AND nv.decision = 'hold'
                    AND (nv.pass = 'person'
                         OR EXISTS (SELECT 1 FROM public.screening_policy p
                                     WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = m.country_code)
                                       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(nv.codes) c WHERE c ->> 'code' = p.code)
                                            OR EXISTS (SELECT 1 FROM public.screening_verdicts e, jsonb_array_elements(e.codes) c
                                                        WHERE e.job_id = nv.job_id AND e.fingerprint = nv.fingerprint AND c ->> 'code' = p.code)))))
      -- cursor-stage3-x2 (contract 11): or a pause by the under-18 rule
      OR public.minor_paused(p_sender)
$frozen$;;
CREATE OR REPLACE FUNCTION public.standing_state(p_person uuid, p_at timestamptz DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $state$
DECLARE
  v_at    timestamptz := coalesce(p_at, now());
  v_clean numeric;
  v_track text;
  v_live  integer;
  v_total integer := 0;
  v_ends  timestamptz;
  v_shut  boolean;
  v_out   jsonb := '{}'::jsonb;
  v_list  jsonb := '[]'::jsonb;
BEGIN
  -- the site row read directly: a door reads this reader, and screening_dial's refusal is not a person's to meet
  SELECT d.value INTO v_clean FROM public.screening_dials d WHERE d.dial = 'standing_clean_days' AND d.country_code IS NULL;
  IF v_clean IS NULL THEN
    RAISE EXCEPTION 'standing_state: the site row of standing_clean_days is missing';
  END IF;
  FOREACH v_track IN ARRAY ARRAY['posting', 'messaging'] LOOP
    -- a track's strikes live while its newest strike is younger than the clean days
    SELECT count(*) INTO v_live
      FROM public.standing_strikes s
     WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at
       AND EXISTS (SELECT 1 FROM public.standing_strikes t
                    WHERE t.person_id = p_person AND t.track = v_track AND t.overturned_at IS NULL AND t.created_at <= v_at
                      AND t.created_at > v_at - make_interval(days => v_clean::integer));
    -- cursor-stage3-x2 (contract 11): a track closed for good has no end to name
    SELECT max(lm.ends_at) FILTER (WHERE NOT lm.for_good), coalesce(bool_or(lm.for_good), false) INTO v_ends, v_shut
      FROM public.standing_limits lm
     WHERE lm.person_id = p_person AND lm.track = v_track AND lm.ended_at IS NULL AND lm.created_at <= v_at AND lm.ends_at > v_at;
    v_total := v_total + v_live;
    v_out := v_out || jsonb_build_object(v_track, jsonb_build_object('strikes', v_live, 'limit_ends', v_ends, 'closed', v_shut));
    IF v_live > 0 THEN
      v_list := v_list || coalesce((
        SELECT jsonb_agg(jsonb_build_object('id', s.id, 'track', s.track, 'code', s.code, 'step', s.step, 'severe', s.severe, 'at', s.created_at,
                                            -- cursor-stage3-x1b (INC-1704): what it was for, a Posting strike's ad (its
                                            -- internal id, INC-1715: the owner's own, a refused ad has no public page), and the
                                            -- person's own newest appeal of that item
                                            'kind', s.item_kind,
                                            'listing', CASE WHEN s.item_kind = 'listing'
                                                            THEN (SELECT l.id FROM public.listings l WHERE l.id = s.item_id) END,
                                            'appeal', (SELECT a.state FROM public.screening_appeals a
                                                        WHERE a.item_kind = s.item_kind AND a.item_id = s.item_id AND a.appellant_id = p_person
                                                        ORDER BY a.created_at DESC, a.level DESC LIMIT 1))
                         ORDER BY s.created_at DESC, s.id)
          FROM public.standing_strikes s
         WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at), '[]'::jsonb);
    END IF;
  END LOOP;
  RETURN v_out || jsonb_build_object('strikes', v_total, 'frozen', public.message_frozen(p_person), 'list', v_list,
                                     -- cursor-stage3-x2 (contract 11): the pause of the under-18 rule, as its person may read it
                                     'minor', public.minor_state(p_person));
END
$state$;;
CREATE OR REPLACE FUNCTION public.standing_apply(p_person uuid, p_track text, p_cause_kind text, p_cause_item uuid, p_code text, p_at timestamptz DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $apply$
DECLARE
  v_at      timestamptz := coalesce(p_at, now());
  v_window  numeric;
  v_days2   numeric;
  v_days3   numeric;
  v_country character(2);
  v_strike  public.standing_strikes%ROWTYPE;
  v_severe  boolean;
  v_step    integer;
  v_limit   uuid;
  v_shop    uuid;
BEGIN
  IF p_person IS NULL OR p_track IS NULL OR p_track NOT IN ('posting', 'messaging') OR p_cause_kind IS NULL OR p_cause_item IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- one person's ladder moves one strike at a time
  PERFORM 1 FROM public.profiles pr WHERE pr.user_id = p_person FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'badValue';
  END IF;
  IF p_code IS NULL THEN
    -- the item's hide lifted (its appeal overturned it): its strike ends with its limit; a severe one never does (DEC-447)
    UPDATE public.standing_strikes s SET overturned_at = v_at
     WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item AND s.person_id = p_person AND s.overturned_at IS NULL AND NOT s.severe
    RETURNING * INTO v_strike;
    IF NOT FOUND THEN
      RETURN 'unchanged';
    END IF;
    -- cursor-stage3-x2 (contract 11): a track a person closed for good opens again by a person's overturn alone, never by a judge's (the job has no caller)
    UPDATE public.standing_limits lm SET ended_at = v_at WHERE lm.strike_id = v_strike.id AND lm.ended_at IS NULL AND (NOT lm.for_good OR auth.uid() IS NOT NULL);
    RETURN 'overturned';
  END IF;
  IF EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.item_kind = p_cause_kind AND s.item_id = p_cause_item) THEN
    RETURN 'unchanged';
  END IF;
  SELECT d.value INTO v_window FROM public.screening_dials d WHERE d.dial = 'standing_window_days' AND d.country_code IS NULL;
  SELECT d.value INTO v_days2 FROM public.screening_dials d WHERE d.dial = 'standing_limit_days_2' AND d.country_code IS NULL;
  SELECT d.value INTO v_days3 FROM public.screening_dials d WHERE d.dial = 'standing_limit_days_3' AND d.country_code IS NULL;
  IF v_window IS NULL OR v_days2 IS NULL OR v_days3 IS NULL THEN
    RAISE EXCEPTION 'standing_apply: a site row of the ladder''s dials is missing';
  END IF;
  v_severe := EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = p_code AND p.kind = 'severe');
  SELECT d.home_country_code INTO v_country FROM public.user_directory d WHERE d.user_id = p_person;
  -- the step: this strike's place among the person's strikes on the track within the window
  v_step := least(4, 1 + (SELECT count(*) FROM public.standing_strikes s
                           WHERE s.person_id = p_person AND s.track = p_track AND s.overturned_at IS NULL
                             AND s.created_at <= v_at AND s.created_at > v_at - make_interval(days => v_window::integer)))::integer;
  -- cursor-stage3-x2 (contract 9): the shop the words were written for; the strike stays the writer's own
  v_shop := CASE p_cause_kind WHEN 'message' THEN (SELECT m.shop_id FROM public.messages m WHERE m.id = p_cause_item)
                              WHEN 'question' THEN (SELECT q.shop_id FROM public.listing_questions q WHERE q.id = p_cause_item AND q.asker_id <> p_person) END;
  INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, shop_id, home_country_code, created_at)
  VALUES (p_person, p_track, p_cause_kind, p_cause_item, p_code, v_severe, v_step, v_shop, v_country, v_at)
  RETURNING * INTO v_strike;
  PERFORM public.notify_emit('standing.strike', p_person, NULL, 'strike:' || v_strike.id::text,
                             jsonb_build_object('kind', p_track, 'level', v_step::text));
  -- contract 10: the shop's owner and managers hear too, once each; the writer has the notice above. Their notice carries no step of the writer's
  IF v_shop IS NOT NULL THEN
    PERFORM public.notify_emit('shop.strike', w.id, NULL, 'strike:' || v_strike.id::text, jsonb_build_object('shop', v_shop::text)
              || CASE WHEN p_cause_kind = 'message' THEN jsonb_build_object('conversation', (SELECT m.conversation_id::text FROM public.messages m WHERE m.id = p_cause_item))
                      ELSE jsonb_build_object('question', p_cause_item::text) END)
       FROM public.notice_people('shop.strike', NULL, v_shop) w(id) WHERE w.id <> p_person;
  END IF;
  IF v_severe THEN
    -- the freeze is the held item itself, read by message_frozen and the posting gate (DEC-454); a person lifts it
    RETURN 'frozen';
  END IF;
  IF v_step IN (2, 3) THEN
    INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, home_country_code, created_at)
    VALUES (p_person, p_track, v_strike.id,
            v_at + make_interval(days => (CASE WHEN v_step = 2 THEN v_days2 ELSE v_days3 END)::integer), v_country, v_at)
    RETURNING id INTO v_limit;
    PERFORM public.notify_emit('standing.limit', p_person, NULL, 'limit:' || v_limit::text,
                               jsonb_build_object('kind', p_track, 'level', v_step::text));
    RETURN 'limited';
  END IF;
  IF v_step = 4 THEN
    -- a person decides what follows (Decision 1): one open case per person and track
    INSERT INTO public.staff_cases (kind, person_id, track, strike_id, state, home_country_code)
    VALUES ('strikes', p_person, p_track, v_strike.id, 'open', v_country)
    ON CONFLICT DO NOTHING;
    RETURN 'case';
  END IF;
  RETURN 'warned';
END
$apply$;;
CREATE OR REPLACE FUNCTION public.screening_posting_gate(p_seller uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_state jsonb;
BEGIN
  IF p_seller IS NULL THEN
    PERFORM public.door_refuse('badValue', 'seller');
  END IF;
  -- Stage 2 (T1) — the pipeline's hold is an ad held with the severe mark: a person decides it; while one is open in a market that decides
  -- automatically the seller posts nothing. An ad a reviewer parked by hand from review carries no mark and stops no posting.
  IF EXISTS (SELECT 1 FROM public.listings l
              WHERE l.seller_id = p_seller AND l.status = 'held'
                AND coalesce(l.screening->>'severe','false') = 'true'
                AND public.screening_dial('auto_decide.listing', l.home_country_code) <> 0) THEN
    PERFORM public.door_refuse('postingHeld');
  END IF;
  -- the ladder: a severe code freezes posting with messaging (DEC-454); a posting limit holds posting until its end (the detail)
  v_state := public.standing_state(p_seller);
  -- cursor-stage3-x2 (contract 11): and a track closed for good holds it with no end
  IF (v_state ->> 'frozen')::boolean OR (v_state #>> '{posting,closed}')::boolean THEN
    PERFORM public.door_refuse('postingHeld');
  END IF;
  IF v_state #>> '{posting,limit_ends}' IS NOT NULL THEN
    PERFORM public.door_refuse('postingHeld', v_state #>> '{posting,limit_ends}');
  END IF;
END
$function$;;
CREATE OR REPLACE FUNCTION public.message_gate(p_sender uuid, p_listing uuid, p_conversation uuid DEFAULT NULL, p_other uuid DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $gate$
DECLARE
  -- DEC-652: an ad sold, closed or expired within this many days still takes messages in a conversation that exists.
  v_tail    constant integer := 30;
  v_status  text;
  v_sold_at timestamptz;
  v_expires timestamptz;
  v_ended   timestamptz;
  v_country character(2);
  v_limit   jsonb;
  v_seller  uuid;
  v_other   uuid;
  v_closed  timestamptz;
  v_party   uuid;
BEGIN
  IF p_sender IS NULL OR p_listing IS NULL THEN
    RETURN 'badValue';
  END IF;
  -- 1. a deactivated account writes nothing
  IF public.account_is_deactivated(p_sender) THEN
    RETURN 'accountDeactivated';
  END IF;
  -- 1a. cursor-stage3-b2 (DEC-454): a sender a severe code stopped writes nothing until a person decides (message_frozen)
  IF public.message_frozen(p_sender) THEN
    RETURN 'frozen';
  END IF;
  -- 2. a person who owes a Terms or Privacy acceptance writes nothing until it is given (as reveal_listing_contact asks)
  IF public.legal_acceptance_pending(p_sender, p_listing) THEN
    RETURN 'acceptanceRequired';
  END IF;
  -- 3. no message without a public name (DEC-669, DEC-690)
  -- cursor-stage3-x2 (contract 9): the name the other person reads: the seller's own when a member writes for the shop
  SELECT c.seller_id INTO v_party FROM public.conversations c WHERE c.id = p_conversation AND c.buyer_id <> p_sender;
  IF v_party IS NULL AND p_conversation IS NULL AND p_other IS NOT NULL THEN
    SELECT l.seller_id INTO v_party FROM public.listings l WHERE l.id = p_listing;
  END IF;
  v_party := coalesce(v_party, p_sender);
  IF public.seller_public_alias(v_party) IS NULL THEN
    RETURN 'noPublicName';
  END IF;
  -- 4. the ad: live ones, and ended ones for DEC-652's days
  SELECT l.status, l.sold_at, l.expires_at, l.seller_id INTO v_status, v_sold_at, v_expires, v_seller
    FROM public.listings l WHERE l.id = p_listing;
  IF NOT FOUND THEN
    RETURN 'listingNotAvailable';
  END IF;
  IF v_status IN ('active', 'reduced', 'paused') THEN
    NULL;
  ELSIF v_status IN ('sold', 'closed', 'expired') THEN
    -- sold: its own column; closed and expired: the newest state row that moved the ad to that status
    -- (an expired ad with no such row falls back to its deadline; a closed one with none is read as long ago)
    IF v_status = 'sold' THEN
      v_ended := v_sold_at;
    ELSE
      SELECT max(r.created_at) INTO v_ended
        FROM public.listing_revisions r
       WHERE r.listing_id = p_listing AND r.kind = 'state' AND r.after ->> 'status' = v_status;
      IF v_ended IS NULL AND v_status = 'expired' THEN
        v_ended := v_expires;
      END IF;
    END IF;
    IF v_ended IS NULL OR v_ended < now() - make_interval(days => v_tail) THEN
      RETURN 'listingNotAvailable';
    END IF;
  ELSE
    RETURN 'listingNotAvailable';
  END IF;
  v_country := public.listing_place_country(p_listing);
  IF v_country IS NULL THEN
    RETURN 'listingNotAvailable';
  END IF;
  -- 4a. cursor-stage3-x1 (DEC-682): the conversation, when one is named, is this ad's and the sender's, and no person ended it;
  -- the other person is its other party, or for a first message p_other (the asker a seller answers privately, ruling 1) or else
  -- the ad's seller; a block between the two, either way round, refuses either's new message
  IF p_conversation IS NOT NULL THEN
    SELECT CASE WHEN c.buyer_id = p_sender THEN c.seller_id ELSE c.buyer_id END INTO v_other
      FROM public.conversations c
     WHERE c.id = p_conversation AND c.listing_id = p_listing AND public.conversation_side(c.id, p_sender) IS NOT NULL;
    IF NOT FOUND THEN
      RETURN 'badValue';
    END IF;
    SELECT max(p.ended_at) INTO v_closed FROM public.conversation_parties p WHERE p.conversation_id = p_conversation;
    IF v_closed IS NOT NULL THEN
      RETURN 'conversationEnded';
    END IF;
  ELSE
    v_other := coalesce(p_other, v_seller);
  END IF;
  IF EXISTS (SELECT 1 FROM public.conversation_blocks b
              WHERE b.lifted_at IS NULL
                AND ((b.blocker_id IN (v_party, p_sender) AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id IN (v_party, p_sender)))) THEN
    RETURN 'blocked';
  END IF;
  -- 4a'. cursor-stage3-x2 (contract 11): the other person is paused: the same neutral answer as a block's, which names no reason
  IF public.minor_paused(v_other) THEN
    RETURN 'blocked';
  END IF;
  -- 4b. cursor-stage3-x2 (contract 9): the seller's shop is closed or suspended: nothing new, from either side
  IF EXISTS (SELECT 1 FROM public.shops s WHERE s.owner_id = v_seller AND s.state <> 'open') THEN
    RETURN 'shopClosed';
  END IF;
  -- 5. the ad's market has messaging off (a market with no row has it off)
  IF NOT public.market_feature_on(v_country, 'messages') THEN
    RETURN 'messagingClosed';
  END IF;
  -- 6. staff paused messages
  IF (public.pause_state() ->> 'messages')::boolean THEN
    RETURN 'paused';
  END IF;
  -- 7. a messaging limit (the ladder, DEC-663): the person still reads; the limit's end is the detail, as a door's code:detail
  v_limit := public.standing_state(p_sender) -> 'messaging';
  -- cursor-stage3-x2 (contract 11): closed for good, by a person's decision
  IF (v_limit ->> 'closed')::boolean THEN
    RETURN 'frozen';
  END IF;
  IF v_limit ->> 'limit_ends' IS NOT NULL THEN
    RETURN 'messagingLimited:' || (v_limit ->> 'limit_ends');
  END IF;
  RETURN NULL;
END
$gate$;;
CREATE OR REPLACE FUNCTION public.listing_messaging(p_listing text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx    public.door_ctx;
  v_id     uuid;
  v_seller uuid;
  v_status text;
  v_open   boolean := false;
  v_away   timestamptz;
  v_shut   text;
BEGIN
  v_ctx := public.door_context('public');
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id, l.seller_id, l.status INTO v_id, v_seller, v_status FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  -- open: the ad takes a first message (message_store's rule for a new conversation) and its market has messaging on (message_gate's);
  -- an ad that is not there and one a visitor may not see answer alike
  IF v_status IN ('active', 'reduced') THEN
    v_open := public.market_feature_on(public.listing_place_country(v_id), 'messages')
              -- contract 9: and the seller's shop, when there is one, is open
              AND NOT EXISTS (SELECT 1 FROM public.shops s WHERE s.owner_id = v_seller AND s.state <> 'open');
    -- contract 11: the seller is paused; every cause that closes messages here answers the gate's one neutral code, so none can be told apart
    v_open := v_open AND NOT public.minor_paused(v_seller);
    v_shut := CASE WHEN NOT v_open THEN 'blocked' END;
    -- contract 3: the seller's away end, while the seller is away and the ad is live
    SELECT t.away_until INTO v_away FROM public.seller_tools t WHERE t.user_id = v_seller AND t.away_until > now();
  END IF;
  IF v_ctx.uid IS NULL THEN
    RETURN jsonb_build_object('open', v_open, 'away_until', v_away, 'closed', v_shut);
  END IF;
  RETURN jsonb_build_object('open', v_open, 'away_until', v_away, 'closed', v_shut, 'own', coalesce(v_seller IN (SELECT public.acts_for(v_ctx.uid)), false),
                            'conversation', (SELECT c.id FROM public.conversations c WHERE c.listing_id = v_id AND c.buyer_id = v_ctx.uid));
END
$door$;;

-- ------------------------------------------------------------ 11. a report about a child, and the limits of the one who reports
CREATE FUNCTION public.reporter_limit(p_reporter uuid, p_country character, p_at timestamptz DEFAULT now())
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $limit$
  WITH dials AS (
    SELECT public.screening_dial('minor_unfounded_reason', p_country) AS reason, public.screening_dial('minor_unfounded_report', p_country) AS report,
           make_interval(days => public.screening_dial('minor_unfounded_window_days', p_country)::integer) AS span,
           make_interval(days => public.screening_dial('minor_report_pause_days', p_country)::integer) AS pause
  ), unfounded AS (
    SELECT c.closed_at AS at FROM public.staff_cases c WHERE c.reporter_id = p_reporter AND c.reason = 'minor' AND c.decision = 'clear' AND c.closed_at <= p_at)
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM unfounded u WHERE u.at > p_at - d.pause AND (SELECT count(*) FROM unfounded w WHERE w.at <= u.at AND w.at > u.at - d.span) >= d.report) THEN 'reportingPaused'
    WHEN (SELECT count(*) FROM unfounded u WHERE u.at > p_at - d.span) >= d.reason THEN 'reasonUnavailable' END
    FROM dials d
$limit$;
COMMENT ON FUNCTION public.reporter_limit(uuid, character, timestamp with time zone) IS
  'cursor-stage3-x2 (contract 11): what a reporter''s unfounded reports about a child close to them now: the reason, or every report; null for nothing.';
REVOKE ALL ON FUNCTION public.reporter_limit(uuid, character, timestamp with time zone) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reporter_limit(uuid, character, timestamp with time zone) TO service_role;

CREATE OR REPLACE FUNCTION public.conversation_report(p_conversation uuid, p_seq bigint, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_conv public.conversations%ROWTYPE;
  v_msg  public.messages%ROWTYPE;
  v_case uuid;
  v_job  uuid;
  v_note text;
  v_stop text;
  v_read boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_report');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 1
     OR p_reason IS NULL OR p_reason NOT IN ('scam', 'harassment', 'spam', 'minor', 'other') THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- cursor-stage3-x1b (DEC-715): the reporter's words go with other alone, 1 to 280 characters of plain text (no control character but
  -- a line's end); staff read them, no judge does
  IF p_note IS NOT NULL THEN
    v_note := regexp_replace(p_note, '^[[:space:]]+|[[:space:]]+$', '', 'g');
    IF p_reason <> 'other' OR char_length(v_note) NOT BETWEEN 1 AND 280
       OR translate(v_note, chr(10) || chr(13), '') ~ '[[:cntrl:]]' THEN
      PERFORM public.door_refuse('badValue', 'note');
    END IF;
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_ctx.uid
   WHERE c.id = p_conversation;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- the other person's own words, delivered: a person's message, never the caller's, an automatic one or one the judge hid
  SELECT m.* INTO v_msg
    FROM public.messages m
   WHERE m.conversation_id = v_conv.id AND m.seq = p_seq AND m.author_kind = 'person' AND m.state = 'delivered'
     -- the other side's message, never the caller's own or their shop's
     AND m.sender_id IS NOT NULL AND (m.sender_id = v_conv.buyer_id) <> (v_ctx.uid = v_conv.buyer_id);
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'seq'); END IF;
  -- cursor-stage3-x2 (contract 11): the limits of a reporter whose reports about a child kept proving unfounded
  v_stop := public.reporter_limit(v_ctx.uid, v_conv.country_code);
  IF v_stop = 'reportingPaused' THEN PERFORM public.door_refuse('reportingPaused'); END IF;
  IF v_stop = 'reasonUnavailable' AND p_reason = 'minor' THEN PERFORM public.door_refuse('reasonUnavailable'); END IF;
  -- a message a person of the staff has already delivered is no judge's to take back: its report goes to a person at once (DEC-601)
  v_read := coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v WHERE v.item_kind = 'message' AND v.item_id = v_msg.id AND v.decision IS NOT NULL
                       ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false);
  -- the ad's row first, as the store holds it, before the case and the job (the lock order: an ad, then the rows that hang on it)
  PERFORM 1 FROM public.listings l WHERE l.id = v_conv.listing_id FOR KEY SHARE;
  PERFORM 1 FROM public.conversations c WHERE c.id = v_conv.id FOR KEY SHARE;
  INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, note, state, home_country_code)
  VALUES ('report', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,
          -- cursor-stage3-x2 (DEC-725): every report is read first; one about a child by its own check, which leaves it to a person when in doubt
          CASE WHEN v_read AND p_reason <> 'minor' THEN 'open' ELSE 'review' END, v_conv.country_code)
  ON CONFLICT (reporter_id, message_id) WHERE kind = 'report' DO NOTHING
  RETURNING id INTO v_case;
  IF v_case IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- the second judge re-reads the message through the pipeline (file 5 lets a reported, delivered message be claimed)
  IF p_reason = 'minor' THEN
    PERFORM public.minor_case_open('report', 'message', v_msg.id, v_case);
  ELSIF NOT v_read THEN
    v_job := public.screening_enqueue('message', v_msg.id);
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_report', 'message_report', SQLERRM);
END
$door$;;
CREATE OR REPLACE FUNCTION public.message_report_settle(p_case uuid, p_staff boolean)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $settle$
DECLARE
  v_case    public.staff_cases%ROWTYPE;
  v_state   text;
  v_outcome text;
BEGIN
  IF p_case IS NULL OR p_staff IS NULL THEN
    RETURN 'badValue';
  END IF;
  SELECT sc.* INTO v_case FROM public.staff_cases sc WHERE sc.id = p_case AND sc.kind = 'report' FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'badValue';
  END IF;
  IF v_case.state <> 'review' THEN
    RETURN 'unchanged';
  END IF;
  -- cursor-stage3-x2 (contract 11): a report about a child is its own check's to end
  IF v_case.reason = 'minor' THEN
    RETURN 'pending';
  END IF;
  -- the judge late or refusing: the report becomes a case for staff, the reporter told when staff close it (bundle 2)
  IF p_staff THEN
    UPDATE public.staff_cases SET state = 'open' WHERE id = v_case.id;
    RETURN 'staff';
  END IF;
  -- the re-read must have ended: no job of the message still waits or runs
  IF EXISTS (SELECT 1 FROM public.screening_jobs j
              WHERE j.item_kind = 'message' AND j.item_id = v_case.message_id AND j.state IN ('queued', 'claimed')) THEN
    RETURN 'pending';
  END IF;
  SELECT m.state INTO v_state FROM public.messages m WHERE m.id = v_case.message_id;
  v_outcome := CASE WHEN v_state = 'hidden' THEN 'confirmed' ELSE 'cleared' END;
  PERFORM public.standing_case_close(v_case.id, v_outcome, NULL, NULL, NULL);
  RETURN v_outcome;
END
$settle$;;

-- ------------------------------------------------------------ 12. the proof
-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.message_frozen(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_frozen(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.standing_state(uuid,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid,timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.standing_apply(uuid,text,text,uuid,text,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_apply(uuid,text,text,uuid,text,timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.screening_posting_gate(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_posting_gate(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_gate(uuid,uuid,uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid,uuid,uuid,uuid) TO service_role;
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_report(uuid,bigint,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid,bigint,text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.message_report_settle(uuid,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_report_settle(uuid,boolean) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-11
-- (a) a delivered message and a live ad wait for the word check with the adult age of their market and the phrases of their language and country, one
-- marked for another country not among them, none when off; words found open one case and pause nobody; (b) the feature off, every check is a person's;
-- on, the job reads the person's words and the message before them; a quote not theirs, a part of a longer number, a reason that does not fit: a failed
-- try, and after three a person's case; (c) the market's switch at 0 keeps every answer a shadow; (d) at 1 a pause freezes posting and messaging, is told
-- and read by its person alone, and refuses both sides neutrally; (e) unsure is a person's, clear leaves no mark and counts for the reporter; (f) the
-- appeal: too short, a stranger's, twice; a grant with the wrong reason fails; a grant ends the pause with no strike; a second pause's appeal goes to a
-- person at once; a keep does, alerted and due; (g) the reporter's two limits by the time argument; (h) a track closed for good, which a
-- judge's overturn leaves and a person's ends; (i) the same words again, a late answer, the feature off meanwhile, the quote's edges, one closed code.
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
  v_conv  uuid;
  v_check uuid;
  v_claim uuid;
  v_seq   bigint;
  v_case  uuid;
  v_row   record;
  v_mine  text := 'I came to this country two years ago and I am a grown man, the number was a size';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f11-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_c, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c, v_s]) u, unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'message_report', 'appeal']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('standing_min_age', v_code, 19, 13, 25, false, true), ('auto_decide.minor', v_code, 0, 0, 1, true, true);
    -- another market's phrase hangs on a scratch country of its own
    INSERT INTO public.countries (code, name_en, is_active) VALUES ('XY', v_tag || ' other', true);
    INSERT INTO public.age_phrases (language, kind, form, country_code, is_on) VALUES
      (public.language_code('base'), 'school', 'i am in form {n} ' || v_tag, v_code, true), (public.language_code('base'), 'school', 'i am in year {n} ' || v_tag, NULL, false);
    INSERT INTO public.age_phrases (language, kind, form, country_code)
    VALUES (public.language_code('base'), 'school', 'i am in level {n} ' || v_tag, 'XY');
    v_conv := (public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'I want it') ->> 'conversation')::uuid;
    PERFORM public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'How old are you?');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), '15, but it costs 150');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'And another thing');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 14 today');
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE state IN ('queued', 'claimed') AND item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    -- (a)
    SELECT count(*) AS n, min(w.min_age) AS age, bool_and(w.phrases::text LIKE '%in form {n} ' || v_tag || '%') AS form, bool_or(w.phrases::text LIKE '%in level {n} ' || v_tag || '%' OR w.phrases::text LIKE '%in year {n} ' || v_tag || '%') AS other
      INTO v_row FROM public.age_words_next(500) w WHERE w.item_id = v_ad OR w.item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv);
    v_got := v_row.n;
    v_got := v_got || ' ' || v_row.age;
    v_got := v_got || ' ' || v_row.form::text;
    v_got := v_got || ' ' || v_row.other::text;
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.body LIKE '15%';
    SELECT w.turn INTO v_claim FROM public.age_words_next(500) w WHERE w.item_id = v_msg::uuid;
    v_got := v_got || ' ' || coalesce(public.age_words_done('message', v_msg::uuid, gen_random_uuid(), true)::text, 'waits');
    v_check := public.age_words_done('message', v_msg::uuid, v_claim, true);
    v_got := v_got || ' ' || (v_check IS NOT NULL)::text;
    v_got := v_got || ' ' || coalesce(public.minor_case_open('words', 'message', v_msg::uuid)::text, 'once');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (SELECT c.kind || ' ' || c.reason || ' ' || c.state FROM public.staff_cases c JOIN public.age_checks k ON k.case_id = c.id WHERE k.id = v_check);
    IF v_got IS DISTINCT FROM '6 19 true false waits true once false minor minor review' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (a): %', v_got; END IF;
    -- (b)
    v_got := (SELECT count(*)::text FROM public.minor_check_claim(20));
    v_got := v_got || ' ' || (SELECT k.state || ' ' || c.state || ' ' || (c.due_at < now() + interval '50 hours')::text FROM public.age_checks k JOIN public.staff_cases c ON c.id = k.case_id WHERE k.id = v_check);
    -- e2e-mig- park (DEC-350): switched inside the rolled-back block alone
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = 'age_check' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.age_checks SET state = 'waiting' WHERE id = v_check AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.staff_cases SET state = 'review' WHERE id = (SELECT k.case_id FROM public.age_checks k WHERE k.id = v_check) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || v_row.own || '/' || v_row.before || '/' || v_row.min_age;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 15', 'ownAge', 'n', 'v', 'm');
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', '15', 'someoneElse', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', '15', 'ownAge', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_quote_ok(v_b, '50', 'message', v_msg::uuid)::text;
    v_got := v_got || ' ' || public.minor_quote_ok(v_b, '15, but', 'message', v_msg::uuid)::text;
    v_got := v_got || ' ' || public.minor_quote_ok(v_a, '15', 'message', v_msg::uuid)::text;
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', NULL, 'ownAge', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM '0 person open true 15, but it costs 150/How old are you?/19 failed failed stale false true false person false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (b): %', v_got; END IF;
    -- (c)
    UPDATE public.age_checks SET state = 'waiting', tries = 0 WHERE id = v_check AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := public.minor_check_record(v_check, v_row.claim, 'pause', '15', 'ownAge', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (SELECT k.ai_outcome || ' ' || k.ai_shadow::text || ' ' || k.state FROM public.age_checks k WHERE k.id = v_check);
    IF v_got IS DISTINCT FROM 'shadow false pause true person' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (c): %', v_got; END IF;
    -- (d)
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.minor' AND country_code = v_code AND EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%');
    UPDATE public.age_checks SET state = 'waiting', tries = 0 WHERE id = v_check AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := public.minor_check_record(v_check, v_row.claim, 'pause', '15', 'ownAge', 'The person says 15', 'v', 'm');
    v_got := v_got || ' ' || public.message_gate(v_b, v_ad, v_conv);
    v_got := v_got || ' ' || public.message_gate(v_a, v_ad, v_conv);
    v_got := v_got || ' ' || (public.message_store(v_a, NULL, v_conv, gen_random_uuid(), 'x') ->> 'code');
    BEGIN
      PERFORM public.screening_posting_gate(v_b);
      v_got := v_got || ' posts';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN v_got := v_got || ' ' || SQLERRM;
    END;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'standing.paused' AND n.user_id = v_b);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.person_id = v_b);
    v_got := v_got || ' ' || (SELECT c.state || ' ' || c.outcome || ' ' || c.decision FROM public.staff_cases c JOIN public.age_checks k ON k.case_id = c.id WHERE k.id = v_check);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_ans := public.my_standing() -> 'minor';
    v_got := v_got || ' ' || (v_ans ->> 'code');
    v_got := v_got || ' ' || (v_ans ->> 'quote');
    v_got := v_got || ' ' || (v_ans ->> 'by');
    v_got := v_got || ' ' || coalesce(v_ans ->> 'appeal', 'none');
    v_got := v_got || ' ' || (v_ans ->> 'can_appeal');
    IF v_got IS DISTINCT FROM 'paused frozen blocked blocked postingHeld 1 0 closed confirmed pause minor 15 ai none true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (d): %', v_got; END IF;
    -- (f)
    v_got := (public.minor_appeal_open('Too short') ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'appeal');
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'message');
    v_got := v_got || ' ' || (public.my_standing() #>> '{minor,appeal}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := v_got || ' ' || v_row.quoted || '/' || v_row.before;
    v_got := v_got || ' ' || public.minor_appeal_record(v_row.id, v_row.claim, 'grant', 'notExplained', 'n', 'v', 'm');
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := v_got || ' ' || public.minor_appeal_record(v_row.id, v_row.claim, 'grant', 'confirmed', 'Says a grown man, a size', 'v', 'm');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || coalesce(public.message_gate(v_a, v_ad, v_conv), 'open');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.person_id = v_b);
    -- the person's later words, paused again, are a person's to read on appeal
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.body LIKE 'I am 14%';
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 14', 'ownAge', 'n', 'v', 'm');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'appeal');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT c.state || ' ' || (c.due_at < now() + interval '50 hours')::text FROM public.staff_cases c JOIN public.age_checks k ON k.case_id = c.id WHERE k.id = v_check);
    IF v_got IS DISTINCT FROM 'badValue:statement notRefused reading alreadyAppealed reading 15/How old are you? failed granted false open 0 paused person open true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (f): %', v_got; END IF;
    -- an answer after its lease decides nothing, and the appeal is a person's
    UPDATE public.minor_appeals SET state = 'open', decided_at = NULL WHERE level = 1 AND state = 'left' AND pause_id = (SELECT p.id FROM public.minor_pauses p WHERE p.person_id = v_b AND p.ended_at IS NULL) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    UPDATE public.minor_appeals SET lease_until = now() - interval '1 second' WHERE id = v_row.id AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := public.minor_appeal_record(v_row.id, v_row.claim, 'grant', 'confirmed', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'person true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (f, late): %', v_got; END IF;
    -- a kept appeal goes to a person by itself
    UPDATE public.minor_appeals SET state = 'open', decided_at = NULL WHERE level = 1 AND state = 'left' AND pause_id = (SELECT p.id FROM public.minor_pauses p WHERE p.person_id = v_b AND p.ended_at IS NULL) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    DELETE FROM public.minor_appeals a WHERE a.level = 2 AND a.pause_id = (SELECT p.id FROM public.minor_pauses p WHERE p.person_id = v_b AND p.ended_at IS NULL) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := public.minor_appeal_record(v_row.id, v_row.claim, 'keep', 'notStated', 'n', 'v', 'm');
    v_got := v_got || ' ' || (SELECT string_agg(a.level || a.state, ',' ORDER BY a.level) FROM public.minor_appeals a JOIN public.minor_pauses p ON p.id = a.pause_id WHERE p.person_id = v_b AND p.ended_at IS NULL);
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'person 1kept,2open true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (f, kept): %', v_got; END IF;
    PERFORM public.minor_pause_end(p.id, v_s, 'The proof ends it') FROM public.minor_pauses p WHERE p.person_id = v_b AND p.ended_at IS NULL;
    -- (e)
    SELECT m.seq, m.id INTO v_seq, v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.body LIKE 'And another%';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, v_seq, 'minor') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT k.id INTO v_check FROM public.age_checks k WHERE k.case_id = v_case;
    v_got := (SELECT c.state FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || public.message_report_settle(v_case, true);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'unsure', NULL, 'notStated', 'n', 'v', 'm');
    v_got := v_got || ' ' || (SELECT c.state FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    UPDATE public.age_checks SET state = 'waiting', tries = 0 WHERE id = v_check AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'clear', NULL, 'notStated', 'n', 'v', 'm');
    v_got := v_got || ' ' || (SELECT c.outcome || ' ' || c.decision FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'messages.report_closed' AND n.user_id = v_a);
    v_got := v_got || ' ' || (public.standing_state(v_b) ->> 'strikes');
    v_got := v_got || ' ' || (public.standing_state(v_b) ->> 'frozen');
    IF v_got IS DISTINCT FROM 'review pending person open false cleared cleared clear 1 0 false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (e): %', v_got; END IF;
    -- (i) the same words again are the same check: a report of them ends as the check stands now, here released
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 14 today');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 13 now');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 12 now');
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id = v_conv AND state = 'pending' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    SELECT m.seq, m.id INTO v_seq, v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.body = 'I am 14 today' ORDER BY m.seq DESC LIMIT 1;
    v_got := coalesce(public.minor_case_open('words', 'message', v_msg::uuid)::text, 'once');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.conversation_report(v_conv, v_seq, 'minor') ->> 'case')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT c.state || ' ' || c.outcome || ' ' || c.decision FROM public.staff_cases c WHERE c.id = v_case);
    -- an answer after its lease, and one that finds the feature off, pause nobody
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.body = 'I am 13 now';
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    UPDATE public.age_checks SET lease_until = now() - interval '1 second' WHERE id = v_check AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 13', 'ownAge', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.body = 'I am 12 now';
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    -- e2e-mig- park (DEC-350): switched inside the rolled-back block alone
    UPDATE public.ai_features SET enabled = false, off_reason = 'staff', off_at = now() WHERE feature = 'age_check' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 12', 'ownAge', 'n', 'v', 'm');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    -- the quote's edges, in every script: a word is never cut, and a number may follow a joined letter
    v_got := v_got || ' ' || (SELECT string_agg(public.minor_quote_ok(v_a, x.quote, 'listing', v_ad)::text, ',' ORDER BY x.o) FROM (VALUES (1, 'ዓመት ልጅ'), (2, 'መት ልጅ'), (3, 'ዓመት ል'), (4, '15 ዓመት'), (5, '5 ዓመት')) x (o, quote));
    IF v_got IS DISTINCT FROM 'once closed cleared release person false person false false,false,false,false,false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (i): %', v_got; END IF;
    UPDATE public.listings SET description = 'የ15 ዓመት ልጅ' WHERE id = v_ad AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_got := (SELECT string_agg(public.minor_quote_ok(v_a, x.quote, 'listing', v_ad)::text, ',' ORDER BY x.o) FROM (VALUES (1, 'ዓመት ልጅ'), (2, 'መት ልጅ'), (3, 'ዓመት ል'), (4, '15 ዓመት'), (5, '5 ዓመት')) x (o, quote));
    -- the ad page says one and the same thing of a paused seller, a closed shop and a market with messages off
    v_check := public.minor_case_open('words', 'listing', v_ad);
    PERFORM public.minor_pause_write(v_check, '15 ዓመት ልጅ', v_s, 'The proof pauses the seller');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    v_ans := public.listing_messaging(v_pub);
    v_got := v_got || ' ' || (v_ans ->> 'open');
    v_got := v_got || ' ' || (v_ans ->> 'closed');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.minor_pause_end(p.id, v_s, 'The proof ends it') FROM public.minor_pauses p WHERE p.person_id = v_a AND p.ended_at IS NULL;
    INSERT INTO public.shops (owner_id, home_country_code, state) VALUES (v_a, v_code, 'closed');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    v_got := v_got || ' ' || (public.listing_messaging(v_pub) = v_ans)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    DELETE FROM public.shops WHERE owner_id = v_a AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.market_features SET state = 'off' WHERE country_code = v_code AND feature = 'messages';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    v_got := v_got || ' ' || (public.listing_messaging(v_pub) = v_ans)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature = 'messages';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_c::text)::text, true);
    v_got := v_got || ' ' || (public.listing_messaging(v_pub) ->> 'open');
    v_got := v_got || ' ' || coalesce(public.listing_messaging(v_pub) ->> 'closed', 'none');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'true,false,false,true,false false blocked true true true none' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (d, i): %', v_got; END IF;
    -- (g)
    v_got := coalesce(public.reporter_limit(v_a, v_code), 'none');
    FOR i IN 1..4 LOOP
      INSERT INTO public.staff_cases (kind, person_id, reporter_id, reason, state, outcome, decision, closed_at, home_country_code) VALUES ('report', v_b, v_a, 'minor', 'closed', 'cleared', 'clear', now() - make_interval(mins => i), v_code);
      IF i IN (1, 2) THEN v_got := v_got || ' ' || coalesce(public.reporter_limit(v_a, v_code), 'none'); END IF;
    END LOOP;
    v_got := v_got || ' ' || public.reporter_limit(v_a, v_code);
    v_got := v_got || ' ' || public.reporter_limit(v_a, v_code, now() + interval '31 days');
    v_got := v_got || ' ' || coalesce(public.reporter_limit(v_a, v_code, now() + interval '91 days'), 'none');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || (public.conversation_report(v_conv, v_seq, 'spam') ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    DELETE FROM public.staff_cases c WHERE c.reporter_id = v_a AND c.message_id IS NULL AND c.closed_at < now() - interval '150 seconds' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || (public.conversation_report(v_conv, v_seq, 'minor') ->> 'message');
    IF v_got IS DISTINCT FROM 'none none reasonUnavailable reportingPaused reasonUnavailable none reportingPaused reasonUnavailable' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (g): %', v_got; END IF;
    -- (h)
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.standing_apply(v_b, 'messaging', 'message', v_msg::uuid, 'scam');
    INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, for_good, home_country_code) SELECT v_b, 'messaging', s.id, 'infinity', true, v_code FROM public.standing_strikes s WHERE s.item_id = v_msg::uuid;
    v_ans := public.standing_state(v_b);
    v_got := (v_ans #>> '{messaging,closed}');
    v_got := v_got || ' ' || coalesce(v_ans #>> '{messaging,limit_ends}', 'no end');
    v_got := v_got || ' ' || (v_ans #>> '{posting,closed}');
    v_got := v_got || ' ' || public.message_gate(v_b, v_ad, v_conv);
    IF v_got IS DISTINCT FROM 'true no end false frozen' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (h): %', v_got; END IF;
    -- a judge's overturn ends the strike and leaves what a person closed for good
    v_got := public.standing_apply(v_b, 'messaging', 'message', v_msg::uuid, NULL);
    v_got := v_got || ' ' || (public.standing_state(v_b) #>> '{messaging,closed}');
    UPDATE public.standing_strikes SET overturned_at = NULL WHERE item_id = v_msg::uuid AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || public.standing_apply(v_b, 'messaging', 'message', v_msg::uuid, NULL);
    v_got := v_got || ' ' || (public.standing_state(v_b) #>> '{messaging,closed}');
    IF v_got IS DISTINCT FROM 'overturned true overturned false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof (h, overturned): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-11-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-11-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f11-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 11 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-11
INSERT INTO public.migration_marks (version) VALUES ('20261224031000') ON CONFLICT DO NOTHING;
