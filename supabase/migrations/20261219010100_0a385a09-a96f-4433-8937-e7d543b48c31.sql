-- e2e-areas: messages
-- cursor-stage3-b2 file 2 of 4: the screening pipeline's message branches (brief docs/governance/briefs/cursor-stage3-b2.md, contracts 1, 2
-- and 6). The kind `message` stays not built here; file 4 builds it, after every branch exists.
--   New, service-only:
--   1. message_verdict_outcome(text, jsonb): the one mapping of a verdict to what a message becomes (contract 2, premise (2)): a pass is
--      delivered; a person's reduce, and a refusal whose every code is of the policy class fixable, are delivered with the receiver's
--      warning; any other refusal, and a hold, are hidden with the first code of the verdict that is not fixable (a hold: its first severe
--      code). Unknown codes count as not fixable.
--   2. message_notify_received(uuid): the receiver's one notice of a delivered message (contract 6): through notify_emit, its cause the
--      conversation and the message's number, its facts the conversation's id and the ad's public id (never the text); written only when the
--      receiver has no unseen notice of this event about this conversation (unseen as notice_panel_unseen reads it: after the later of the
--      receiver's marks of the event's panel and of the member audience). notify_emit folds a repeated cause forever (premise (10)), so the
--      conversation alone is not the cause: a message after the first notice was seen is told again.
--   Redeclared whole (each the live body but for the named change; the post-checks put each change back and compare the old md5):
--   3. screening_item_country: a message's branch answers the message's country_code.
--   4. screening_material: a message's branch answers the ad's eight judge keys with the message's text as the description and its ad's title
--      as the title, and nothing for the rules check alone; nothing of the other party.
--   5. screening_enqueue: a message's job names a message that is there (badValue:item); its listing_id stays NULL (the table's CHECK).
--   6. screening_gate: a message's branch, before the auto_decide dial (a message has no shadow switch): pending to delivered or hidden, and
--      delivered to hidden, only by the newest decided verdict on exactly its content whose outcome is that state.
--   7. screening_person_verdict: a person decides a message as an ad; its verdict's listing_id is NULL.
--   8. screening_claim: a message job lives while its message is pending, or delivered by the fallback and not yet judged; its country is the
--      message's.
--   9. screening_apply: a message's conversation row is locked before the job's (the store's order); after the stage check a message's
--      branch applies the newest verdict on its content through the gate: the state, delivered_at (kept when the fallback set it),
--      hidden_at, hidden_code, warn and judged_at; the receiver's notice when a waiting message is delivered; the audit row; the job closed
--      applied; the answer {ok, applied, state}. No reading reason is written for a message. Nothing of the ad branch changes.
-- Not reached by a message and unchanged (premise (1)): screening_record, screening_route_core and screening_answer_read (reached, kind-free),
-- screening_fingerprint (kind-free), the appeal functions, screening_listing_entry and the status mappings, the test-run functions.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 1 (the mark 20261218210000); its own mark is the
-- last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218210000') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the mark 20261218210000 of file 1 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261218210100') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: a mark at or past 20261218210100 is already recorded';
  END IF;
  IF to_regprocedure('public.message_verdict_outcome(text,jsonb)') IS NOT NULL OR to_regprocedure('public.message_notify_received(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: a function this file creates already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'message' AND NOT k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the kind message is not there, or is already built';
  END IF;
  IF (SELECT count(*) FROM information_schema.columns c
       WHERE c.table_schema = 'public' AND c.table_name = 'messages' AND c.column_name IN ('warn', 'hidden_code', 'judged_at')) <> 3 THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the columns of file 1 are not all on public.messages';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_item_country(text,uuid)'::regprocedure)
     IS DISTINCT FROM 'ce4f90df9ba8e71ec63e98b0ecd365f3' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_item_country is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure)
     IS DISTINCT FROM '969fd7e39ceb5eb31d0a04e64195e263' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_material is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'b9ae6db94b7ab6836f299ada1a479f03' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_enqueue is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_gate(text,uuid,text)'::regprocedure)
     IS DISTINCT FROM '8e15f72e568be67fd2d8375da9307571' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_gate is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_person_verdict(text,uuid,text,uuid)'::regprocedure)
     IS DISTINCT FROM 'f89cd9ce48915bcb9ffe3f1bdcfc805a' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_person_verdict is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'be6c956c686b60e528a06a658c16841e' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_claim is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'd005967889ef6626705882867a81b360' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2: the live body of public.screening_apply is not the one this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. message_verdict_outcome
CREATE FUNCTION public.message_verdict_outcome(p_decision text, p_codes jsonb)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $outcome$
  -- the codes in the verdict's order, each with its policy class (an unknown code has none and counts as not fixable)
  SELECT CASE
           WHEN p_decision = 'pass' THEN jsonb_build_object('state', 'delivered', 'warn', false, 'code', NULL)
           WHEN p_decision = 'reduce' OR (p_decision = 'refuse' AND c.n > 0 AND c.n = c.fixable)
             THEN jsonb_build_object('state', 'delivered', 'warn', true, 'code', NULL)
           WHEN p_decision = 'hold' THEN jsonb_build_object('state', 'hidden', 'warn', false, 'code', coalesce(c.severe, c.other))
           WHEN p_decision = 'refuse' THEN jsonb_build_object('state', 'hidden', 'warn', false, 'code', c.other)
         END
    FROM (SELECT count(*) AS n,
                 count(*) FILTER (WHERE p.kind = 'fixable') AS fixable,
                 (array_agg(e.v ->> 'code' ORDER BY e.i) FILTER (WHERE p.kind = 'severe'))[1] AS severe,
                 (array_agg(e.v ->> 'code' ORDER BY e.i) FILTER (WHERE p.kind IS DISTINCT FROM 'fixable'))[1] AS other
            FROM jsonb_array_elements(CASE WHEN jsonb_typeof(p_codes) = 'array' THEN p_codes ELSE '[]'::jsonb END) WITH ORDINALITY AS e(v, i)
            LEFT JOIN public.screening_policy p ON p.code = e.v ->> 'code') c
$outcome$;
COMMENT ON FUNCTION public.message_verdict_outcome(text, jsonb) IS
  'Cursor stage 3 b2 (contract 2): what a message becomes under a verdict, as {state, warn, code}: pass delivered; reduce, or a refusal whose every code is fixable, delivered with the receiver''s warning; any other refusal hidden with its first code that is not fixable; a hold hidden with its first severe code. NULL for an unknown decision. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.message_verdict_outcome(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_verdict_outcome(text, jsonb) TO service_role;

-- ------------------------------------------------------------ 2. message_notify_received
CREATE FUNCTION public.message_notify_received(p_message uuid)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $notify$
DECLARE
  v_msg   public.messages%ROWTYPE;
  v_conv  public.conversations%ROWTYPE;
  v_to    uuid;
  v_panel text;
  v_seen  timestamptz;
  v_pub   text;
