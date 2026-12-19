-- e2e-areas: messages
-- cursor-stage3-x1 file 5 of 5: the question kind (brief docs/governance/briefs/cursor-stage3-x1.md, contracts 7 and 10; DEC-672, DEC-690,
-- INC-1674), and the re-read of a reported message (contract 4, DEC-682).
--   1. screening_kinds: the kind question, not built until this file's end, after every branch exists.
--   2. listing_questions (new): a question a person asks under an ad, and the seller's public answer; each part waits for the judge
--      (state, answer_state: pending, passed, hidden). A pair is published (published_at) once the question and the answer have passed;
--      it is the ad's content and follows the ad (DEC-690: deleted with it, shown only while the ad is live). A private answer is a
--      message (ruling 1, DEC-707): the row keeps no text of it, only that it was answered privately (answered_at, answer_public false).
--   3. New, service-only: question_verdict_outcome (a pass passes; any other decision hides, with the code message_verdict_outcome names, so
--      the ladder strikes for the same codes as a message's); message_gate_refuse (message_gate's answer as the door's refusal, each code
--      a literal: the one gate of person-to-person text for a door on the shell); screening_verdicts_gone (the remover of a non-ad verdict,
--      INC-1674: a statement trigger on the deletes of messages and listing_questions).
--   4. Redeclared whole, each the live body but for its named changes (the post-checks put each change back and compare the old md5):
--      screening_item_country, screening_material, screening_enqueue, screening_gate, screening_person_verdict, screening_claim and
--      screening_apply each gain the question branch in the form of the message branch; screening_claim and screening_apply also read a
--      delivered message again while a party's report of it is in review (the second judge, no verdict older than the report reused);
--      screening_verdicts_final lets a message's or a question's verdict be deleted once its item is gone. Ruling 1: screening_claim,
--      screening_gate and screening_apply answer the appeal stage for a message and a question (the hidden item read again by the appeal
--      judge, delivered or passed by a pass), and screening_appeal_close_core closes such an appeal on its item shown again (an overturn
--      ends the strike and its limit through standing_appeal_overturned, and appeal.result tells the person); screening_material gives an
--      answer its question as quoted context (G54 b). message_store, whole: THE STORE'S SECOND NAMED CASE, the seller's first message to
--      the asker of a question on the seller's own ad, its private answer (p_question, listing_question_answer's call alone).
--   5. Doors: listing_question_ask and listing_question_answer (owner, rate-gated message_send, the messages pause and the rest of
--      message_gate before any write); a private answer goes through message_store into the ad's conversation with the asker, judged
--      as a message and told by messages.received_buying, and makes no question job. listing_questions, the public read door (published
--      pairs of a live ad, keyset paged on published_at and id, as my_conversations).
--   6. appeal_strike (new door, owner, rate-gated appeal; ruling 1): the strike's own person appeals a strike a message or a question
--      gave (an ad's strike keeps appeal_listing): once per strike, never for a severe code (DEC-447), the sentence cleaned and bounded as
--      appeal_listing's; the appeal names the strike's kind, item and verdict, and its job goes to the appeal judge.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 4 (the mark 20261219170300); the kind is built
-- on the line before the mark, the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261219170300') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5: the mark 20261219170300 of file 4 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219170400') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5: a mark at or past 20261219170400 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'question')
     OR to_regclass('public.listing_questions') IS NOT NULL
     OR to_regprocedure('public.question_verdict_outcome(text,jsonb)') IS NOT NULL
     OR to_regprocedure('public.message_gate_refuse(text)') IS NOT NULL
     OR to_regprocedure('public.screening_verdicts_gone()') IS NOT NULL
     OR to_regprocedure('public.listing_question_ask(uuid,text)') IS NOT NULL
     OR to_regprocedure('public.listing_question_answer(uuid,text,boolean)') IS NOT NULL
     OR to_regprocedure('public.listing_questions(uuid,timestamptz,uuid,integer)') IS NOT NULL
     OR to_regprocedure('public.appeal_strike(uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_item_country(text,uuid)'::regprocedure)
       IS DISTINCT FROM 'e2847f628b485061975bb94685517ed4'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure)
       IS DISTINCT FROM '459dc8e4b4ced61ec684ed16f3106fb6'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure)
       IS DISTINCT FROM 'b47c23d7c031b3dedfad79b795a0abed'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_gate(text,uuid,text)'::regprocedure)
       IS DISTINCT FROM '03066dfc67a1728fe003f892946b9576'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_person_verdict(text,uuid,text,uuid)'::regprocedure)
       IS DISTINCT FROM 'da0a8690d9b1330353b235882b9a299c'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
       IS DISTINCT FROM '57d79e609b002e59c16cb99fdee20c64'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
       IS DISTINCT FROM '68a03fc081460df5b4a6ccd70959e49a'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_verdicts_final()'::regprocedure)
       IS DISTINCT FROM 'e2d08e52e2df0342297792c45b2b6de0'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_appeal_close_core(uuid,text,uuid)'::regprocedure)
       IS DISTINCT FROM 'f9a329bf04ce3a4ec355120429dc86bf'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text,uuid)'::regprocedure)
       IS DISTINCT FROM 'f349c650a3a167a6858aecc1ec1b15ca' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the kind, not built yet
INSERT INTO public.screening_kinds (kind, built) VALUES ('question', false);

-- ------------------------------------------------------------ 2. the table
CREATE TABLE public.listing_questions (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id         uuid        NOT NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  asker_id           uuid        NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  body               text        NOT NULL CONSTRAINT listing_questions_body_length CHECK (char_length(body) BETWEEN 1 AND 4000),
  state              text        NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'passed', 'hidden')),
  hidden_code        text        NULL,
  judged_at          timestamptz NULL,
  answer             text        NULL CONSTRAINT listing_questions_answer_length CHECK (char_length(answer) BETWEEN 1 AND 4000),
  answer_state       text        NULL CHECK (answer_state IN ('pending', 'passed', 'hidden')),
  answer_public      boolean     NULL,
  answer_hidden_code text        NULL,
  answered_at        timestamptz NULL,
  answer_judged_at   timestamptz NULL,
  published_at       timestamptz NULL,
  country_code       character(2) NOT NULL,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  -- a public answer carries its text and its judgement; a private one only that it was given (its text is a message, ruling 1)
  CONSTRAINT listing_questions_answer_whole
    CHECK ((answer IS NULL) = (answer_state IS NULL) AND (answered_at IS NULL) = (answer_public IS NULL)
           AND (answer IS NOT NULL) = (answer_public IS TRUE)),
  CONSTRAINT listing_questions_answer_after CHECK (answered_at IS NULL OR state = 'passed'),
  CONSTRAINT listing_questions_published_whole
    CHECK (published_at IS NULL OR (state = 'passed' AND answer_state = 'passed' AND answer_public))
);
COMMENT ON TABLE public.listing_questions IS
  'Cursor stage 3 x1 (contract 7, DEC-672, DEC-690): a question a person asks under an ad and the seller''s public answer, each part judged by the screening pipeline as the kind question; a pair is published once both passed, and follows the ad. A private answer is a message (ruling 1, DEC-707): the row keeps only that it was given. Service-only; written by listing_question_ask, listing_question_answer and screening_apply.';
CREATE INDEX listing_questions_listing_idx ON public.listing_questions (listing_id, created_at);
CREATE INDEX listing_questions_published_idx ON public.listing_questions (listing_id, published_at DESC, id DESC) WHERE published_at IS NOT NULL;
CREATE INDEX listing_questions_asker_idx ON public.listing_questions (asker_id, created_at);

REVOKE ALL ON public.listing_questions FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.listing_questions TO service_role;
ALTER TABLE public.listing_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "listing_questions_deny_select" ON public.listing_questions FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "listing_questions_deny_insert" ON public.listing_questions FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "listing_questions_deny_update" ON public.listing_questions FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "listing_questions_deny_delete" ON public.listing_questions FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER update_listing_questions_updated_at
  BEFORE UPDATE ON public.listing_questions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. the helpers
