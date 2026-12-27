-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 6 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 7, THE ERASURE OF CONVERSATIONS (DEC-689): once a day, oldest first, never a held one; a block outlives its
--   conversation. Contract 9: cases_prune, case_mail_claim and desk_assist_claim gain a core with a list of ids; cases_prune asks the hold.
-- Chained after the mark 20261227130400; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130400') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the mark 20261227130400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130500') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the mark 20261227130500 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.cases_prune()'::regprocedure)
     IS DISTINCT FROM '96b8bd5a158db66a1a028073b3173458' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the live cases_prune is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_mail_claim(integer)'::regprocedure)
     IS DISTINCT FROM '2c5a753501795603c44307d92bdd908d' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the live case_mail_claim is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_assist_claim(integer)'::regprocedure)
     IS DISTINCT FROM 'fca0d64f292563da9ec8c99c2f175726' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the live desk_assist_claim is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_conversation_unblock(uuid, text)'::regprocedure)
     IS DISTINCT FROM '2a1570b538e967c644aabe19524bd0c1' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the live admin_conversation_unblock is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_conversations(uuid, text, timestamptz, uuid, integer)'::regprocedure)
     IS DISTINCT FROM 'e509e231267e8e5615f256c924a5fa29' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6: the live admin_conversations is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a block between two people outlives the conversation it was made in
ALTER TABLE public.conversation_blocks
  DROP CONSTRAINT conversation_blocks_conversation_id_fkey,
  ALTER COLUMN conversation_id DROP NOT NULL,
  ADD CONSTRAINT conversation_blocks_conversation_id_fkey FOREIGN KEY (conversation_id) REFERENCES public.conversations (id) ON DELETE SET NULL;