BEGIN
  SELECT * INTO v_msg FROM public.messages m WHERE m.id = p_message;
  IF NOT FOUND OR v_msg.state <> 'delivered' OR v_msg.sender_id IS NULL THEN
    RETURN NULL;
  END IF;
  SELECT * INTO v_conv FROM public.conversations c WHERE c.id = v_msg.conversation_id;
  -- the receiver: the party who did not write it
  v_to := CASE WHEN v_msg.sender_id = v_conv.buyer_id THEN v_conv.seller_id ELSE v_conv.buyer_id END;
  IF v_to IS NULL THEN
    RETURN NULL;
  END IF;
  -- one notice per conversation while it is unseen: unseen after the later of the receiver's marks of the event's panel and of the member
  -- audience, as notice_panel_unseen reads it
  SELECT e.panel INTO v_panel FROM public.notice_events e WHERE e.event = 'messages.received';
  SELECT max(s.seen_at) INTO v_seen FROM public.notice_seen s WHERE s.user_id = v_to AND s.audience IN (v_panel, 'member');
  IF EXISTS (SELECT 1 FROM public.notices n
              WHERE n.user_id = v_to AND n.event = 'messages.received' AND n.facts ->> 'conversation' = v_conv.id::text
                AND (v_seen IS NULL OR n.created_at > v_seen)) THEN
    RETURN NULL;
  END IF;
  SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_conv.listing_id;
  -- a member event names no country (notify_emit's own law); the facts never carry the text
  RETURN public.notify_emit('messages.received', v_to, NULL, v_conv.id::text || ':' || v_msg.seq::text,
                            jsonb_build_object('conversation', v_conv.id::text)
                            || CASE WHEN v_pub IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('listing', v_pub) END);
END
$notify$;
COMMENT ON FUNCTION public.message_notify_received(uuid) IS
  'Cursor stage 3 b2 (contract 6): the receiver''s notice messages.received of a delivered message, through notify_emit (its cause the conversation and the message''s number, its facts the conversation and the ad''s public id), unless the receiver already has an unseen notice of this event about the conversation. NULL when nothing is written. Called by screening_apply and message_fallback. Service role only.';
REVOKE ALL ON FUNCTION public.message_notify_received(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_notify_received(uuid) TO service_role;

-- ------------------------------------------------------------ 3. screening_item_country, whole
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
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_item_country(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_item_country(text, uuid) TO service_role;

-- ------------------------------------------------------------ 4. screening_material, whole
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
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_material(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_material(text, uuid) TO service_role;

-- ------------------------------------------------------------ 5. screening_enqueue, whole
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

-- ------------------------------------------------------------ 6. screening_gate, whole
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
  IF p_kind = 'message' THEN
    -- cursor-stage3-b2 (contract 1): a message moves from pending to delivered or hidden, and from delivered to hidden, only by a verdict
    -- on exactly its content whose outcome (message_verdict_outcome) is that state. A message has no shadow switch: whether its market
    -- takes messages is the store's gate (DEC-685), so no auto_decide dial is read. A kind not built refuses badValue:kind in the material
    v_fp := public.screening_fingerprint(p_kind, p_item);
    SELECT m.state INTO v_from FROM public.messages m WHERE m.id = p_item;
    IF v_fp IS NULL OR v_from IS NULL THEN
      PERFORM public.door_refuse('badValue', 'item');
    END IF;
    IF NOT ((v_from = 'pending' AND p_new_status IN ('delivered', 'hidden')) OR (v_from = 'delivered' AND p_new_status = 'hidden')) THEN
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

-- ------------------------------------------------------------ 7. screening_person_verdict, whole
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
  -- cursor-stage3-b2: a person decides a message as an ad (a message's verdict names no ad)
  IF p_kind IS DISTINCT FROM 'listing' AND p_kind IS DISTINCT FROM 'message' THEN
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

-- ------------------------------------------------------------ 8. screening_claim, whole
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
    IF v_job.item_kind = 'message' THEN
      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad
      -- in review (no appeal names a message: phase 2's)
      SELECT m.country_code, CASE WHEN m.state = 'pending' OR (m.state = 'delivered' AND m.judged_at IS NULL) THEN 'screening' END
        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;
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
    -- the rules as they stand now for the market of this item: the half of the code, then the policy version of that market
    v_rules := public.screening_rules_version(p_rules_version, v_country);
    IF v_job.appeal_id IS NULL AND EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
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

-- ------------------------------------------------------------ 9. screening_apply, whole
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
    IF NOT FOUND OR NOT (v_msg.state = 'pending' OR (v_msg.state = 'delivered' AND v_msg.judged_at IS NULL)) THEN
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

-- ------------------------------------------------------------ the post-checks: each body is the live one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_item_country(text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'e2847f628b485061975bb94685517ed4' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_item_country is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2: a message''s market is the one its conversation was opened in' || chr(10) || '    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '', ''))) <> length('    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2: a message''s market is the one its conversation was opened in' || chr(10) || '    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_item_country is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2: a message''s market is the one its conversation was opened in' || chr(10) || '    SELECT m.country_code INTO v_country FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '', '    RETURN v_country;' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'ce4f90df9ba8e71ec63e98b0ecd365f3' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_item_country differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_material(text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '459dc8e4b4ced61ec684ed16f3106fb6' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_material is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 1): the message''s own words are the item''s text and its ad''s title the context; nothing of the other' || chr(10) || '    -- party (no name, no id, no earlier message). The judge part keeps the ad''s eight keys, so the one worker reads both kinds alike; a' || chr(10) || '    -- message has no category, answers, price, place, video or photo, and nothing for the rules check alone' || chr(10) || '    RETURN (SELECT jsonb_build_object(' || chr(10) || '              ''judge'', jsonb_build_object(' || chr(10) || '                ''category'', ''[]''::jsonb,' || chr(10) || '                ''answers'', ''{}''::jsonb,' || chr(10) || '                ''title'', l.title,' || chr(10) || '                ''description'', m.body,' || chr(10) || '                ''video'', NULL,' || chr(10) || '                ''price'', ''{}''::jsonb,' || chr(10) || '                ''place'', NULL,' || chr(10) || '                ''photos'', ''[]''::jsonb),' || chr(10) || '              ''rules_only'', ''{}''::jsonb)' || chr(10) || '              FROM public.messages m' || chr(10) || '              JOIN public.conversations c ON c.id = m.conversation_id' || chr(10) || '              JOIN public.listings l ON l.id = c.listing_id' || chr(10) || '             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  RETURN NULL;' || chr(10) || '', ''))) <> length('  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 1): the message''s own words are the item''s text and its ad''s title the context; nothing of the other' || chr(10) || '    -- party (no name, no id, no earlier message). The judge part keeps the ad''s eight keys, so the one worker reads both kinds alike; a' || chr(10) || '    -- message has no category, answers, price, place, video or photo, and nothing for the rules check alone' || chr(10) || '    RETURN (SELECT jsonb_build_object(' || chr(10) || '              ''judge'', jsonb_build_object(' || chr(10) || '                ''category'', ''[]''::jsonb,' || chr(10) || '                ''answers'', ''{}''::jsonb,' || chr(10) || '                ''title'', l.title,' || chr(10) || '                ''description'', m.body,' || chr(10) || '                ''video'', NULL,' || chr(10) || '                ''price'', ''{}''::jsonb,' || chr(10) || '                ''place'', NULL,' || chr(10) || '                ''photos'', ''[]''::jsonb),' || chr(10) || '              ''rules_only'', ''{}''::jsonb)' || chr(10) || '              FROM public.messages m' || chr(10) || '              JOIN public.conversations c ON c.id = m.conversation_id' || chr(10) || '              JOIN public.listings l ON l.id = c.listing_id' || chr(10) || '             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  RETURN NULL;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_material is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  END IF;' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 1): the message''s own words are the item''s text and its ad''s title the context; nothing of the other' || chr(10) || '    -- party (no name, no id, no earlier message). The judge part keeps the ad''s eight keys, so the one worker reads both kinds alike; a' || chr(10) || '    -- message has no category, answers, price, place, video or photo, and nothing for the rules check alone' || chr(10) || '    RETURN (SELECT jsonb_build_object(' || chr(10) || '              ''judge'', jsonb_build_object(' || chr(10) || '                ''category'', ''[]''::jsonb,' || chr(10) || '                ''answers'', ''{}''::jsonb,' || chr(10) || '                ''title'', l.title,' || chr(10) || '                ''description'', m.body,' || chr(10) || '                ''video'', NULL,' || chr(10) || '                ''price'', ''{}''::jsonb,' || chr(10) || '                ''place'', NULL,' || chr(10) || '                ''photos'', ''[]''::jsonb),' || chr(10) || '              ''rules_only'', ''{}''::jsonb)' || chr(10) || '              FROM public.messages m' || chr(10) || '              JOIN public.conversations c ON c.id = m.conversation_id' || chr(10) || '              JOIN public.listings l ON l.id = c.listing_id' || chr(10) || '             WHERE m.id = p_item);' || chr(10) || '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  RETURN NULL;' || chr(10) || '', '  END IF;' || chr(10) || '  PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  RETURN NULL;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '969fd7e39ceb5eb31d0a04e64195e263' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_material differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_enqueue(text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'b47c23d7c031b3dedfad79b795a0abed' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_enqueue is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-b2: a message''s job names a message that is there (an ad''s job is held to its ad by its own key, listing_id)' || chr(10) || '  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '  -- an appeal names its own item: a job never carries another item''s appeal' || chr(10) || '', ''))) <> length('    PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-b2: a message''s job names a message that is there (an ad''s job is held to its ad by its own key, listing_id)' || chr(10) || '  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '  -- an appeal names its own item: a job never carries another item''s appeal' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_enqueue is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  END IF;' || chr(10) || '  -- cursor-stage3-b2: a message''s job names a message that is there (an ad''s job is held to its ad by its own key, listing_id)' || chr(10) || '  IF p_kind = ''message'' AND NOT EXISTS (SELECT 1 FROM public.messages m WHERE m.id = p_item) THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '  END IF;' || chr(10) || '  -- an appeal names its own item: a job never carries another item''s appeal' || chr(10) || '', '    PERFORM public.door_refuse(''badValue'', ''kind'');' || chr(10) || '  END IF;' || chr(10) || '  -- an appeal names its own item: a job never carries another item''s appeal' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'b9ae6db94b7ab6836f299ada1a479f03' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_enqueue differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_gate(text,uuid,text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '03066dfc67a1728fe003f892946b9576' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_gate is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  v_decision text;' || chr(10) || '  v_from     text;' || chr(10) || '  v_outcome  jsonb;' || chr(10) || 'BEGIN' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 1): a message moves from pending to delivered or hidden, and from delivered to hidden, only by a verdict' || chr(10) || '    -- on exactly its content whose outcome (message_verdict_outcome) is that state. A message has no shadow switch: whether its market' || chr(10) || '    -- takes messages is the store''s gate (DEC-685), so no auto_decide dial is read. A kind not built refuses badValue:kind in the material' || chr(10) || '    v_fp := public.screening_fingerprint(p_kind, p_item);' || chr(10) || '    SELECT m.state INTO v_from FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    IF v_fp IS NULL OR v_from IS NULL THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '    END IF;' || chr(10) || '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''status'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT public.message_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF v_outcome IS NULL OR v_outcome ->> ''state'' IS DISTINCT FROM p_new_status THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', p_new_status);' || chr(10) || '    END IF;' || chr(10) || '    RETURN;' || chr(10) || '  END IF;' || chr(10) || '  -- a kind not built refuses badValue:kind here, as the material does' || chr(10) || '', ''))) <> length('  v_decision text;' || chr(10) || '  v_from     text;' || chr(10) || '  v_outcome  jsonb;' || chr(10) || 'BEGIN' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 1): a message moves from pending to delivered or hidden, and from delivered to hidden, only by a verdict' || chr(10) || '    -- on exactly its content whose outcome (message_verdict_outcome) is that state. A message has no shadow switch: whether its market' || chr(10) || '    -- takes messages is the store''s gate (DEC-685), so no auto_decide dial is read. A kind not built refuses badValue:kind in the material' || chr(10) || '    v_fp := public.screening_fingerprint(p_kind, p_item);' || chr(10) || '    SELECT m.state INTO v_from FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    IF v_fp IS NULL OR v_from IS NULL THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '    END IF;' || chr(10) || '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''status'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT public.message_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF v_outcome IS NULL OR v_outcome ->> ''state'' IS DISTINCT FROM p_new_status THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', p_new_status);' || chr(10) || '    END IF;' || chr(10) || '    RETURN;' || chr(10) || '  END IF;' || chr(10) || '  -- a kind not built refuses badValue:kind here, as the material does' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_decision text;' || chr(10) || '  v_from     text;' || chr(10) || '  v_outcome  jsonb;' || chr(10) || 'BEGIN' || chr(10) || '  IF p_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 1): a message moves from pending to delivered or hidden, and from delivered to hidden, only by a verdict' || chr(10) || '    -- on exactly its content whose outcome (message_verdict_outcome) is that state. A message has no shadow switch: whether its market' || chr(10) || '    -- takes messages is the store''s gate (DEC-685), so no auto_decide dial is read. A kind not built refuses badValue:kind in the material' || chr(10) || '    v_fp := public.screening_fingerprint(p_kind, p_item);' || chr(10) || '    SELECT m.state INTO v_from FROM public.messages m WHERE m.id = p_item;' || chr(10) || '    IF v_fp IS NULL OR v_from IS NULL THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''item'');' || chr(10) || '    END IF;' || chr(10) || '    IF NOT ((v_from = ''pending'' AND p_new_status IN (''delivered'', ''hidden'')) OR (v_from = ''delivered'' AND p_new_status = ''hidden'')) THEN' || chr(10) || '      PERFORM public.door_refuse(''badValue'', ''status'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT public.message_verdict_outcome(v.decision, v.codes) INTO v_outcome FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = p_kind AND v.item_id = p_item AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF v_outcome IS NULL OR v_outcome ->> ''state'' IS DISTINCT FROM p_new_status THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', p_new_status);' || chr(10) || '    END IF;' || chr(10) || '    RETURN;' || chr(10) || '  END IF;' || chr(10) || '  -- a kind not built refuses badValue:kind here, as the material does' || chr(10) || '', '  v_decision text;' || chr(10) || 'BEGIN' || chr(10) || '  -- a kind not built refuses badValue:kind here, as the material does' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '8e15f72e568be67fd2d8375da9307571' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_gate differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_person_verdict(text,uuid,text,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'da0a8690d9b1330353b235882b9a299c' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_person_verdict is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  VALUES (p_kind, p_item, CASE WHEN p_kind = ''listing'' THEN p_item END, v_job, ''person'',', ''))) <> length('  VALUES (p_kind, p_item, CASE WHEN p_kind = ''listing'' THEN p_item END, v_job, ''person'',') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 2 of public.screening_person_verdict is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  VALUES (p_kind, p_item, CASE WHEN p_kind = ''listing'' THEN p_item END, v_job, ''person'',', '  VALUES (p_kind, p_item, p_item, v_job, ''person'',');
  IF (length(v_src) - length(replace(v_src, '  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad)' || chr(10) || '  IF p_kind IS DISTINCT FROM ''listing'' AND p_kind IS DISTINCT FROM ''message'' THEN' || chr(10) || '', ''))) <> length('  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad)' || chr(10) || '  IF p_kind IS DISTINCT FROM ''listing'' AND p_kind IS DISTINCT FROM ''message'' THEN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_person_verdict is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- cursor-stage3-b2: a person decides a message as an ad (a message''s verdict names no ad)' || chr(10) || '  IF p_kind IS DISTINCT FROM ''listing'' AND p_kind IS DISTINCT FROM ''message'' THEN' || chr(10) || '', '  IF p_kind IS DISTINCT FROM ''listing'' THEN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'f89cd9ce48915bcb9ffe3f1bdcfc805a' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_person_verdict differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text,uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '57d79e609b002e59c16cb99fdee20c64' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_claim is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review (no appeal names a message: phase 2''s)' || chr(10) || '      SELECT m.country_code, CASE WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND m.judged_at IS NULL) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '    END IF;' || chr(10) || '    v_alive := FOUND;' || chr(10) || '', ''))) <> length('    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review (no appeal names a message: phase 2''s)' || chr(10) || '      SELECT m.country_code, CASE WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND m.judged_at IS NULL) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '    END IF;' || chr(10) || '    v_alive := FOUND;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_claim is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    IF v_job.item_kind = ''message'' THEN' || chr(10) || '      -- cursor-stage3-b2: a message waits while it is pending, or delivered by the fallback and not yet judged; it is then read as an ad' || chr(10) || '      -- in review (no appeal names a message: phase 2''s)' || chr(10) || '      SELECT m.country_code, CASE WHEN m.state = ''pending'' OR (m.state = ''delivered'' AND m.judged_at IS NULL) THEN ''screening'' END' || chr(10) || '        INTO v_country, v_status FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    ELSE' || chr(10) || '      SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '    END IF;' || chr(10) || '    v_alive := FOUND;' || chr(10) || '', '    SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;' || chr(10) || '    v_alive := FOUND;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'be6c956c686b60e528a06a658c16841e' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_claim differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'dd878f330a4c33821b95e4eb59b1d554' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: the live body of public.screening_apply is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF v_job.stage <> ''apply'' THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''stage'');' || chr(10) || '  END IF;' || chr(10) || '  IF v_job.item_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 2): the verdict on a message, under its conversation''s row lock (taken above). A message waits while it' || chr(10) || '    -- is pending, or delivered by the fallback and not yet judged; anything else closes the job stale' || chr(10) || '    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND v_msg.judged_at IS NULL)) THEN' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '      -- the material changed after it was judged (its ad''s title): judged again from the start' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),' || chr(10) || '             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '    END IF;' || chr(10) || '    -- a pass: delivered; a warning (a person''s reduce, a refusal whose every code is fixable): delivered with the receiver''s warning;' || chr(10) || '    -- any other refusal, and a hold: hidden with its code (a hold is the severe stop message_gate reads). A message the fallback delivered' || chr(10) || '    -- and the judge hides keeps its delivered_at; the receiver is told only of a message that waited and is now delivered' || chr(10) || '    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    v_target := v_out ->> ''state'';' || chr(10) || '    IF v_target IS DISTINCT FROM v_msg.state THEN' || chr(10) || '      PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);' || chr(10) || '    END IF;' || chr(10) || '    UPDATE public.messages m' || chr(10) || '       SET state = v_target,' || chr(10) || '           delivered_at = CASE WHEN v_target = ''delivered'' THEN coalesce(m.delivered_at, now()) ELSE m.delivered_at END,' || chr(10) || '           hidden_at = CASE WHEN v_target = ''hidden'' THEN now() END,' || chr(10) || '           hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END,' || chr(10) || '           warn = (v_out ->> ''warn'')::boolean,' || chr(10) || '           judged_at = now()' || chr(10) || '     WHERE m.id = v_msg.id;' || chr(10) || '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN' || chr(10) || '      PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '    END IF;' || chr(10) || '    PERFORM public.log_audit(''screening.apply'', ''messages'', v_msg.id::text,' || chr(10) || '                             jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job));' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '     WHERE j.id = p_job;' || chr(10) || '    RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('  IF v_job.stage <> ''apply'' THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''stage'');' || chr(10) || '  END IF;' || chr(10) || '  IF v_job.item_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 2): the verdict on a message, under its conversation''s row lock (taken above). A message waits while it' || chr(10) || '    -- is pending, or delivered by the fallback and not yet judged; anything else closes the job stale' || chr(10) || '    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND v_msg.judged_at IS NULL)) THEN' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '      -- the material changed after it was judged (its ad''s title): judged again from the start' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),' || chr(10) || '             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '    END IF;' || chr(10) || '    -- a pass: delivered; a warning (a person''s reduce, a refusal whose every code is fixable): delivered with the receiver''s warning;' || chr(10) || '    -- any other refusal, and a hold: hidden with its code (a hold is the severe stop message_gate reads). A message the fallback delivered' || chr(10) || '    -- and the judge hides keeps its delivered_at; the receiver is told only of a message that waited and is now delivered' || chr(10) || '    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    v_target := v_out ->> ''state'';' || chr(10) || '    IF v_target IS DISTINCT FROM v_msg.state THEN' || chr(10) || '      PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);' || chr(10) || '    END IF;' || chr(10) || '    UPDATE public.messages m' || chr(10) || '       SET state = v_target,' || chr(10) || '           delivered_at = CASE WHEN v_target = ''delivered'' THEN coalesce(m.delivered_at, now()) ELSE m.delivered_at END,' || chr(10) || '           hidden_at = CASE WHEN v_target = ''hidden'' THEN now() END,' || chr(10) || '           hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END,' || chr(10) || '           warn = (v_out ->> ''warn'')::boolean,' || chr(10) || '           judged_at = now()' || chr(10) || '     WHERE m.id = v_msg.id;' || chr(10) || '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN' || chr(10) || '      PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '    END IF;' || chr(10) || '    PERFORM public.log_audit(''screening.apply'', ''messages'', v_msg.id::text,' || chr(10) || '                             jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job));' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '     WHERE j.id = p_job;' || chr(10) || '    RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 3 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF v_job.stage <> ''apply'' THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''stage'');' || chr(10) || '  END IF;' || chr(10) || '  IF v_job.item_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2 (contract 2): the verdict on a message, under its conversation''s row lock (taken above). A message waits while it' || chr(10) || '    -- is pending, or delivered by the fallback and not yet judged; anything else closes the job stale' || chr(10) || '    SELECT * INTO v_msg FROM public.messages m WHERE m.id = v_job.item_id;' || chr(10) || '    IF NOT FOUND OR NOT (v_msg.state = ''pending'' OR (v_msg.state = ''delivered'' AND v_msg.judged_at IS NULL)) THEN' || chr(10) || '      UPDATE public.screening_jobs j SET state = ''done'', outcome = ''stale'', lease_until = NULL, claim_token = NULL WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    v_fp := public.screening_fingerprint(v_job.item_kind, v_job.item_id);' || chr(10) || '    IF v_fp IS DISTINCT FROM v_job.fingerprint THEN' || chr(10) || '      -- the material changed after it was judged (its ad''s title): judged again from the start' || chr(10) || '      UPDATE public.screening_jobs j' || chr(10) || '         SET state = ''queued'', stage = ''rules'', fingerprint = NULL, forced_second = false, run_after = now(),' || chr(10) || '             claimed_at = NULL, lease_until = NULL, claim_token = NULL, heartbeat_at = NULL' || chr(10) || '       WHERE j.id = p_job;' || chr(10) || '      RETURN jsonb_build_object(''ok'', true, ''applied'', false, ''reason'', ''stale'');' || chr(10) || '    END IF;' || chr(10) || '    SELECT * INTO v_verdict FROM public.screening_verdicts v' || chr(10) || '     WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL' || chr(10) || '     ORDER BY v.created_at DESC, v.id DESC LIMIT 1;' || chr(10) || '    IF NOT FOUND THEN' || chr(10) || '      PERFORM public.door_refuse(''noVerdict'', ''apply'');' || chr(10) || '    END IF;' || chr(10) || '    -- a pass: delivered; a warning (a person''s reduce, a refusal whose every code is fixable): delivered with the receiver''s warning;' || chr(10) || '    -- any other refusal, and a hold: hidden with its code (a hold is the severe stop message_gate reads). A message the fallback delivered' || chr(10) || '    -- and the judge hides keeps its delivered_at; the receiver is told only of a message that waited and is now delivered' || chr(10) || '    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    v_target := v_out ->> ''state'';' || chr(10) || '    IF v_target IS DISTINCT FROM v_msg.state THEN' || chr(10) || '      PERFORM public.screening_gate(v_job.item_kind, v_job.item_id, v_target);' || chr(10) || '    END IF;' || chr(10) || '    UPDATE public.messages m' || chr(10) || '       SET state = v_target,' || chr(10) || '           delivered_at = CASE WHEN v_target = ''delivered'' THEN coalesce(m.delivered_at, now()) ELSE m.delivered_at END,' || chr(10) || '           hidden_at = CASE WHEN v_target = ''hidden'' THEN now() END,' || chr(10) || '           hidden_code = CASE WHEN v_target = ''hidden'' THEN v_out ->> ''code'' END,' || chr(10) || '           warn = (v_out ->> ''warn'')::boolean,' || chr(10) || '           judged_at = now()' || chr(10) || '     WHERE m.id = v_msg.id;' || chr(10) || '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN' || chr(10) || '      PERFORM public.message_notify_received(v_msg.id);' || chr(10) || '    END IF;' || chr(10) || '    PERFORM public.log_audit(''screening.apply'', ''messages'', v_msg.id::text,' || chr(10) || '                             jsonb_build_object(''decision'', v_verdict.decision, ''state'', v_target, ''verdict'', v_verdict.id, ''job'', p_job));' || chr(10) || '    UPDATE public.screening_jobs j' || chr(10) || '       SET state = ''done'', outcome = ''applied'', applied_verdict_id = v_verdict.id, applied_at = now(), lease_until = NULL, claim_token = NULL' || chr(10) || '     WHERE j.id = p_job;' || chr(10) || '    RETURN jsonb_build_object(''ok'', true, ''applied'', true, ''state'', v_target);' || chr(10) || '  END IF;' || chr(10) || '', '  IF v_job.stage <> ''apply'' THEN' || chr(10) || '    PERFORM public.door_refuse(''badValue'', ''stage'');' || chr(10) || '  END IF;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  IF v_job.item_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2: a message''s conversation row before its job''s (the store''s order: the conversation, then what hangs on it)' || chr(10) || '    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;' || chr(10) || '', ''))) <> length('  IF v_job.item_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2: a message''s conversation row before its job''s (the store''s order: the conversation, then what hangs on it)' || chr(10) || '    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 2 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF v_job.item_kind = ''message'' THEN' || chr(10) || '    -- cursor-stage3-b2: a message''s conversation row before its job''s (the store''s order: the conversation, then what hangs on it)' || chr(10) || '    PERFORM 1 FROM public.conversations c WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_job.item_id) FOR UPDATE;' || chr(10) || '  END IF;' || chr(10) || '  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;' || chr(10) || '', '  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job FOR UPDATE;' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_reason  text;' || chr(10) || '  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || 'BEGIN' || chr(10) || '', ''))) <> length('  v_reason  text;' || chr(10) || '  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || 'BEGIN' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: change 1 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_reason  text;' || chr(10) || '  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || 'BEGIN' || chr(10) || '', '  v_reason  text;' || chr(10) || 'BEGIN' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'd005967889ef6626705882867a81b360' THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 post: public.screening_apply differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: each new and redeclared function closed to the browser roles, definer, its volatility, the search path pinned, its body
--       the one declared.
--   (b) the kind not built (as this file leaves it): enqueue and the material refuse a message; the rest of the proof builds the kind inside
--       the rolled-back block, as file 4 will.
--   (c) a scratch market with messaging open, a buyer, a seller and one ad; scratch policy codes of each class. The material of a message: the
--       eight judge keys, its text, its ad's title, no rules part, nothing of either party; its country; its fingerprint; NULL for a message
--       that is not there; enqueue: one job, listing_id NULL, the same job twice; a missing message refused. The claim reads a message job
--       at stage rules with the whole material; the gate refuses a move with no verdict.
--   (d) each verdict through the apply door: a pass delivered (the job applied, the audit row without the text, the seller's one notice with
--       the conversation and the ad); a refusal of fixable codes and a reduce delivered with the warning and no second notice while the
--       first is unseen; a refusal with a rule code hidden with that code; a hold hidden with its severe code; a refusal with no code hidden
--       with none; a message the fallback delivered: judged hidden keeps its delivered_at, judged a pass keeps it and tells no one; after the
--       seller has seen the panel a new delivery writes a second notice; the buyer is told of the seller's answer. The gate refuses a move
--       its verdict does not make, and a move a message does not take.
--   (e) the stale paths: a message hidden after its claim closes its job stale at the apply door; a hidden message's job closes stale at the
--       claim. A person's verdict on a message names no ad and supersedes its job; another kind is refused.
-- >>> BEGIN PROOF cursor-stage3-b2-file-2
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ' and 'XTS': scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_fx     text := 'e2e_mig_s3b2_fx';
  v_rl     text := 'e2e_mig_s3b2_rl';
  v_sv     text := 'e2e_mig_s3b2_sv';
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
  v_conv   uuid;
  v_m      uuid[] := ARRAY[]::uuid[];
  v_m1     uuid;
  v_mid    uuid;
  v_job    uuid;
  v_ver    uuid;
  v_ans    jsonb;
  v_mat    jsonb;
  v_l      jsonb;
  v_at     timestamptz;
  v_got    text;
  v_fn     text;
  v_fns    text[] := ARRAY['message_verdict_outcome(text,jsonb)', 'message_notify_received(uuid)', 'screening_item_country(text,uuid)',
                           'screening_material(text,uuid)', 'screening_enqueue(text,uuid,uuid)', 'screening_gate(text,uuid,text)',
                           'screening_person_verdict(text,uuid,text,uuid)', 'screening_claim(integer,text,uuid,uuid)', 'screening_apply(uuid,uuid)'];
  v_md5s   text[] := ARRAY['7d5922d254fbe6117d92b04bc8d5f8bc', 'e1a39f46d6224b573501df0351a6b040', 'e2847f628b485061975bb94685517ed4',
                           '459dc8e4b4ced61ec684ed16f3106fb6', 'b47c23d7c031b3dedfad79b795a0abed', '03066dfc67a1728fe003f892946b9576',
                           'da0a8690d9b1330353b235882b9a299c', '57d79e609b002e59c16cb99fdee20c64', 'dd878f330a4c33821b95e4eb59b1d554'];
  v_vol    text[] := ARRAY['s', 'v', 's', 's', 'v', 'v', 'v', 'v', 'v'];
  v_i      integer;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a) the catalog
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := 'public.' || v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text = '{search_path=public}'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (a): body of % is %', v_fn,
        md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s3b2f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: a buyer and a seller with public names, a scratch market with messaging open, one ad of the seller, scratch policy codes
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
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' one', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'conversation_open']) act;
    INSERT INTO public.screening_policy (code, kind, active, country_code)
    VALUES (v_fx, 'fixable', true, v_code), (v_rl, 'rule', true, v_code), (v_sv, 'severe', true, v_code);

    -- the proof's own helpers (rolled back with the rest)
    -- the refusal a statement raises (code:detail), or none
    CREATE FUNCTION pg_temp.s3b2f2_ref(p_sql text) RETURNS text LANGUAGE plpgsql AS $r$
    BEGIN
      EXECUTE p_sql;
      RETURN 'none';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      RETURN SQLERRM;
    END $r$;
    -- a message of the conversation, through the store
    CREATE FUNCTION pg_temp.s3b2f2_send(p_from uuid, p_conv uuid, p_body text) RETURNS uuid LANGUAGE plpgsql AS $s$
    DECLARE v_j jsonb;
    BEGIN
      v_j := public.message_store(p_from, NULL, p_conv, gen_random_uuid(), p_body);
      IF v_j ->> 'ok' IS DISTINCT FROM 'true' THEN
        RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof: a scene message was refused: %', v_j;
      END IF;
      RETURN (v_j ->> 'message')::uuid;
    END $s$;
    -- a message's job, claimed and at stage apply, with a verdict of the pass, decision and codes planted for the claim's fingerprint
    CREATE FUNCTION pg_temp.s3b2f2_live(p_msg uuid, p_pass text, p_decision text, p_codes jsonb) RETURNS jsonb LANGUAGE plpgsql AS $lv$
    DECLARE v_jb uuid; v_j jsonb; v_tok text; v_fp text; v_vr uuid;
    BEGIN
      v_jb := public.screening_enqueue('message', p_msg);
      v_j := public.screening_claim(1, 'scratch-code', v_jb);
      v_tok := v_j -> 'jobs' -> 0 ->> 'claim';
      v_fp := v_j -> 'jobs' -> 0 ->> 'fingerprint';
      IF v_tok IS NULL OR v_fp IS NULL THEN
        RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof: the scratch message''s job was not claimed: %', v_j;
      END IF;
      UPDATE public.screening_jobs SET stage = 'apply' WHERE id = v_jb;
      INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, job_id, pass, fingerprint, risk, codes, decision, model, rules_version, created_at)
      VALUES ('message', p_msg, NULL, v_jb, p_pass, v_fp, 0.123, p_codes, p_decision, 'scratch-model', 'scratch-rules', clock_timestamp())
      RETURNING id INTO v_vr;
      RETURN jsonb_build_object('job', v_jb, 'token', v_tok, 'verdict', v_vr);
    END $lv$;
    -- the same, applied: the apply door's answer beside the job and the verdict
    CREATE FUNCTION pg_temp.s3b2f2_apply(p_msg uuid, p_pass text, p_decision text, p_codes jsonb) RETURNS jsonb LANGUAGE plpgsql AS $ap$
    DECLARE v_j jsonb;
    BEGIN
      v_j := pg_temp.s3b2f2_live(p_msg, p_pass, p_decision, p_codes);
      RETURN v_j || jsonb_build_object('answer', public.screening_apply((v_j ->> 'job')::uuid, (v_j ->> 'token')::uuid));
    END $ap$;
    -- a message as one line: state:warn:code:delivered:hidden:judged (the last three whether the time is set)
    CREATE FUNCTION pg_temp.s3b2f2_row(p_msg uuid) RETURNS text LANGUAGE sql AS $rw$
      SELECT m.state || ':' || m.warn::text || ':' || coalesce(m.hidden_code, '-') || ':' || (m.delivered_at IS NOT NULL)::text || ':'
             || (m.hidden_at IS NOT NULL)::text || ':' || (m.judged_at IS NOT NULL)::text
        FROM public.messages m WHERE m.id = p_msg
    $rw$;
    -- a person's notices of a received message
    CREATE FUNCTION pg_temp.s3b2f2_told(p_user uuid) RETURNS bigint LANGUAGE sql AS $t$
      SELECT count(*) FROM public.notices n WHERE n.user_id = p_user AND n.event = 'messages.received'
    $t$;
    -- one code of a verdict
    CREATE FUNCTION pg_temp.s3b2f2_code(p_code text) RETURNS jsonb LANGUAGE sql AS $c$
      SELECT jsonb_build_object('code', p_code, 'box', 'description', 'evidence', 'scratch evidence')
    $c$;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_ref(text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_send(uuid, uuid, text) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_live(uuid, text, text, jsonb) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_apply(uuid, text, text, jsonb) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_row(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_told(uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3b2f2_code(text) FROM PUBLIC;

    -- (b) the kind not built: the pipeline refuses a message
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'hello from the buyer');
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof: the scene''s first message: %', v_ans; END IF;
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_m1 := (v_ans ->> 'message')::uuid;
    IF NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'message' AND NOT k.built) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (b): the kind message is built before file 4';
    END IF;
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_enqueue(%L, %L)', 'message', v_m1));
    IF v_got IS DISTINCT FROM 'badValue:kind' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (b): enqueue answered % for a kind not built', v_got;
    END IF;
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_material(%L, %L)', 'message', v_m1));
    IF v_got IS DISTINCT FROM 'badValue:kind' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (b): the material answered % for a kind not built', v_got;
    END IF;
    UPDATE public.screening_kinds SET built = true WHERE kind = 'message';

    -- (c) the material, the country, the fingerprint, the job
    v_mat := public.screening_material('message', v_m1);
    IF (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_mat) k) IS DISTINCT FROM 'judge,rules_only'
       OR (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_mat -> 'judge') k)
          IS DISTINCT FROM 'answers,category,description,photos,place,price,title,video'
       OR v_mat -> 'judge' ->> 'description' IS DISTINCT FROM 'hello from the buyer'
       OR v_mat -> 'judge' ->> 'title' IS DISTINCT FROM v_tag || ' one'
       OR v_mat -> 'judge' -> 'photos' IS DISTINCT FROM '[]'::jsonb
       OR v_mat -> 'rules_only' IS DISTINCT FROM '{}'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): the material of a message differs: %', v_mat;
    END IF;
    IF position(v_a::text IN v_mat::text) > 0 OR position(v_b::text IN v_mat::text) > 0 OR position(v_conv::text IN v_mat::text) > 0
       OR position(public.seller_public_alias(v_a) IN v_mat::text) > 0 OR position(public.seller_public_alias(v_b) IN v_mat::text) > 0 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): the material names a party or the conversation';
    END IF;
    IF public.screening_item_country('message', v_m1) IS DISTINCT FROM v_code::text
       OR public.screening_fingerprint('message', v_m1) IS DISTINCT FROM public.screening_fingerprint_of(v_mat) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): the country or the fingerprint of a message differs';
    END IF;
    v_mid := gen_random_uuid();
    IF public.screening_material('message', v_mid) IS NOT NULL OR public.screening_item_country('message', v_mid) IS NOT NULL
       OR public.screening_fingerprint('message', v_mid) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): a message that is not there has a material, a country or a fingerprint';
    END IF;
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_enqueue(%L, %L)', 'message', v_mid));
    IF v_got IS DISTINCT FROM 'badValue:item' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): enqueue answered % for a message that is not there', v_got;
    END IF;
    v_job := public.screening_enqueue('message', v_m1);
    v_ans := to_jsonb(public.screening_enqueue('message', v_m1));
    IF v_ans IS DISTINCT FROM to_jsonb(v_job)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.item_kind = 'message' AND j.item_id = v_m1
                        AND j.listing_id IS NULL AND j.state = 'queued' AND j.stage = 'rules')
       OR (SELECT count(*) FROM public.screening_jobs j WHERE j.item_id = v_m1) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): a message''s job differs, or a second one was written';
    END IF;
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    IF jsonb_array_length(v_ans -> 'jobs') <> 1 OR v_ans -> 'jobs' -> 0 ->> 'kind' IS DISTINCT FROM 'message'
       OR v_ans -> 'jobs' -> 0 ->> 'stage' IS DISTINCT FROM 'rules' OR v_ans -> 'jobs' -> 0 -> 'material' IS DISTINCT FROM v_mat THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): the claim of a message job differs: %', v_ans;
    END IF;
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_gate(%L, %L, %L)', 'message', v_m1, 'delivered'));
    IF v_got IS DISTINCT FROM 'noVerdict:delivered' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (c): the gate answered % for a message with no verdict', v_got;
    END IF;

    -- (d) a pass: delivered, the job applied, the audit row without the text, the seller's one notice
    v_l := pg_temp.s3b2f2_apply(v_m1, 'first', 'pass', '[]'::jsonb);
    IF v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "delivered"}'::jsonb
       OR pg_temp.s3b2f2_row(v_m1) IS DISTINCT FROM 'delivered:false:-:true:false:true' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) pass: % %', v_l -> 'answer', pg_temp.s3b2f2_row(v_m1);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = (v_l ->> 'job')::uuid AND j.state = 'done' AND j.outcome = 'applied'
                     AND j.applied_verdict_id = (v_l ->> 'verdict')::uuid)
       OR NOT EXISTS (SELECT 1 FROM public.audit_log g WHERE g.action = 'screening.apply' AND g.entity_type = 'messages'
                        AND g.entity_id::text = v_m1::text AND g.meta ->> 'state' = 'delivered' AND position('hello' IN g.meta::text) = 0)
       OR EXISTS (SELECT 1 FROM public.screening_readings r WHERE r.verdict_id = (v_l ->> 'verdict')::uuid) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) pass: the job, the audit row or the reading differs';
    END IF;
    IF pg_temp.s3b2f2_told(v_b) <> 1 OR pg_temp.s3b2f2_told(v_a) <> 0
       OR NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.user_id = v_b AND n.event = 'messages.received' AND n.cause = v_conv::text || ':1'
                        AND n.facts = jsonb_build_object('conversation', v_conv::text, 'listing', v_pub)) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) pass: the seller''s notice differs';
    END IF;
    -- the gate: a pass does not hide; a delivered message is not delivered again
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_gate(%L, %L, %L)', 'message', v_m1, 'hidden'));
    IF v_got IS DISTINCT FROM 'noVerdict:hidden' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d): the gate answered % for a hide its verdict does not make', v_got;
    END IF;
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_gate(%L, %L, %L)', 'message', v_m1, 'delivered'));
    IF v_got IS DISTINCT FROM 'badValue:status' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d): the gate answered % for a move a message does not take', v_got;
    END IF;

    -- (d) the warnings: a refusal of fixable codes, a reduce; no second notice while the first is unseen
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'two');
    v_l := pg_temp.s3b2f2_apply(v_m[1], 'first', 'refuse', jsonb_build_array(pg_temp.s3b2f2_code(v_fx), pg_temp.s3b2f2_code(v_fx)));
    IF v_l -> 'answer' ->> 'state' IS DISTINCT FROM 'delivered' OR pg_temp.s3b2f2_row(v_m[1]) IS DISTINCT FROM 'delivered:true:-:true:false:true' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) fixable: % %', v_l -> 'answer', pg_temp.s3b2f2_row(v_m[1]);
    END IF;
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'three');
    v_l := pg_temp.s3b2f2_apply(v_m[2], 'person', 'reduce', '[]'::jsonb);
    IF v_l -> 'answer' ->> 'state' IS DISTINCT FROM 'delivered' OR pg_temp.s3b2f2_row(v_m[2]) IS DISTINCT FROM 'delivered:true:-:true:false:true' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) reduce: % %', v_l -> 'answer', pg_temp.s3b2f2_row(v_m[2]);
    END IF;
    IF pg_temp.s3b2f2_told(v_b) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d): a second notice was written while the first is unseen';
    END IF;

    -- (d) the hides: a rule code, a severe code under a hold, a refusal with no code
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'four');
    v_l := pg_temp.s3b2f2_apply(v_m[3], 'first', 'refuse', jsonb_build_array(pg_temp.s3b2f2_code(v_fx), pg_temp.s3b2f2_code(v_rl)));
    IF v_l -> 'answer' IS DISTINCT FROM '{"ok": true, "applied": true, "state": "hidden"}'::jsonb
       OR pg_temp.s3b2f2_row(v_m[3]) IS DISTINCT FROM 'hidden:false:' || v_rl || ':false:true:true' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) rule: % %', v_l -> 'answer', pg_temp.s3b2f2_row(v_m[3]);
    END IF;
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'five');
    v_l := pg_temp.s3b2f2_apply(v_m[4], 'second', 'hold', jsonb_build_array(pg_temp.s3b2f2_code(v_rl), pg_temp.s3b2f2_code(v_sv)));
    IF pg_temp.s3b2f2_row(v_m[4]) IS DISTINCT FROM 'hidden:false:' || v_sv || ':false:true:true' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) hold: %', pg_temp.s3b2f2_row(v_m[4]);
    END IF;
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'six');
    v_l := pg_temp.s3b2f2_apply(v_m[5], 'first', 'refuse', '[]'::jsonb);
    IF pg_temp.s3b2f2_row(v_m[5]) IS DISTINCT FROM 'hidden:false:-:false:true:true' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) refusal with no code: %', pg_temp.s3b2f2_row(v_m[5]);
    END IF;
    IF pg_temp.s3b2f2_told(v_b) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d): a hidden message was told';
    END IF;

    -- (d) a message the fallback delivered: judged hidden keeps its delivered_at; judged a pass keeps it and tells no one
    v_at := now() - interval '1 minute';
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'seven');
    UPDATE public.messages SET state = 'delivered', delivered_at = v_at WHERE id = v_m[6];
    v_l := pg_temp.s3b2f2_apply(v_m[6], 'first', 'refuse', jsonb_build_array(pg_temp.s3b2f2_code(v_rl)));
    IF pg_temp.s3b2f2_row(v_m[6]) IS DISTINCT FROM 'hidden:false:' || v_rl || ':true:true:true'
       OR (SELECT m.delivered_at FROM public.messages m WHERE m.id = v_m[6]) IS DISTINCT FROM v_at THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) delivered then hidden: %', pg_temp.s3b2f2_row(v_m[6]);
    END IF;
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'eight');
    UPDATE public.messages SET state = 'delivered', delivered_at = v_at WHERE id = v_m[7];
    v_l := pg_temp.s3b2f2_apply(v_m[7], 'first', 'pass', '[]'::jsonb);
    IF pg_temp.s3b2f2_row(v_m[7]) IS DISTINCT FROM 'delivered:false:-:true:false:true'
       OR (SELECT m.delivered_at FROM public.messages m WHERE m.id = v_m[7]) IS DISTINCT FROM v_at
       OR pg_temp.s3b2f2_told(v_b) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d) delivered then passed: %', pg_temp.s3b2f2_row(v_m[7]);
    END IF;

    -- (d) the seller has seen the panel: the next delivery is told again; the buyer is told of the seller's answer
    INSERT INTO public.notice_seen (user_id, audience, seen_at) VALUES (v_b, 'account', now())
    ON CONFLICT (user_id, audience) DO UPDATE SET seen_at = excluded.seen_at;
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'nine');
    v_l := pg_temp.s3b2f2_apply(v_m[8], 'first', 'pass', '[]'::jsonb);
    IF pg_temp.s3b2f2_told(v_b) <> 2
       OR NOT EXISTS (SELECT 1 FROM public.notices n JOIN public.messages m ON m.id = v_m[8]
                       WHERE n.user_id = v_b AND n.event = 'messages.received' AND n.cause = v_conv::text || ':' || m.seq::text) THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d): a delivery after the panel was seen was not told';
    END IF;
    v_m := v_m || pg_temp.s3b2f2_send(v_b, v_conv, 'the seller answers');
    v_l := pg_temp.s3b2f2_apply(v_m[9], 'first', 'pass', '[]'::jsonb);
    IF pg_temp.s3b2f2_told(v_a) <> 1 OR pg_temp.s3b2f2_told(v_b) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (d): the buyer was not told of the seller''s answer, or the seller was told of it';
    END IF;

    -- (e) a message hidden after its claim: the apply door closes the job stale
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'ten');
    v_l := pg_temp.s3b2f2_live(v_m[10], 'first', 'pass', '[]'::jsonb);
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_m[10];
    v_ans := public.screening_apply((v_l ->> 'job')::uuid, (v_l ->> 'token')::uuid);
    IF v_ans IS DISTINCT FROM '{"ok": true, "applied": false, "reason": "stale"}'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = (v_l ->> 'job')::uuid AND j.state = 'done' AND j.outcome = 'stale')
       OR pg_temp.s3b2f2_row(v_m[10]) IS DISTINCT FROM 'hidden:false:-:false:true:false' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (e): a hidden message''s job at the apply door: %', v_ans;
    END IF;
    -- a hidden message's job closes stale at the claim
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'eleven');
    v_job := public.screening_enqueue('message', v_m[11]);
    UPDATE public.messages SET state = 'hidden', hidden_at = now() WHERE id = v_m[11];
    v_ans := public.screening_claim(1, 'scratch-code', v_job);
    IF v_ans -> 'jobs' IS DISTINCT FROM '[]'::jsonb
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'stale') THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (e): a hidden message''s job at the claim: %', v_ans;
    END IF;
    -- a person's verdict on a message: no ad named, the open job superseded; another kind refused
    v_m := v_m || pg_temp.s3b2f2_send(v_a, v_conv, 'twelve');
    v_job := public.screening_enqueue('message', v_m[12]);
    v_ver := public.screening_person_verdict('message', v_m[12], 'pass', v_b);
    IF NOT EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.id = v_ver AND v.item_kind = 'message' AND v.item_id = v_m[12]
                     AND v.listing_id IS NULL AND v.pass = 'person' AND v.decision = 'pass' AND v.job_id = v_job)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'done' AND j.outcome = 'superseded') THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (e): a person''s verdict on a message differs';
    END IF;
    v_got := pg_temp.s3b2f2_ref(format('SELECT public.screening_person_verdict(%L, %L, %L, %L)', 'question', v_m[12], 'pass', v_b));
    IF v_got IS DISTINCT FROM 'badValue:kind' THEN
      RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof (e): a person''s verdict of another kind answered %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-b2-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b2-file-2-proof-ok' THEN
      RAISE;
    END IF;
  END;

  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3b2f2-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.messages WHERE id = v_m1 OR conversation_id = v_conv)
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id = v_m1)
     OR EXISTS (SELECT 1 FROM public.screening_verdicts WHERE item_id = v_m1)
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code IN (v_fx, v_rl, v_sv))
     OR NOT EXISTS (SELECT 1 FROM public.screening_kinds k WHERE k.kind = 'message' AND NOT k.built) THEN
    RAISE EXCEPTION 'cursor-stage3-b2 file 2 proof: a scratch row survived the rollback, or the kind stayed built';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b2-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261218210100') ON CONFLICT DO NOTHING;
