-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 12 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 15, A LETTER CARRIES ITS TOPIC: a request keeps the topic and the answer it was written from; the two writers take
--   them, the four readers answer them, and the staff list reads by topic.
-- Chained after the mark 20261227131000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131000') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the mark 20261227131000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131100') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the mark 20261227131100 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_case(uuid, bigint, integer)'::regprocedure)
     IS DISTINCT FROM 'db695b936c8ffbc49f4161b40755cace' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live my_case is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_cases(timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '8f5b6fe9045a169e197829d70552ff6c' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live my_cases is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_case(uuid)'::regprocedure)
     IS DISTINCT FROM 'ac30bd0c79a2bb8e5b0211f2cb0eb756' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live admin_case is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_start(text, uuid, text, text, uuid, jsonb, text)'::regprocedure)
     IS DISTINCT FROM 'ebe639184e7172fb7be0e88bb8bd6b3a' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live case_start is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_open(text, text, text, uuid, jsonb)'::regprocedure)
     IS DISTINCT FROM 'b045f1b3a6d514b5ced20d039453935c' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live case_open is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_contact_open(uuid, text, text, text, text, text, uuid)'::regprocedure)
     IS DISTINCT FROM '8daada2b19a97ee61a4d39101323e36b' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live case_contact_open is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_cases(text, text, boolean, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM '359d9b308101c3b292be2f34e557aa2d' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12: the live admin_cases is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a request's topic and answer
ALTER TABLE public.staff_cases
  ADD COLUMN topic    text NULL REFERENCES public.help_topics (key) ON DELETE SET NULL,
  ADD COLUMN question text NULL REFERENCES public.desk_answer_places (key) ON DELETE SET NULL;
CREATE INDEX staff_cases_topic_idx ON public.staff_cases (topic) WHERE topic IS NOT NULL;
CREATE INDEX staff_cases_question_idx ON public.staff_cases (question) WHERE question IS NOT NULL;
CREATE FUNCTION public.help_letter_bad(p_topic text, p_question text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $bad$
  -- which of the two is not on the Help page of any market: its topic on, its answer on and under that topic
  SELECT CASE
    WHEN p_topic IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.help_topics t WHERE t.key = p_topic AND t.is_on) THEN 'topic'
    WHEN p_question IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.desk_answer_places p JOIN public.help_topics t ON t.key = p.topic AND t.is_on
       WHERE p.key = p_question AND (p_topic IS NULL OR p.topic = p_topic)
         AND EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = p.key AND a.is_on)) THEN 'question' END
$bad$;
COMMENT ON FUNCTION public.help_letter_bad(text, text) IS
  'cursor-stage3-x3 (contract 15): what a letter names that the Help page does not show: topic, question, or null.';