-- the block is still seen beside a later conversation of the same two people, and staff can still lift it
CREATE OR REPLACE FUNCTION public.admin_conversations(p_person uuid DEFAULT NULL, p_listing text DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                           p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx     public.door_ctx;
  v_listing uuid;
  v_out     jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'conversations', 'view', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_listing IS NOT NULL THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing;
    IF NOT FOUND THEN RETURN jsonb_build_object('rows', '[]'::jsonb, 'more', false, 'blocks', '[]'::jsonb); END IF;
  END IF;
  WITH page AS (
    SELECT c.*, coalesce(c.last_message_at, c.created_at) AS at,
           row_number() OVER (ORDER BY coalesce(c.last_message_at, c.created_at) DESC, c.id DESC) AS rn
      FROM public.conversations c
     WHERE (v_ctx.countries IS NULL OR c.country_code = ANY (v_ctx.countries))
       AND (v_listing IS NULL OR c.listing_id = v_listing)
       -- a person's: on either side, or as a member of the seller's shop
       AND (p_person IS NULL OR EXISTS (SELECT 1 FROM public.conversation_parties p WHERE p.conversation_id = c.id AND p.user_id = p_person))
       AND (p_before IS NULL OR (coalesce(c.last_message_at, c.created_at), c.id) < (p_before, p_before_id))
     ORDER BY coalesce(c.last_message_at, c.created_at) DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'buyer', g.buyer_id, 'buyer_name', public.seller_public_alias(g.buyer_id),
             'seller', g.seller_id, 'seller_name', public.seller_public_alias(g.seller_id),
             'listing', l.public_id, 'title', l.title, 'country', g.country_code, 'at', g.created_at, 'last_message_at', g.last_message_at,
             'messages', (SELECT count(*) FROM public.messages m WHERE m.conversation_id = g.id),
             'hidden', (SELECT count(*) FROM public.messages m WHERE m.conversation_id = g.id AND m.state = 'hidden'),
             'ended', EXISTS (SELECT 1 FROM public.conversation_parties e WHERE e.conversation_id = g.id AND e.ended_at IS NOT NULL),
             'block', (SELECT b.id FROM public.conversation_blocks b WHERE b.lifted_at IS NULL
                          AND (b.conversation_id = g.id OR (b.conversation_id IS NULL AND (b.blocker_id, b.blocked_id) IN ((g.buyer_id, g.seller_id), (g.seller_id, g.buyer_id))))
                        ORDER BY b.created_at LIMIT 1)) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g JOIN public.listings l ON l.id = g.listing_id;
  -- cursor-stage3-x3 (contract 7): a person's standing blocks whose conversation was erased, which no row above may hold
  RETURN v_out || jsonb_build_object('blocks', coalesce((
    SELECT jsonb_agg(jsonb_build_object('id', b.id, 'blocker', b.blocker_id, 'blocker_name', public.seller_public_alias(b.blocker_id),
                                        'blocked', b.blocked_id, 'blocked_name', public.seller_public_alias(b.blocked_id), 'country', b.home_country_code, 'at', b.created_at)
                     ORDER BY b.created_at, b.id)
      FROM public.conversation_blocks b
     WHERE p_person IS NOT NULL AND p_person IN (b.blocker_id, b.blocked_id) AND b.conversation_id IS NULL AND b.lifted_at IS NULL
       AND (v_ctx.countries IS NULL OR b.home_country_code = ANY (v_ctx.countries))), '[]'::jsonb));
END
$list$;
CREATE OR REPLACE FUNCTION public.admin_conversation_unblock(p_block uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $unblock$
DECLARE
  v_ctx    public.door_ctx;
  v_block  uuid;
  v_place  character(2);
  v_own    uuid[];
BEGIN
  -- cursor-stage3-x3 (contract 7): a block whose conversation was erased keeps its own country
  SELECT b.id, coalesce(c.country_code, b.home_country_code), ARRAY[b.blocker_id, b.blocked_id, c.seller_id] INTO v_block, v_place, v_own
    FROM public.conversation_blocks b LEFT JOIN public.conversations c ON c.id = b.conversation_id WHERE b.id = p_block;
  v_ctx := public.door_context('staff', 'conversations', 'act', 'staff_moderation', v_place, 'match');
  IF v_block IS NULL THEN PERFORM public.door_refuse('badValue', 'block'); END IF;
  -- nobody decides about themselves, on either side of the block
  IF v_ctx.uid = ANY (v_own) THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  -- conversation_unblock_staff writes the audit row, with the reason
  IF public.conversation_unblock_staff(v_block, public.staff_reason(p_reason)) <> 'lifted' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  RETURN jsonb_build_object('ok', true, 'blocked', false);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_conversation_unblock', 'staff_moderation', SQLERRM);
END
$unblock$;

-- ------------------------------------------------------------ 2. the erasure
CREATE INDEX conversations_age_idx ON public.conversations ((coalesce(last_message_at, created_at)), id);
CREATE FUNCTION public.conversations_erase_core(p_only uuid[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $erase$
DECLARE
  v_batch  constant integer := 500;
  v_before timestamptz;
  v_id     uuid;
  v_looked integer := 0;
  v_erased integer := 0;
  v_held   integer := 0;
BEGIN
  -- one legal fact for every market (DEC-689): the months after a conversation's last message
  SELECT now() - make_interval(months => s.message_keep_months) INTO STRICT v_before FROM public.legal_settings s;
  PERFORM public.record_hold_turn();
  FOR v_id IN
    SELECT c.id FROM public.conversations c
     WHERE coalesce(c.last_message_at, c.created_at) < v_before AND (p_only IS NULL OR c.id = ANY (p_only))
     ORDER BY coalesce(c.last_message_at, c.created_at), c.id
  LOOP
    EXIT WHEN v_erased >= v_batch;
    v_looked := v_looked + 1;
    IF public.record_held('conversation', v_id) THEN
      v_held := v_held + 1;
      CONTINUE;
    END IF;
    -- someone writes in it this moment: the next run reads it again
    PERFORM 1 FROM public.conversations c WHERE c.id = v_id AND coalesce(c.last_message_at, c.created_at) < v_before FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    -- a report that came before the row was locked is seen now
    IF public.record_held('conversation', v_id) THEN
      v_held := v_held + 1;
      CONTINUE;
    END IF;
    -- a check of an age keeps its outcome and loses the words it quoted
    UPDATE public.minor_pauses p SET quote = '[erased]' FROM public.age_checks a JOIN public.messages m ON m.id = a.item_id
     WHERE a.item_kind = 'message' AND m.conversation_id = v_id AND p.check_id = a.id;
    UPDATE public.age_checks a SET ai_quote = NULL, ai_remark = NULL FROM public.messages m
     WHERE a.item_kind = 'message' AND a.item_id = m.id AND m.conversation_id = v_id AND (a.ai_quote IS NOT NULL OR a.ai_remark IS NOT NULL);
    -- its messages with their verdicts and appeals, its people's marks and its reports go with it; a block, a strike and a staff reading's log row stay
    DELETE FROM public.conversations c WHERE c.id = v_id;
    v_erased := v_erased + 1;
  END LOOP;
  RETURN jsonb_build_object('looked', v_looked, 'erased', v_erased, 'held', v_held);
END
$erase$;
COMMENT ON FUNCTION public.conversations_erase_core(uuid[]) IS
  'cursor-stage3-x3 (contract 7, DEC-689): THE ONE ERASER of a conversation: those whose last message is older than legal_settings.message_keep_months and that record_held lets go, oldest first, at most 500 a run. With a list of ids, those alone. Answers what it looked at, erased and left held.';
REVOKE ALL ON FUNCTION public.conversations_erase_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.conversations_erase_core(uuid[]) TO service_role;

CREATE FUNCTION public.conversations_erase()
RETURNS jsonb
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $erase$
  SELECT public.conversations_erase_core(NULL)
$erase$;
COMMENT ON FUNCTION public.conversations_erase() IS
  'cursor-stage3-x3 (contract 7): the daily job''s core; its run''s row in job_runs keeps the three counts.';
REVOKE ALL ON FUNCTION public.conversations_erase() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.conversations_erase() TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('conversations-erase', 'sql', 'conversations_erase', 86400);
DO $cron$ BEGIN PERFORM cron.schedule('conversations-erase', '37 3 * * *', 'SELECT public.job_run(''conversations-erase'')'); END $cron$;

-- ------------------------------------------------------------ 3. contract 9: what works by a time or a limit takes a list of ids too
CREATE FUNCTION public.cases_prune_core(p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $prune$
DECLARE
  v_count integer;
BEGIN
  PERFORM public.record_hold_turn();
  DELETE FROM public.staff_cases c
   USING public.staff_case_kinds k
   WHERE k.kind = c.kind AND c.state = 'closed'
     AND c.closed_at < now() - make_interval(days => public.screening_dial(k.keep_dial, c.home_country_code)::integer)
     AND (p_only IS NULL OR c.id = ANY (p_only))
     -- cursor-stage3-x3 (contract 6): a held case stays
     AND NOT public.record_held('case', c.id);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END
$prune$;
COMMENT ON FUNCTION public.cases_prune_core(uuid[]) IS
  'cursor-stage3-x3 (contract 9): cases_prune''s work; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.cases_prune_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cases_prune_core(uuid[]) TO service_role;

CREATE OR REPLACE FUNCTION public.cases_prune()
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $prune$
BEGIN
  -- cursor-stage3-x3 (contract 9): the core with no list of ids is the whole queue
  RETURN public.cases_prune_core(NULL);
END
$prune$;
REVOKE ALL ON FUNCTION public.cases_prune() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cases_prune() TO service_role;

CREATE FUNCTION public.case_mail_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (letter uuid, email text, subject text, body text, language text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- a claim whose three tries ran out without a word is failed, for staff to see
  UPDATE public.staff_case_mails m SET state = 'failed', lease_until = NULL WHERE m.state = 'claimed' AND m.lease_until < now() AND m.tries >= 3
     AND (p_only IS NULL OR m.letter_id = ANY (p_only));
  RETURN QUERY
  WITH due AS (
    SELECT m.letter_id FROM public.staff_case_mails m
     WHERE (m.state = 'queued' OR (m.state = 'claimed' AND m.lease_until < now())) AND (p_only IS NULL OR m.letter_id = ANY (p_only))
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
COMMENT ON FUNCTION public.case_mail_claim_core(integer, uuid[]) IS
  'cursor-stage3-x3 (contract 9): case_mail_claim''s work; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.case_mail_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_mail_claim_core(integer, uuid[]) TO service_role;

CREATE OR REPLACE FUNCTION public.case_mail_claim(p_limit integer)
RETURNS TABLE (letter uuid, email text, subject text, body text, language text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- cursor-stage3-x3 (contract 9): the core with no list of ids is the whole queue
  RETURN QUERY SELECT * FROM public.case_mail_claim_core(p_limit, NULL);
END
$claim$;
REVOKE ALL ON FUNCTION public.case_mail_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_mail_claim(integer) TO service_role;

CREATE FUNCTION public.desk_assist_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (id uuid, claim uuid, kind text, subject text, body text, may_answer boolean, kinds text[])
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- switched off, nothing is claimed: a case waits for a person, and none is used up
  IF NOT EXISTS (SELECT 1 FROM public.ai_features f WHERE f.feature = 'desk_assistant' AND f.enabled) THEN
    RETURN;
  END IF;
  UPDATE public.staff_cases c SET assist_state = 'left', assist_claim = NULL, assist_lease = NULL
   WHERE c.assist_state = 'claimed' AND c.assist_lease < now() AND c.assist_tries >= 3
     AND (p_only IS NULL OR c.id = ANY (p_only));
  RETURN QUERY
  WITH due AS (
    SELECT c.id FROM public.staff_cases c
     WHERE c.state = 'new' AND c.subject IS NOT NULL AND (c.assist_state IS NULL OR (c.assist_state = 'claimed' AND c.assist_lease < now()))
       -- a typed address that has not confirmed costs no call
       AND (c.person_id IS NOT NULL OR EXISTS (SELECT 1 FROM public.staff_case_addresses a WHERE a.case_id = c.id AND a.confirmed_at IS NOT NULL))
       AND (p_only IS NULL OR c.id = ANY (p_only))
     ORDER BY c.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.staff_cases c
       SET assist_state = 'claimed', assist_tries = c.assist_tries + 1, assist_claim = gen_random_uuid(), assist_seq = c.last_seq, assist_lease = now() + interval '3 minutes'
      FROM due WHERE c.id = due.id RETURNING c.*)
  SELECT t.id, t.assist_claim, t.kind, t.subject,
         (SELECT l.body FROM public.staff_case_letters l WHERE l.case_id = t.id AND l.author = 'person' ORDER BY l.seq DESC LIMIT 1),
         t.kind = 'help' AND t.person_id IS NOT NULL,
         -- the kinds it may name: the support desk's, for a person's case there; a place request keeps its facts and its kind
         CASE WHEN t.desk = 'support' AND t.person_id IS NOT NULL AND t.facts IS NULL
              THEN ARRAY(SELECT k.kind FROM public.staff_case_kinds k WHERE k.desk = 'support' AND k.kind <> 'place' ORDER BY k.sort)
              ELSE ARRAY[t.kind] END
    FROM taken t;
END
$claim$;
COMMENT ON FUNCTION public.desk_assist_claim_core(integer, uuid[]) IS
  'cursor-stage3-x3 (contract 9): desk_assist_claim''s work; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.desk_assist_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_assist_claim_core(integer, uuid[]) TO service_role;

CREATE OR REPLACE FUNCTION public.desk_assist_claim(p_limit integer)
RETURNS TABLE (id uuid, claim uuid, kind text, subject text, body text, may_answer boolean, kinds text[])
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  -- cursor-stage3-x3 (contract 9): the core with no list of ids is the whole queue
  RETURN QUERY SELECT * FROM public.desk_assist_claim_core(p_limit, NULL);
END
$claim$;
REVOKE ALL ON FUNCTION public.desk_assist_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_assist_claim(integer) TO service_role;


-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.admin_conversation_unblock(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversation_unblock(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_conversations(uuid, text, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_conversations(uuid, text, timestamptz, uuid, integer) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-6
-- (a) six conversations: one past the months, one a day short, one of each kind of hold; what stays after an erasure and what goes;
-- (b) a closed case past its days, held and let go; (c) a claim with a list touches those rows alone; (d) the block that stayed, lifted
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_s      uuid := gen_random_uuid();
  v_b1     uuid := gen_random_uuid();
  v_b2     uuid := gen_random_uuid();
  v_b3     uuid := gen_random_uuid();
  v_b4     uuid := gen_random_uuid();
  v_b5     uuid := gen_random_uuid();
  v_b6     uuid := gen_random_uuid();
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
  v_old    timestamptz;
  v_c      uuid[];
  v_id     uuid;
  v_who    uuid[] := NULL;
  v_n      integer;
  v_m      uuid;
  v_case   uuid;
  v_case2  uuid;
  v_check  uuid;
  v_block  uuid;
  v_open   uuid;
  v_strike uuid;
  v_letter uuid;
  v_other  uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_s, v_b1, v_b2, v_b3, v_b4, v_b5, v_b6]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_s, v_b1, v_b2, v_b3, v_b4, v_b5, v_b6) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_s, v_b1, v_b2, v_b3, v_b4, v_b5, v_b6]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_s, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_s, v_b1, v_b2, v_b3, v_b4, v_b5, v_b6]) u, unnest(ARRAY['staff_moderation']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_s AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    v_old := now() - make_interval(months => (SELECT s.message_keep_months FROM public.legal_settings s));
    v_who := ARRAY[v_b1, v_b2, v_b3, v_b4, v_b5, v_b6];
    FOR v_n IN 1..6 LOOP
      INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at)
      VALUES (v_ad, v_who[v_n], v_s, v_code, v_old + CASE WHEN v_n = 2 THEN interval '1 day' ELSE interval '-1 day' END) RETURNING id INTO v_id;
      v_c := v_c || v_id;
      INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code) VALUES (v_id, v_who[v_n], 'buyer', v_code), (v_id, v_s, 'seller', v_code);
      INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code, state, delivered_at)
      VALUES (v_id, 1, v_who[v_n], 'e2e scratch words', gen_random_uuid(), v_code, 'delivered', v_old);
    END LOOP;
    -- (a)
    SELECT m.id INTO v_m FROM public.messages m WHERE m.conversation_id = v_c[1];
    INSERT INTO public.conversation_blocks (conversation_id, blocker_id, blocked_id, home_country_code) VALUES (v_c[1], v_s, v_b1, v_code) RETURNING id INTO v_block;
    INSERT INTO public.conversation_openings (conversation_id, reason, home_country_code) VALUES (v_c[1], 'an e2e reading of it', v_code) RETURNING id INTO v_open;
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code) VALUES (v_b1, 'messaging', 'message', v_m, 'e2e_code', false, 1, v_code) RETURNING id INTO v_strike;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code, ai_quote) VALUES ('words', v_b1, 'message', v_m, repeat('a', 64), v_code, 'e2e scratch words') RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code) VALUES (v_b1, v_check, 'e2e scratch words', true, v_code);
    INSERT INTO public.staff_cases (kind, reason, person_id, reporter_id, conversation_id, state, outcome, closed_at, home_country_code)
    VALUES ('report', 'scam', v_s, v_b1, v_c[1], 'closed', 'cleared', now() - interval '3 years' - interval '1 day', v_code) RETURNING id INTO v_case;
    INSERT INTO public.record_holds (kind, item_id, reason) VALUES ('conversation', v_c[3], 'an order of an e2e court'), ('person', v_b4, 'an order of an e2e court');
    INSERT INTO public.staff_cases (kind, reason, person_id, reporter_id, conversation_id, state, home_country_code) VALUES ('report', 'scam', v_s, v_b5, v_c[5], 'open', v_code);
    INSERT INTO public.staff_cases (kind, reason, person_id, reporter_id, conversation_id, state, outcome, closed_at, home_country_code)
    VALUES ('report', 'scam', v_s, v_b6, v_c[6], 'closed', 'cleared', now() - interval '3 years' + interval '1 day', v_code);
    v_got := (public.conversations_erase_core(v_c))::text;
    v_got := v_got || ' ' || (SELECT string_agg(array_position(v_c, c.id)::text, ',' ORDER BY array_position(v_c, c.id)) FROM public.conversations c WHERE c.id = ANY (v_c));
    v_got := v_got || ' ' || (SELECT count(*) FROM public.messages m WHERE m.id = v_m);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.conversation_parties p WHERE p.conversation_id = v_c[1]);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_cases c WHERE c.id = v_case);
    v_got := v_got || ' ' || (SELECT (b.conversation_id IS NULL)::text FROM public.conversation_blocks b WHERE b.id = v_block AND b.blocker_id = v_s AND b.blocked_id = v_b1 AND b.lifted_at IS NULL);
    v_got := v_got || ' ' || (SELECT (o.conversation_id = v_c[1])::text FROM public.conversation_openings o WHERE o.id = v_open);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.standing_strikes s WHERE s.id = v_strike);
    v_got := v_got || ' ' || (SELECT (a.ai_quote IS NULL)::text || ',' || p.quote FROM public.age_checks a JOIN public.minor_pauses p ON p.check_id = a.id WHERE a.id = v_check);
    v_got := v_got || ' ' || (public.conversations_erase_core(v_c))::text;
    IF v_got IS DISTINCT FROM '{"held": 4, "erased": 1, "looked": 5} 2,3,4,5,6 0 0 0 true true 1 true,[erased] {"held": 4, "erased": 0, "looked": 4}' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof (a): the erasure left %', v_got;
    END IF;
    -- (b)
    INSERT INTO public.staff_cases (kind, subject, person_id, state, closed_at, home_country_code) VALUES ('help', 'e2e scratch', v_b2, 'closed', now() - interval '30 years', v_code) RETURNING id INTO v_case;
    INSERT INTO public.staff_cases (kind, subject, person_id, state, closed_at, home_country_code) VALUES ('help', 'e2e scratch', v_b4, 'closed', now() - interval '30 years', v_code) RETURNING id INTO v_case2;
    v_got := (public.cases_prune_core(ARRAY[v_case2]))::text;
    v_got := v_got || ' ' || (public.cases_prune_core(ARRAY[v_case, v_case2]))::text;
    UPDATE public.record_holds SET released_at = now(), release_reason = 'the e2e order ended' WHERE item_id = v_b4;
    v_got := v_got || ' ' || (public.cases_prune_core(ARRAY[v_case, v_case2]))::text;
    -- a closed report past its own days stays while it keeps its conversation, and goes past the years
    v_got := v_got || ' ' || (public.screening_dial('case_retention_days', v_code) < 3 * 365 - 1)::text;
    v_got := v_got || ' ' || (public.cases_prune_core(ARRAY(SELECT c.id FROM public.staff_cases c WHERE c.conversation_id = v_c[6])))::text;
    UPDATE public.staff_cases SET closed_at = now() - interval '3 years' - interval '1 day' WHERE conversation_id = v_c[6];
    v_got := v_got || ' ' || (public.cases_prune_core(ARRAY(SELECT c.id FROM public.staff_cases c WHERE c.conversation_id = v_c[6])))::text;
    IF v_got IS DISTINCT FROM '0 1 1 true 0 1' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof (b): the closed cases answered %', v_got; END IF;
    -- (c)
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e scratch', v_b2, 'answered', v_code) RETURNING id INTO v_case;
    INSERT INTO public.staff_case_addresses (case_id, email, confirmed_at, home_country_code) VALUES (v_case, v_tag || '@example.invalid', now(), v_code);
    INSERT INTO public.staff_case_letters (case_id, seq, author, body, client_id, home_country_code) VALUES (v_case, 1, 'staff', 'e2e one', gen_random_uuid(), v_code) RETURNING id INTO v_letter;
    INSERT INTO public.staff_case_letters (case_id, seq, author, body, client_id, home_country_code) VALUES (v_case, 2, 'staff', 'e2e two', gen_random_uuid(), v_code) RETURNING id INTO v_other;
    INSERT INTO public.staff_case_mails (letter_id, home_country_code) VALUES (v_letter, v_code), (v_other, v_code);
    v_got := (SELECT string_agg(k.body, ',') FROM public.case_mail_claim_core(5, ARRAY[v_letter]) k);
    v_got := v_got || ' ' || (SELECT string_agg(m.state, ',' ORDER BY l.seq) FROM public.staff_case_mails m JOIN public.staff_case_letters l ON l.id = m.letter_id WHERE l.case_id = v_case);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_assist_claim_core(5, ARRAY[v_case]));
    IF v_got IS DISTINCT FROM 'e2e one claimed,queued 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof (c): the claims took %', v_got; END IF;
    -- (d) the block of an erased conversation is listed by its person, lifted once, and gone from the list
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_b6, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_b6, v_b6, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_b6, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-conv', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-conv' AND (r.name, p.action) IN (('conversations', 'view'), ('conversations', 'act'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_b6, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-conv';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b6::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b6::text)::text, true);
    v_got := (SELECT string_agg((b ->> 'id' = v_block::text)::text || ':' || (b ->> 'blocked' = v_b1::text)::text, ',') FROM jsonb_array_elements(public.admin_conversations(v_b1) -> 'blocks') b);
    v_got := v_got || ' ' || (public.admin_conversation_unblock(v_block, 'an e2e reason to lift it') ->> 'ok');
    v_got := v_got || ' ' || jsonb_array_length(public.admin_conversations(v_b1) -> 'blocks');
    v_got := v_got || ' ' || jsonb_array_length(public.admin_conversations() -> 'blocks');
    IF v_got IS DISTINCT FROM 'true:true true 0 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof (d): the block answered %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'cursor-stage3-x3-file-6-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-6-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f6-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.record_holds h WHERE h.reason = 'an order of an e2e court') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 6 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-6
INSERT INTO public.migration_marks (version) VALUES ('20261227130500') ON CONFLICT DO NOTHING;