CREATE FUNCTION public.question_verdict_outcome(p_decision text, p_codes jsonb)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $outcome$
  -- a question and its answer are public: only a pass shows one; every other decision hides it, with the code a message would be hidden
  -- by (NULL for a warning's codes), so the ladder strikes for the same codes
  SELECT CASE
           WHEN p_decision = 'pass' THEN jsonb_build_object('state', 'passed', 'code', NULL)
           WHEN p_decision IN ('reduce', 'refuse', 'hold')
             THEN jsonb_build_object('state', 'hidden', 'code', public.message_verdict_outcome(p_decision, p_codes) ->> 'code')
         END
$outcome$;
COMMENT ON FUNCTION public.question_verdict_outcome(text, jsonb) IS
  'Cursor stage 3 x1 (contract 7): what a question or an answer becomes under a verdict, as {state, code}: a pass passed; reduce, refuse and hold hidden, with message_verdict_outcome''s code (NULL for a warning''s). NULL for an unknown decision. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.question_verdict_outcome(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.question_verdict_outcome(text, jsonb) TO service_role;

CREATE FUNCTION public.message_gate_refuse(p_gate text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $refuse$
BEGIN
  -- each of message_gate's answers as a literal refusal, so the door's line names every code it can answer
  CASE split_part(p_gate, ':', 1)
    WHEN 'accountDeactivated' THEN PERFORM public.door_refuse('accountDeactivated');
    WHEN 'frozen' THEN PERFORM public.door_refuse('frozen');
    WHEN 'acceptanceRequired' THEN PERFORM public.door_refuse('acceptanceRequired');
    WHEN 'noPublicName' THEN PERFORM public.door_refuse('noPublicName');
    WHEN 'listingNotAvailable' THEN PERFORM public.door_refuse('listingNotAvailable');
    WHEN 'conversationEnded' THEN PERFORM public.door_refuse('conversationEnded');
    WHEN 'blocked' THEN PERFORM public.door_refuse('blocked');
    WHEN 'messagingClosed' THEN PERFORM public.door_refuse('messagingClosed');
    WHEN 'paused' THEN PERFORM public.door_refuse('paused');
    WHEN 'messagingLimited' THEN PERFORM public.door_refuse('messagingLimited', nullif(substr(p_gate, char_length('messagingLimited') + 2), ''));
    ELSE PERFORM public.door_refuse('badValue');
  END CASE;
END
$refuse$;
COMMENT ON FUNCTION public.message_gate_refuse(text) IS
  'Cursor stage 3 x1 (contract 7): message_gate''s answer raised as a door''s refusal (door_refuse, each code a literal; a messaging limit with its end as the detail), for the doors on the shell that write person-to-person text (the question doors); the shell rolls the door''s work and its dial''s count back. Always raises. Service role only.';
REVOKE ALL ON FUNCTION public.message_gate_refuse(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate_refuse(text) TO service_role;

-- ------------------------------------------------------------ 4. the pipeline's branches, whole
CREATE OR REPLACE FUNCTION public.screening_item_country(p_kind text, p_item uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country text;
BEGIN
  IF p_kind = 'listing' THEN
    SELECT l.home_country_code INTO v_country FROM public.listings l WHERE l.id = p_item;
    RETURN v_country;
  END IF;
  IF p_kind = 'message' THEN
    -- cursor-stage3-b2: a message's market is the one its conversation was opened in
    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;
    RETURN v_country;
  END IF;
  IF p_kind = 'question' THEN
    -- cursor-stage3-x1 (DEC-672): a question's market is its ad's place when it was asked, as a message's
    SELECT q.country_code INTO v_country FROM public.listing_questions q WHERE q.id = p_item;
    RETURN v_country;
  END IF;
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_item_country(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_item_country(text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_material(p_kind text, p_item uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_row public.listings%ROWTYPE;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = p_kind AND k.built) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_kind = 'listing' THEN
    SELECT * INTO v_row FROM public.listings l WHERE l.id = p_item;
    IF NOT FOUND THEN RETURN NULL; END IF;
    RETURN jsonb_build_object(
      'judge', jsonb_build_object(
        'category', to_jsonb(coalesce(public.catalog_find_path(v_row.category_id, public.language_code('base')), ARRAY[]::text[])),
        'answers', v_row.attributes,
        'title', v_row.title,
        'description', v_row.description,
        'video', v_row.video_url,
        'price', jsonb_build_object(
          'mode', v_row.price_mode, 'amount', v_row.price_amount, 'currency', v_row.price_currency,
          'period', v_row.price_period, 'unit', v_row.price_unit, 'unit_text', v_row.price_unit_text),
        'place', (SELECT jsonb_build_object('name', p.name_en, 'country', p.country_code)
                    FROM public.locations p WHERE p.id = v_row.location_id),
        'photos', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', ph.id, 'order', ph.display_order, 'check', r.label, 'doubted', d.doubted)
                                              || CASE WHEN d.doubted THEN jsonb_build_object('card', CASE WHEN jsonb_typeof(ph.paths #> '{card,partition}') = 'string' AND jsonb_typeof(ph.paths #> '{card,key}') = 'string' AND ph.paths #>> '{card,key}' <> '' THEN jsonb_build_object('partition', ph.paths #> '{card,partition}', 'key', ph.paths #> '{card,key}') END) ELSE '{}'::jsonb END
                                              ORDER BY ph.display_order, ph.id), '[]'::jsonb)
                     FROM public.listing_photos ph
                     LEFT JOIN public.listing_photo_reviews r ON r.photo_id = ph.id
                     CROSS JOIN LATERAL (SELECT (r.photo_id IS NOT NULL AND r.decided_at IS NULL AND r.label <> 'held') AS doubted) d
                    WHERE ph.listing_id = v_row.id)),
      'rules_only', jsonb_build_object('street', v_row.street_address, 'directions', v_row.directions));
  END IF;
  IF p_kind = 'message' THEN
    -- cursor-stage3-b2 (contract 1): the message's own words are the item's text and its ad's title the context; nothing of the other
    -- party (no name, no id, no earlier message). The judge part keeps the ad's eight keys, so the one worker reads both kinds alike; a
    -- message has no category, answers, price, place, video or photo, and nothing for the rules check alone
    RETURN (SELECT jsonb_build_object(
              'judge', jsonb_build_object(
                'category', '[]'::jsonb,
                'answers', '{}'::jsonb,
                'title', l.title,
                'description', m.body,
                'video', NULL,
                'price', '{}'::jsonb,
                'place', NULL,
                'photos', '[]'::jsonb),
              'rules_only', '{}'::jsonb)
              FROM public.messages m
              JOIN public.conversations c ON c.id = m.conversation_id
              JOIN public.listings l ON l.id = c.listing_id
             WHERE m.id = p_item);
  END IF;
  IF p_kind = 'question' THEN
    -- cursor-stage3-x1 (DEC-672): the part that waits is the item's text, the question until it passes, then the seller's answer; its
    -- ad's title the context; nothing of the asker or the seller. The judge part keeps the ad's eight keys, as a message's
    RETURN (SELECT jsonb_build_object(
              'judge', jsonb_build_object(
                'category', '[]'::jsonb,
                -- ruling 1 (G54 b): an answer is judged with its question as quoted context, a person's words in the answers box
                'answers', CASE WHEN q.state = 'passed' AND q.answer IS NOT NULL THEN jsonb_build_object('question', q.body) ELSE '{}'::jsonb END,
                'title', l.title,
                'description', CASE WHEN q.state = 'passed' AND q.answer IS NOT NULL THEN q.answer ELSE q.body END,
                'video', NULL,
                'price', '{}'::jsonb,
                'place', NULL,
                'photos', '[]'::jsonb),
              'rules_only', '{}'::jsonb)
              FROM public.listing_questions q
              JOIN public.listings l ON l.id = q.listing_id
             WHERE q.id = p_item);
  END IF;
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_material(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_material(text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_enqueue(p_kind text, p_item uuid, p_appeal uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job   uuid;
  v_stage text := CASE WHEN p_appeal IS NULL THEN 'rules' ELSE 'appeal' END;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = p_kind AND k.built) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  -- cursor-stage3-b2: a message's job names a message that is there (an ad's job is held to its ad by its own key, listing_id)
  IF p_kind = 'message' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN
    PERFORM public.door_refuse('badValue', 'item');
  END IF;
  -- cursor-stage3-x1 (DEC-672): a question's job names a question that is there
  IF p_kind = 'question' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = p_item) THEN
    PERFORM public.door_refuse('badValue', 'item');
  END IF;
  -- an appeal names its own item: a job never carries another item's appeal
  IF p_appeal IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = p_appeal AND a.item_kind = p_kind AND a.item_id = p_item) THEN
    PERFORM public.door_refuse('badValue', 'appeal');
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'queued', stage = v_stage, appeal_id = p_appeal, claim_source = NULL, fingerprint = NULL, forced_second = false, tries = 0,
         outcome = NULL, last_failure = NULL, run_after = now(), claimed_at = NULL, lease_until = NULL, heartbeat_at = NULL
   WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state IN ('queued', 'claimed')
  RETURNING j.id INTO v_job;
  IF v_job IS NOT NULL THEN RETURN v_job; END IF;
  INSERT INTO public.screening_jobs (item_kind, item_id, listing_id, stage, appeal_id)
  VALUES (p_kind, p_item, CASE WHEN p_kind = 'listing' THEN p_item END, v_stage, p_appeal)
  RETURNING id INTO v_job;
  RETURN v_job;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_enqueue(text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_enqueue(text, uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_gate(p_kind text, p_item uuid, p_new_status text)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country  text;
  v_fp       text;
  v_decision text;
  v_from     text;
  v_outcome  jsonb;
BEGIN
  IF p_kind = 'question' THEN
    -- cursor-stage3-x1 (DEC-672): the part of a question that waits (the question, then the seller's answer) moves from pending to
    -- passed or hidden only by a verdict on exactly its content whose outcome (question_verdict_outcome) is that state; no auto_decide
    -- dial is read, as for a message
    v_fp := public.screening_fingerprint(p_kind, p_item);
    SELECT CASE WHEN q.state = 'passed' THEN q.answer_state ELSE q.state END INTO v_from FROM public.listing_questions q WHERE q.id = p_item;
    IF v_fp IS NULL OR v_from IS NULL THEN
      PERFORM public.door_refuse('badValue', 'item');
    END IF;
    IF NOT ((v_from = 'pending' AND p_new_status IN ('passed', 'hidden'))
            -- ruling 1: an open appeal of the part's strike passes the hidden part
            OR (v_from = 'hidden' AND p_new_status = 'passed'
                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = 'open'))) THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    SELECT public.question_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v
     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    IF v_outcome IS NULL OR v_outcome ->> 'state' IS DISTINCT FROM p_new_status THEN
      PERFORM public.door_refuse('noVerdict', p_new_status);
    END IF;
    RETURN;
  END IF;
  IF p_kind = 'message' THEN
    -- cursor-stage3-b2 (contract 1): a message moves from pending to delivered or hidden, and from delivered to hidden, only by a verdict
    -- on exactly its content whose outcome (message_verdict_outcome) is that state. A message has no shadow switch: whether its market
    -- takes messages is the store's gate (DEC-685), so no auto_decide dial is read. A kind not built refuses badValue:kind in the material
    v_fp := public.screening_fingerprint(p_kind, p_item);
    SELECT m.state INTO v_from FROM public.messages m WHERE m.id = p_item;
    IF v_fp IS NULL OR v_from IS NULL THEN
      PERFORM public.door_refuse('badValue', 'item');
    END IF;
    IF NOT ((v_from = 'pending' AND p_new_status IN ('delivered', 'hidden')) OR (v_from = 'delivered' AND p_new_status = 'hidden')
            -- cursor-stage3-x1 (ruling 1): an open appeal of the message's strike delivers the hidden message
            OR (v_from = 'hidden' AND p_new_status = 'delivered'
                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = 'open'))) THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    SELECT public.message_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v
     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    IF v_outcome IS NULL OR v_outcome ->> 'state' IS DISTINCT FROM p_new_status THEN
      PERFORM public.door_refuse('noVerdict', p_new_status);
    END IF;
    RETURN;
  END IF;
  -- a kind not built refuses badValue:kind here, as the material does
  v_country := public.screening_item_country(p_kind, p_item);
  IF public.screening_dial('auto_decide.' || p_kind, v_country) = 0 THEN
    PERFORM public.door_refuse('autoOff');
  END IF;
  v_fp := public.screening_fingerprint(p_kind, p_item);
  SELECT v.decision INTO v_decision FROM public.screening_verdicts v
   WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF v_decision IS NULL OR v_decision IS DISTINCT FROM public.screening_status_decision(p_new_status) THEN
    PERFORM public.door_refuse('noVerdict', p_new_status);
  END IF;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_gate(text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_gate(text, uuid, text) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_person_verdict(p_kind text, p_item uuid, p_decision text, p_reviewer uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_fp  text;
  v_job uuid;
  v_id  uuid;
BEGIN
  -- cursor-stage3-b2: a person decides a message as an ad (a message's verdict names no ad); cursor-stage3-x1: a question too
  IF p_kind IS NULL OR p_kind NOT IN ('listing', 'message', 'question') THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF p_decision IS NULL OR p_decision NOT IN ('pass', 'reduce', 'refuse', 'hold') THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;
  v_fp := public.screening_fingerprint(p_kind, p_item);
  IF v_fp IS NULL THEN
    PERFORM public.door_refuse('badValue', 'item');
  END IF;
  SELECT j.id INTO v_job FROM public.screening_jobs j
   WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state IN ('queued', 'claimed') FOR UPDATE;
  INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, decision, rules_version, reviewer, created_at)
  VALUES (p_kind, p_item, CASE WHEN p_kind = 'listing' THEN p_item END, v_job, 'person', v_fp, p_decision, 'person', p_reviewer, clock_timestamp())
  RETURNING id INTO v_id;
  IF v_job IS NOT NULL THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE j.id = v_job;
  END IF;
  RETURN v_id;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_claim(p_limit integer, p_rules_version text, p_job uuid DEFAULT NULL, p_item uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job      public.screening_jobs%ROWTYPE;
  v_out      jsonb := '[]'::jsonb;
  v_status   text;
  v_country  text;
  v_material jsonb;
  v_fp       text;
  v_stage    text;
  v_forced   boolean;
  v_rules    text;
  v_policies jsonb := '{}'::jsonb;
  v_words    jsonb := '{}'::jsonb;
  v_alive    boolean;
  v_ap_state text;
  v_ap_fp    text;
  v_sentence text;
  v_token    uuid;
  v_spent    text;
  v_report   timestamptz;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_rules_version IS NULL OR char_length(p_rules_version) NOT BETWEEN 1 AND 40 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  IF p_job IS NOT NULL AND p_item IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'aim');
  END IF;
  FOR v_job IN
    SELECT j.* FROM public.screening_jobs j
     WHERE ((j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now()))
       AND (p_job IS NULL OR j.id = p_job)
       AND (p_item IS NULL OR (j.item_kind = 'listing' AND j.item_id = p_item))
     ORDER BY j.run_after, j.created_at, j.id
     LIMIT p_limit
       FOR UPDATE SKIP LOCKED
  LOOP
    v_report := NULL;
    IF v_job.item_kind = 'message' THEN
      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad
      -- in review
      -- cursor-stage3-x1 (DEC-682): a delivered message a party reported (its case in review) waits too, for the second judge
      SELECT min(sc.created_at) INTO v_report FROM public.staff_cases sc
       WHERE sc.kind = 'report' AND sc.state = 'review' AND sc.message_id = v_job.item_id;
      -- cursor-stage3-x1 (ruling 1): an appeal of its strike reads the hidden message as an ad's appeal reads the rejected ad
      SELECT m.country_code,
             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN m.state = 'hidden' THEN 'rejected' END
                  WHEN m.state = 'pending' OR (m.state = 'delivered' AND (m.judged_at IS NULL OR v_report IS NOT NULL)) THEN 'screening' END
        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;
    ELSIF v_job.item_kind = 'question' THEN
      -- cursor-stage3-x1 (DEC-672): a question waits while the question, or once it passed the seller's answer, is pending
      -- and an appeal of a part's strike reads the hidden part as rejected (ruling 1)
      SELECT q.country_code,
             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN q.state = 'hidden' OR (q.state = 'passed' AND q.answer_state = 'hidden') THEN 'rejected' END
                  WHEN q.state = 'pending' OR (q.state = 'passed' AND q.answer_state = 'pending') THEN 'screening' END
        INTO v_country, v_status FROM public.listing_questions q WHERE q.id = v_job.item_id;
    ELSE
      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
    END IF;
    v_alive := FOUND;
    IF v_alive AND v_job.appeal_id IS NOT NULL THEN
      -- a first appeal's job lives while its appeal is open, the ad stands rejected and the content is the one the appealed verdict judged
      v_ap_state := NULL;
      v_ap_fp := NULL;
      v_sentence := NULL;
      SELECT a.state, av.fingerprint, a.sentence INTO v_ap_state, v_ap_fp, v_sentence
        FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id WHERE a.id = v_job.appeal_id;
      IF v_ap_state IS DISTINCT FROM 'open' THEN
        -- a person decided it meanwhile, or it left with its ad
        v_alive := false;
      ELSIF v_status IS DISTINCT FROM 'rejected'
            OR public.screening_fingerprint_of(public.screening_material(v_job.item_kind, v_job.item_id)) IS DISTINCT FROM v_ap_fp THEN
        -- the appeal is open but nothing is left to read: closed upheld with no answering verdict (DEC-564). Its row is taken first and never waited
        -- for (this claim holds the job's row; the order of every holder is the ad, the appeal, the job, INC-1521): an appeal row someone else holds
        -- leaves the job as it is for the next round
        PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE SKIP LOCKED;
        IF NOT FOUND THEN
          CONTINUE;
        END IF;
        PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
        v_alive := false;
      END IF;
    ELSIF v_alive THEN
      v_alive := v_status IS NOT DISTINCT FROM 'screening';
    END IF;
    IF NOT v_alive THEN
      -- the item is gone or no longer waits: nothing to judge
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    IF v_job.tries >= public.screening_dial('tries.max', v_country) THEN
      -- INC-1629: a job out of tries at the first judge goes to the second judge (screening_spent_stage names the stage; every other stage ends as before):
      -- queued at that stage with its tries at zero and the second judge forced, its last failure kept, its claim cleared; the next claim takes it
      v_spent := public.screening_spent_stage(v_job.stage);
      IF v_spent IS NOT NULL THEN
        UPDATE public.screening_jobs j
           SET state = 'queued', stage = v_spent, tries = 0, forced_second = true, claimed_at = NULL, lease_until = NULL, claim_token = NULL
         WHERE j.id = v_job.id;
      ELSE
        -- the staff list of the failure path: hidden work that will not be tried again by itself
        UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL, claim_token = NULL WHERE j.id = v_job.id;
      END IF;
      CONTINUE;
    END IF;
    v_material := public.screening_material(v_job.item_kind, v_job.item_id);
    v_fp := public.screening_fingerprint_of(v_material);
    v_stage := v_job.stage;
    v_forced := v_job.forced_second;
    IF v_job.appeal_id IS NOT NULL THEN
      -- a live appeal job is read at stage appeal always: the appealed refusal is itself a standing decision, so none is reused
      v_stage := 'appeal';
    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN
      -- the content changed under a claimed job: judged again from the start
      v_stage := 'rules';
      v_forced := false;
    END IF;
    IF v_report IS NOT NULL AND v_stage IN ('rules', 'first') THEN
      -- cursor-stage3-x1 (DEC-682): a reported message is read by the second judge, as a job spent at the first (INC-1629)
      v_stage := 'second';
      v_forced := true;
    END IF;
    -- the rules as they stand now for the market of this item: the half of the code, then the policy version of that market
    v_rules := public.screening_rules_version(p_rules_version, v_country);
    IF v_job.appeal_id IS NULL AND EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                  -- cursor-stage3-x1 (DEC-682): no verdict older than a report is reused for it
                  AND (v_report IS NULL OR v.created_at > v_report)
                  -- DEC-601 (INC-1547): a person's decision stands until a severe rule of the market is made active after it; a verdict of
                  -- the same rules version is reused as before
                  AND (CASE WHEN v.pass = 'person'
                            THEN NOT EXISTS (SELECT 1 FROM public.screening_policy sp
                                              WHERE sp.active AND sp.kind = 'severe' AND sp.severe_since > v.created_at
                                                AND (sp.country_code IS NULL OR sp.country_code = v_country))
                            ELSE v.rules_version = v_rules END)) THEN
      v_stage := 'apply';
    END IF;
    -- INC-1542: the claim's own token, written in the statement that takes the lease and answered beside the job
    v_token := gen_random_uuid();
    UPDATE public.screening_jobs j
       SET state = 'claimed', tries = j.tries + 1, stage = v_stage, forced_second = v_forced, fingerprint = v_fp,
           claim_source = CASE WHEN p_item IS NOT NULL THEN 'start' ELSE 'run' END,
           claimed_at = now(), lease_until = now() + interval '120 seconds', heartbeat_at = now(), claim_token = v_token
     WHERE j.id = v_job.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'claim', v_token, 'kind', v_job.item_kind, 'item', v_job.item_id, 'stage', v_stage, 'fingerprint', v_fp, 'rules_version', v_rules,
      -- the street and the directions go to the rules check alone
      'material', CASE WHEN v_stage = 'rules' THEN v_material
                       -- the seller's sentence: a person's words, quoted material for the judge alone
                       WHEN v_stage = 'appeal' THEN jsonb_build_object('judge', v_material -> 'judge', 'appeal', jsonb_build_object('sentence', v_sentence))
                       ELSE jsonb_build_object('judge', v_material -> 'judge') END));
    -- the rulebook of that rules version, once: the active codes of the market that have a meaning, by code (no kind, no pass mark, no dial)
    IF NOT v_policies ? v_rules THEN
      v_policies := v_policies || jsonb_build_object(v_rules, public.screening_rulebook(v_country));
    END IF;
    -- the forcing words of that rules version, once: the active words of the market and of every market, each once, by byte order (no code, no kind)
    IF NOT v_words ? v_rules THEN
      v_words := v_words || jsonb_build_object(v_rules, public.screening_wordlist(v_country));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out, 'policies', v_policies, 'words', v_words);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_claim', NULL, SQLERRM);
END
$function$;
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_apply(p_job uuid, p_claim uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job     public.screening_jobs%ROWTYPE;
  v_status  text;
  v_country text;
  v_fp      text;
  v_verdict public.screening_verdicts%ROWTYPE;
  v_target  text;
  v_ap      public.screening_appeals%ROWTYPE;
  v_reason  text;
  v_msg     public.messages%ROWTYPE;
  v_out     jsonb;
  v_strike  text;
  v_q       public.listing_questions%ROWTYPE;
  v_seller  uuid;
  v_pub     text;
BEGIN
  -- the job's item and appeal, read with no lock: the rows are then taken in the one order every holder takes, the ad's, the appeal's, the job's
  -- (DEC-566, INC-1521), and the job is read again under its own lock
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job;
  IF NOT FOUND
     -- INC-1542: a caller without the live claim takes no row's lock
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  PERFORM 1 FROM public.listings l WHERE l.id = v_job.item_id FOR UPDATE;
  IF v_job.appeal_id IS NOT NULL THEN
    PERFORM 1 FROM public.screening_appeals a WHERE a.id = v_job.appeal_id FOR UPDATE;
  END IF;
  IF v_job.item_kind = 'message' THEN
    -- cursor-stage3-b2: a message's conversation row before its job's (the store's order: the conversation, then what hangs on it)
    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;
  END IF;
  IF v_job.item_kind = 'question' THEN
    -- cursor-stage3-x1: a question's ad row before its job's (the ad, then what hangs on it)
    PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_job.item_id) FOR UPDATE;
  END IF;
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;
  IF NOT FOUND OR v_job.state <> 'claimed'
     -- INC-1542: the claim's token and a lease still running, read again under the job's own lock
     OR p_claim IS NULL OR v_job.claim_token IS DISTINCT FROM p_claim OR v_job.lease_until IS NULL OR v_job.lease_until <= now() THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  IF v_job.stage <> 'apply' THEN
    PERFORM public.door_refuse('badValue', 'stage');
  END IF;
  IF v_job.item_kind = 'message' THEN
    -- cursor-stage3-b2 (contract 2): the verdict on a message, under its conversation's row lock (taken above). A message waits while it
    -- is pending, or delivered by the fallback and not yet judged; anything else closes the job stale
    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;
    IF v_job.appeal_id IS NOT NULL THEN
      -- cursor-stage3-x1 (ruling 1): an appeal of the message's strike, read by the appeal judge: a verdict that delivers the hidden
      -- message overturns the appeal (its strike and limit end by standing_appeal_overturned; the person is told, appeal.result), any
      -- other upholds it. An appeal closed already is stale; a message no longer hidden, or changed, upholds it unread
      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
      IF NOT FOUND OR v_ap.state <> 'open' THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
      IF v_msg.id IS NULL OR v_msg.state <> 'hidden' OR v_fp IS DISTINCT FROM v_job.fingerprint THEN
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', NULL);
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      SELECT * INTO v_verdict FROM public.screening_verdicts v
       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
      IF NOT FOUND THEN
        PERFORM public.door_refuse('noVerdict', 'apply');
      END IF;
      IF v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
      v_target := CASE WHEN v_out ->> 'state' = 'delivered' THEN 'delivered' ELSE 'hidden' END;
      IF v_target = 'delivered' THEN
        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, 'delivered');
        UPDATE public.messages m
           SET state = 'delivered', delivered_at = coalesce(m.delivered_at, now()), hidden_at = NULL, hidden_code = NULL,
               warn = (v_out ->> 'warn')::boolean, judged_at = now()
         WHERE m.id = v_msg.id;
        IF v_msg.delivered_at IS NULL THEN
          PERFORM public.message_notify_received(v_msg.id);
        END IF;
        PERFORM public.screening_appeal_close_core(v_ap.id, 'overturned', v_verdict.id);
      ELSE
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', v_verdict.id);
      END IF;
      PERFORM public.log_audit('screening.apply', 'messages', v_msg.id::text,
                               jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                  'appeal', v_ap.id));
      UPDATE public.screening_jobs j
         SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
    END IF;
    -- cursor-stage3-x1 (DEC-682): and a delivered message a party reported, its case in review, is read again
    IF NOT FOUND OR NOT (v_msg.state = 'pending' OR (v_msg.state = 'delivered' AND (v_msg.judged_at IS NULL
         OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.kind = 'report' AND sc.state = 'review' AND sc.message_id = v_msg.id)))) THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
      -- the material changed after it was judged (its ad's title): judged again from the start
      UPDATE public.screening_jobs j
         SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
    SELECT * INTO v_verdict FROM public.screening_verdicts v
     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    IF NOT FOUND THEN
      PERFORM public.door_refuse('noVerdict', 'apply');
    END IF;
    -- a pass: delivered; a warning (a person's reduce, a refusal whose every code is fixable): delivered with the receiver's warning;
    -- any other refusal, and a hold: hidden with its code (a hold is the severe stop message_gate reads). A message the fallback delivered
    -- and the judge hides keeps its delivered_at; the receiver is told only of a message that waited and is now delivered
    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
    v_target := v_out ->> 'state';
    IF v_target IS DISTINCT FROM v_msg.state THEN
      PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);
    END IF;
    UPDATE public.messages m
       SET state = v_target,
           delivered_at = CASE WHEN v_target = 'delivered' THEN coalesce(m.delivered_at, now()) ELSE m.delivered_at END,
           hidden_at = CASE WHEN v_target = 'hidden' THEN now() END,
           hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END,
           warn = (v_out ->> 'warn')::boolean,
           judged_at = now()
     WHERE m.id = v_msg.id;
    -- the ladder (contract 1): a hide of the strike-giving class strikes the sender's messaging track, once per message
    IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
      v_strike := public.standing_apply(v_msg.sender_id, 'messaging', 'message', v_msg.id, v_out ->> 'code');
    END IF;
    IF v_target = 'delivered' AND v_msg.state = 'pending' THEN
      PERFORM public.message_notify_received(v_msg.id);
    END IF;
    PERFORM public.log_audit('screening.apply', 'messages', v_msg.id::text,
                             jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job));
    UPDATE public.screening_jobs j
       SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
  END IF;
  IF v_job.item_kind = 'question' THEN
    -- cursor-stage3-x1 (DEC-672): the verdict on the part of a question that waits (the question, then the seller's answer), under its
    -- ad's row lock (taken above). Anything else closes the job stale. A question passed is told to the seller; an answer passed and
    -- public publishes the pair under the ad and is told to the asker; a hide of the strike-giving class strikes its writer once
    SELECT * INTO v_q FROM public.listing_questions q WHERE q.id = v_job.item_id;
    IF v_job.appeal_id IS NOT NULL THEN
      -- cursor-stage3-x1 (ruling 1): an appeal of the strike a hidden part gave (the asker's for the question, the seller's for the
      -- answer), read by the appeal judge: a pass passes the part (a public answer publishes the pair) and overturns the appeal (its
      -- strike and limit end; the person is told, appeal.result); any other upholds it. An appeal closed already is stale; a part no
      -- longer hidden, or changed, upholds it unread
      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
      IF NOT FOUND OR v_ap.state <> 'open' THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
      IF v_q.id IS NULL OR NOT (v_q.state = 'hidden' OR (v_q.state = 'passed' AND v_q.answer_state = 'hidden'))
         OR v_fp IS DISTINCT FROM v_job.fingerprint THEN
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', NULL);
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      SELECT * INTO v_verdict FROM public.screening_verdicts v
       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
      IF NOT FOUND THEN
        PERFORM public.door_refuse('noVerdict', 'apply');
      END IF;
      IF v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job THEN
        UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
        RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
      END IF;
      v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);
      v_target := CASE WHEN v_out ->> 'state' = 'passed' THEN 'passed' ELSE 'hidden' END;
      IF v_target = 'passed' THEN
        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, 'passed');
        SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;
        IF v_q.state = 'hidden' THEN
          UPDATE public.listing_questions q SET state = 'passed', hidden_code = NULL, judged_at = now() WHERE q.id = v_q.id;
          IF v_seller IS NOT NULL THEN
            PERFORM public.notify_emit('questions.to_answer', v_seller, NULL, 'question:' || v_q.id::text,
                                       jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
          END IF;
        ELSE
          UPDATE public.listing_questions q
             SET answer_state = 'passed', answer_hidden_code = NULL, answer_judged_at = now(),
                 published_at = CASE WHEN q.answer_public THEN now() END
           WHERE q.id = v_q.id;
          IF v_q.answer_public THEN
            PERFORM public.notify_emit('questions.published', v_q.asker_id, NULL, 'answer:' || v_q.id::text,
                                       jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
          END IF;
        END IF;
        PERFORM public.screening_appeal_close_core(v_ap.id, 'overturned', v_verdict.id);
      ELSE
        PERFORM public.screening_appeal_close_core(v_ap.id, 'upheld', v_verdict.id);
      END IF;
      PERFORM public.log_audit('screening.apply', 'listing_questions', v_q.id::text,
                               jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                  'appeal', v_ap.id, 'part', CASE WHEN v_q.state = 'hidden' THEN 'question' ELSE 'answer' END));
      UPDATE public.screening_jobs j
         SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
    END IF;
    IF NOT FOUND OR NOT (v_q.state = 'pending' OR (v_q.state = 'passed' AND v_q.answer_state = 'pending')) THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
      -- the material changed after it was judged (its ad's title, or the answer written): judged again from the start
      UPDATE public.screening_jobs j
         SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL
       WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
    SELECT * INTO v_verdict FROM public.screening_verdicts v
     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
    IF NOT FOUND THEN
      PERFORM public.door_refuse('noVerdict', 'apply');
    END IF;
    v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);
    v_target := v_out ->> 'state';
    PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);
    SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;
    IF v_q.state = 'pending' THEN
      UPDATE public.listing_questions q
         SET state = v_target, hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END, judged_at = now()
       WHERE q.id = v_q.id;
      IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
        v_strike := public.standing_apply(v_q.asker_id, 'messaging', 'question', v_q.id, v_out ->> 'code');
      ELSIF v_target = 'passed' AND v_seller IS NOT NULL THEN
        PERFORM public.notify_emit('questions.to_answer', v_seller, NULL, 'question:' || v_q.id::text,
                                   jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
      END IF;
    ELSE
      UPDATE public.listing_questions q
         SET answer_state = v_target, answer_hidden_code = CASE WHEN v_target = 'hidden' THEN v_out ->> 'code' END,
             answer_judged_at = now(), published_at = CASE WHEN v_target = 'passed' AND q.answer_public THEN now() END
       WHERE q.id = v_q.id;
      IF v_target = 'hidden' AND v_out ->> 'code' IS NOT NULL AND v_seller IS NOT NULL THEN
        v_strike := public.standing_apply(v_seller, 'messaging', 'question', v_q.id, v_out ->> 'code');
      ELSIF v_target = 'passed' AND v_q.answer_public THEN
        PERFORM public.notify_emit('questions.published', v_q.asker_id, NULL, 'answer:' || v_q.id::text,
                                   jsonb_build_object('question', v_q.id::text, 'listing', v_pub));
      END IF;
    END IF;
    PERFORM public.log_audit('screening.apply', 'listing_questions', v_q.id::text,
                             jsonb_build_object('decision', v_verdict.decision, 'state', v_target, 'verdict', v_verdict.id, 'job', p_job,
                                                'part', CASE WHEN v_q.state = 'pending' THEN 'question' ELSE 'answer' END));
    UPDATE public.screening_jobs j
       SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', true, 'state', v_target);
  END IF;
  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
  -- an ad waits in review, the ad of an appeal stands refused
  IF NOT FOUND OR v_status IS DISTINCT FROM (CASE WHEN v_job.appeal_id IS NULL THEN 'screening' ELSE 'rejected' END) THEN
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_job.appeal_id IS NOT NULL THEN
    -- the appeal must still be open: a person may have decided it meanwhile (the job then closes with no move)
    SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;
    IF NOT FOUND OR v_ap.state <> 'open' THEN
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
      RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
    END IF;
  END IF;
  v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);
  IF v_fp IS DISTINCT FROM v_job.fingerprint AND v_job.appeal_id IS NOT NULL THEN
    -- the content of a refused ad changed under its appeal: nothing is left to read (DEC-564)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', NULL);
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF v_fp IS DISTINCT FROM v_job.fingerprint THEN
    -- the content changed after it was judged: judged again from the start
    UPDATE public.screening_jobs j
       SET state = 'queued', stage = 'rules', fingerprint = NULL, forced_second = false, run_after = now(),
           claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL
     WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  SELECT * INTO v_verdict FROM public.screening_verdicts v
   WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('noVerdict', 'apply');
  END IF;
  IF v_job.appeal_id IS NOT NULL AND (v_verdict.pass IS DISTINCT FROM 'appeal' OR v_verdict.job_id IS DISTINCT FROM p_job) THEN
    -- the newest decision for this content is not this appeal's read (a person decided since): no move, the appeal stays as it is
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'stale');
  END IF;
  IF public.screening_dial('auto_decide.' || v_job.item_kind, v_country) = 0 THEN
    -- the switch is off for this market: staff decide as today; the verdict stays on record
    UPDATE public.screening_jobs j SET state = 'done', outcome = 'shadow', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;
    RETURN jsonb_build_object('ok', true, 'applied', false, 'reason', 'shadow');
  END IF;
  v_target := public.screening_decision_status(v_verdict.decision);
  IF v_job.appeal_id IS NOT NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    -- the refusal stands, or a severe code was found: the appeal is closed upheld with this verdict, before the ad moves (a pass is closed
    -- overturned by the state law's own move)
    PERFORM public.screening_appeal_close_core(v_job.appeal_id, 'upheld', v_verdict.id);
  END IF;
  -- a refusal on appeal moves nothing: the ad stays refused
  IF v_job.appeal_id IS NULL OR v_verdict.decision <> 'refuse' THEN
    PERFORM public.transition_listing_core(v_job.item_id, v_target);
  END IF;
  -- the ladder (contract 1): a first reading's refusal that is not all fixable, or a hold, strikes the seller's posting track, once
  -- per ad; the class is the one mapping message_verdict_outcome holds (its hidden state)
  IF v_job.appeal_id IS NULL AND v_verdict.decision IN ('refuse', 'hold') THEN
    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);
    IF v_out ->> 'state' = 'hidden' AND v_out ->> 'code' IS NOT NULL THEN
      v_strike := public.standing_apply((SELECT l.seller_id FROM public.listings l WHERE l.id = v_job.item_id), 'posting', 'listing',
                                        v_job.item_id, v_out ->> 'code');
    END IF;
  END IF;
  IF v_verdict.decision = 'hold' THEN
    UPDATE public.listings l SET screening = coalesce(l.screening, '{}'::jsonb) || jsonb_build_object('severe', true, 'verdict_id', v_verdict.id)
     WHERE l.id = v_job.item_id;
  END IF;
  -- B6: a read of the second judge that moves the ad live shows each doubted photo it did not name: the material's own list of doubted photos (the
  -- fingerprint above holds each one's `doubted`, so the list is the one the judge read), less the labels a code of the box photos names; each shown
  -- photo's review is decided by the second AI, and one audit row names the photos. A verdict of any other pass, a refusal, a hold and a verdict
  -- whose fit holds no word about the photos (its judge was not given them) show none.
  IF v_verdict.pass IN ('second', 'appeal') AND v_verdict.decision IN ('pass', 'reduce') AND coalesce(v_verdict.fit ? 'photos', false) THEN
    DECLARE
      v_shown uuid[];
    BEGIN
      SELECT coalesce(array_agg((ph ->> 'id')::uuid ORDER BY (ph ->> 'order')::integer), ARRAY[]::uuid[]) INTO v_shown
        FROM jsonb_array_elements(coalesce(public.screening_material(v_job.item_kind, v_job.item_id) -> 'judge' -> 'photos', '[]'::jsonb)) ph
       WHERE (ph ->> 'doubted')::boolean
         AND NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_verdict.codes) c WHERE c ->> 'box' = 'photos' AND c ->> 'evidence' = 'photo ' || (ph ->> 'order'));
      IF cardinality(v_shown) > 0 THEN
        UPDATE public.listing_photos lp SET unscreened = false WHERE lp.id = ANY (v_shown) AND lp.listing_id = v_job.item_id;
        UPDATE public.listing_photo_reviews r SET decided_at = now(), decided_by = NULL, decision = 'second_ai' WHERE r.photo_id = ANY (v_shown) AND r.decided_at IS NULL;
        PERFORM public.log_audit('screening.photos_shown', 'listings', v_job.item_id::text,
                                 jsonb_build_object('verdict', v_verdict.id, 'job', p_job, 'photos', to_jsonb(v_shown)));
      END IF;
    END;
  END IF;
  PERFORM public.log_audit('screening.apply', 'listings', v_job.item_id::text,
                           jsonb_build_object('decision', v_verdict.decision, 'status', v_target, 'verdict', v_verdict.id, 'job', p_job)
                           || CASE WHEN v_job.appeal_id IS NOT NULL THEN jsonb_build_object('appeal', v_job.appeal_id) ELSE '{}'::jsonb END);
  -- the list a person reads afterwards, by the spec's rule, after the move and before this job's own row closes (its counts exclude this job)
  v_reason := public.screening_reading_reason(v_verdict.id);
  IF v_reason IS NOT NULL THEN
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_verdict.id, v_reason) ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
  UPDATE public.screening_jobs j
     SET state = 'done', outcome = 'applied', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL
   WHERE j.id = p_job;
  RETURN jsonb_build_object('ok', true, 'applied', true, 'status', v_target);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_apply', NULL, SQLERRM);