REVOKE ALL ON FUNCTION public.help_letter_bad(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.help_letter_bad(text, text) TO service_role;

CREATE FUNCTION public.help_letter_topic(p_topic text, p_question text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $topic$
  SELECT coalesce(p_topic, (SELECT p.topic FROM public.desk_answer_places p WHERE p.key = p_question))
$topic$;
COMMENT ON FUNCTION public.help_letter_topic(text, text) IS
  'cursor-stage3-x3 (contract 15): the topic a letter is kept under: the one it names, else its answer''s.';
REVOKE ALL ON FUNCTION public.help_letter_topic(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.help_letter_topic(text, text) TO service_role;

DROP FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text);
CREATE FUNCTION public.case_start(p_kind text, p_person uuid, p_subject text, p_text text, p_client uuid, p_facts jsonb, p_language text,
                                  p_topic text DEFAULT NULL, p_question text DEFAULT NULL)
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
  INSERT INTO public.staff_cases (kind, person_id, subject, state, facts, client_id, language, topic, question, home_country_code)
  VALUES (p_kind, p_person, p_subject, 'new', p_facts, p_client, p_language, p_topic, p_question,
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
COMMENT ON FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text, text, text) IS
  'THE ONE BIRTH of a request with letters; a retry with the client''s id answers the one that stands. cursor-stage3-x3 (contract 15): with its topic and answer.';
REVOKE ALL ON FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_start(text, uuid, text, text, uuid, jsonb, text, text, text) TO service_role;

DROP FUNCTION public.case_open(text, text, text, uuid, jsonb);
CREATE FUNCTION public.case_open(p_kind text, p_subject text, p_text text, p_client uuid, p_facts jsonb DEFAULT NULL,
                                 p_topic text DEFAULT NULL, p_question text DEFAULT NULL)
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
  v_bad     text := public.help_letter_bad(p_topic, p_question);
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'case_open');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_kind IS NULL OR NOT EXISTS (SELECT 1 FROM public.staff_case_kinds k WHERE k.kind = p_kind AND k.member_opens) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF v_subject IS NULL THEN PERFORM public.door_refuse('badValue', 'subject'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  -- cursor-stage3-x3 (contract 15): the topic and the answer it is written from, as the Help page shows them
  IF v_bad IS NOT NULL THEN PERFORM public.door_refuse('badValue', v_bad); END IF;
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
    CASE WHEN p_kind = 'place' THEN jsonb_build_object('country', p_facts ->> 'country', 'place', v_place) END, NULL,
    public.help_letter_topic(p_topic, p_question), p_question));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_open', 'case_open', SQLERRM);
END
$open$;
COMMENT ON FUNCTION public.case_open(text, text, text, uuid, jsonb, text, text) IS
  'A signed-in person writes to the desks. cursor-stage3-x3 (contract 15): the request keeps the topic and the answer it was written from.';
REVOKE ALL ON FUNCTION public.case_open(text, text, text, uuid, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_open(text, text, text, uuid, jsonb, text, text) TO authenticated, service_role;

DROP FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid);
CREATE FUNCTION public.case_contact_open(p_person uuid, p_email text, p_subject text, p_text text, p_language text, p_token_hash text, p_client uuid,
                                         p_topic text DEFAULT NULL, p_question text DEFAULT NULL)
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
  v_bad     text := public.help_letter_bad(p_topic, p_question);
  v_topic   text := public.help_letter_topic(p_topic, p_question);
BEGIN
  IF v_subject IS NULL OR v_text IS NULL OR p_client IS NULL
     OR (p_person IS NULL) = (p_email IS NULL) OR (p_email IS NULL) <> (p_token_hash IS NULL) THEN
    RAISE EXCEPTION 'case_contact_open: a signed-in person, or a typed address with its link';
  END IF;
  -- cursor-stage3-x3 (contract 15): a topic or an answer that is not on the Help page is told to the route, and nothing is written
  IF v_bad IS NOT NULL THEN
    RETURN jsonb_build_object('bad', v_bad);
  END IF;
  IF p_person IS NOT NULL THEN
    RETURN jsonb_build_object('case', public.case_start('contact', p_person, v_subject, v_text, p_client, NULL, p_language, v_topic, p_question), 'mail', false);
  END IF;
  -- a signed-out person's case has no country: the site's row
  v_hours := public.screening_dial('contact_confirm_hours', NULL)::integer;
  -- one confirmation mail for an address while its link lives: the link confirms every case the address opened
  PERFORM pg_advisory_xact_lock(hashtextextended('case_contact:' || v_email, 0));
  v_mail := NOT EXISTS (SELECT 1 FROM public.staff_case_addresses a
                         WHERE a.email = v_email AND a.confirmed_at IS NULL AND a.token_ends_at > now()
                           -- mailed, or on its way now; one whose sender died is sent again
                           AND (a.mailed_at IS NOT NULL OR a.updated_at > now() - interval '10 minutes'));
  v_id := public.case_start('contact', NULL, v_subject, v_text, p_client, NULL, p_language, v_topic, p_question);
  INSERT INTO public.staff_case_addresses (case_id, email, token_hash, token_ends_at)
  VALUES (v_id, v_email, CASE WHEN v_mail THEN p_token_hash END, CASE WHEN v_mail THEN now() + make_interval(hours => v_hours) END)
  -- the same send again: its own row, a fresh link only when none lives
  ON CONFLICT (case_id) DO UPDATE SET token_hash = EXCLUDED.token_hash, token_ends_at = EXCLUDED.token_ends_at, mailed_at = NULL
    WHERE v_mail AND staff_case_addresses.confirmed_at IS NULL AND staff_case_addresses.email = EXCLUDED.email;
  v_mail := v_mail AND FOUND;
  RETURN jsonb_build_object('case', v_id, 'mail', v_mail);
