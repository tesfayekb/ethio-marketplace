-- e2e-areas: messages
-- cursor-stage3-x2 file 14 (docs/governance/briefs/cursor-stage3-x2-ruling-3.md, INC-1736): the column that keeps the AI's own words about an
--   under-18 check and its appeal is named ai_remark. It was named like the translation tables' verdict column, and the lint
--   translation_ai_mark_writers counts every function that names that column, so four functions of this task read as writers
--   of a translation's mark. The lint is not loosened; the doors' answers keep their key 'note'.
-- Chained after the mark 20261224031200; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224031200') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the mark 20261224031200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224031300') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: a mark at or past 20261224031300 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'::regprocedure)
     IS DISTINCT FROM '65ecca21adc53fe6a7fd4532cdd32660' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the live minor_check_record is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_appeal_record(uuid,uuid,text,text,text,text,text)'::regprocedure)
     IS DISTINCT FROM 'abcc31c78d1a652fa6795b4b3a9af11f' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the live minor_appeal_record is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_standing_case(uuid)'::regprocedure)
     IS DISTINCT FROM '4d60bcdfbddfa5bb901b14e98c9c6fb6' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the live admin_standing_case is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_account_decisions(boolean,boolean,timestamptz,uuid,integer)'::regprocedure)
     IS DISTINCT FROM '2f0dc332835cde9dc7557f7c8c9531a9' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the live admin_account_decisions is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the column's own name
ALTER TABLE public.age_checks RENAME COLUMN ai_note TO ai_remark;
ALTER TABLE public.age_checks RENAME CONSTRAINT age_checks_ai_note_check TO age_checks_ai_remark_check;
ALTER TABLE public.minor_appeals RENAME COLUMN ai_note TO ai_remark;
ALTER TABLE public.minor_appeals RENAME CONSTRAINT minor_appeals_ai_note_check TO minor_appeals_ai_remark_check;

-- ------------------------------------------------------------ 2. the four functions that read or write it, each body as it stands but for that name
CREATE OR REPLACE FUNCTION public.minor_check_record(p_check uuid, p_claim uuid, p_outcome text, p_quote text, p_reason text, p_note text, p_version text, p_model text)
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
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_quote = nullif(left(btrim(p_quote), 280), ''), ai_remark = nullif(left(btrim(p_note), 280), ''),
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

CREATE OR REPLACE FUNCTION public.minor_appeal_record(p_appeal uuid, p_claim uuid, p_outcome text, p_reason text, p_note text, p_version text, p_model text)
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
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_remark = nullif(left(btrim(p_note), 280), ''), ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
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