END
$function$;
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_verdicts_final()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF TG_OP = 'DELETE' AND OLD.listing_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.id = OLD.listing_id) THEN
    RETURN OLD;
  END IF;
  -- cursor-stage3-x1 (INC-1674): a verdict on a built kind that is not an ad names no ad; it is deleted once its item is gone
  IF TG_OP = 'DELETE' AND OLD.listing_id IS NULL
     AND ((OLD.item_kind = 'message' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = OLD.item_id))
          OR (OLD.item_kind = 'question' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = OLD.item_id))) THEN
    RETURN OLD;
  END IF;
  RAISE EXCEPTION 'verdictIsFinal';
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_verdicts_final() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.screening_appeal_close_core(p_appeal uuid, p_state text, p_answer_verdict uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_a      public.screening_appeals%ROWTYPE;
  v_status text;
BEGIN
  IF p_state IS NULL OR p_state NOT IN ('upheld', 'overturned') THEN
    PERFORM public.door_refuse('badValue', 'state');
  END IF;
  SELECT * INTO v_a FROM public.screening_appeals a WHERE a.id = p_appeal FOR UPDATE;
  -- an appeal no row holds left with its ad: nothing is there to close
  IF NOT FOUND OR v_a.state <> 'open' THEN
    PERFORM public.door_refuse('staleAppeal');
  END IF;
  IF p_answer_verdict IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = p_answer_verdict AND v.item_kind = v_a.item_kind AND v.item_id = v_a.item_id) THEN
    PERFORM public.door_refuse('badValue', 'verdict');
  END IF;
  IF p_state = 'overturned' THEN
    IF p_answer_verdict IS NULL THEN
      PERFORM public.door_refuse('badValue', 'verdict');
    END IF;
    -- cursor-stage3-x1 (ruling 1): an overturn stands on its item shown again: the ad live, the message delivered, the question's
    -- part passed
    IF v_a.item_kind = 'message' THEN
      SELECT m.state INTO v_status FROM public.messages m WHERE m.id = v_a.item_id;
      IF v_status IS DISTINCT FROM 'delivered' THEN
        PERFORM public.door_refuse('staleAppeal');
      END IF;
    ELSIF v_a.item_kind = 'question' THEN
      SELECT CASE WHEN q.state = 'passed' AND (q.answer_state IS NULL OR q.answer_state = 'passed') THEN 'passed' END INTO v_status
        FROM public.listing_questions q WHERE q.id = v_a.item_id;
      IF v_status IS NULL THEN
        PERFORM public.door_refuse('staleAppeal');
      END IF;
    ELSE
      SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;
      IF v_status IS NULL OR v_status NOT IN ('active', 'reduced') THEN
        PERFORM public.door_refuse('staleAppeal');
      END IF;
    END IF;
  END IF;
  UPDATE public.screening_appeals a SET state = p_state, answer_verdict_id = p_answer_verdict WHERE a.id = p_appeal;
  IF p_state = 'overturned' THEN
    -- every overturned appeal is read afterwards (the spec): the refused verdict joins the list if it is not there
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_a.verdict_id, 'disagreement') ON CONFLICT (verdict_id) DO NOTHING;
  END IF;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) TO service_role;

-- the remover of a non-ad verdict (INC-1674): the deletes of messages and questions remove their items' verdicts in the same statement
CREATE FUNCTION public.screening_verdicts_gone()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  DELETE FROM public.screening_verdicts v
   WHERE v.item_kind = TG_ARGV[0] AND v.listing_id IS NULL AND v.item_id IN (SELECT g.id FROM gone g);
  RETURN NULL;
END
$trigger$;
COMMENT ON FUNCTION public.screening_verdicts_gone() IS
  'Cursor stage 3 x1 (contract 10, INC-1674): after a delete of messages or listing_questions, deletes the verdicts of the deleted items (the kind is the trigger''s argument); screening_verdicts_final lets them go because their items are gone.';
REVOKE ALL ON FUNCTION public.screening_verdicts_gone() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER messages_verdicts_gone
  AFTER DELETE ON public.messages
  REFERENCING OLD TABLE AS gone
  FOR EACH STATEMENT EXECUTE FUNCTION public.screening_verdicts_gone('message');
CREATE TRIGGER listing_questions_verdicts_gone
  AFTER DELETE ON public.listing_questions
  REFERENCING OLD TABLE AS gone
  FOR EACH STATEMENT EXECUTE FUNCTION public.screening_verdicts_gone('question');

-- ------------------------------------------------------------ 5. the store's second named case, and the doors
CREATE OR REPLACE FUNCTION public.message_store(
  p_sender uuid, p_listing_public_id text, p_conversation uuid, p_client_id uuid, p_body text, p_kind text DEFAULT 'person',
  p_question uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $store$
DECLARE
  v_body    text;
  v_ad      public.listings%ROWTYPE;
  v_conv    public.conversations%ROWTYPE;
  v_msg     public.messages%ROWTYPE;
  v_have    boolean;
  v_gate    text;
  v_dial    jsonb;
  v_country character(2);
  v_seq     bigint;
  v_job     uuid;
  v_away    public.seller_tools%ROWTYPE;
  v_auto    uuid;
  v_buyer   uuid;
  v_other   uuid;
BEGIN
  -- 1. the shape of the call: exactly one way in, a client id, a body of 1 to the working limit once trimmed
  IF p_sender IS NULL OR p_client_id IS NULL OR p_body IS NULL
     OR (p_listing_public_id IS NULL) = (p_conversation IS NULL)
     -- cursor-stage3-x1 (contract 6): a person's message, or a starter's answer (kind auto) in a conversation that exists
     OR p_kind IS NULL OR p_kind NOT IN ('person', 'auto') OR (p_kind = 'auto' AND p_conversation IS NULL)
     -- cursor-stage3-x1 (ruling 1, DEC-707): a question's private answer is a person's message by its ad
     OR (p_question IS NOT NULL AND (p_kind <> 'person' OR p_listing_public_id IS NULL)) THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;
  v_body := regexp_replace(p_body, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_body) < 1 OR char_length(v_body) > public.message_body_limit() THEN
    RETURN jsonb_build_object('ok', false, 'code', 'badValue');
  END IF;

  -- 2. the conversation, and the gate for its ad
  IF p_conversation IS NOT NULL THEN
    SELECT c.* INTO v_conv
      FROM public.conversations c
      JOIN public.conversation_parties pp ON pp.conversation_id = c.id AND pp.user_id = p_sender
     WHERE c.id = p_conversation;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'code', 'conversationNotFound');
    END IF;
    v_have := true;
    -- cursor-stage3-x1 (ruling 1): the gate's answer in the route's form, a limit's end in resets_at
    v_gate := public.message_gate(p_sender, v_conv.listing_id, v_conv.id);
    IF v_gate IS NOT NULL THEN
      RETURN public.message_gate_answer(v_gate);
    END IF;
  ELSE
    -- held against a delete until this call's rows are written, as reveal_listing_contact holds it
    SELECT * INTO v_ad FROM public.listings WHERE public_id = p_listing_public_id FOR KEY SHARE;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
    END IF;
    -- cursor-stage3-x1 (ruling 1, DEC-707): THE STORE'S SECOND NAMED CASE. A first message by an ad is a buyer's, but for one: the
    -- seller writes to the asker of a question on the seller's own ad, its private answer, into the ad's conversation with the asker as
    -- buyer, opened if none exists. listing_question_answer's call alone names p_question; a person's call never reaches this
    v_buyer := p_sender;
    v_other := NULL;
    IF p_question IS NOT NULL THEN
      SELECT q.asker_id INTO v_buyer FROM public.listing_questions q
       WHERE q.id = p_question AND q.listing_id = v_ad.id AND q.state = 'passed' AND q.answered_at IS NOT NULL
         AND q.answer_public IS FALSE AND q.answer IS NULL;
      IF NOT FOUND OR v_ad.seller_id IS DISTINCT FROM p_sender THEN
        RETURN jsonb_build_object('ok', false, 'code', 'badValue');
      END IF;
      v_other := v_buyer;
    ELSIF v_ad.seller_id = p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'ownListing');
    END IF;
    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;
    v_have := FOUND;
    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id, v_other);
    IF v_gate IS NOT NULL THEN
      RETURN public.message_gate_answer(v_gate);
    END IF;
    IF NOT v_have THEN
      -- a NEW conversation needs a live ad: one sold, closed, expired or paused takes messages only where one exists
      IF v_ad.status NOT IN ('active', 'reduced') THEN
        RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
      END IF;
      v_country := public.listing_place_country(v_ad.id);
      IF v_country IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'code', 'listingNotAvailable');
      END IF;
      v_dial := public.rate_gate_for(p_sender, 'conversation_open');
      IF NOT (v_dial ->> 'allowed')::boolean THEN
        RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
      END IF;
    END IF;
  END IF;

  -- 3. the send dial: every call that gets this far is a send, a retry too (a private answer's door spent it, ruling 1)
  IF p_question IS NULL THEN
    v_dial := public.rate_gate_for(p_sender, 'message_send');
    IF NOT (v_dial ->> 'allowed')::boolean THEN
      RETURN jsonb_build_object('ok', false, 'code', 'rateLimited', 'resets_at', v_dial -> 'resets_at');
    END IF;
  END IF;

  -- 4. a new conversation and its two party rows (written only now, after both dials have answered)
  IF NOT v_have THEN
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code)
    VALUES (v_ad.id, v_buyer, v_ad.seller_id, v_country)
    ON CONFLICT (listing_id, buyer_id) DO NOTHING
    RETURNING * INTO v_conv;
    IF NOT FOUND THEN
      -- a first send of the same buyer made it a moment ago
      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;
    END IF;
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code)
    VALUES (v_conv.id, v_conv.buyer_id, 'buyer', v_conv.country_code),
           (v_conv.id, v_conv.seller_id, 'seller', v_conv.country_code)
    ON CONFLICT (conversation_id, user_id) DO NOTHING;
  END IF;

  -- 5. the conversation's row lock orders the numbers; a message already stored under this client id is the answer
  SELECT * INTO v_conv FROM public.conversations WHERE id = v_conv.id FOR UPDATE;
  SELECT * INTO v_msg FROM public.messages WHERE conversation_id = v_conv.id AND client_id = p_client_id;
  IF FOUND THEN
    IF v_msg.sender_id IS DISTINCT FROM p_sender THEN
      RETURN jsonb_build_object('ok', false, 'code', 'badValue');
    END IF;
    RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_msg.seq,
                              'state', v_msg.state, 'replay', true);
  END IF;

  v_seq := v_conv.next_seq;
  -- THE STORE'S NAMED RULE (contract 6, ruling 1): a starter's answer (kind auto, message_starter_answer's alone, built from the ad's
  -- own published fields) is delivered at once and skips the judge; every other message, the Away reply too, waits for it pending
  INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state, delivered_at, judged_at)
  VALUES (v_conv.id, v_seq, p_sender, p_kind, v_body, p_client_id, v_conv.country_code,
          CASE WHEN p_kind = 'auto' THEN 'delivered' ELSE 'pending' END,
          CASE WHEN p_kind = 'auto' THEN now() END, CASE WHEN p_kind = 'auto' THEN now() END)
  RETURNING * INTO v_msg;
  UPDATE public.conversations
     SET next_seq = v_seq + 1, last_message_at = v_msg.created_at
   WHERE id = v_conv.id;
  UPDATE public.conversation_parties
     SET last_seen_seq = v_seq, archived_at = NULL
   WHERE conversation_id = v_conv.id AND user_id = p_sender;
  -- cursor-stage3-b2 (contract 3, premise (4)): the message's one job, written in the store's own transaction under the conversation's
  -- row lock; a retry under the same client id answers above and writes no second one
  IF p_kind = 'auto' THEN
    PERFORM public.message_notify_received(v_msg.id);
  ELSE
    v_job := public.screening_enqueue('message', v_msg.id);
    -- cursor-stage3-x1 (contract 6, ruling 1): the seller's Away reply, once per conversation (its own client id), to a buyer's message
    -- while Away mode is on and the seller carries no live strike and no freeze: an automatic message that waits for the judge in
    -- state pending with its own job, delivered or hidden by screening_apply as any message (DEC-706)
    IF p_sender = v_conv.buyer_id THEN
      SELECT t.* INTO v_away FROM public.seller_tools t
       WHERE t.user_id = v_conv.seller_id AND t.away_until > now();
      v_auto := md5(v_conv.id::text || ':away')::uuid;
      IF v_away.user_id IS NOT NULL
         AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.conversation_id = v_conv.id AND m.client_id = v_auto)
         AND NOT public.message_frozen(v_conv.seller_id)
         AND (public.standing_state(v_conv.seller_id) ->> 'strikes')::integer = 0 THEN
        INSERT INTO public.messages (conversation_id, seq, sender_id, author_kind, body, client_id, country_code, state)
        VALUES (v_conv.id, v_seq + 1, v_conv.seller_id, 'auto', v_away.away_text, v_auto, v_conv.country_code, 'pending')
        RETURNING id INTO v_auto;
        UPDATE public.conversations SET next_seq = v_seq + 2, last_message_at = now() WHERE id = v_conv.id;
        PERFORM public.screening_enqueue('message', v_auto);
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'conversation', v_conv.id, 'message', v_msg.id, 'seq', v_seq,
                            'state', v_msg.state, 'replay', false, 'job', v_job);
