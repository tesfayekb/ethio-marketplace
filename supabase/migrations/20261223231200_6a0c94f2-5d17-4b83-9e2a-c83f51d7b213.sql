-- e2e-areas: messages
-- cursor-stage3-x2 file 13 (docs/governance/briefs/cursor-stage3-x2-ruling-1.md, points 4 and 5):
--   EVERY MARKET (DEC-726, INC-1728): a limit that can have a market's own row is read for the case's or the shop's country,
--   never the site's row alone; and the word check's phrases for an age said with its unit (INC-1729).
-- Chained after the mark 20261224031100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. case_due changes its argument list, so it is dropped and made again with its grants restated.
-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224031100') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the mark 20261224031100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224031200') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: a mark at or past 20261224031200 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_due(text,timestamptz)'::regprocedure)
     IS DISTINCT FROM '123064665be4f61b93e82f120dc66e06' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live case_due is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.staff_case_born()'::regprocedure)
     IS DISTINCT FROM 'e25fe3ef442cc024233715aa78f394e6' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live staff_case_born is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_move(uuid,text,uuid,text,text)'::regprocedure)
     IS DISTINCT FROM '15536d860ee738036ea5ad6cc42ac4b2' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live case_move is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_reply(uuid,text,uuid)'::regprocedure)
     IS DISTINCT FROM 'bd63699a1c64797fd685fb81aa2107cf' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live case_reply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_contact_open(uuid,text,text,text,text,text,uuid)'::regprocedure)
     IS DISTINCT FROM '80c877f972acfed960c4024071f7999c' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live case_contact_open is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.cases_prune()'::regprocedure)
     IS DISTINCT FROM '9a27ddc883f31612560abd8b340e4864' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live cases_prune is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.join_code_make()'::regprocedure)
     IS DISTINCT FROM '0cc1d24637bca097f9cb11ba32dee3a9' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live join_code_make is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.shop_member_add(uuid,text,text)'::regprocedure)
     IS DISTINCT FROM 'c10702347859c2d73e074c7c649f7416' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the live shop_member_add is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. each limit in its country
DROP FUNCTION public.case_due(text, timestamptz);
CREATE FUNCTION public.case_due(p_kind text, p_at timestamptz, p_country character)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $due$
  -- the market's own row, else the site's (DEC-726): a case with no country reads the site's
  SELECT p_at + make_interval(days => public.screening_dial(k.due_dial, p_country)::integer)
    FROM public.staff_case_kinds k WHERE k.kind = p_kind
$due$;
COMMENT ON FUNCTION public.case_due(text, timestamp with time zone, character) IS
  'cursor-stage3-x2: when a case of this kind is due, by its kind''s dial in the case''s country.';