END
$contact$;
COMMENT ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid, text, text) IS
  'The contact route''s writer. cursor-stage3-x3 (contract 15): with the topic and the answer; one that is not on the page is answered as bad and nothing is written.';
REVOKE ALL ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid, text, text) TO service_role;


-- ------------------------------------------------------------ 2. who reads them
DROP FUNCTION public.admin_cases(text, text, boolean, timestamptz, uuid, integer);
CREATE FUNCTION public.admin_cases(p_desk text, p_state text DEFAULT NULL, p_mine boolean DEFAULT false,
                                   p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25,
                                   p_topic text DEFAULT NULL)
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
  IF p_topic IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.help_topics t WHERE t.key = p_topic) THEN PERFORM public.door_refuse('badValue', 'topic'); END IF;
  IF p_mine IS NULL OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  WITH page AS (
    SELECT c.*, row_number() OVER (ORDER BY c.last_letter_at DESC, c.id DESC) AS rn
      FROM public.staff_cases c
     WHERE c.desk = p_desk
       -- no state named: every case that is not closed
       AND CASE WHEN p_state IS NULL THEN c.state <> 'closed' ELSE c.state = p_state END
       AND (p_topic IS NULL OR c.topic = p_topic)
       AND (NOT p_mine OR c.owner_id = auth.uid())
       AND (v_ctx.countries IS NULL OR c.home_country_code = ANY (v_ctx.countries))
       AND (p_before IS NULL OR (c.last_letter_at, c.id) < (p_before, p_before_id))
     ORDER BY c.last_letter_at DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.kind, 'desk', g.desk, 'state', g.state, 'subject', g.subject, 'topic', g.topic, 'question', g.question, 'country', g.home_country_code,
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
COMMENT ON FUNCTION public.admin_cases(text, text, boolean, timestamptz, uuid, integer, text) IS
  'A desk''s requests by page, in the caller''s countries. cursor-stage3-x3 (contract 15): each with its topic and answer, and by topic.';
REVOKE ALL ON FUNCTION public.admin_cases(text, text, boolean, timestamptz, uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cases(text, text, boolean, timestamptz, uuid, integer, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_case(p_case uuid)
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
    'id', v_case.id, 'kind', v_case.kind, 'desk', v_case.desk, 'state', v_case.state, 'subject', v_case.subject, 'topic', v_case.topic, 'question', v_case.question, 'country', v_case.home_country_code,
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
CREATE OR REPLACE FUNCTION public.my_case(p_case uuid, p_after bigint DEFAULT 0, p_limit integer DEFAULT 50)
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
           'id', v_case.id, 'kind', v_case.kind, 'subject', v_case.subject, 'topic', v_case.topic, 'question', v_case.question, 'state', v_case.state, 'at', v_case.created_at,
           'facts', v_case.facts, 'seen', v_case.person_seen_seq,
           'letters', coalesce(jsonb_agg(jsonb_build_object('seq', g.seq, 'author', g.author, 'text', g.body, 'at', g.created_at) ORDER BY g.seq)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$mycase$;
CREATE OR REPLACE FUNCTION public.my_cases(p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 20)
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
             'id', g.id, 'kind', g.kind, 'subject', g.subject, 'topic', g.topic, 'question', g.question, 'state', g.state, 'at', g.created_at, 'last_letter_at', g.last_letter_at,
             'unread', (SELECT count(*) FROM public.staff_case_letters l
                         WHERE l.case_id = g.id AND NOT l.internal AND l.author <> 'person' AND l.seq > g.person_seen_seq)) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$mine$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.my_case(uuid, bigint, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_case(uuid, bigint, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_cases(timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_cases(timestamptz, uuid, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_case(uuid) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-12
-- (a) a letter carries its topic and its answer to its person and to the staff list; an answer alone brings its topic; (b) what is not on the page is
-- refused and writes nothing; (c) the route's writer the same
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_x      uuid := gen_random_uuid();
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
  v_topic  text;
  v_key    text;
  v_case   uuid;
  v_base   text := public.language_code('base');
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f12-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 12 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_o, v_x]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_o, v_x) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_o, v_x]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 12 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_o, v_x]) u, unnest(ARRAY['case_open']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_o, v_o, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_o, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-sup', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-sup' AND (r.name, p.action) IN (('support', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-sup';
    v_topic := 'e2e_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr');
    v_key := v_topic || '_a';
    INSERT INTO public.help_topics (key, sort, kind, names, is_on) VALUES (v_topic, 1, 'help', jsonb_build_object(v_base, 'e2e'), true), (v_topic || '_off', 1, 'help', jsonb_build_object(v_base, 'e2e'), false);
    INSERT INTO public.desk_answers (key, language, question, answer, is_on) VALUES (v_key, v_base, 'e2e?', 'e2e', true), (v_topic || '_b', v_base, 'e2e?', 'e2e', true);
    INSERT INTO public.desk_answer_places (key, topic) VALUES (v_key, v_topic), (v_topic || '_b', NULL);
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_case := (public.case_open('help', 'e2e subject', 'e2e words', gen_random_uuid(), NULL, NULL, v_key) ->> 'case')::uuid;
    v_got := (SELECT (c.topic = v_topic AND c.question = v_key)::text FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || (public.my_case(v_case) ->> 'topic' = v_topic)::text;
    v_got := v_got || ' ' || (public.my_cases() #>> '{rows,0,question}' = v_key)::text;
    v_got := v_got || ' ' || (public.case_open('help', 'e2e subject', 'e2e words', gen_random_uuid()) ->> 'ok');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (SELECT string_agg((r ->> 'id' = v_case::text)::text, ',') FROM jsonb_array_elements(public.admin_cases('support', NULL, false, NULL, NULL, 25, v_topic) -> 'rows') r);
    v_got := v_got || ' ' || (public.admin_case(v_case) ->> 'question' = v_key)::text;
    IF v_got IS DISTINCT FROM 'true true true true true true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 12 proof (a): the letter answered %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_x::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_x::text)::text, true);
    v_got := (public.case_open('help', 'e2e subject', 'e2e words', gen_random_uuid(), NULL, v_topic || '_off') ->> 'message');
    v_got := v_got || ' ' || (public.case_open('help', 'e2e subject', 'e2e words', gen_random_uuid(), NULL, v_topic, v_topic || '_b') ->> 'message');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_cases c WHERE c.person_id = v_x);
    IF v_got IS DISTINCT FROM 'badValue:topic badValue:question 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 12 proof (b): the letter answered %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (public.case_contact_open(NULL, v_tag || '@example.invalid', 'e2e subject', 'e2e words', v_base, repeat('a', 64), gen_random_uuid(), v_topic || 'x') ->> 'bad');
    v_case := (public.case_contact_open(NULL, v_tag || '@example.invalid', 'e2e subject', 'e2e words', v_base, repeat('a', 64), gen_random_uuid(), v_topic) ->> 'case')::uuid;
    v_got := v_got || ' ' || (SELECT count(*) || ':' || bool_and(c.id = v_case AND c.topic = v_topic)::text FROM public.staff_cases c JOIN public.staff_case_addresses a ON a.case_id = c.id WHERE a.email = v_tag || '@example.invalid');
    IF v_got IS DISTINCT FROM 'topic 1:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 12 proof (c): the route''s writer answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-12-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-12-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f12-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 12 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-12
INSERT INTO public.migration_marks (version) VALUES ('20261227131100') ON CONFLICT DO NOTHING;