CREATE OR REPLACE FUNCTION public.admin_standing_case(p_case uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx   public.door_ctx;
  v_case  public.staff_cases%ROWTYPE;
  v_check public.age_checks%ROWTYPE;
  v_pause public.minor_pauses%ROWTYPE;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.desk = 'standing';
  v_ctx := public.door_context('staff-reader', 'standing', 'view', NULL, v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  SELECT k.* INTO v_check FROM public.age_checks k WHERE k.id = public.minor_case_check(v_case.id);
  SELECT p.* INTO v_pause FROM public.minor_pauses p WHERE p.check_id = v_check.id ORDER BY p.created_at DESC LIMIT 1;
  RETURN jsonb_build_object(
    'id', v_case.id, 'kind', CASE WHEN v_case.reason = 'minor' THEN 'minor' ELSE v_case.kind END, 'state', v_case.state,
    'person', v_case.person_id, 'person_name', public.seller_public_alias(v_case.person_id), 'standing', public.standing_state(v_case.person_id),
    'track', v_case.track, 'reason', v_case.reason, 'note', v_case.note, 'country', v_case.home_country_code, 'at', v_case.created_at, 'due_at', v_case.due_at,
    -- the place of the words, never the words: admin_conversation_open answers those, for this case and with its reason
    'conversation', coalesce(v_case.conversation_id, (SELECT m.conversation_id FROM public.standing_strikes s JOIN public.messages m ON m.id = s.item_id WHERE s.id = v_case.strike_id AND s.item_kind = 'message')),
    'seq', (SELECT m.seq FROM public.messages m WHERE m.id = coalesce(v_case.message_id, (SELECT s.item_id FROM public.standing_strikes s WHERE s.id = v_case.strike_id AND s.item_kind = 'message'))),
    'strike', (SELECT jsonb_build_object('id', s.id, 'kind', s.item_kind, 'code', s.code, 'step', s.step, 'severe', s.severe, 'at', s.created_at,
                                         'listing', CASE WHEN s.item_kind = 'listing' THEN s.item_id END) FROM public.standing_strikes s WHERE s.id = v_case.strike_id),
    'outcome', v_case.outcome, 'decision', v_case.decision, 'closed_at', v_case.closed_at, 'closed_note', v_case.closed_note,
    'closed_by_name', (SELECT p.display_name FROM public.profiles p WHERE p.user_id = v_case.closed_by),
    'check', CASE WHEN v_check.id IS NOT NULL THEN jsonb_build_object('source', v_check.source, 'state', v_check.state, 'item_kind', v_check.item_kind,
               'listing', CASE WHEN v_check.item_kind = 'listing' THEN v_check.item_id END,
               'ai', CASE WHEN v_check.ai_at IS NOT NULL THEN jsonb_build_object('outcome', v_check.ai_outcome, 'quote', v_check.ai_quote, 'reason', v_check.ai_reason, 'note', v_check.ai_remark,
                       'shadow', v_check.ai_shadow, 'version', v_check.ai_version, 'model', v_check.ai_model, 'at', v_check.ai_at) END) END,
    'pause', CASE WHEN v_pause.id IS NOT NULL THEN jsonb_build_object('quote', v_pause.quote, 'by', CASE WHEN v_pause.by_ai THEN 'ai' ELSE 'person' END, 'reason', v_pause.reason,
               'at', v_pause.created_at, 'ended_at', v_pause.ended_at) END,
    'appeals', coalesce((SELECT jsonb_agg(jsonb_build_object('level', a.level, 'statement', a.statement, 'state', a.state, 'at', a.created_at, 'decided_at', a.decided_at, 'decided_reason', a.decided_reason,
                 'ai', CASE WHEN a.ai_at IS NOT NULL THEN jsonb_build_object('outcome', a.ai_outcome, 'reason', a.ai_reason, 'note', a.ai_remark, 'shadow', a.ai_shadow,
                         'version', a.ai_version, 'model', a.ai_model, 'at', a.ai_at) END) ORDER BY a.level) FROM public.minor_appeals a WHERE a.pause_id = v_pause.id), '[]'::jsonb));
END
$body$;
COMMENT ON FUNCTION public.admin_standing_case(uuid) IS
  'cursor-stage3-x2 (contract 11): one case about a person: their standing, the strike or the reported message''s place, the reporter''s reason and note, and, for the under-18 rule, the quote, the statement and both AI answers.';
REVOKE ALL ON FUNCTION public.admin_standing_case(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_standing_case(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_account_decisions(p_against boolean DEFAULT NULL, p_reviewed boolean DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                               p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'standing', 'view', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH every AS (
    -- a limit or a freeze of the ladder: the job that struck names its verdict, and one a person made is not among these
    SELECT CASE WHEN s.severe THEN 'freeze' ELSE 'limit' END AS kind, CASE WHEN s.severe THEN s.id ELSE lm.id END AS id, s.person_id, s.home_country_code AS country,
           CASE WHEN s.severe THEN 'frozen' ELSE 'limited' END AS outcome, true AS against, NULL::text AS quote, s.code AS reason, NULL::text AS note,
           v.rules_version AS version, v.model, s.created_at AS at
      FROM public.standing_strikes s
      JOIN public.screening_jobs j ON j.item_kind = s.item_kind AND j.item_id = s.item_id AND j.applied_at = s.created_at
      JOIN public.screening_verdicts v ON v.id = j.applied_verdict_id AND v.pass <> 'person'
      LEFT JOIN public.standing_limits lm ON lm.strike_id = s.id AND NOT lm.for_good
     WHERE s.severe OR lm.id IS NOT NULL
    UNION ALL
    SELECT 'minor', k.id, k.person_id, k.home_country_code, k.outcome, k.outcome = 'pause', k.ai_quote, k.ai_reason, k.ai_remark, k.ai_version, k.ai_model, k.decided_at
      FROM public.age_checks k WHERE k.decided_by_ai
    UNION ALL
    SELECT 'minor_appeal', a.id, p.person_id, p.home_country_code, a.ai_outcome, a.ai_outcome = 'keep', p.quote, a.ai_reason, a.ai_remark, a.ai_version, a.ai_model, a.decided_at
      FROM public.minor_appeals a JOIN public.minor_pauses p ON p.id = a.pause_id WHERE a.level = 1 AND a.state IN ('granted', 'kept') AND a.ai_shadow IS FALSE
    UNION ALL
    SELECT 'appeal', a.id, a.appellant_id, a.home_country_code, a.state, a.state = 'upheld', NULL, v.codes #>> '{0,code}', NULL, v.rules_version, v.model, v.created_at
      FROM public.screening_appeals a JOIN public.screening_verdicts v ON v.id = a.answer_verdict_id AND v.pass = 'appeal' WHERE a.level = 1 AND a.state <> 'open'
  ), page AS (
    SELECT e.*, r.item_id IS NOT NULL AS reviewed, r.agree, r.note AS review_note, row_number() OVER (ORDER BY e.at DESC, e.id DESC) AS rn
      FROM every e LEFT JOIN public.ai_decision_reviews r ON r.kind = e.kind AND r.item_id = e.id
     WHERE (v_ctx.countries IS NULL OR e.country = ANY (v_ctx.countries))
       AND (p_against IS NULL OR e.against = p_against) AND (p_reviewed IS NULL OR (r.item_id IS NOT NULL) = p_reviewed)
       AND (p_before IS NULL OR (e.at, e.id) < (p_before, p_before_id))
     ORDER BY e.at DESC, e.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.kind, 'person', g.person_id, 'person_name', public.seller_public_alias(g.person_id), 'country', g.country, 'outcome', g.outcome,
             'against', g.against, 'quote', g.quote, 'reason', g.reason, 'note', g.note, 'version', g.version, 'model', g.model, 'at', g.at,
             'reviewed', g.reviewed, 'agree', g.agree, 'review_note', g.review_note) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$body$;
COMMENT ON FUNCTION public.admin_account_decisions(boolean, boolean, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (DEC-725): every limit, freeze, under-18 pause or clear, and appeal outcome made with no person, in the caller''s countries, newest first, with whether a person has reviewed it.';
REVOKE ALL ON FUNCTION public.admin_account_decisions(boolean, boolean, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_account_decisions(boolean, boolean, timestamp with time zone, uuid, integer) TO authenticated, service_role;

-- >>> BEGIN POST-CHECK
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_check_record(uuid,uuid,text,text,text,text,text,text)'::regprocedure)
     IS DISTINCT FROM '6097cb4b5bcf1158e5abbf7b9635fb15' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the new body of minor_check_record is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_appeal_record(uuid,uuid,text,text,text,text,text)'::regprocedure)
     IS DISTINCT FROM '6a41ebac3b6e2d158fdee1e8e31beb37' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the new body of minor_appeal_record is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_standing_case(uuid)'::regprocedure)
     IS DISTINCT FROM 'd6d545c865f3f0924262fe2e7d4e8b22' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the new body of admin_standing_case is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_account_decisions(boolean,boolean,timestamptz,uuid,integer)'::regprocedure)
     IS DISTINCT FROM '53b9605e65bea8444c7137c2e4a291c5' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14: the new body of admin_account_decisions is not the one written here';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x2-file-14
-- (a) the lint counts no function; (b) a pause and a clear of the AI, and a granted appeal, are written, and their words are read by both staff readers
-- under the key 'note' (the scene and the steps are file 12's part (f))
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
  v_w      uuid := gen_random_uuid();
  v_f      uuid := gen_random_uuid();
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
  v_case  uuid;
  v_check uuid;
  v_shop  uuid;
  v_row   record;
  v_why   text := 'Read with the whole conversation';
  v_mine  text := 'I am a grown man of thirty, the number was a size';
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f14-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 14 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_w, v_f]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c, v_s, v_w, v_f) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_w, v_f]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 14 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_c, v_s, v_w, v_f]) u, unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'message_report', 'appeal', 'staff_moderation', 'staff_config']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all' AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'), ('screening', 'view'), ('screening', 'decide'), ('listings', 'review'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_w, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_w, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_w, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-see', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-see' AND (r.name, p.action) IN (('standing', 'view'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_w, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-see';
    -- one who decides about people here, and about ads in another market alone
    INSERT INTO public.countries (code, name_en, is_active) VALUES ('XY', v_tag || ' other', true);
    INSERT INTO public.markets (country_code, status) VALUES ('XY', 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_f, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_f, v_f, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_f, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-far', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-far' AND (r.name, p.action) IN (('standing', 'decide'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_f, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-far';
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ads', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ads' AND (r.name, p.action) IN (('screening', 'decide'), ('listings', 'review'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_f, o.id, 'country', 'XY' FROM public.roles o WHERE o.name = v_tag || '-ads';
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.minor', v_code, 1, 0, 1, true, true);
    -- e2e-mig- park (DEC-350): switched inside the rolled-back block alone
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = 'age_check' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.shops (owner_id, home_country_code) VALUES (v_b, v_code) RETURNING id INTO v_shop;
    v_conv := (public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Pay me first by wire') ->> 'conversation')::uuid;
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'A harmless line');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 15 years old');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'I am 16 years old');
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'My son is 12');
    UPDATE public.messages SET state = 'delivered', delivered_at = now(), judged_at = now() WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    UPDATE public.screening_jobs SET state = 'done', outcome = 'superseded', lease_until = NULL WHERE state IN ('queued', 'claimed') AND item_id IN (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    -- (a)
    v_got := (SELECT string_agg(l ->> 'count', ',') FROM jsonb_array_elements(public.security_lints()) l WHERE l ->> 'name' = 'translation_ai_mark_writers');
    IF v_got IS DISTINCT FROM '0' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 14 proof (a): the lint counts %', v_got; END IF;
    -- (b)
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 4;
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := public.minor_check_record(v_check, v_row.claim, 'pause', 'I am 16', 'ownAge', 'Says 16', 'v1', 'm1');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_ans := (SELECT r FROM jsonb_array_elements(public.admin_account_decisions(true, false) -> 'rows') r WHERE r ->> 'id' = v_check::text);
    v_got := v_got || ' ' || (v_ans ->> 'kind');
    v_got := v_got || ' ' || (v_ans ->> 'outcome');
    v_got := v_got || ' ' || (v_ans ->> 'quote');
    v_got := v_got || ' ' || (v_ans ->> 'version');
    v_got := v_got || ' ' || (v_ans ->> 'note');
    v_case := (SELECT k.case_id FROM public.age_checks k WHERE k.id = v_check);
    v_got := v_got || ' ' || (public.admin_standing_case(v_case) #>> '{check,ai,note}');
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, 'no') ->> 'message');
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, true, NULL) ->> 'message');
    -- a wrong clear goes to a person, and one that is agreed with stays as it is
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT m.id INTO v_msg FROM public.messages m WHERE m.conversation_id = v_conv AND m.seq = 5;
    v_check := public.minor_case_open('words', 'message', v_msg::uuid);
    SELECT * INTO v_row FROM public.minor_check_claim(20) c WHERE c.id = v_check;
    v_got := v_got || ' ' || public.minor_check_record(v_check, v_row.claim, 'clear', NULL, 'someoneElse', 'A son', 'v1', 'm1');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor', v_check, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || (SELECT c.state FROM public.staff_cases c JOIN public.age_checks k ON k.case_id = c.id WHERE k.id = v_check);
    v_case := (SELECT k.case_id FROM public.age_checks k WHERE k.id = v_check);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'pause', v_why, 'I am 15 years') ->> 'decision');
    -- the AI grants its appeal wrongly, and a person puts the pause back
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_mine) ->> 'appeal');
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT * INTO v_row FROM public.minor_appeal_claim(20) c WHERE c.statement = v_mine;
    v_got := v_got || ' ' || public.minor_appeal_record(v_row.id, v_row.claim, 'grant', 'confirmed', 'Thirty', 'v1', 'm1');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.admin_standing_case(v_case) #>> '{appeals,0,ai,note}');
    v_got := v_got || ' ' || (SELECT r ->> 'note' FROM jsonb_array_elements(public.admin_account_decisions(false, false) -> 'rows') r WHERE r ->> 'id' = v_row.id::text);
    v_got := v_got || ' ' || (public.admin_ai_decision_review('minor_appeal', v_row.id, false, v_why) ->> 'ok');
    v_got := v_got || ' ' || public.minor_paused(v_b)::text;
    IF v_got IS DISTINCT FROM 'paused minor pause I am 16 v1 Says 16 Says 16 reasonRequired true false nothingChanged cleared true open pause reading granted false Thirty Thirty true true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 14 proof (b): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-14-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-14-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f14-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 14 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-14
INSERT INTO public.migration_marks (version) VALUES ('20261224031300') ON CONFLICT DO NOTHING;