REVOKE ALL ON FUNCTION public.case_due(text, timestamp with time zone, character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_due(text, timestamp with time zone, character) TO service_role;

CREATE OR REPLACE FUNCTION public.staff_case_born()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $born$
BEGIN
  SELECT k.desk INTO NEW.desk FROM public.staff_case_kinds k WHERE k.kind = NEW.kind;
  NEW.due_at := coalesce(NEW.due_at, public.case_due(NEW.kind, NEW.created_at, NEW.home_country_code));
  RETURN NEW;
END
$born$;
REVOKE ALL ON FUNCTION public.staff_case_born() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.case_move(p_case uuid, p_state text, p_owner uuid, p_act text, p_note text DEFAULT NULL)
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
         due_at = CASE WHEN p_state IN ('new', 'assigned') AND v_old.state IN ('waiting', 'answered', 'closed') THEN public.case_due(c.kind, now(), c.home_country_code) ELSE c.due_at END,
         closed_at = CASE WHEN p_state = 'closed' THEN now() END,
         closed_by = CASE WHEN p_state = 'closed' THEN auth.uid() END,
         closed_note = CASE WHEN p_state = 'closed' THEN p_note END
   WHERE c.id = p_case;
  PERFORM public.log_audit(p_act, 'staff_cases', p_case::text, jsonb_strip_nulls(jsonb_build_object(
    'old', jsonb_build_object('state', v_old.state, 'owner', v_old.owner_id),
    'new', jsonb_build_object('state', p_state, 'owner', p_owner))));
END
$move$;
REVOKE ALL ON FUNCTION public.case_move(uuid, text, uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_move(uuid, text, uuid, text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.case_reply(p_case uuid, p_text text, p_client uuid)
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
  IF v_case.state = 'closed' AND v_case.closed_at < now() - make_interval(days => public.screening_dial('case_reopen_days', v_case.home_country_code)::integer)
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
REVOKE ALL ON FUNCTION public.case_reply(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_reply(uuid, text, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.case_contact_open(p_person uuid, p_email text, p_subject text, p_text text, p_language text, p_token_hash text, p_client uuid)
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
  -- a signed-out person's case has no country: the site's row
  v_hours := public.screening_dial('contact_confirm_hours', NULL)::integer;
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
REVOKE ALL ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.case_contact_open(uuid, text, text, text, text, text, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.cases_prune()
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
   USING public.staff_case_kinds k
   WHERE k.kind = c.kind AND c.state = 'closed'
     AND c.closed_at < now() - make_interval(days => public.screening_dial(k.keep_dial, c.home_country_code)::integer);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END
$prune$;
REVOKE ALL ON FUNCTION public.cases_prune() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.cases_prune() TO service_role;

CREATE OR REPLACE FUNCTION public.join_code_make()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_code  text := '';
  v_bytes bytea := extensions.gen_random_bytes(16);
  v_chars constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_ends  timestamptz;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  -- the shop's owner sees this name before adding
  IF public.seller_public_alias(v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('noPublicName'); END IF;
  FOR i IN 0..7 LOOP
    v_code := v_code || substr(v_chars, 1 + (get_byte(v_bytes, 2 * i) * 256 + get_byte(v_bytes, 2 * i + 1)) % char_length(v_chars), 1);
  END LOOP;
  v_ends := now() + make_interval(mins => public.screening_dial('join_code_minutes', (SELECT p.home_country_code FROM public.profiles p WHERE p.user_id = v_ctx.uid))::integer);
  INSERT INTO public.join_codes (user_id, code_hash, ends_at, home_country_code)
  SELECT p.user_id, public.join_code_hash(v_code), v_ends, p.home_country_code FROM public.profiles p WHERE p.user_id = v_ctx.uid
  ON CONFLICT (user_id) DO UPDATE SET code_hash = EXCLUDED.code_hash, ends_at = EXCLUDED.ends_at;
  RETURN jsonb_build_object('ok', true, 'code', v_code, 'ends_at', v_ends);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('join_code_make', 'shop_change', SQLERRM);
END
$door$;
REVOKE ALL ON FUNCTION public.join_code_make() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_code_make() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.shop_member_add(p_shop uuid, p_code text, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_who   uuid;
  v_owner uuid;
  v_place character(2);
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_member_try');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_role IS NULL OR p_role NOT IN ('manager', 'agent') THEN PERFORM public.door_refuse('badValue', 'role'); END IF;
  -- one addition at a time in a shop, so the count below is the count
  SELECT s.owner_id, s.home_country_code INTO v_owner, v_place FROM public.shops s WHERE s.id = p_shop FOR NO KEY UPDATE;
  IF NOT public.second_factor_ready(v_owner) THEN PERFORM public.door_refuse('twoStepRequired'); END IF;
  -- the code ends with its use; a refusal below gives it back with everything else
  DELETE FROM public.join_codes j WHERE j.user_id = public.join_code_holder(p_code) AND j.code_hash = public.join_code_hash(p_code) RETURNING j.user_id INTO v_who;
  IF v_who IS NULL THEN PERFORM public.door_refuse('codeUnknown'); END IF;
  IF EXISTS (SELECT 1 FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = v_who) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_role = 'manager' AND NOT public.second_factor_ready(v_who) THEN PERFORM public.door_refuse('twoStepRequired', 'member'); END IF;
  IF (SELECT count(*) FROM public.shop_people m WHERE m.shop_id = p_shop) >= public.screening_dial('shop_members_max', v_place) THEN
    PERFORM public.door_refuse('membersFull');
  END IF;
  INSERT INTO public.shop_people (shop_id, user_id, role, home_country_code) VALUES (p_shop, v_who, p_role, v_place);
  -- their own marks in the shop's conversations, read up to now: what came before them is not new to them. One who was here before keeps
  -- the marks they left: what was written since is new to them, and what the buyer reads as seen never goes back
  INSERT INTO public.conversation_parties (conversation_id, user_id, role, last_seen_seq, marks_from, country_code)
  SELECT c.id, v_who, 'seller', c.next_seq - 1, c.next_seq - 1, c.country_code FROM public.conversations c WHERE c.seller_id = v_owner AND c.buyer_id <> v_who
  ON CONFLICT (conversation_id, user_id) DO UPDATE SET archived_at = NULL;
  PERFORM public.shop_log(p_shop, v_ctx.uid, 'member_added', v_who, p_role);
  RETURN jsonb_build_object('ok', true, 'member', v_who, 'role', p_role);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_member_add', 'shop_member_try', SQLERRM);
END
$door$;
REVOKE ALL ON FUNCTION public.shop_member_add(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_member_add(uuid, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 2. an age said with its unit: a form that ends in the number matches only where the sentence ends after it (the word check's own rule)
INSERT INTO public.age_phrases (language, kind, form)
SELECT public.language_code('base'), 'age', x.form
  FROM (VALUES ('i am {n} years old'), ('i''m {n} years old'), ('im {n} years old'), ('i am only {n} years old'), ('i''m only {n} years old'), ('i am {n} yo'), ('i''m {n} yo'), ('im {n} yo')) x (form)
 WHERE EXISTS (SELECT 1 FROM public.languages l WHERE l.code = public.language_code('base'))
ON CONFLICT ON CONSTRAINT age_phrases_once DO NOTHING;

-- >>> BEGIN POST-CHECK
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_due(text,timestamptz,character)'::regprocedure)
     IS DISTINCT FROM '84c736c9ca5dee9915cc1a013920f18c' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of case_due is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.staff_case_born()'::regprocedure)
     IS DISTINCT FROM 'c2719be138e5e268ca59e02397c66479' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of staff_case_born is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_move(uuid,text,uuid,text,text)'::regprocedure)
     IS DISTINCT FROM 'e0d0b7e744f99f1e62a67bddc28cb2a2' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of case_move is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_reply(uuid,text,uuid)'::regprocedure)
     IS DISTINCT FROM 'e1360e9a9c7a9d8ef33f5cd8f014aac4' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of case_reply is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_contact_open(uuid,text,text,text,text,text,uuid)'::regprocedure)
     IS DISTINCT FROM '8daada2b19a97ee61a4d39101323e36b' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of case_contact_open is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.cases_prune()'::regprocedure)
     IS DISTINCT FROM '96b8bd5a158db66a1a028073b3173458' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of cases_prune is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.join_code_make()'::regprocedure)
     IS DISTINCT FROM 'e247a8b00988e0db67e9b4dd87ecf4b1' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of join_code_make is not the one written here';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.shop_member_add(uuid,text,text)'::regprocedure)
     IS DISTINCT FROM '8771205e2c2dfee1d4e5ddc5609c9e1f' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the new body of shop_member_add is not the one written here';
  END IF;
  IF to_regprocedure('public.case_due(text,timestamptz)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13: the old case_due still stands';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x2-file-13
-- (a) the grants; (b) a market's own row is read for its due time and its keeping time, and the site's row where it has none; (c) the case's own
-- trigger reads it; (d) the phrases stand once
DO $proof$
DECLARE
  v_hex  text := replace(gen_random_uuid()::text, '-', '');
  v_tag  text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code character(2) := 'XZ';
  v_at   timestamptz := now();
  v_site integer;
  v_keep integer;
  v_here uuid;
  v_none uuid;
  v_got  text;
  v_want text;
  v_state text;
  v_msg   text;
BEGIN
  IF has_function_privilege('anon', 'public.case_due(text,timestamptz,character)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.case_due(text,timestamptz,character)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.case_due(text,timestamptz,character)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.case_move(uuid,text,uuid,text,text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.case_reply(uuid,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.shop_member_add(uuid,text,text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13 proof (a): a grant differs';
  END IF;
  IF (SELECT count(*) FROM public.age_phrases p WHERE p.language = public.language_code('base') AND p.kind = 'age' AND p.country_code IS NULL
        AND p.form IN ('i am {n} years old', 'i''m {n} years old', 'im {n} years old', 'i am only {n} years old', 'i''m only {n} years old', 'i am {n} yo', 'i''m {n} yo', 'im {n} yo')) <> 8 THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13 proof (d): a phrase is missing';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s3x2f13-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 13 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    v_site := public.screening_dial('case_due_days.contact', NULL)::integer;
    v_keep := public.screening_dial('case_retention_days', NULL)::integer;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, CASE WHEN d.dial = 'case_retention_days' THEN d.floor WHEN d.value = d.ceiling THEN d.floor ELSE d.ceiling END, d.floor, d.ceiling, false, true
      FROM public.screening_dials d WHERE d.country_code IS NULL AND d.dial IN ('case_due_days.contact', 'case_retention_days');
    -- (b) and (c)
    INSERT INTO public.staff_cases (kind, person_id, subject, state, client_id, home_country_code) VALUES ('contact', NULL, v_tag, 'new', gen_random_uuid(), v_code) RETURNING id INTO v_here;
    INSERT INTO public.staff_cases (kind, person_id, subject, state, client_id, home_country_code) VALUES ('contact', NULL, v_tag, 'new', gen_random_uuid(), NULL) RETURNING id INTO v_none;
    v_want := (public.screening_dial('case_due_days.contact', v_code)::integer) || ' ' || v_site || ' true true';
    v_got := extract(day FROM public.case_due('contact', v_at, v_code) - v_at)::integer || ' ' || extract(day FROM public.case_due('contact', v_at, NULL) - v_at)::integer
      || ' ' || (SELECT (c.due_at = public.case_due('contact', c.created_at, v_code))::text FROM public.staff_cases c WHERE c.id = v_here)
      || ' ' || (SELECT (c.due_at = public.case_due('contact', c.created_at, NULL))::text FROM public.staff_cases c WHERE c.id = v_none);
    IF v_got IS DISTINCT FROM v_want OR public.screening_dial('case_due_days.contact', v_code) = v_site THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 13 proof (b): due in % where % is right', v_got, v_want;
    END IF;
    UPDATE public.staff_cases SET state = 'closed', closed_note = 'scratch', closed_at = now() - make_interval(days => public.screening_dial('case_retention_days', v_code)::integer + 1)
     WHERE id IN (v_here, v_none) AND subject = v_tag;
    PERFORM public.cases_prune();
    v_got := (SELECT count(*) FROM public.staff_cases c WHERE c.id = v_here) || ' ' || (SELECT count(*) FROM public.staff_cases c WHERE c.id = v_none);
    v_want := '0 ' || CASE WHEN public.screening_dial('case_retention_days', v_code)::integer + 1 > v_keep THEN '0' ELSE '1' END;
    IF v_got IS DISTINCT FROM v_want THEN RAISE EXCEPTION 'cursor-stage3-x2 file 13 proof (b): the prune left % where % is right', v_got, v_want; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-13-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-13-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.staff_cases WHERE subject LIKE 'e2e-mig-s3x2f13-%') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 13 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-13

INSERT INTO public.migration_marks (version) VALUES ('20261224031200') ON CONFLICT DO NOTHING;