END
$store$;
COMMENT ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) IS
  'Cursor stage 3 b1, b2, x1: the one writer of messages and conversations, after message_gate: a message waits for the judge (its screening job written with it); THE STORE''S NAMED RULE: only message_starter_answer''s answers (kind auto, built from the ad''s own published fields, in a conversation that exists) are delivered at once and skip the judge; a buyer''s message while the seller is Away gets one Away reply per conversation, kind auto, pending, with its own job. THE SECOND NAMED CASE (ruling 1, DEC-707): with p_question, listing_question_answer''s call alone, the seller opens or writes the ad''s conversation with the asker of a question on the seller''s own ad, its private answer, every gate of message_gate applying. A retry under the same client id answers the stored message. Service role only.';
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) TO service_role;

CREATE FUNCTION public.listing_question_ask(p_listing uuid, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_ad      public.listings%ROWTYPE;
  v_country character(2);
  v_id      uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_listing IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the one gate of person-to-person text, first: the messages pause, the account, the acceptance, the ladder, a block with the seller
  v_gate := public.message_gate(v_ctx.uid, p_listing, NULL);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, p_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  -- held against a delete until the question and its job are written
  SELECT l.* INTO v_ad FROM public.listings l WHERE l.id = p_listing FOR KEY SHARE;
  IF NOT FOUND OR v_ad.status NOT IN ('active', 'reduced') THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_ad.seller_id = v_ctx.uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  v_country := public.listing_place_country(v_ad.id);
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code)
  VALUES (v_ad.id, v_ctx.uid, v_text, v_country)
  RETURNING id INTO v_id;
  PERFORM public.screening_enqueue('question', v_id);
  RETURN jsonb_build_object('ok', true, 'question', v_id, 'state', 'pending');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_ask', 'message_send', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.listing_question_ask(uuid, text) IS
  'Cursor stage 3 x1 (contract 7, DEC-672): the caller asks a question under a live ad not their own (1 to the message limit): message_gate first (the messages pause answers paused and nothing is written), then the question, pending, and its screening job. Shown under the ad only once it passed and the seller answered publicly. Rate-gated message_send.';
REVOKE ALL ON FUNCTION public.listing_question_ask(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_ask(uuid, text) TO authenticated, service_role;

CREATE FUNCTION public.listing_question_answer(p_question uuid, p_text text, p_public boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_listing uuid;
  v_asker   uuid;
  v_conv    uuid;
  v_seller  uuid;
  v_pub     text;
  v_res     jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_question IS NULL OR p_public IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT q.listing_id, q.asker_id INTO v_listing, v_asker FROM public.listing_questions q WHERE q.id = p_question;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'question'); END IF;
  -- the one gate of person-to-person text, first, as for the question: the seller to the asker (a block either way round refuses), in
  -- the ad's conversation with the asker when one exists
  SELECT c.id INTO v_conv FROM public.conversations c WHERE c.listing_id = v_listing AND c.buyer_id = v_asker AND c.seller_id = v_ctx.uid;
  v_gate := public.message_gate(v_ctx.uid, v_listing, v_conv, v_asker);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, v_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the ad's row before the question's (the ad, then what hangs on it)
  SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_listing FOR KEY SHARE;
  IF v_seller IS DISTINCT FROM v_ctx.uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF p_public THEN
    -- a public answer: a question that passed, not answered yet or its public answer hidden (and no appeal of that open); the answer
    -- waits for the judge, and a pass publishes the pair
    UPDATE public.listing_questions q
       SET answer = v_text, answer_state = 'pending', answer_public = true, answered_at = now(),
           answer_hidden_code = NULL, answer_judged_at = NULL, published_at = NULL
     WHERE q.id = p_question AND q.state = 'passed'
       AND (q.answered_at IS NULL OR (q.answer_public AND q.answer_state = 'hidden'))
       AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = 'question' AND a.item_id = q.id AND a.state = 'open');
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    PERFORM public.screening_enqueue('question', p_question);
    RETURN jsonb_build_object('ok', true, 'question', p_question, 'state', 'pending');
  END IF;
  -- ruling 1 (DEC-707): a private answer is a message to the asker in the ad's conversation with them (opened if none exists), judged
  -- as a message; the question keeps no text of it, only that it was answered privately, and gets no job
  UPDATE public.listing_questions q SET answer_public = false, answered_at = now()
   WHERE q.id = p_question AND q.state = 'passed' AND q.answered_at IS NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  v_res := public.message_store(v_ctx.uid, v_pub, NULL, md5(p_question::text || ':answer')::uuid, v_text, 'person', p_question);
  IF (v_res ->> 'ok')::boolean IS NOT TRUE THEN
    IF v_res ->> 'code' = 'rateLimited' THEN
      PERFORM public.door_refuse('rateLimited', v_res ->> 'resets_at');
    END IF;
    PERFORM public.message_gate_refuse(concat_ws(':', v_res ->> 'code', v_res ->> 'resets_at'));
  END IF;
  RETURN jsonb_build_object('ok', true, 'question', p_question, 'conversation', v_res -> 'conversation', 'message', v_res -> 'message',
                            'state', v_res ->> 'state');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_answer', 'message_send', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.listing_question_answer(uuid, text, boolean) IS
  'Cursor stage 3 x1 (contract 7, DEC-672; ruling 1, DEC-707): the ad''s seller answers a question that passed: message_gate first (the seller to the asker). Publicly: the answer on the question, pending, and the question''s screening job again (not answered yet, or its public answer hidden with no appeal open); a pass publishes the pair. Privately: a message to the asker through message_store, in the ad''s conversation with them (opened if none exists), judged as a message; the question is marked answered privately and keeps no text. Rate-gated message_send.';
REVOKE ALL ON FUNCTION public.listing_question_answer(uuid, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_answer(uuid, text, boolean) TO authenticated, service_role;

CREATE FUNCTION public.listing_questions(p_listing uuid, p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_out jsonb;
BEGIN
  IF p_listing IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the pairs are the ad's content: shown only while the ad is live (DEC-690)
  IF NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.id = p_listing AND l.status IN ('active', 'reduced')) THEN
    RETURN NULL;
  END IF;
  WITH page AS (
    SELECT q.id, q.body, q.answer, q.published_at,
           row_number() OVER (ORDER BY q.published_at DESC, q.id DESC) AS rn
      FROM public.listing_questions q
     WHERE q.listing_id = p_listing AND q.published_at IS NOT NULL
       AND (p_before IS NULL OR q.published_at < p_before OR (q.published_at = p_before AND q.id < p_before_id))
     ORDER BY q.published_at DESC, q.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'question', g.id, 'text', g.body, 'answer', g.answer, 'published_at', g.published_at)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g;
  RETURN v_out;
END
$door$;
COMMENT ON FUNCTION public.listing_questions(uuid, timestamptz, uuid, integer) IS
  'Cursor stage 3 x1 (contract 7, DEC-672, DEC-690): the public read of a live ad''s published questions and answers, newest first, a page of at most 50 with a further-page flag; a further page starts after the last row''s pair (published_at, question id), both given or neither; NULL for an ad not live. Names no asker. Reads only; no dial.';
REVOKE ALL ON FUNCTION public.listing_questions(uuid, timestamptz, uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_questions(uuid, timestamptz, uuid, integer) TO anon, authenticated, service_role;

CREATE FUNCTION public.appeal_strike(p_strike uuid, p_sentence text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx      public.door_ctx;
  v_s        public.standing_strikes%ROWTYPE;
  v_hidden   boolean;
  v_country  character(2);
  v_fp       text;
  v_v        public.screening_verdicts%ROWTYPE;
  v_sentence text;
  v_appeal   uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  -- the caller's own strike, given by a message or a question; an ad's strike is appealed through appeal_listing
  SELECT s.* INTO v_s FROM public.standing_strikes s WHERE s.id = p_strike AND s.person_id = v_ctx.uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'strike'); END IF;
  IF v_s.item_kind NOT IN ('message', 'question') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  -- no appeal of a severe code (DEC-447)
  IF v_s.severe OR EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = v_s.code AND p.kind = 'severe') THEN
    PERFORM public.door_refuse('severeNoAppeal');
  END IF;
  -- the strike stands, and the part it was given for is still hidden: the message, or the caller's part of the question
  IF v_s.item_kind = 'message' THEN
    SELECT m.state = 'hidden', m.country_code INTO v_hidden, v_country FROM public.messages m
      JOIN public.conversation_parties p ON p.conversation_id = m.conversation_id AND p.user_id = v_ctx.uid
     WHERE m.id = v_s.item_id;
  ELSE
    SELECT CASE WHEN q.asker_id = v_ctx.uid THEN q.state = 'hidden' ELSE q.answer_state = 'hidden' END, q.country_code
      INTO v_hidden, v_country FROM public.listing_questions q WHERE q.id = v_s.item_id;
  END IF;
  IF v_s.overturned_at IS NOT NULL OR v_hidden IS NOT TRUE THEN PERFORM public.door_refuse('notRefused'); END IF;
  -- the verdict that hid it: the newest decided one on the item's content as it stands
  v_fp := public.screening_fingerprint(v_s.item_kind, v_s.item_id);
  SELECT v.* INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = v_s.item_kind AND v.item_id = v_s.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN PERFORM public.door_refuse('notRefused'); END IF;
  IF v_v.pass = 'person' THEN PERFORM public.door_refuse('personDecided'); END IF;
  IF now() > v_v.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_country)::integer) THEN
    PERFORM public.door_refuse('appealWindowClosed');
  END IF;
  -- one appeal per strike
  IF EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = v_s.item_kind AND a.item_id = v_s.item_id) THEN
    PERFORM public.door_refuse('alreadyAppealed');
  END IF;
  -- the sentence as appeal_listing cleans and bounds it
  v_sentence := btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p_sentence, ''), '[\t\r\n\v\f]+', ' ', 'g'), '[[:cntrl:]]', '', 'g'), ' {2,}', ' ', 'g'));
  IF v_sentence = '' OR char_length(v_sentence) > 500 THEN PERFORM public.door_refuse('badValue', 'sentence'); END IF;
  BEGIN
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    VALUES (v_s.item_kind, v_s.item_id, NULL, v_v.id, v_ctx.uid, v_country, v_sentence, 1)
    RETURNING id INTO v_appeal;
  EXCEPTION WHEN unique_violation THEN
    -- a second appeal of the same verdict in the same moment
    PERFORM public.door_refuse('alreadyAppealed');
  END;
  PERFORM public.screening_enqueue(v_s.item_kind, v_s.item_id, v_appeal);
  RETURN jsonb_build_object('ok', true, 'level', 1);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('appeal_strike', 'appeal', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.appeal_strike(uuid, text) IS
  'Cursor stage 3 x1 (ruling 1): the strike''s own person appeals a strike a message or a question gave (an ad''s strike keeps appeal_listing), with a sentence cleaned and bounded as appeal_listing''s: once per strike, never for a severe code (DEC-447), only while the part it was given for is hidden, within appeal.window_days of its verdict and not after a person decided it. The appeal names the strike''s kind, item and verdict; its job goes to the appeal judge, whose overturn ends the strike and its limit (standing_appeal_overturned) and tells the person (appeal.result). Rate-gated appeal.';
REVOKE ALL ON FUNCTION public.appeal_strike(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_strike(uuid, text) TO authenticated, service_role;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_item_country(text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '97e3e5b61d9debaf667dd16c96c3dd97' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_item_country is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): a question''s market is its ad''s place when it was asked, as a message''s' || chr(10) || '    SELECT q.country_code INTO v_country FROM public.listing_questions q WHERE q.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): a question''s market is its ad''s place when it was asked, as a message''s' || chr(10) || '    SELECT q.country_code INTO v_country FROM public.listing_questions q WHERE q.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_item_country is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): a question''s market is its ad''s place when it was asked, as a message''s' || chr(10) || '    SELECT q.country_code INTO v_country FROM public.listing_questions q WHERE q.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '', '    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'e2847f628b485061975bb94685517ed4' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_item_country differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '8bc00a8b8ba0c7eca8b36bc0ca966a22' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_material is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the part that waits is the item''s text, the question until it passes, then the seller''s answer; its' || chr(10) || '    -- ad''s title the context; nothing of the asker or the seller. The judge part keeps the ad''s eight keys, as a message''s' || chr(10) || '    RETURN (SELECT jsonb_build_object(' || chr(10) || '              ''judge'', jsonb_build_object(' || chr(10) || '                ''category'', ''[]''::jsonb,' || chr(10) || '                -- ruling 1 (G54 b): an answer is judged with its question as quoted context, a person''s words in the answers box' || chr(10) || '                ''answers'', CASE WHEN q.state = ''passed'' AND q.answer IS NOT NULL THEN jsonb_build_object(''question'', q.body) ELSE ''{}''::jsonb END,' || chr(10) || '                ''title'', l.title,' || chr(10) || '                ''description'', CASE WHEN q.state = ''passed'' AND q.answer IS NOT NULL THEN q.answer ELSE q.body END,' || chr(10) || '                ''video'', NULL,' || chr(10) || '                ''price'', ''{}''::jsonb,' || chr(10) || '                ''place'', NULL,' || chr(10) || '                ''photos'', ''[]''::jsonb),' || chr(10) || '              ''rules_only'', ''{}''::jsonb)' || chr(10) || '              FROM public.listing_questions q' || chr(10) || '              JOIN public.listings l ON l.id = q.listing_id' || chr(10) || '             WHERE q.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the part that waits is the item''s text, the question until it passes, then the seller''s answer; its' || chr(10) || '    -- ad''s title the context; nothing of the asker or the seller. The judge part keeps the ad''s eight keys, as a message''s' || chr(10) || '    RETURN (SELECT jsonb_build_object(' || chr(10) || '              ''judge'', jsonb_build_object(' || chr(10) || '                ''category'', ''[]''::jsonb,' || chr(10) || '                -- ruling 1 (G54 b): an answer is judged with its question as quoted context, a person''s words in the answers box' || chr(10) || '                ''answers'', CASE WHEN q.state = ''passed'' AND q.answer IS NOT NULL THEN jsonb_build_object(''question'', q.body) ELSE ''{}''::jsonb END,' || chr(10) || '                ''title'', l.title,' || chr(10) || '                ''description'', CASE WHEN q.state = ''passed'' AND q.answer IS NOT NULL THEN q.answer ELSE q.body END,' || chr(10) || '                ''video'', NULL,' || chr(10) || '                ''price'', ''{}''::jsonb,' || chr(10) || '                ''place'', NULL,' || chr(10) || '                ''photos'', ''[]''::jsonb),' || chr(10) || '              ''rules_only'', ''{}''::jsonb)' || chr(10) || '              FROM public.listing_questions q' || chr(10) || '              JOIN public.listings l ON l.id = q.listing_id' || chr(10) || '             WHERE q.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_material is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the part that waits is the item''s text, the question until it passes, then the seller''s answer; its' || chr(10) || '    -- ad''s title the context; nothing of the asker or the seller. The judge part keeps the ad''s eight keys, as a message''s' || chr(10) || '    RETURN (SELECT jsonb_build_object(' || chr(10) || '              ''judge'', jsonb_build_object(' || chr(10) || '                ''category'', ''[]''::jsonb,' || chr(10) || '                -- ruling 1 (G54 b): an answer is judged with its question as quoted context, a person''s words in the answers box' || chr(10) || '                ''answers'', CASE WHEN q.state = ''passed'' AND q.answer IS NOT NULL THEN jsonb_build_object(''question'', q.body) ELSE ''{}''::jsonb END,' || chr(10) || '                ''title'', l.title,' || chr(10) || '                ''description'', CASE WHEN q.state = ''passed'' AND q.answer IS NOT NULL THEN q.answer ELSE q.body END,' || chr(10) || '                ''video'', NULL,' || chr(10) || '                ''price'', ''{}''::jsonb,' || chr(10) || '                ''place'', NULL,' || chr(10) || '                ''photos'', ''[]''::jsonb),' || chr(10) || '              ''rules_only'', ''{}''::jsonb)' || chr(10) || '              FROM public.listing_questions q' || chr(10) || '              JOIN public.listings l ON l.id = q.listing_id' || chr(10) || '             WHERE q.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '', '             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '459dc8e4b4ced61ec684ed16f3106fb6' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_material differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '7c89cefe2f861411d4d3086ced152031' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_enqueue is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1 (DEC-672): a question''s job names a question that is there' || chr(10) || '  IF p_kind = ''question'' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1 (DEC-672): a question''s job names a question that is there' || chr(10) || '  IF p_kind = ''question'' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_enqueue is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1 (DEC-672): a question''s job names a question that is there' || chr(10) || '  IF p_kind = ''question'' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '', '  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'b47c23d7c031b3dedfad79b795a0abed' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_enqueue differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_gate(text,uuid,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '01e754d4f12232aac855afc2b6e28da4' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_gate is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')' || chr(10) || '            -- cursor-stage3-x1 (ruling 1): an open appeal of the message''s strike delivers the hidden message' || chr(10) || '            OR (v_from = ''hidden'' AND p_new_status = ''delivered''' || chr(10) || '                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = ''open''))) THEN' || chr(10) || '', ''))) <> length('    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')' || chr(10) || '            -- cursor-stage3-x1 (ruling 1): an open appeal of the message''s strike delivers the hidden message' || chr(10) || '            OR (v_from = ''hidden'' AND p_new_status = ''delivered''' || chr(10) || '                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = ''open''))) THEN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 2 of public.screening_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')' || chr(10) || '            -- cursor-stage3-x1 (ruling 1): an open appeal of the message''s strike delivers the hidden message' || chr(10) || '            OR (v_from = ''hidden'' AND p_new_status = ''delivered''' || chr(10) || '                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = ''open''))) THEN' || chr(10) || '', '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')) THEN' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, 'BEGIN' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the part of a question that waits (the question, then the seller''s answer) moves from pending to' || chr(10) || '    -- passed or hidden only by a verdict on exactly its content whose outcome (question_verdict_outcome) is that state; no auto_decide' || chr(10) || '    -- dial is read, as for a message' || chr(10) || '    v_fp := public.screening_fingerprint(p_kind, p_item);' || chr(10) || '    SELECT CASE WHEN q.state = ''passed'' THEN q.answer_state ELSE q.state END INTO v_from FROM public.listing_questions q WHERE q.id = p_item;' || chr(10) || '    IF v_fp IS NULL OR v_from IS NULL THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '    END IF;' || chr(10) || '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''passed'', ''hidden''))' || chr(10) || '            -- ruling 1: an open appeal of the part''s strike passes the hidden part' || chr(10) || '            OR (v_from = ''hidden'' AND p_new_status = ''passed''' || chr(10) || '                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = ''open''))) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''status'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT public.question_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF v_outcome IS NULL OR v_outcome ->> ''state'' IS DISTINCT FROM p_new_status THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', p_new_status);' || chr(10) || '    END IF;' || chr(10) || '    RETURN;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '', ''))) <> length('BEGIN' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the part of a question that waits (the question, then the seller''s answer) moves from pending to' || chr(10) || '    -- passed or hidden only by a verdict on exactly its content whose outcome (question_verdict_outcome) is that state; no auto_decide' || chr(10) || '    -- dial is read, as for a message' || chr(10) || '    v_fp := public.screening_fingerprint(p_kind, p_item);' || chr(10) || '    SELECT CASE WHEN q.state = ''passed'' THEN q.answer_state ELSE q.state END INTO v_from FROM public.listing_questions q WHERE q.id = p_item;' || chr(10) || '    IF v_fp IS NULL OR v_from IS NULL THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '    END IF;' || chr(10) || '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''passed'', ''hidden''))' || chr(10) || '            -- ruling 1: an open appeal of the part''s strike passes the hidden part' || chr(10) || '            OR (v_from = ''hidden'' AND p_new_status = ''passed''' || chr(10) || '                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = ''open''))) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''status'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT public.question_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF v_outcome IS NULL OR v_outcome ->> ''state'' IS DISTINCT FROM p_new_status THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', p_new_status);' || chr(10) || '    END IF;' || chr(10) || '    RETURN;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'BEGIN' || chr(10) || '  IF p_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the part of a question that waits (the question, then the seller''s answer) moves from pending to' || chr(10) || '    -- passed or hidden only by a verdict on exactly its content whose outcome (question_verdict_outcome) is that state; no auto_decide' || chr(10) || '    -- dial is read, as for a message' || chr(10) || '    v_fp := public.screening_fingerprint(p_kind, p_item);' || chr(10) || '    SELECT CASE WHEN q.state = ''passed'' THEN q.answer_state ELSE q.state END INTO v_from FROM public.listing_questions q WHERE q.id = p_item;' || chr(10) || '    IF v_fp IS NULL OR v_from IS NULL THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '    END IF;' || chr(10) || '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''passed'', ''hidden''))' || chr(10) || '            -- ruling 1: an open appeal of the part''s strike passes the hidden part' || chr(10) || '            OR (v_from = ''hidden'' AND p_new_status = ''passed''' || chr(10) || '                AND EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = p_kind AND a.item_id = p_item AND a.state = ''open''))) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''status'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT public.question_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF v_outcome IS NULL OR v_outcome ->> ''state'' IS DISTINCT FROM p_new_status THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', p_new_status);' || chr(10) || '    END IF;' || chr(10) || '    RETURN;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '', 'BEGIN' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '03066dfc67a1728fe003f892946b9576' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_gate differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_person_verdict(text,uuid,text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '9d45b9801f699938153ba7182b159b98' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_person_verdict is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad); cursor-stage3-x1: a question too' || chr(10) || '  IF p_kind IS NULL OR p_kind NOT IN (''listing'', ''message'', ''question'') THEN' || chr(10) || '', ''))) <> length('  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad); cursor-stage3-x1: a question too' || chr(10) || '  IF p_kind IS NULL OR p_kind NOT IN (''listing'', ''message'', ''question'') THEN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_person_verdict is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad); cursor-stage3-x1: a question too' || chr(10) || '  IF p_kind IS NULL OR p_kind NOT IN (''listing'', ''message'', ''question'') THEN' || chr(10) || '', '  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad)' || chr(10) || '  IF p_kind IS DISTINCT FROM ''listing'' AND p_kind IS DISTINCT FROM ''message'' THEN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'da0a8690d9b1330353b235882b9a299c' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_person_verdict differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'd62ee0467c5ca98d79215c50d91bc6c0' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_claim is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '                  -- cursor-stage3-x1 (DEC-682): no verdict older than a report is reused for it' || chr(10) || '                  AND (v_report IS NULL OR v.created_at > v_report)' || chr(10) || '                  -- DEC-601', ''))) <> length('                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '                  -- cursor-stage3-x1 (DEC-682): no verdict older than a report is reused for it' || chr(10) || '                  AND (v_report IS NULL OR v.created_at > v_report)' || chr(10) || '                  -- DEC-601') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 4 of public.screening_claim is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '                  -- cursor-stage3-x1 (DEC-682): no verdict older than a report is reused for it' || chr(10) || '                  AND (v_report IS NULL OR v.created_at > v_report)' || chr(10) || '                  -- DEC-601', '                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '                  -- DEC-601');
  IF (length(v_src) - length(replace(v_src, '    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN' || chr(10) || '      -- the content changed under a claimed job: judged again from the start' || chr(10) || '      v_stage := ''rules'';' || chr(10) || '      v_forced := false;' || chr(10) || '    END IF;' || chr(10) || '    IF v_report IS NOT NULL AND v_stage IN (''rules'', ''first'') THEN' || chr(10) || '      -- cursor-stage3-x1 (DEC-682): a reported message is read by the second judge, as a job spent at the first (INC-1629)' || chr(10) || '      v_stage := ''second'';' || chr(10) || '      v_forced := true;' || chr(10) || '    END IF;' || chr(10) || '', ''))) <> length('    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN' || chr(10) || '      -- the content changed under a claimed job: judged again from the start' || chr(10) || '      v_stage := ''rules'';' || chr(10) || '      v_forced := false;' || chr(10) || '    END IF;' || chr(10) || '    IF v_report IS NOT NULL AND v_stage IN (''rules'', ''first'') THEN' || chr(10) || '      -- cursor-stage3-x1 (DEC-682): a reported message is read by the second judge, as a job spent at the first (INC-1629)' || chr(10) || '      v_stage := ''second'';' || chr(10) || '      v_forced := true;' || chr(10) || '    END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 3 of public.screening_claim is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN' || chr(10) || '      -- the content changed under a claimed job: judged again from the start' || chr(10) || '      v_stage := ''rules'';' || chr(10) || '      v_forced := false;' || chr(10) || '    END IF;' || chr(10) || '    IF v_report IS NOT NULL AND v_stage IN (''rules'', ''first'') THEN' || chr(10) || '      -- cursor-stage3-x1 (DEC-682): a reported message is read by the second judge, as a job spent at the first (INC-1629)' || chr(10) || '      v_stage := ''second'';' || chr(10) || '      v_forced := true;' || chr(10) || '    END IF;' || chr(10) || '', '    ELSIF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN' || chr(10) || '      -- the content changed under a claimed job: judged again from the start' || chr(10) || '      v_stage := ''rules'';' || chr(10) || '      v_forced := false;' || chr(10) || '    END IF;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '    v_report := NULL;' || chr(10) || '    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review' || chr(10) || '      -- cursor-stage3-x1 (DEC-682): a delivered message a party reported (its case in review) waits too, for the second judge' || chr(10) || '      SELECT min(sc.created_at) INTO v_report FROM public.staff_cases sc' || chr(10) || '       WHERE sc.kind = ''report'' AND sc.state = ''review'' AND sc.message_id = v_job.item_id;' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of its strike reads the hidden message as an ad''s appeal reads the rejected ad' || chr(10) || '      SELECT m.country_code,' || chr(10) || '             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN m.state = ''hidden'' THEN ''rejected'' END' || chr(10) || '                  WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND (m.judged_at IS NULL OR v_report IS NOT NULL)) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSIF v_job.item_kind = ''question'' THEN' || chr(10) || '      -- cursor-stage3-x1 (DEC-672): a question waits while the question, or once it passed the seller''s answer, is pending' || chr(10) || '      -- and an appeal of a part''s strike reads the hidden part as rejected (ruling 1)' || chr(10) || '      SELECT q.country_code,' || chr(10) || '             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN q.state = ''hidden'' OR (q.state = ''passed'' AND q.answer_state = ''hidden'') THEN ''rejected'' END' || chr(10) || '                  WHEN q.state = ''pending'' OR (q.state = ''passed'' AND q.answer_state = ''pending'') THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.listing_questions q WHERE q.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '', ''))) <> length('    v_report := NULL;' || chr(10) || '    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review' || chr(10) || '      -- cursor-stage3-x1 (DEC-682): a delivered message a party reported (its case in review) waits too, for the second judge' || chr(10) || '      SELECT min(sc.created_at) INTO v_report FROM public.staff_cases sc' || chr(10) || '       WHERE sc.kind = ''report'' AND sc.state = ''review'' AND sc.message_id = v_job.item_id;' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of its strike reads the hidden message as an ad''s appeal reads the rejected ad' || chr(10) || '      SELECT m.country_code,' || chr(10) || '             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN m.state = ''hidden'' THEN ''rejected'' END' || chr(10) || '                  WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND (m.judged_at IS NULL OR v_report IS NOT NULL)) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSIF v_job.item_kind = ''question'' THEN' || chr(10) || '      -- cursor-stage3-x1 (DEC-672): a question waits while the question, or once it passed the seller''s answer, is pending' || chr(10) || '      -- and an appeal of a part''s strike reads the hidden part as rejected (ruling 1)' || chr(10) || '      SELECT q.country_code,' || chr(10) || '             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN q.state = ''hidden'' OR (q.state = ''passed'' AND q.answer_state = ''hidden'') THEN ''rejected'' END' || chr(10) || '                  WHEN q.state = ''pending'' OR (q.state = ''passed'' AND q.answer_state = ''pending'') THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.listing_questions q WHERE q.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 2 of public.screening_claim is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    v_report := NULL;' || chr(10) || '    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review' || chr(10) || '      -- cursor-stage3-x1 (DEC-682): a delivered message a party reported (its case in review) waits too, for the second judge' || chr(10) || '      SELECT min(sc.created_at) INTO v_report FROM public.staff_cases sc' || chr(10) || '       WHERE sc.kind = ''report'' AND sc.state = ''review'' AND sc.message_id = v_job.item_id;' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of its strike reads the hidden message as an ad''s appeal reads the rejected ad' || chr(10) || '      SELECT m.country_code,' || chr(10) || '             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN m.state = ''hidden'' THEN ''rejected'' END' || chr(10) || '                  WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND (m.judged_at IS NULL OR v_report IS NOT NULL)) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSIF v_job.item_kind = ''question'' THEN' || chr(10) || '      -- cursor-stage3-x1 (DEC-672): a question waits while the question, or once it passed the seller''s answer, is pending' || chr(10) || '      -- and an appeal of a part''s strike reads the hidden part as rejected (ruling 1)' || chr(10) || '      SELECT q.country_code,' || chr(10) || '             CASE WHEN v_job.appeal_id IS NOT NULL THEN CASE WHEN q.state = ''hidden'' OR (q.state = ''passed'' AND q.answer_state = ''hidden'') THEN ''rejected'' END' || chr(10) || '                  WHEN q.state = ''pending'' OR (q.state = ''passed'' AND q.answer_state = ''pending'') THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.listing_questions q WHERE q.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '', '    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review (no appeal names a message: phase 2''s)' || chr(10) || '      SELECT m.country_code, CASE WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND m.judged_at IS NULL) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_spent    text;' || chr(10) || '  v_report   timestamptz;' || chr(10) || 'BEGIN', ''))) <> length('  v_spent    text;' || chr(10) || '  v_report   timestamptz;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_claim is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_spent    text;' || chr(10) || '  v_report   timestamptz;' || chr(10) || 'BEGIN', '  v_spent    text;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '57d79e609b002e59c16cb99fdee20c64' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_claim differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'd4ec4cccfcbb2db40edf8173860b212b' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_apply is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF v_job.item_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the verdict on the part of a question that waits (the question, then the seller''s answer), under its' || chr(10) || '    -- ad''s row lock (taken above). Anything else closes the job stale. A question passed is told to the seller; an answer passed and' || chr(10) || '    -- public publishes the pair under the ad and is told to the asker; a hide of the strike-giving class strikes its writer once' || chr(10) || '    SELECT * INTO v_q FROM public.listing_questions q WHERE q.id = v_job.item_id;' || chr(10) || '    IF v_job.appeal_id IS NOT NULL THEN' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of the strike a hidden part gave (the asker''s for the question, the seller''s for the' || chr(10) || '      -- answer), read by the appeal judge: a pass passes the part (a public answer publishes the pair) and overturns the appeal (its' || chr(10) || '      -- strike and limit end; the person is told, appeal.result); any other upholds it. An appeal closed already is stale; a part no' || chr(10) || '      -- longer hidden, or changed, upholds it unread' || chr(10) || '      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;' || chr(10) || '      IF NOT FOUND OR v_ap.state <> ''open'' THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '      IF v_q.id IS NULL OR NOT (v_q.state = ''hidden'' OR (v_q.state = ''passed'' AND v_q.answer_state = ''hidden''))' || chr(10) || '         OR v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', NULL);' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '      IF NOT FOUND THEN' || chr(10) || '        PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '      END IF;' || chr(10) || '      IF v_verdict.pass IS DISTINCT FROM ''appeal'' OR v_verdict.job_id IS DISTINCT FROM p_job THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '      v_target := CASE WHEN v_out ->> ''state'' = ''passed'' THEN ''passed'' ELSE ''hidden'' END;' || chr(10) || '      IF v_target = ''passed'' THEN' || chr(10) || '        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, ''passed'');' || chr(10) || '        SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;' || chr(10) || '        IF v_q.state = ''hidden'' THEN' || chr(10) || '          UPDATE public.listing_questions q SET state = ''passed'', hidden_code = NULL, judged_at = now() WHERE q.id = v_q.id;' || chr(10) || '          IF v_seller IS NOT NULL THEN' || chr(10) || '            PERFORM public.notify_emit(''questions.to_answer'', v_seller, NULL, ''question:'' || v_q.id::text,' || chr(10) || '                                       jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '          END IF;' || chr(10) || '        ELSE' || chr(10) || '          UPDATE public.listing_questions q' || chr(10) || '             SET answer_state = ''passed'', answer_hidden_code = NULL, answer_judged_at = now(),' || chr(10) || '                 published_at = CASE WHEN q.answer_public THEN now() END' || chr(10) || '           WHERE q.id = v_q.id;' || chr(10) || '          IF v_q.answer_public THEN' || chr(10) || '            PERFORM public.notify_emit(''questions.published'', v_q.asker_id, NULL, ''answer:'' || v_q.id::text,' || chr(10) || '                                       jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '          END IF;' || chr(10) || '        END IF;' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''overturned'', v_verdict.id);' || chr(10) || '      ELSE' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', v_verdict.id);' || chr(10) || '      END IF;' || chr(10) || '      PERFORM public.log_audit(''screening.apply'', ''listing_questions'', v_q.id::text,' || chr(10) || '                               jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                  ''appeal'', v_ap.id, ''part'', CASE WHEN v_q.state = ''hidden'' THEN ''question'' ELSE ''answer'' END));' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '    END IF;' || chr(10) || '    IF NOT FOUND OR NOT (v_q.state = ''pending'' OR (v_q.state = ''passed'' AND v_q.answer_state = ''pending'')) THEN' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '      -- the material changed after it was judged (its ad''s title, or the answer written): judged again from the start' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),' || chr(10) || '             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '    END IF;' || chr(10) || '    v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    v_target := v_out ->> ''state'';' || chr(10) || '    PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);' || chr(10) || '    SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;' || chr(10) || '    IF v_q.state = ''pending'' THEN' || chr(10) || '      UPDATE public.listing_questions q' || chr(10) || '         SET state = v_target, hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END, judged_at = now()' || chr(10) || '       WHERE q.id = v_q.id;' || chr(10) || '      IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '        v_strike := public.standing_apply(v_q.asker_id, ''messaging'', ''question'', v_q.id, v_out ->> ''code'');' || chr(10) || '      ELSIF v_target = ''passed'' AND v_seller IS NOT NULL THEN' || chr(10) || '        PERFORM public.notify_emit(''questions.to_answer'', v_seller, NULL, ''question:'' || v_q.id::text,' || chr(10) || '                                   jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '      END IF;' || chr(10) || '    ELSE' || chr(10) || '      UPDATE public.listing_questions q' || chr(10) || '         SET answer_state = v_target, answer_hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END,' || chr(10) || '             answer_judged_at = now(), published_at = CASE WHEN v_target = ''passed'' AND q.answer_public THEN now() END' || chr(10) || '       WHERE q.id = v_q.id;' || chr(10) || '      IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL AND v_seller IS NOT NULL THEN' || chr(10) || '        v_strike := public.standing_apply(v_seller, ''messaging'', ''question'', v_q.id, v_out ->> ''code'');' || chr(10) || '      ELSIF v_target = ''passed'' AND v_q.answer_public THEN' || chr(10) || '        PERFORM public.notify_emit(''questions.published'', v_q.asker_id, NULL, ''answer:'' || v_q.id::text,' || chr(10) || '                                   jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '    PERFORM public.log_audit(''screening.apply'', ''listing_questions'', v_q.id::text,' || chr(10) || '                             jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                ''part'', CASE WHEN v_q.state = ''pending'' THEN ''question'' ELSE ''answer'' END));' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '     WHERE j.id = p_job;' || chr(10) || '    RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '  END IF;' || chr(10) || '  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '  -- an ad waits in review', ''))) <> length('  IF v_job.item_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the verdict on the part of a question that waits (the question, then the seller''s answer), under its' || chr(10) || '    -- ad''s row lock (taken above). Anything else closes the job stale. A question passed is told to the seller; an answer passed and' || chr(10) || '    -- public publishes the pair under the ad and is told to the asker; a hide of the strike-giving class strikes its writer once' || chr(10) || '    SELECT * INTO v_q FROM public.listing_questions q WHERE q.id = v_job.item_id;' || chr(10) || '    IF v_job.appeal_id IS NOT NULL THEN' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of the strike a hidden part gave (the asker''s for the question, the seller''s for the' || chr(10) || '      -- answer), read by the appeal judge: a pass passes the part (a public answer publishes the pair) and overturns the appeal (its' || chr(10) || '      -- strike and limit end; the person is told, appeal.result); any other upholds it. An appeal closed already is stale; a part no' || chr(10) || '      -- longer hidden, or changed, upholds it unread' || chr(10) || '      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;' || chr(10) || '      IF NOT FOUND OR v_ap.state <> ''open'' THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '      IF v_q.id IS NULL OR NOT (v_q.state = ''hidden'' OR (v_q.state = ''passed'' AND v_q.answer_state = ''hidden''))' || chr(10) || '         OR v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', NULL);' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '      IF NOT FOUND THEN' || chr(10) || '        PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '      END IF;' || chr(10) || '      IF v_verdict.pass IS DISTINCT FROM ''appeal'' OR v_verdict.job_id IS DISTINCT FROM p_job THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '      v_target := CASE WHEN v_out ->> ''state'' = ''passed'' THEN ''passed'' ELSE ''hidden'' END;' || chr(10) || '      IF v_target = ''passed'' THEN' || chr(10) || '        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, ''passed'');' || chr(10) || '        SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;' || chr(10) || '        IF v_q.state = ''hidden'' THEN' || chr(10) || '          UPDATE public.listing_questions q SET state = ''passed'', hidden_code = NULL, judged_at = now() WHERE q.id = v_q.id;' || chr(10) || '          IF v_seller IS NOT NULL THEN' || chr(10) || '            PERFORM public.notify_emit(''questions.to_answer'', v_seller, NULL, ''question:'' || v_q.id::text,' || chr(10) || '                                       jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '          END IF;' || chr(10) || '        ELSE' || chr(10) || '          UPDATE public.listing_questions q' || chr(10) || '             SET answer_state = ''passed'', answer_hidden_code = NULL, answer_judged_at = now(),' || chr(10) || '                 published_at = CASE WHEN q.answer_public THEN now() END' || chr(10) || '           WHERE q.id = v_q.id;' || chr(10) || '          IF v_q.answer_public THEN' || chr(10) || '            PERFORM public.notify_emit(''questions.published'', v_q.asker_id, NULL, ''answer:'' || v_q.id::text,' || chr(10) || '                                       jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '          END IF;' || chr(10) || '        END IF;' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''overturned'', v_verdict.id);' || chr(10) || '      ELSE' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', v_verdict.id);' || chr(10) || '      END IF;' || chr(10) || '      PERFORM public.log_audit(''screening.apply'', ''listing_questions'', v_q.id::text,' || chr(10) || '                               jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                  ''appeal'', v_ap.id, ''part'', CASE WHEN v_q.state = ''hidden'' THEN ''question'' ELSE ''answer'' END));' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '    END IF;' || chr(10) || '    IF NOT FOUND OR NOT (v_q.state = ''pending'' OR (v_q.state = ''passed'' AND v_q.answer_state = ''pending'')) THEN' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '      -- the material changed after it was judged (its ad''s title, or the answer written): judged again from the start' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),' || chr(10) || '             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '    END IF;' || chr(10) || '    v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    v_target := v_out ->> ''state'';' || chr(10) || '    PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);' || chr(10) || '    SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;' || chr(10) || '    IF v_q.state = ''pending'' THEN' || chr(10) || '      UPDATE public.listing_questions q' || chr(10) || '         SET state = v_target, hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END, judged_at = now()' || chr(10) || '       WHERE q.id = v_q.id;' || chr(10) || '      IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '        v_strike := public.standing_apply(v_q.asker_id, ''messaging'', ''question'', v_q.id, v_out ->> ''code'');' || chr(10) || '      ELSIF v_target = ''passed'' AND v_seller IS NOT NULL THEN' || chr(10) || '        PERFORM public.notify_emit(''questions.to_answer'', v_seller, NULL, ''question:'' || v_q.id::text,' || chr(10) || '                                   jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '      END IF;' || chr(10) || '    ELSE' || chr(10) || '      UPDATE public.listing_questions q' || chr(10) || '         SET answer_state = v_target, answer_hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END,' || chr(10) || '             answer_judged_at = now(), published_at = CASE WHEN v_target = ''passed'' AND q.answer_public THEN now() END' || chr(10) || '       WHERE q.id = v_q.id;' || chr(10) || '      IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL AND v_seller IS NOT NULL THEN' || chr(10) || '        v_strike := public.standing_apply(v_seller, ''messaging'', ''question'', v_q.id, v_out ->> ''code'');' || chr(10) || '      ELSIF v_target = ''passed'' AND v_q.answer_public THEN' || chr(10) || '        PERFORM public.notify_emit(''questions.published'', v_q.asker_id, NULL, ''answer:'' || v_q.id::text,' || chr(10) || '                                   jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '    PERFORM public.log_audit(''screening.apply'', ''listing_questions'', v_q.id::text,' || chr(10) || '                             jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                ''part'', CASE WHEN v_q.state = ''pending'' THEN ''question'' ELSE ''answer'' END));' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '     WHERE j.id = p_job;' || chr(10) || '    RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '  END IF;' || chr(10) || '  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '  -- an ad waits in review') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 5 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF v_job.item_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1 (DEC-672): the verdict on the part of a question that waits (the question, then the seller''s answer), under its' || chr(10) || '    -- ad''s row lock (taken above). Anything else closes the job stale. A question passed is told to the seller; an answer passed and' || chr(10) || '    -- public publishes the pair under the ad and is told to the asker; a hide of the strike-giving class strikes its writer once' || chr(10) || '    SELECT * INTO v_q FROM public.listing_questions q WHERE q.id = v_job.item_id;' || chr(10) || '    IF v_job.appeal_id IS NOT NULL THEN' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of the strike a hidden part gave (the asker''s for the question, the seller''s for the' || chr(10) || '      -- answer), read by the appeal judge: a pass passes the part (a public answer publishes the pair) and overturns the appeal (its' || chr(10) || '      -- strike and limit end; the person is told, appeal.result); any other upholds it. An appeal closed already is stale; a part no' || chr(10) || '      -- longer hidden, or changed, upholds it unread' || chr(10) || '      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;' || chr(10) || '      IF NOT FOUND OR v_ap.state <> ''open'' THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '      IF v_q.id IS NULL OR NOT (v_q.state = ''hidden'' OR (v_q.state = ''passed'' AND v_q.answer_state = ''hidden''))' || chr(10) || '         OR v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', NULL);' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '      IF NOT FOUND THEN' || chr(10) || '        PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '      END IF;' || chr(10) || '      IF v_verdict.pass IS DISTINCT FROM ''appeal'' OR v_verdict.job_id IS DISTINCT FROM p_job THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '      v_target := CASE WHEN v_out ->> ''state'' = ''passed'' THEN ''passed'' ELSE ''hidden'' END;' || chr(10) || '      IF v_target = ''passed'' THEN' || chr(10) || '        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, ''passed'');' || chr(10) || '        SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;' || chr(10) || '        IF v_q.state = ''hidden'' THEN' || chr(10) || '          UPDATE public.listing_questions q SET state = ''passed'', hidden_code = NULL, judged_at = now() WHERE q.id = v_q.id;' || chr(10) || '          IF v_seller IS NOT NULL THEN' || chr(10) || '            PERFORM public.notify_emit(''questions.to_answer'', v_seller, NULL, ''question:'' || v_q.id::text,' || chr(10) || '                                       jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '          END IF;' || chr(10) || '        ELSE' || chr(10) || '          UPDATE public.listing_questions q' || chr(10) || '             SET answer_state = ''passed'', answer_hidden_code = NULL, answer_judged_at = now(),' || chr(10) || '                 published_at = CASE WHEN q.answer_public THEN now() END' || chr(10) || '           WHERE q.id = v_q.id;' || chr(10) || '          IF v_q.answer_public THEN' || chr(10) || '            PERFORM public.notify_emit(''questions.published'', v_q.asker_id, NULL, ''answer:'' || v_q.id::text,' || chr(10) || '                                       jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '          END IF;' || chr(10) || '        END IF;' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''overturned'', v_verdict.id);' || chr(10) || '      ELSE' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', v_verdict.id);' || chr(10) || '      END IF;' || chr(10) || '      PERFORM public.log_audit(''screening.apply'', ''listing_questions'', v_q.id::text,' || chr(10) || '                               jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                  ''appeal'', v_ap.id, ''part'', CASE WHEN v_q.state = ''hidden'' THEN ''question'' ELSE ''answer'' END));' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '    END IF;' || chr(10) || '    IF NOT FOUND OR NOT (v_q.state = ''pending'' OR (v_q.state = ''passed'' AND v_q.answer_state = ''pending'')) THEN' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '      -- the material changed after it was judged (its ad''s title, or the answer written): judged again from the start' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),' || chr(10) || '             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '    END IF;' || chr(10) || '    v_out := public.question_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    v_target := v_out ->> ''state'';' || chr(10) || '    PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);' || chr(10) || '    SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_q.listing_id;' || chr(10) || '    IF v_q.state = ''pending'' THEN' || chr(10) || '      UPDATE public.listing_questions q' || chr(10) || '         SET state = v_target, hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END, judged_at = now()' || chr(10) || '       WHERE q.id = v_q.id;' || chr(10) || '      IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '        v_strike := public.standing_apply(v_q.asker_id, ''messaging'', ''question'', v_q.id, v_out ->> ''code'');' || chr(10) || '      ELSIF v_target = ''passed'' AND v_seller IS NOT NULL THEN' || chr(10) || '        PERFORM public.notify_emit(''questions.to_answer'', v_seller, NULL, ''question:'' || v_q.id::text,' || chr(10) || '                                   jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '      END IF;' || chr(10) || '    ELSE' || chr(10) || '      UPDATE public.listing_questions q' || chr(10) || '         SET answer_state = v_target, answer_hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END,' || chr(10) || '             answer_judged_at = now(), published_at = CASE WHEN v_target = ''passed'' AND q.answer_public THEN now() END' || chr(10) || '       WHERE q.id = v_q.id;' || chr(10) || '      IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL AND v_seller IS NOT NULL THEN' || chr(10) || '        v_strike := public.standing_apply(v_seller, ''messaging'', ''question'', v_q.id, v_out ->> ''code'');' || chr(10) || '      ELSIF v_target = ''passed'' AND v_q.answer_public THEN' || chr(10) || '        PERFORM public.notify_emit(''questions.published'', v_q.asker_id, NULL, ''answer:'' || v_q.id::text,' || chr(10) || '                                   jsonb_build_object(''question'', v_q.id::text, ''listing'', v_pub));' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '    PERFORM public.log_audit(''screening.apply'', ''listing_questions'', v_q.id::text,' || chr(10) || '                             jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                ''part'', CASE WHEN v_q.state = ''pending'' THEN ''question'' ELSE ''answer'' END));' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '     WHERE j.id = p_job;' || chr(10) || '    RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '  END IF;' || chr(10) || '  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '  -- an ad waits in review', '  SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '  -- an ad waits in review');
  IF (length(v_src) - length(replace(v_src, '    -- cursor-stage3-x1 (DEC-682): and a delivered message a party reported, its case in review, is read again' || chr(10) || '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND (v_msg.judged_at IS NULL' || chr(10) || '         OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.kind = ''report'' AND sc.state = ''review'' AND sc.message_id = v_msg.id)))) THEN' || chr(10) || '', ''))) <> length('    -- cursor-stage3-x1 (DEC-682): and a delivered message a party reported, its case in review, is read again' || chr(10) || '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND (v_msg.judged_at IS NULL' || chr(10) || '         OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.kind = ''report'' AND sc.state = ''review'' AND sc.message_id = v_msg.id)))) THEN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 4 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- cursor-stage3-x1 (DEC-682): and a delivered message a party reported, its case in review, is read again' || chr(10) || '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND (v_msg.judged_at IS NULL' || chr(10) || '         OR EXISTS (SELECT 1 FROM public.staff_cases sc WHERE sc.kind = ''report'' AND sc.state = ''review'' AND sc.message_id = v_msg.id)))) THEN' || chr(10) || '', '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND v_msg.judged_at IS NULL)) THEN' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    IF v_job.appeal_id IS NOT NULL THEN' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of the message''s strike, read by the appeal judge: a verdict that delivers the hidden' || chr(10) || '      -- message overturns the appeal (its strike and limit end by standing_appeal_overturned; the person is told, appeal.result), any' || chr(10) || '      -- other upholds it. An appeal closed already is stale; a message no longer hidden, or changed, upholds it unread' || chr(10) || '      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;' || chr(10) || '      IF NOT FOUND OR v_ap.state <> ''open'' THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '      IF v_msg.id IS NULL OR v_msg.state <> ''hidden'' OR v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', NULL);' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '      IF NOT FOUND THEN' || chr(10) || '        PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '      END IF;' || chr(10) || '      IF v_verdict.pass IS DISTINCT FROM ''appeal'' OR v_verdict.job_id IS DISTINCT FROM p_job THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '      v_target := CASE WHEN v_out ->> ''state'' = ''delivered'' THEN ''delivered'' ELSE ''hidden'' END;' || chr(10) || '      IF v_target = ''delivered'' THEN' || chr(10) || '        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, ''delivered'');' || chr(10) || '        UPDATE public.messages m' || chr(10) || '           SET state = ''delivered'', delivered_at = coalesce(m.delivered_at, now()), hidden_at = NULL, hidden_code = NULL,' || chr(10) || '               warn = (v_out ->> ''warn'')::boolean, judged_at = now()' || chr(10) || '         WHERE m.id = v_msg.id;' || chr(10) || '        IF v_msg.delivered_at IS NULL THEN' || chr(10) || '          PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '        END IF;' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''overturned'', v_verdict.id);' || chr(10) || '      ELSE' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', v_verdict.id);' || chr(10) || '      END IF;' || chr(10) || '      PERFORM public.log_audit(''screening.apply'', ''messages'', v_msg.id::text,' || chr(10) || '                               jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                  ''appeal'', v_ap.id));' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '    END IF;' || chr(10) || '', ''))) <> length('    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    IF v_job.appeal_id IS NOT NULL THEN' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of the message''s strike, read by the appeal judge: a verdict that delivers the hidden' || chr(10) || '      -- message overturns the appeal (its strike and limit end by standing_appeal_overturned; the person is told, appeal.result), any' || chr(10) || '      -- other upholds it. An appeal closed already is stale; a message no longer hidden, or changed, upholds it unread' || chr(10) || '      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;' || chr(10) || '      IF NOT FOUND OR v_ap.state <> ''open'' THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '      IF v_msg.id IS NULL OR v_msg.state <> ''hidden'' OR v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', NULL);' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '      IF NOT FOUND THEN' || chr(10) || '        PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '      END IF;' || chr(10) || '      IF v_verdict.pass IS DISTINCT FROM ''appeal'' OR v_verdict.job_id IS DISTINCT FROM p_job THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '      v_target := CASE WHEN v_out ->> ''state'' = ''delivered'' THEN ''delivered'' ELSE ''hidden'' END;' || chr(10) || '      IF v_target = ''delivered'' THEN' || chr(10) || '        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, ''delivered'');' || chr(10) || '        UPDATE public.messages m' || chr(10) || '           SET state = ''delivered'', delivered_at = coalesce(m.delivered_at, now()), hidden_at = NULL, hidden_code = NULL,' || chr(10) || '               warn = (v_out ->> ''warn'')::boolean, judged_at = now()' || chr(10) || '         WHERE m.id = v_msg.id;' || chr(10) || '        IF v_msg.delivered_at IS NULL THEN' || chr(10) || '          PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '        END IF;' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''overturned'', v_verdict.id);' || chr(10) || '      ELSE' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', v_verdict.id);' || chr(10) || '      END IF;' || chr(10) || '      PERFORM public.log_audit(''screening.apply'', ''messages'', v_msg.id::text,' || chr(10) || '                               jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                  ''appeal'', v_ap.id));' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '    END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 3 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    IF v_job.appeal_id IS NOT NULL THEN' || chr(10) || '      -- cursor-stage3-x1 (ruling 1): an appeal of the message''s strike, read by the appeal judge: a verdict that delivers the hidden' || chr(10) || '      -- message overturns the appeal (its strike and limit end by standing_appeal_overturned; the person is told, appeal.result), any' || chr(10) || '      -- other upholds it. An appeal closed already is stale; a message no longer hidden, or changed, upholds it unread' || chr(10) || '      SELECT * INTO v_ap FROM public.screening_appeals a WHERE a.id = v_job.appeal_id;' || chr(10) || '      IF NOT FOUND OR v_ap.state <> ''open'' THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '      IF v_msg.id IS NULL OR v_msg.state <> ''hidden'' OR v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', NULL);' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '       WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '       ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '      IF NOT FOUND THEN' || chr(10) || '        PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '      END IF;' || chr(10) || '      IF v_verdict.pass IS DISTINCT FROM ''appeal'' OR v_verdict.job_id IS DISTINCT FROM p_job THEN' || chr(10) || '        UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '        RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '      END IF;' || chr(10) || '      v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '      v_target := CASE WHEN v_out ->> ''state'' = ''delivered'' THEN ''delivered'' ELSE ''hidden'' END;' || chr(10) || '      IF v_target = ''delivered'' THEN' || chr(10) || '        PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, ''delivered'');' || chr(10) || '        UPDATE public.messages m' || chr(10) || '           SET state = ''delivered'', delivered_at = coalesce(m.delivered_at, now()), hidden_at = NULL, hidden_code = NULL,' || chr(10) || '               warn = (v_out ->> ''warn'')::boolean, judged_at = now()' || chr(10) || '         WHERE m.id = v_msg.id;' || chr(10) || '        IF v_msg.delivered_at IS NULL THEN' || chr(10) || '          PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '        END IF;' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''overturned'', v_verdict.id);' || chr(10) || '      ELSE' || chr(10) || '        PERFORM public.screening_appeal_close_core(v_ap.id, ''upheld'', v_verdict.id);' || chr(10) || '      END IF;' || chr(10) || '      PERFORM public.log_audit(''screening.apply'', ''messages'', v_msg.id::text,' || chr(10) || '                               jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job,' || chr(10) || '                                                  ''appeal'', v_ap.id));' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '    END IF;' || chr(10) || '', '    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '  IF v_job.item_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1: a question''s ad row before its job''s (the ad, then what hangs on it)' || chr(10) || '    PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '  IF v_job.item_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1: a question''s ad row before its job''s (the ad, then what hangs on it)' || chr(10) || '    PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 2 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '  IF v_job.item_kind = ''question'' THEN' || chr(10) || '    -- cursor-stage3-x1: a question''s ad row before its job''s (the ad, then what hangs on it)' || chr(10) || '    PERFORM 1 FROM public.listings l WHERE l.id = (SELECT q.listing_id FROM public.listing_questions q WHERE q.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '', '    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_strike  text;' || chr(10) || '  v_q       public.listing_questions%ROWTYPE;' || chr(10) || '  v_seller  uuid;' || chr(10) || '  v_pub     text;' || chr(10) || 'BEGIN', ''))) <> length('  v_strike  text;' || chr(10) || '  v_q       public.listing_questions%ROWTYPE;' || chr(10) || '  v_seller  uuid;' || chr(10) || '  v_pub     text;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_strike  text;' || chr(10) || '  v_q       public.listing_questions%ROWTYPE;' || chr(10) || '  v_seller  uuid;' || chr(10) || '  v_pub     text;' || chr(10) || 'BEGIN', '  v_strike  text;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '68a03fc081460df5b4a6ccd70959e49a' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_apply differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_verdicts_final()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '9bf2c53b7eb8a02cd79851788339eeac' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_verdicts_final is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1 (INC-1674): a verdict on a built kind that is not an ad names no ad; it is deleted once its item is gone' || chr(10) || '  IF TG_OP = ''DELETE'' AND OLD.listing_id IS NULL' || chr(10) || '     AND ((OLD.item_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = OLD.item_id))' || chr(10) || '          OR (OLD.item_kind = ''question'' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = OLD.item_id))) THEN' || chr(10) || '    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  RAISE EXCEPTION ''verdictIsFinal'';', ''))) <> length('    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1 (INC-1674): a verdict on a built kind that is not an ad names no ad; it is deleted once its item is gone' || chr(10) || '  IF TG_OP = ''DELETE'' AND OLD.listing_id IS NULL' || chr(10) || '     AND ((OLD.item_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = OLD.item_id))' || chr(10) || '          OR (OLD.item_kind = ''question'' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = OLD.item_id))) THEN' || chr(10) || '    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  RAISE EXCEPTION ''verdictIsFinal'';') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_verdicts_final is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-x1 (INC-1674): a verdict on a built kind that is not an ad names no ad; it is deleted once its item is gone' || chr(10) || '  IF TG_OP = ''DELETE'' AND OLD.listing_id IS NULL' || chr(10) || '     AND ((OLD.item_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = OLD.item_id))' || chr(10) || '          OR (OLD.item_kind = ''question'' AND NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = OLD.item_id))) THEN' || chr(10) || '    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  RAISE EXCEPTION ''verdictIsFinal'';', '    RETURN OLD;' || chr(10) || '  END IF;' || chr(10) || '  RAISE EXCEPTION ''verdictIsFinal'';');
  IF md5(v_src) IS DISTINCT FROM 'e2d08e52e2df0342297792c45b2b6de0' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_verdicts_final differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_appeal_close_core(uuid,text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '6dbdce758d111df62b09ce7fec64f79c' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.screening_appeal_close_core is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    -- cursor-stage3-x1 (ruling 1): an overturn stands on its item shown again: the ad live, the message delivered, the question''s' || chr(10) || '    -- part passed' || chr(10) || '    IF v_a.item_kind = ''message'' THEN' || chr(10) || '      SELECT m.state INTO v_status FROM public.messages m WHERE m.id = v_a.item_id;' || chr(10) || '      IF v_status IS DISTINCT FROM ''delivered'' THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    ELSIF v_a.item_kind = ''question'' THEN' || chr(10) || '      SELECT CASE WHEN q.state = ''passed'' AND (q.answer_state IS NULL OR q.answer_state = ''passed'') THEN ''passed'' END INTO v_status' || chr(10) || '        FROM public.listing_questions q WHERE q.id = v_a.item_id;' || chr(10) || '      IF v_status IS NULL THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    ELSE' || chr(10) || '      SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;' || chr(10) || '      IF v_status IS NULL OR v_status NOT IN (''active'', ''reduced'') THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '', ''))) <> length('    -- cursor-stage3-x1 (ruling 1): an overturn stands on its item shown again: the ad live, the message delivered, the question''s' || chr(10) || '    -- part passed' || chr(10) || '    IF v_a.item_kind = ''message'' THEN' || chr(10) || '      SELECT m.state INTO v_status FROM public.messages m WHERE m.id = v_a.item_id;' || chr(10) || '      IF v_status IS DISTINCT FROM ''delivered'' THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    ELSIF v_a.item_kind = ''question'' THEN' || chr(10) || '      SELECT CASE WHEN q.state = ''passed'' AND (q.answer_state IS NULL OR q.answer_state = ''passed'') THEN ''passed'' END INTO v_status' || chr(10) || '        FROM public.listing_questions q WHERE q.id = v_a.item_id;' || chr(10) || '      IF v_status IS NULL THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    ELSE' || chr(10) || '      SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;' || chr(10) || '      IF v_status IS NULL OR v_status NOT IN (''active'', ''reduced'') THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.screening_appeal_close_core is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- cursor-stage3-x1 (ruling 1): an overturn stands on its item shown again: the ad live, the message delivered, the question''s' || chr(10) || '    -- part passed' || chr(10) || '    IF v_a.item_kind = ''message'' THEN' || chr(10) || '      SELECT m.state INTO v_status FROM public.messages m WHERE m.id = v_a.item_id;' || chr(10) || '      IF v_status IS DISTINCT FROM ''delivered'' THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    ELSIF v_a.item_kind = ''question'' THEN' || chr(10) || '      SELECT CASE WHEN q.state = ''passed'' AND (q.answer_state IS NULL OR q.answer_state = ''passed'') THEN ''passed'' END INTO v_status' || chr(10) || '        FROM public.listing_questions q WHERE q.id = v_a.item_id;' || chr(10) || '      IF v_status IS NULL THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    ELSE' || chr(10) || '      SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;' || chr(10) || '      IF v_status IS NULL OR v_status NOT IN (''active'', ''reduced'') THEN' || chr(10) || '        PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '      END IF;' || chr(10) || '    END IF;' || chr(10) || '', '    SELECT l.status INTO v_status FROM public.listings l WHERE l.id = v_a.listing_id;' || chr(10) || '    IF v_status IS NULL OR v_status NOT IN (''active'', ''reduced'') THEN' || chr(10) || '      PERFORM public.door_refuse(''staleAppeal'');' || chr(10) || '    END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'f9a329bf04ce3a4ec355120429dc86bf' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.screening_appeal_close_core differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '31fbed7244e443b582d2d9da517b8dfd' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: the live body of public.message_store is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;' || chr(10) || '    END IF;', ''))) <> length('      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;' || chr(10) || '    END IF;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 6 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;' || chr(10) || '    END IF;', '      SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = p_sender;' || chr(10) || '    END IF;');
  IF (length(v_src) - length(replace(v_src, '    VALUES (v_ad.id, v_buyer, v_ad.seller_id, v_country)' || chr(10) || '', ''))) <> length('    VALUES (v_ad.id, v_buyer, v_ad.seller_id, v_country)' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 5 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    VALUES (v_ad.id, v_buyer, v_ad.seller_id, v_country)' || chr(10) || '', '    VALUES (v_ad.id, p_sender, v_ad.seller_id, v_country)' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  -- 3. the send dial: every call that gets this far is a send, a retry too (a private answer''s door spent it, ruling 1)' || chr(10) || '  IF p_question IS NULL THEN' || chr(10) || '    v_dial := public.rate_gate_for(p_sender, ''message_send'');' || chr(10) || '    IF NOT (v_dial ->> ''allowed'')::boolean THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''rateLimited'', ''resets_at'', v_dial -> ''resets_at'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('  -- 3. the send dial: every call that gets this far is a send, a retry too (a private answer''s door spent it, ruling 1)' || chr(10) || '  IF p_question IS NULL THEN' || chr(10) || '    v_dial := public.rate_gate_for(p_sender, ''message_send'');' || chr(10) || '    IF NOT (v_dial ->> ''allowed'')::boolean THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''rateLimited'', ''resets_at'', v_dial -> ''resets_at'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 4 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- 3. the send dial: every call that gets this far is a send, a retry too (a private answer''s door spent it, ruling 1)' || chr(10) || '  IF p_question IS NULL THEN' || chr(10) || '    v_dial := public.rate_gate_for(p_sender, ''message_send'');' || chr(10) || '    IF NOT (v_dial ->> ''allowed'')::boolean THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''rateLimited'', ''resets_at'', v_dial -> ''resets_at'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '', '  -- 3. the send dial: every call that gets this far is a send, a retry too' || chr(10) || '  v_dial := public.rate_gate_for(p_sender, ''message_send'');' || chr(10) || '  IF NOT (v_dial ->> ''allowed'')::boolean THEN' || chr(10) || '    RETURN jsonb_build_object(''ok'', false, ''code'', ''rateLimited'', ''resets_at'', v_dial -> ''resets_at'');' || chr(10) || '  END IF;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '    -- cursor-stage3-x1 (ruling 1, DEC-707): THE STORE''S SECOND NAMED CASE. A first message by an ad is a buyer''s, but for one: the' || chr(10) || '    -- seller writes to the asker of a question on the seller''s own ad, its private answer, into the ad''s conversation with the asker as' || chr(10) || '    -- buyer, opened if none exists. listing_question_answer''s call alone names p_question; a person''s call never reaches this' || chr(10) || '    v_buyer := p_sender;' || chr(10) || '    v_other := NULL;' || chr(10) || '    IF p_question IS NOT NULL THEN' || chr(10) || '      SELECT q.asker_id INTO v_buyer FROM public.listing_questions q' || chr(10) || '       WHERE q.id = p_question AND q.listing_id = v_ad.id AND q.state = ''passed'' AND q.answered_at IS NOT NULL' || chr(10) || '         AND q.answer_public IS FALSE AND q.answer IS NULL;' || chr(10) || '      IF NOT FOUND OR v_ad.seller_id IS DISTINCT FROM p_sender THEN' || chr(10) || '        RETURN jsonb_build_object(''ok'', false, ''code'', ''badValue'');' || chr(10) || '      END IF;' || chr(10) || '      v_other := v_buyer;' || chr(10) || '    ELSIF v_ad.seller_id = p_sender THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''ownListing'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;' || chr(10) || '    v_have := FOUND;' || chr(10) || '    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id, v_other);' || chr(10) || '', ''))) <> length('    -- cursor-stage3-x1 (ruling 1, DEC-707): THE STORE''S SECOND NAMED CASE. A first message by an ad is a buyer''s, but for one: the' || chr(10) || '    -- seller writes to the asker of a question on the seller''s own ad, its private answer, into the ad''s conversation with the asker as' || chr(10) || '    -- buyer, opened if none exists. listing_question_answer''s call alone names p_question; a person''s call never reaches this' || chr(10) || '    v_buyer := p_sender;' || chr(10) || '    v_other := NULL;' || chr(10) || '    IF p_question IS NOT NULL THEN' || chr(10) || '      SELECT q.asker_id INTO v_buyer FROM public.listing_questions q' || chr(10) || '       WHERE q.id = p_question AND q.listing_id = v_ad.id AND q.state = ''passed'' AND q.answered_at IS NOT NULL' || chr(10) || '         AND q.answer_public IS FALSE AND q.answer IS NULL;' || chr(10) || '      IF NOT FOUND OR v_ad.seller_id IS DISTINCT FROM p_sender THEN' || chr(10) || '        RETURN jsonb_build_object(''ok'', false, ''code'', ''badValue'');' || chr(10) || '      END IF;' || chr(10) || '      v_other := v_buyer;' || chr(10) || '    ELSIF v_ad.seller_id = p_sender THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''ownListing'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;' || chr(10) || '    v_have := FOUND;' || chr(10) || '    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id, v_other);' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 3 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- cursor-stage3-x1 (ruling 1, DEC-707): THE STORE''S SECOND NAMED CASE. A first message by an ad is a buyer''s, but for one: the' || chr(10) || '    -- seller writes to the asker of a question on the seller''s own ad, its private answer, into the ad''s conversation with the asker as' || chr(10) || '    -- buyer, opened if none exists. listing_question_answer''s call alone names p_question; a person''s call never reaches this' || chr(10) || '    v_buyer := p_sender;' || chr(10) || '    v_other := NULL;' || chr(10) || '    IF p_question IS NOT NULL THEN' || chr(10) || '      SELECT q.asker_id INTO v_buyer FROM public.listing_questions q' || chr(10) || '       WHERE q.id = p_question AND q.listing_id = v_ad.id AND q.state = ''passed'' AND q.answered_at IS NOT NULL' || chr(10) || '         AND q.answer_public IS FALSE AND q.answer IS NULL;' || chr(10) || '      IF NOT FOUND OR v_ad.seller_id IS DISTINCT FROM p_sender THEN' || chr(10) || '        RETURN jsonb_build_object(''ok'', false, ''code'', ''badValue'');' || chr(10) || '      END IF;' || chr(10) || '      v_other := v_buyer;' || chr(10) || '    ELSIF v_ad.seller_id = p_sender THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''ownListing'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = v_buyer;' || chr(10) || '    v_have := FOUND;' || chr(10) || '    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id, v_other);' || chr(10) || '', '    IF v_ad.seller_id = p_sender THEN' || chr(10) || '      RETURN jsonb_build_object(''ok'', false, ''code'', ''ownListing'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_conv FROM public.conversations WHERE listing_id = v_ad.id AND buyer_id = p_sender;' || chr(10) || '    v_have := FOUND;' || chr(10) || '    v_gate := public.message_gate(p_sender, v_ad.id, v_conv.id);' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '     -- cursor-stage3-x1 (ruling 1, DEC-707): a question''s private answer is a person''s message by its ad' || chr(10) || '     OR (p_question IS NOT NULL AND (p_kind <> ''person'' OR p_listing_public_id IS NULL)) THEN', ''))) <> length('     -- cursor-stage3-x1 (ruling 1, DEC-707): a question''s private answer is a person''s message by its ad' || chr(10) || '     OR (p_question IS NOT NULL AND (p_kind <> ''person'' OR p_listing_public_id IS NULL)) THEN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 2 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '     -- cursor-stage3-x1 (ruling 1, DEC-707): a question''s private answer is a person''s message by its ad' || chr(10) || '     OR (p_question IS NOT NULL AND (p_kind <> ''person'' OR p_listing_public_id IS NULL)) THEN', '     -- cursor-stage3-x1 (ruling 1): a question''s private answer is the next file''s case; none is taken here' || chr(10) || '     OR p_question IS NOT NULL THEN');
  IF (length(v_src) - length(replace(v_src, '  v_auto    uuid;' || chr(10) || '  v_buyer   uuid;' || chr(10) || '  v_other   uuid;' || chr(10) || 'BEGIN', ''))) <> length('  v_auto    uuid;' || chr(10) || '  v_buyer   uuid;' || chr(10) || '  v_other   uuid;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: change 1 of public.message_store is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_auto    uuid;' || chr(10) || '  v_buyer   uuid;' || chr(10) || '  v_other   uuid;' || chr(10) || 'BEGIN', '  v_auto    uuid;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM 'f349c650a3a167a6858aecc1ec1b15ca' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 post: public.message_store differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the kind there and not built; the table closed; the functions' grants, flags and bodies as declared.
--   (b) the kind not built: a question is refused whole (nothing written).
--   (c) ask: the question waits, with its job; the ad's own seller, a blank text and the messages pause are refused, nothing written;
--       the material names the question and the ad's title, nothing of the asker; the public read shows nothing.
--   (d) a question that waits cannot be answered; a person not the seller cannot answer.
--   (e) the question passes: the seller is told; still nothing public. The answer, public, waits; then passes: the pair is published and
--       the asker told.
--   (f) a second question answered privately (ruling 1): a message of the seller in the ad's conversation with the asker, pending its
--       judge; the question passed, marked answered privately, no text, no job, never public; again is nothingChanged; the message
--       passes and the asker is told. A third held: hidden, the seller not told.
--   (g) the public read pages two pairs with one time: no gap, no repeat.
--   (k) an answer's strike appealed (ruling 1): the public answer refused for a rule's code strikes the seller; the seller appeals; the
--       appeal judge reads it with the sentence and passes it: the pair published, the appeal overturned, the strike ended, the seller told.
--   (h) a reported delivered message is claimed for the second judge, no older verdict reused, and hidden by its verdict.
--   (i) the remover: a question's and a message's deletes remove their verdicts; a verdict of an item still there stays final.
--   (j) a message's strike appealed (ruling 1): an earlier strike and a refused message make a limit; the buyer appeals the message's
--       strike; the same strike again, a severe code's strike and another person's appeal are refused and write nothing; the appeal
--       judge delivers the message: the appeal overturned, the strike and its limit ended, the buyer told (appeal.result).
-- >>> BEGIN PROOF cursor-stage3-x1-file-5
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_lang   text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_q1     uuid;
  v_q2     uuid;
  v_q3     uuid;
  v_conv   uuid;
  v_m      uuid;
  v_job    uuid;
  v_t      timestamptz;
  v_ans    jsonb;
  v_l      jsonb;
  v_got    text;
  v_n      integer;
  v_q4     uuid;
  v_q5     uuid;
  v_rule   text;
  v_sev    text;
  v_s1     uuid;
  v_s2     uuid;
  v_appeal uuid;
  v_fn     text;
  v_fns    text[] := ARRAY['public.question_verdict_outcome(text,jsonb)', 'public.message_gate_refuse(text)',
                           'public.screening_item_country(text,uuid)', 'public.screening_material(text,uuid)',
                           'public.screening_enqueue(text,uuid,uuid)', 'public.screening_gate(text,uuid,text)',
                           'public.screening_person_verdict(text,uuid,text,uuid)', 'public.screening_claim(integer,text,uuid,uuid)',
                           'public.screening_apply(uuid,uuid)', 'public.screening_appeal_close_core(uuid,text,uuid)',
                           'public.message_store(uuid,text,uuid,uuid,text,text,uuid)'];
  v_doors  text[] := ARRAY['public.listing_question_ask(uuid,text)', 'public.listing_question_answer(uuid,text,boolean)',
                           'public.appeal_strike(uuid,text)'];
BEGIN
  -- (a) the catalog
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'question' AND NOT k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): the kind question is not there, or is built before the last line';
  END IF;
  IF has_table_privilege('anon', 'public.listing_questions', 'SELECT') OR has_table_privilege('authenticated', 'public.listing_questions', 'SELECT')
     OR has_table_privilege('authenticated', 'public.listing_questions', 'INSERT') OR has_table_privilege('authenticated', 'public.listing_questions', 'UPDATE')
     OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = 'public.listing_questions'::regclass) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): the questions table is not closed';
  END IF;
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_verdicts_final()', 'public.screening_verdicts_gone()'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY v_doors LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF NOT has_function_privilege('anon', 'public.listing_questions(uuid,timestamptz,uuid,integer)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.listing_questions(uuid,timestamptz,uuid,integer)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.listing_questions(uuid,timestamptz,uuid,integer)'::regprocedure)) a
                 WHERE a.grantee = 0) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): the grants of the public read door differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.question_verdict_outcome(text,jsonb)'::regprocedure), chr(13), '')) IS DISTINCT FROM '619ff7625317ac64bd0bfdf8a5f1cc01'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_gate_refuse(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '51a56f13f5c67803a9df464c62e53234'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_item_country(text,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '97e3e5b61d9debaf667dd16c96c3dd97'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '8bc00a8b8ba0c7eca8b36bc0ca966a22'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '7c89cefe2f861411d4d3086ced152031'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_gate(text,uuid,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '01e754d4f12232aac855afc2b6e28da4'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_person_verdict(text,uuid,text,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '9d45b9801f699938153ba7182b159b98'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'd62ee0467c5ca98d79215c50d91bc6c0'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'd4ec4cccfcbb2db40edf8173860b212b'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_verdicts_final()'::regprocedure), chr(13), '')) IS DISTINCT FROM '9bf2c53b7eb8a02cd79851788339eeac'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_verdicts_gone()'::regprocedure), chr(13), '')) IS DISTINCT FROM '944709ebca720dc21ffef752c8981305'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.listing_question_ask(uuid,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'd2df44d5c741b682d8b20a45c47d9874'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.listing_question_answer(uuid,text,boolean)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'bac2959fb10bd7a1f9f9bcd33e128aac'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.listing_questions(uuid,timestamptz,uuid,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM '7d128d9678499c6f0711c0853753ee4e'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_appeal_close_core(uuid,text,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '6dbdce758d111df62b09ce7fec64f79c'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_store(uuid,text,uuid,uuid,text,text,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '31fbed7244e443b582d2d9da517b8dfd'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.appeal_strike(uuid,text)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'a17c95b2bbabc9d36e95e98167e91f07' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (a): a body differs from the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x1f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 's3x1f5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 's3x1f5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark']) act;
    -- the proof's own helpers (rolled back with the rest): an item's job, claimed, at stage apply with a planted verdict of the claim's
    -- fingerprint, then applied
    CREATE FUNCTION pg_temp.s3x1f5_apply(p_kind text, p_item uuid, p_decision text, p_codes jsonb DEFAULT '[]'::jsonb) RETURNS jsonb LANGUAGE plpgsql AS $ap$
    DECLARE v_jb uuid; v_j jsonb; v_tok text; v_fp text; v_vr uuid;
    BEGIN
      v_jb := public.screening_enqueue(p_kind, p_item);
      v_j := public.screening_claim(1, 'scratch-code', v_jb);
      v_tok := v_j -> 'jobs' -> 0 ->> 'claim';
      v_fp := v_j -> 'jobs' -> 0 ->> 'fingerprint';
      IF v_tok IS NULL OR v_fp IS NULL THEN
        RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof: the scratch item''s job was not claimed: %', v_j;
      END IF;
      UPDATE public.screening_jobs SET stage = 'apply' WHERE id = v_jb;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, decision, model, rules_version, created_at)
      VALUES (p_kind, p_item, NULL, v_jb, 'first', v_fp, 0.123, p_codes, p_decision, 'scratch-model', 'scratch-rules', clock_timestamp())
      RETURNING id INTO v_vr;
      RETURN jsonb_build_object('job', v_jb, 'verdict', v_vr, 'answer', public.screening_apply(v_jb, v_tok::uuid));
    END $ap$;
    REVOKE ALL ON FUNCTION pg_temp.s3x1f5_apply(text, uuid, text, jsonb) FROM PUBLIC;
    -- an item's appeal job, claimed for the appeal judge, at stage apply with a planted appeal verdict of the claim's fingerprint, applied
    CREATE FUNCTION pg_temp.s3x1f5_appeal_judge(p_kind text, p_item uuid, p_decision text) RETURNS jsonb LANGUAGE plpgsql AS $aj$
    DECLARE v_jb uuid; v_j jsonb; v_tok text; v_fp text;
    BEGIN
      SELECT j.id INTO v_jb FROM public.screening_jobs j
       WHERE j.item_kind = p_kind AND j.item_id = p_item AND j.state = 'queued' AND j.appeal_id IS NOT NULL;
      v_j := public.screening_claim(1, 'scratch-code', v_jb);
      v_tok := v_j -> 'jobs' -> 0 ->> 'claim';
      v_fp := v_j -> 'jobs' -> 0 ->> 'fingerprint';
      IF v_jb IS NULL OR v_tok IS NULL OR v_fp IS NULL OR v_j -> 'jobs' -> 0 ->> 'stage' IS DISTINCT FROM 'appeal' THEN
        RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof: the appeal''s job was not claimed for the appeal judge: %', v_j;
      END IF;
      UPDATE public.screening_jobs SET stage = 'apply' WHERE id = v_jb;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, decision, model, rules_version, created_at)
      VALUES (p_kind, p_item, NULL, v_jb, 'appeal', v_fp, 0.123, '[]'::jsonb, p_decision, 'scratch-model', 'scratch-rules', clock_timestamp());
      RETURN jsonb_build_object('claim', v_j -> 'jobs' -> 0, 'answer', public.screening_apply(v_jb, v_tok::uuid));
    END $aj$;
    REVOKE ALL ON FUNCTION pg_temp.s3x1f5_appeal_judge(text, uuid, text) FROM PUBLIC;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'appeal', 1000 FROM unnest(ARRAY[v_a, v_b]) u ON CONFLICT DO NOTHING;

    -- (b) the kind not built: the door's enqueue refuses, and the shell takes the question back
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := (public.listing_question_ask(v_ad, 'does it come with a charger?')) ->> 'message';
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'badValue:kind' OR EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.listing_id = v_ad) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (b): a question of a kind not built answered %', v_got;
    END IF;
    UPDATE public.screening_kinds SET built = true WHERE kind = 'question';
    -- (c) ask
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.listing_question_ask(v_ad, '  does it come with a charger?  ');
    v_q1 := (v_ans ->> 'question')::uuid;
    v_got := (public.listing_question_ask(v_ad, '   ')) ->> 'message';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ',' || ((public.listing_question_ask(v_ad, 'my own question')) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.pause_switches SET paused = true WHERE switch = 'messages';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := v_got || ',' || ((public.listing_question_ask(v_ad, 'asked while paused')) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
  END;
  BEGIN
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_ans ->> 'state' IS DISTINCT FROM 'pending'
       OR v_got IS DISTINCT FROM 'badValue,ownListing,paused'
       OR (SELECT count(*) FROM public.listing_questions q WHERE q.listing_id = v_ad) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.listing_questions q
                       WHERE q.id = v_q1 AND q.asker_id = v_a AND q.body = 'does it come with a charger?' AND q.state = 'pending'
                         AND q.country_code = v_code AND q.answer IS NULL AND q.published_at IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_kind = 'question' AND j.item_id = v_q1 AND j.state = 'queued'
                         AND j.listing_id IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (c): the ask answered %, the refusals %', v_ans, v_got;
    END IF;
    v_ans := public.screening_material('question', v_q1);
    IF v_ans #>> '{judge,description}' IS DISTINCT FROM 'does it come with a charger?' OR v_ans #>> '{judge,title}' IS DISTINCT FROM v_tag || ' ad'
       OR position(v_a::text IN v_ans::text) > 0 OR position(public.seller_public_alias(v_a) IN v_ans::text) > 0
       OR public.screening_item_country('question', v_q1) IS DISTINCT FROM v_code::text
       OR public.listing_questions(v_ad, NULL, NULL, 10) -> 'rows' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (c): the material is %, or a waiting question is public', v_ans;
    END IF;
    -- (d) a question that waits cannot be answered; nor by a person not the seller
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := (public.listing_question_answer(v_q1, 'yes', true)) ->> 'message';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := v_got || ',' || ((public.listing_question_answer(v_q1, 'yes', true)) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (e) the question passes
    v_l := pg_temp.s3x1f5_apply('question', v_q1, 'pass');
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'nothingChanged,notYourListing'
       OR v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "passed"}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = v_q1 AND q.state = 'passed' AND q.judged_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_b AND n.event = 'questions.to_answer' AND n.facts ->> 'question' = v_q1::text
                         AND n.facts ->> 'listing' = v_pub)
       OR public.listing_questions(v_ad, NULL, NULL, 10) -> 'rows' IS DISTINCT FROM '[]'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (d, e): the refusals %, the pass %', v_got, v_l -> 'answer';
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.listing_question_answer(v_q1, 'yes, in the box', true);
    v_got := (public.listing_question_answer(v_q1, 'again', true)) ->> 'message';
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ',' || jsonb_array_length(public.listing_questions(v_ad, NULL, NULL, 10) -> 'rows');
    v_l := pg_temp.s3x1f5_apply('question', v_q1, 'pass');
  END;
  BEGIN
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_got IS DISTINCT FROM 'nothingChanged,0'
       OR v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "passed"}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = v_q1 AND q.answer_state = 'passed' AND q.published_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_a AND n.event = 'questions.published' AND n.facts ->> 'question' = v_q1::text)
       OR public.listing_questions(v_ad, NULL, NULL, 10) #>> '{rows,0,answer}' IS DISTINCT FROM 'yes, in the box'
       OR public.listing_questions(v_ad, NULL, NULL, 10) #>> '{rows,0,text}' IS DISTINCT FROM 'does it come with a charger?'
       OR position(v_a::text IN public.listing_questions(v_ad, NULL, NULL, 10)::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (e): the answer answered %, then %, the public read %', v_ans, v_got,
        public.listing_questions(v_ad, NULL, NULL, 10);
    END IF;
    -- (f) a second question, answered privately: a message, not the question's text; a third, held
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_q2 := (public.listing_question_ask(v_ad, 'can you deliver?') ->> 'question')::uuid;
    v_q3 := (public.listing_question_ask(v_ad, 'a question the judge holds') ->> 'question')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s3x1f5_apply('question', v_q2, 'pass');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.listing_question_answer(v_q2, '  only nearby  ', false);
    v_got := (public.listing_question_answer(v_q2, 'again', false)) ->> 'message';
    v_got := v_got || ',' || ((public.listing_question_answer(v_q2, 'now in public', true)) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_l := pg_temp.s3x1f5_apply('question', v_q3, 'hold');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_m := (v_ans ->> 'message')::uuid;
  END;
  BEGIN
    IF (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_ans ->> 'state' IS DISTINCT FROM 'pending' OR v_got IS DISTINCT FROM 'nothingChanged,nothingChanged'
       OR NOT EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = v_conv AND c.listing_id = v_ad AND c.buyer_id = v_a AND c.seller_id = v_b)
       OR NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = v_m AND m.conversation_id = v_conv AND m.sender_id = v_b
                         AND m.author_kind = 'person' AND m.state = 'pending' AND m.body = 'only nearby')
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = v_m AND j.state = 'queued')
       OR NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = v_q2 AND q.state = 'passed' AND q.answered_at IS NOT NULL
                         AND q.answer_public IS FALSE AND q.answer IS NULL AND q.answer_state IS NULL AND q.published_at IS NULL)
       OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_kind = 'question' AND j.item_id = v_q2 AND j.state IN ('queued', 'claimed'))
       OR jsonb_array_length(public.listing_questions(v_ad, NULL, NULL, 10) -> 'rows') <> 1
       OR v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "hidden"}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = v_q3 AND q.state = 'hidden')
       OR EXISTS (SELECT 1 FROM public.notices n WHERE n.event = 'questions.to_answer' AND n.facts ->> 'question' = v_q3::text) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (f): the private answer answered %, again %; the public read %', v_ans, v_got,
        public.listing_questions(v_ad, NULL, NULL, 10);
    END IF;
    v_l := pg_temp.s3x1f5_apply('message', v_m, 'pass');
  END;
  BEGIN
    IF v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "delivered"}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_a AND n.event = 'messages.received_buying'
                         AND n.facts ->> 'conversation' = v_conv::text) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (f): the private answer''s message answered %, or the asker was not told', v_l -> 'answer';
    END IF;
    -- (g) two pairs published at one time: the second page starts after the first page's pair
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_q4 := (public.listing_question_ask(v_ad, 'is the price firm?') ->> 'question')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s3x1f5_apply('question', v_q4, 'pass');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    PERFORM public.listing_question_answer(v_q4, 'yes, it is firm', true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s3x1f5_apply('question', v_q4, 'pass');
    v_t := now() - interval '1 hour';
    UPDATE public.listing_questions q SET published_at = v_t WHERE q.id IN (v_q1, v_q4);
    v_ans := public.listing_questions(v_ad, NULL, NULL, 1);
    v_l := public.listing_questions(v_ad, (v_ans #>> '{rows,0,published_at}')::timestamptz, (v_ans #>> '{rows,0,question}')::uuid, 1);
  END;
  BEGIN
    IF jsonb_array_length(v_ans -> 'rows') <> 1 OR (v_ans ->> 'more')::boolean IS NOT TRUE
       OR jsonb_array_length(v_l -> 'rows') <> 1 OR (v_l ->> 'more')::boolean IS NOT FALSE
       OR v_ans #>> '{rows,0,question}' IS DISTINCT FROM greatest(v_q1, v_q4)::text
       OR v_l #>> '{rows,0,question}' IS DISTINCT FROM least(v_q1, v_q4)::text THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (g): the pages were % and %', v_ans, v_l;
    END IF;
    -- (k) an answer's strike appealed: the seller's public answer refused for a rule's code; the seller appeals; the appeal judge passes it
    SELECT p.code INTO v_rule FROM public.screening_policy p WHERE p.kind = 'rule' ORDER BY p.code LIMIT 1;
    SELECT p.code INTO v_sev FROM public.screening_policy p WHERE p.kind = 'severe' ORDER BY p.code LIMIT 1;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_q5 := (public.listing_question_ask(v_ad, 'does it have a warranty?') ->> 'question')::uuid;
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM pg_temp.s3x1f5_apply('question', v_q5, 'pass');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    PERFORM public.listing_question_answer(v_q5, 'a year, from the shop', true);
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_l := pg_temp.s3x1f5_apply('question', v_q5, 'refuse', jsonb_build_array(jsonb_build_object('code', v_rule, 'box', 'text', 'evidence', 'scratch')));
    SELECT s.id INTO v_s1 FROM public.standing_strikes s WHERE s.item_kind = 'question' AND s.item_id = v_q5 AND s.person_id = v_b;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.appeal_strike(v_s1, '  it is a fair' || chr(10) || 'answer  ');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_l := v_l || jsonb_build_object('appeal', pg_temp.s3x1f5_appeal_judge('question', v_q5, 'pass'));
    SELECT a.id INTO v_appeal FROM public.screening_appeals a WHERE a.item_kind = 'question' AND a.item_id = v_q5;
  END;
  BEGIN
    IF v_rule IS NULL OR v_sev IS NULL OR v_s1 IS NULL OR (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_ans ->> 'level' IS DISTINCT FROM '1'
       OR v_l #>> '{answer,state}' IS DISTINCT FROM 'hidden'
       OR v_l #>> '{appeal,claim,material,appeal,sentence}' IS DISTINCT FROM 'it is a fair answer'
       OR v_l #>> '{appeal,answer,state}' IS DISTINCT FROM 'passed'
       OR NOT EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.id = v_q5 AND q.answer_state = 'passed' AND q.published_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_appeal AND a.state = 'overturned' AND a.appellant_id = v_b
                         AND a.listing_id IS NULL AND a.level = 1)
       OR NOT EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.id = v_s1 AND s.overturned_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_b AND n.event = 'appeal.result' AND n.facts ->> 'appeal' = v_appeal::text
                         AND n.facts ->> 'state' = 'overturned')
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_a AND n.event = 'questions.published' AND n.facts ->> 'question' = v_q5::text) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (k): the appeal answered %, the judges %', v_ans, v_l;
    END IF;
    -- (h) a delivered message, judged, then reported: read again by the second judge
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_m := (v_ans ->> 'message')::uuid;
    PERFORM pg_temp.s3x1f5_apply('message', v_m, 'pass');
    -- the report's own time, after the first verdict's (the proof runs in one transaction, where now() stands still)
    INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, state, home_country_code, created_at)
    VALUES ('report', v_a, v_b, v_conv, v_m, 'spam', 'review', v_code, clock_timestamp());
    v_job := public.screening_enqueue('message', v_m);
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
  END;
  BEGIN
    IF v_ans #>> '{jobs,0,stage}' IS DISTINCT FROM 'second'
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.stage = 'second' AND j.forced_second) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (h): the reported message''s claim was %', v_ans;
    END IF;
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL, claim_token = NULL WHERE id = v_job;
    v_l := pg_temp.s3x1f5_apply('message', v_m, 'hold');
  END;
  BEGIN
    IF v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "hidden"}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = v_m AND m.state = 'hidden') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (h): the reported message''s verdict answered %', v_l -> 'answer';
    END IF;
    -- (i) the remover
    v_got := 'none';
    BEGIN
      DELETE FROM public.screening_verdicts v WHERE v.item_kind = 'question' AND v.item_id = v_q2;
    EXCEPTION WHEN raise_exception THEN
      v_got := SQLERRM;
    END;
    v_n := (SELECT count(*) FROM public.screening_verdicts v WHERE (v.item_kind = 'question' AND v.item_id = v_q1) OR (v.item_kind = 'message' AND v.item_id = v_m));
    DELETE FROM public.listing_questions q WHERE q.id = v_q1;
    DELETE FROM public.conversations c WHERE c.id = v_conv;
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'verdictIsFinal' OR v_n < 4
       OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE (v.item_kind = 'question' AND v.item_id = v_q1) OR (v.item_kind = 'message' AND v.item_id = v_m))
       OR NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_kind = 'question' AND v.item_id = v_q2) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (i): the remover left verdicts, or took a live item''s (%, % before)', v_got, v_n;
    END IF;
    -- (j) a message's strike appealed: an earlier strike, then a refused message, make a limit; the buyer appeals the message's strike
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), v_rule, now() - interval '1 day');
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'a message the first judge refuses');
    v_m := (v_ans ->> 'message')::uuid;
    v_l := pg_temp.s3x1f5_apply('message', v_m, 'refuse', jsonb_build_array(jsonb_build_object('code', v_rule, 'box', 'text', 'evidence', 'scratch')));
    SELECT s.id INTO v_s2 FROM public.standing_strikes s WHERE s.item_kind = 'message' AND s.item_id = v_m AND s.person_id = v_a;
    PERFORM public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), v_sev, NULL);
    SELECT s.id INTO v_s1 FROM public.standing_strikes s WHERE s.person_id = v_a AND s.severe;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.appeal_strike(v_s2, 'I sent the right price');
    v_got := (public.appeal_strike(v_s2, 'again')) ->> 'message';
    v_got := v_got || ',' || ((public.appeal_strike(v_s1, 'a severe one')) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ',' || ((public.appeal_strike(v_s2, 'not mine')) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
  END;
  BEGIN
    IF v_s2 IS NULL OR v_s1 IS NULL OR (v_ans ->> 'ok')::boolean IS NOT TRUE OR v_l #>> '{answer,state}' IS DISTINCT FROM 'hidden'
       OR v_got IS DISTINCT FROM 'alreadyAppealed,severeNoAppeal,badValue:strike'
       OR (SELECT count(*) FROM public.screening_appeals a WHERE a.appellant_id = v_a) <> 1
       OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_id = (SELECT s.item_id FROM public.standing_strikes s WHERE s.id = v_s1))
       OR NOT EXISTS (SELECT 1 FROM public.standing_limits l WHERE l.strike_id = v_s2 AND l.ended_at IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = v_m AND j.state = 'queued'
                         AND j.stage = 'appeal' AND j.appeal_id IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (j): the appeal answered %, the refused ones %', v_ans, v_got;
    END IF;
    v_l := pg_temp.s3x1f5_appeal_judge('message', v_m, 'pass');
    SELECT a.id INTO v_appeal FROM public.screening_appeals a WHERE a.item_kind = 'message' AND a.item_id = v_m;
  END;
  BEGIN
    IF v_l #>> '{answer,state}' IS DISTINCT FROM 'delivered' OR v_l #>> '{claim,material,appeal,sentence}' IS DISTINCT FROM 'I sent the right price'
       OR NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = v_m AND m.state = 'delivered' AND m.hidden_at IS NULL AND m.delivered_at IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.id = v_appeal AND a.state = 'overturned')
       OR NOT EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.id = v_s2 AND s.overturned_at IS NOT NULL)
       OR EXISTS (SELECT 1 FROM public.standing_limits l WHERE l.strike_id = v_s2 AND l.ended_at IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_a AND n.event = 'appeal.result' AND n.facts ->> 'appeal' = v_appeal::text
                         AND n.facts ->> 'state' = 'overturned') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof (j): the appeal judge answered %', v_l;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1f5-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.listing_questions q WHERE q.asker_id IN (v_a, v_b))
     OR EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.appellant_id IN (v_a, v_b))
     OR EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id IN (v_a, v_b))
     OR EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'question' AND k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1-file-5

REVOKE ALL ON FUNCTION public.question_verdict_outcome(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.question_verdict_outcome(text, jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.message_gate_refuse(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate_refuse(text) TO service_role;
REVOKE ALL ON FUNCTION public.screening_item_country(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_item_country(text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_material(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_material(text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_enqueue(text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_enqueue(text, uuid, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_gate(text, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_gate(text, uuid, text) TO service_role;
REVOKE ALL ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_person_verdict(text, uuid, text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_claim(integer, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text, uuid, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_apply(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_apply(uuid, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.screening_verdicts_final() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.screening_verdicts_gone() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.listing_question_ask(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_ask(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_question_answer(uuid, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_answer(uuid, text, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_questions(uuid, timestamptz, uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_questions(uuid, timestamptz, uuid, integer) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_appeal_close_core(uuid, text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_store(uuid, text, uuid, uuid, text, text, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.appeal_strike(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_strike(uuid, text) TO authenticated, service_role;
UPDATE public.screening_kinds SET built = true WHERE kind = 'question';
INSERT INTO public.migration_marks (version) VALUES ('20261219170400') ON CONFLICT DO NOTHING;
