-- cursor-s2f1, file 14 — TWO KINDS OF CASE ON THE STANDING DESK (brief docs/governance/briefs/cursor-s2f1.md, contracts 14 and 17 (c);
-- ruling 1, addition 5).
--   account: a suspended person's appeal, its sentence the case's note; staff lift or keep. ban_return: an ad held a detail of a
--   banned person; staff ban, or allow, which removes the mark. One open case of each kind for a person, opened by
--   account_case_open alone. lift, ban and allow ask what the account's own door asks (profiles:update). admin_standing_cases
--   filters both. minor_to_person takes a case of either kind that has a reporter: an ad's under-18 report is one of kind minor.
-- e2e-areas: admin-standing

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040500') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the mark 20270102040500 must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.staff_case_kinds k WHERE k.kind = 'account') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_standing_decide(uuid,text,text,text)'))
     IS DISTINCT FROM '09ec3c64b731e86418eef7673c32b127' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the live admin_standing_decide is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_standing_cases(text,text,timestamp with time zone,uuid,integer)'))
     IS DISTINCT FROM '497c43659a788644ef1a8edbfd4e9ef6' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the live admin_standing_cases is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.minor_to_person(uuid)'))
     IS DISTINCT FROM 'e7505d607fc0d164567dc546f530534b' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the live minor_to_person is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the kinds, the decisions, the note and one open case each
INSERT INTO public.staff_case_kinds (kind, desk, member_opens, due_dial, sort) VALUES
  ('account', 'standing', false, 'standing_person_days', 100),
  ('ban_return', 'standing', false, 'standing_person_days', 110);
ALTER TABLE public.staff_cases
  DROP CONSTRAINT staff_cases_decision_check,
  DROP CONSTRAINT staff_cases_note_of_other,
  ADD CONSTRAINT staff_cases_decision_check CHECK (decision IN ('ban', 'suspend', 'clear', 'confirm', 'pause', 'release', 'lift', 'keep', 'allow')),
  ADD CONSTRAINT staff_cases_note_of_other
    CHECK (note IS NULL OR (kind = 'report' AND reason IS NOT DISTINCT FROM 'other' AND char_length(note) BETWEEN 1 AND 280)
           OR (kind = 'account' AND char_length(note) BETWEEN 1 AND 500));
CREATE UNIQUE INDEX staff_cases_account_once_idx ON public.staff_cases (person_id, kind)
  WHERE kind IN ('account', 'ban_return') AND state <> 'closed';

-- the one writer of both kinds: a second open one of the same kind is not made, and NULL answers
CREATE FUNCTION public.account_case_open(p_person uuid, p_kind text, p_reason text, p_note text, p_facts jsonb)
RETURNS uuid
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $open$
  INSERT INTO public.staff_cases (kind, person_id, reason, note, facts, state, home_country_code)
  VALUES (p_kind, p_person, p_reason, p_note, p_facts, 'open',
          (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = p_person))
  ON CONFLICT (person_id, kind) WHERE kind IN ('account', 'ban_return') AND state <> 'closed' DO NOTHING
  RETURNING id
$open$;
REVOKE ALL ON FUNCTION public.account_case_open(uuid, text, text, text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_case_open(uuid, text, text, text, jsonb) TO service_role;

-- ------------------------------------------------------------ 2. the desk's decisions and its list
CREATE OR REPLACE FUNCTION public.admin_standing_decide(p_case uuid, p_decision text, p_reason text, p_evidence text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $body$
DECLARE
  v_ctx    public.door_ctx;
  v_case   public.staff_cases%ROWTYPE;
  v_check  uuid;
  v_pause  public.minor_pauses%ROWTYPE;
  v_reason text;
  v_state  text;
BEGIN
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case AND c.desk = 'standing';
  v_ctx := public.door_context('staff', 'standing', 'decide', 'staff_moderation', v_case.home_country_code, 'match');
  IF v_case.id IS NULL THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  v_reason := public.staff_reason(p_reason);
  -- nobody decides about themselves
  IF v_case.person_id = v_ctx.uid THEN PERFORM public.door_refuse('permissionDenied', 'own'); END IF;
  -- cursor-s2f1 (contract 11): a suspension asks what the account's own door asks, and takes the person's ads first
  -- (contracts 14 and 17 (c)) and lifting, banning and allowing on the two kinds of case
  IF (v_case.kind = 'strikes' AND p_decision = 'suspend') OR (v_case.kind = 'account' AND p_decision = 'lift')
     OR (v_case.kind = 'ban_return' AND p_decision IN ('ban', 'allow')) THEN
    PERFORM public.account_action_permit(v_ctx.uid);
    PERFORM 1 FROM public.listings l WHERE l.seller_id = v_case.person_id ORDER BY l.id FOR UPDATE;
  END IF;
  -- what every other writer of a case holds before it: the ad, then a report's conversation, any other case's person
  PERFORM 1 FROM public.listings l WHERE l.id = (SELECT c.listing_id FROM public.conversations c WHERE c.id = v_case.conversation_id) FOR UPDATE;
  IF v_case.kind = 'report' AND v_case.reason <> 'minor' THEN
    PERFORM 1 FROM public.conversations c WHERE c.id = v_case.conversation_id FOR UPDATE;
  ELSE
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_case.person_id FOR UPDATE;
  END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = p_case FOR UPDATE;
  IF v_case.state = 'closed' THEN PERFORM public.door_refuse('caseClosed'); END IF;
  IF p_decision IS NULL OR NOT (p_decision = ANY (CASE WHEN v_case.reason = 'minor' THEN ARRAY['pause', 'release', 'clear'] WHEN v_case.kind = 'strikes' THEN ARRAY['ban', 'suspend', 'clear']
                                                       WHEN v_case.kind = 'account' THEN ARRAY['lift', 'keep']
                                                       WHEN v_case.kind = 'ban_return' THEN ARRAY['ban', 'allow']
                                                       ELSE ARRAY['confirm', 'clear'] END)) THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;

  IF v_case.reason = 'minor' THEN
    v_check := public.minor_case_check(v_case.id);
    IF v_check IS NULL THEN
      -- a report from before the check: its words are gone, or were never read; they are its check now
      v_check := public.minor_case_open('report', 'message', v_case.message_id, v_case.id);
      IF v_check IS NULL THEN PERFORM public.door_refuse('messageNotFound'); END IF;
    END IF;
    SELECT p.* INTO v_pause FROM public.minor_pauses p WHERE p.check_id = v_check AND p.ended_at IS NULL;
    IF FOUND THEN
      -- the pause stands and its appeal is here: upheld or ended, and either is final
      IF p_decision = 'release' THEN
        PERFORM public.minor_pause_end(v_pause.id, v_ctx.uid, v_reason);
      ELSIF p_decision = 'pause' THEN
        UPDATE public.minor_appeals a SET state = 'kept', decided_by = v_ctx.uid, decided_reason = v_reason, decided_at = now(), claim = NULL, lease_until = NULL WHERE a.pause_id = v_pause.id AND a.state = 'open';
        PERFORM public.minor_case_close(v_check, 'pause', v_ctx.uid, v_reason);
        PERFORM public.notify_emit('appeal.result', v_case.person_id, NULL, 'pause:' || v_pause.id::text || ':kept', jsonb_build_object('kind', 'minor', 'state', 'kept'));
      ELSE
        PERFORM public.door_refuse('badValue', 'decision');
      END IF;
    ELSIF p_decision = 'pause' THEN
      IF p_evidence IS NULL OR public.minor_pause_write(v_check, p_evidence, v_ctx.uid, v_reason) IS NULL THEN PERFORM public.door_refuse('evidenceRequired'); END IF;
    ELSIF p_decision = 'clear' THEN
      PERFORM public.minor_case_close(v_check, 'clear', v_ctx.uid, v_reason);
    ELSE
      PERFORM public.door_refuse('badValue', 'decision');
    END IF;
  ELSIF v_case.kind = 'strikes' THEN
    IF p_decision = 'ban' AND NOT public.standing_track_close(v_case.person_id, v_case.track, v_case.strike_id) THEN
      -- every strike of it was overturned meanwhile: there is nothing to close the track for
      PERFORM public.door_refuse('badValue', 'decision');
    END IF;
    IF p_decision = 'suspend' THEN
      IF public.is_super_admin(v_case.person_id) THEN PERFORM public.door_refuse('badValue', 'person'); END IF;
      -- cursor-s2f1 (contract 11): through the one core; a stop that already stands is kept
      IF NOT EXISTS (SELECT 1 FROM public.account_actions a WHERE a.person_id = v_case.person_id AND a.ended_at IS NULL) THEN
        PERFORM public.account_action_apply(v_case.person_id, 'suspend', 90, v_reason, v_case.id, v_ctx.uid);
      END IF;
    END IF;
    PERFORM public.standing_case_close(v_case.id, CASE WHEN p_decision = 'clear' THEN 'cleared' ELSE 'decided' END, p_decision, v_ctx.uid, v_reason);
  ELSIF v_case.kind = 'account' THEN
    -- the appeal is of one suspension: lifting it ends that one alone
    IF p_decision = 'lift' THEN
      IF NOT EXISTS (SELECT 1 FROM public.account_actions a WHERE a.id::text = v_case.facts ->> 'action' AND a.ended_at IS NULL) THEN
        PERFORM public.door_refuse('nothingChanged');
      END IF;
      PERFORM public.account_action_apply(v_case.person_id, 'lift', NULL, v_reason, v_case.id, v_ctx.uid);
    END IF;
    PERFORM public.standing_case_close(v_case.id, 'decided', p_decision, v_ctx.uid, v_reason);
  ELSIF v_case.kind = 'ban_return' THEN
    IF p_decision = 'ban' THEN
      IF NOT EXISTS (SELECT 1 FROM public.account_actions a WHERE a.person_id = v_case.person_id AND a.ended_at IS NULL AND a.kind = 'ban') THEN
        PERFORM public.account_action_apply(v_case.person_id, 'ban', NULL, v_reason, v_case.id, v_ctx.uid);
      END IF;
      PERFORM public.standing_case_close(v_case.id, 'decided', p_decision, v_ctx.uid, v_reason);
    ELSE
      -- the matched mark leaves the list, wherever the same detail stood on it
      DELETE FROM public.account_bans b
       WHERE b.mark = (SELECT x.mark FROM public.account_bans x WHERE x.id::text = v_case.facts ->> 'ban');
      PERFORM public.standing_case_close(v_case.id, 'cleared', p_decision, v_ctx.uid, v_reason);
    END IF;
  ELSE
    IF p_decision = 'confirm' THEN
      SELECT m.state INTO v_state FROM public.messages m WHERE m.id = v_case.message_id;
      IF v_state IS NULL THEN PERFORM public.door_refuse('messageNotFound'); END IF;
      IF v_state <> 'hidden' THEN
        PERFORM public.message_person_decide(v_case.message_id, 'refuse', public.report_confirm_code(v_case.message_id, v_case.reason), v_ctx.uid);
        -- a strike of these words that an appeal had ended stands again
        PERFORM public.standing_restore('message', v_case.message_id);
      END IF;
    END IF;
    PERFORM public.standing_case_close(v_case.id, CASE WHEN p_decision = 'confirm' THEN 'confirmed' ELSE 'cleared' END, p_decision, v_ctx.uid, v_reason);
  END IF;
  -- the evidence itself is the person's own words and stays on the pause, out of the audit trail
  PERFORM public.log_audit('standing.decide', 'staff_cases', p_case::text, jsonb_build_object('person', v_case.person_id, 'decision', p_decision, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'decision', p_decision);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_standing_decide', 'staff_moderation', SQLERRM);
END
$body$;
REVOKE ALL ON FUNCTION public.admin_standing_decide(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_standing_decide(uuid, text, text, text) TO authenticated, service_role;
DO $cut_admin_standing_decide$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_standing_decide(uuid,text,text,text)'::regprocedure)
     IS DISTINCT FROM '527819f4d6159eca5d4fa067a156b3c0' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the new admin_standing_decide is not the body this file names';
  END IF;
END
$cut_admin_standing_decide$;

CREATE OR REPLACE FUNCTION public.admin_standing_cases(p_state text DEFAULT NULL, p_kind text DEFAULT NULL, p_before timestamptz DEFAULT NULL,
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
  IF p_state IS NOT NULL AND p_state NOT IN ('review', 'open', 'closed') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF p_kind IS NOT NULL AND p_kind NOT IN ('strikes', 'report', 'minor', 'account', 'ban_return') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT c.*, CASE WHEN c.reason = 'minor' THEN 'minor' ELSE c.kind END AS about, row_number() OVER (ORDER BY c.created_at DESC, c.id DESC) AS rn
      FROM public.staff_cases c
     WHERE c.desk = 'standing' AND (v_ctx.countries IS NULL OR c.home_country_code = ANY (v_ctx.countries))
       AND (p_state IS NULL OR c.state = p_state) AND (p_kind IS NULL OR CASE WHEN c.reason = 'minor' THEN 'minor' ELSE c.kind END = p_kind)
       AND (p_before IS NULL OR (c.created_at, c.id) < (p_before, p_before_id))
     ORDER BY c.created_at DESC, c.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.about, 'state', g.state, 'person', g.person_id, 'person_name', public.seller_public_alias(g.person_id),
             'track', g.track, 'reason', g.reason, 'source', k.source, 'conversation', g.conversation_id, 'seq', m.seq, 'country', g.home_country_code,
             'at', g.created_at, 'due_at', g.due_at, 'outcome', g.outcome, 'decision', g.decision,
             'appeal', EXISTS (SELECT 1 FROM public.minor_pauses p JOIN public.minor_appeals a ON a.pause_id = p.id
                                WHERE p.check_id = k.id AND p.ended_at IS NULL AND a.level = 2 AND a.state = 'open')) ORDER BY g.rn)
             FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g LEFT JOIN public.age_checks k ON k.case_id = g.id LEFT JOIN public.messages m ON m.id = g.message_id;
  RETURN v_out;
END
$body$;
REVOKE ALL ON FUNCTION public.admin_standing_cases(text, text, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_standing_cases(text, text, timestamp with time zone, uuid, integer) TO authenticated, service_role;
DO $cut_admin_standing_cases$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_standing_cases(text,text,timestamp with time zone,uuid,integer)'::regprocedure)
     IS DISTINCT FROM '0d39b7b0ef3df4e98c35768a1b2dcdf1' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the new admin_standing_cases is not the body this file names';
  END IF;
END
$cut_admin_standing_cases$;

-- ------------------------------------------------------------ 3. ruling 1, addition 5
CREATE OR REPLACE FUNCTION public.minor_to_person(p_check uuid)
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
   -- cursor-s2f1 (ruling 1): a case of either kind that has a reporter, an ad's report among them
   WHERE c.person_id = v_check.person_id AND c.kind IN ('report', 'minor') AND c.reporter_id IS NOT NULL AND c.reason = 'minor' AND c.state = 'closed' AND c.decision = 'clear'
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
REVOKE ALL ON FUNCTION public.minor_to_person(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_to_person(uuid) TO service_role;
DO $cut_minor_to_person$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_to_person(uuid)'::regprocedure)
     IS DISTINCT FROM '01feea9d9a3340c768770cc4c278a67e' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14: the new minor_to_person is not the body this file names';
  END IF;
END
$cut_minor_to_person$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) account_case_open is the service's alone, and one open case of a kind stands for a person.
--   (b) an appeal case: lift is refused without profiles:update, keep closes it; a second is lifted and the account is active.
--   (c) a ban_return case: allow removes the matched mark; another is banned. The list filters both kinds.
--   (d) an ad's under-18 report closed as clear stands in review after minor_to_person, and reporter_limit no longer counts it.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_p      uuid := gen_random_uuid();
  v_q      uuid := gen_random_uuid();
  v_r      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_t      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_case   uuid;
  v_first  uuid;
  v_check  uuid;
  v_mark   uuid;
  v_staff  text;
  v_other  text;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.account_case_open(uuid,text,text,text,jsonb)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.minor_to_person(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_standing_decide(uuid,text,text,text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1n-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 14 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_p, v_q, v_r, v_s, v_t]) u;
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
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_p, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(),
            now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-f', 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_s, v_t]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_s, v_t]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_s, v_t]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-mod', v_tag), (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-mod' AND (r.name, p.action) IN (('profiles', 'update'), ('standing', 'view'), ('standing', 'decide'));
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    SELECT CASE WHEN o.name = v_tag || '-mod' THEN v_s ELSE v_t END, o.id, 'global' FROM public.roles o WHERE o.name IN (v_tag || '-mod', v_tag || '-desk');
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'staff_moderation', 1000 FROM unnest(ARRAY[v_s, v_t]) u ON CONFLICT DO NOTHING;
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    v_other := json_build_object('sub', v_t::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_t::text)::text;

    -- (b)
    PERFORM public.account_action_apply(v_p, 'suspend', 7, 'scratch reason of a stop', NULL, NULL);
    v_case := public.account_case_open(v_p, 'account', NULL, 'scratch appeal',
                jsonb_build_object('action', (SELECT a.id FROM public.account_actions a WHERE a.person_id = v_p AND a.ended_at IS NULL)));
    v_got := (public.account_case_open(v_p, 'account', NULL, 'again', NULL) IS NULL)::text;
    PERFORM set_config('request.jwt.claims', v_other, true);
    v_got := v_got || ' ' || split_part(public.admin_standing_decide(v_case, 'lift', 'scratch reason of a lift') ->> 'message', ':', 1)
             || ' ' || (public.admin_standing_decide(v_case, 'keep', 'scratch reason of keeping') ->> 'decision');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_case := public.account_case_open(v_p, 'account', NULL, 'scratch appeal',
                jsonb_build_object('action', (SELECT a.id FROM public.account_actions a WHERE a.person_id = v_p AND a.ended_at IS NULL)));
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'lift', 'scratch reason of a lift') ->> 'decision');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT p.account_status FROM public.profiles p WHERE p.user_id = v_p
                                AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%'))
             || ':' || (SELECT c.outcome FROM public.staff_cases c WHERE c.id = v_case);
    IF v_got IS DISTINCT FROM 'true permissionDenied keep lift active:decided' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 14 proof (b): %', v_got;
    END IF;

    -- (c)
    PERFORM public.account_action_apply(v_q, 'ban', NULL, 'scratch reason of a ban', NULL, NULL);
    SELECT b.id INTO v_mark FROM public.account_bans b JOIN public.account_actions a ON a.id = b.action_id
     WHERE a.person_id = v_q AND b.kind = 'email';
    v_case := public.account_case_open(v_r, 'ban_return', 'email', NULL, jsonb_build_object('ban', v_mark));
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := (public.admin_standing_cases(NULL, 'ban_return') -> 'rows' -> 0 ->> 'kind');
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'allow', 'scratch reason of allowing') ->> 'decision');
    v_got := v_got || ' ' || (public.ban_mark_hit('email', v_tag || '-' || substr(v_q::text, 1, 8) || '@example.invalid') IS NULL)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_case := public.account_case_open(v_r, 'ban_return', 'phone', NULL, jsonb_build_object('ban', v_mark));
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'ban', 'scratch reason of a ban') ->> 'decision');
    v_got := v_got || ' ' || coalesce(public.admin_standing_cases(NULL, 'account') -> 'rows' -> 0 ->> 'kind', '-');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT a.kind || ':' || (a.case_id = v_case)::text FROM public.account_actions a WHERE a.person_id = v_r AND a.ended_at IS NULL);
    IF v_got IS DISTINCT FROM 'ban_return allow true ban account ban:true' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 14 proof (c): %', v_got;
    END IF;

    -- (d) the check's own case, then a reporter's ad case closed as unfounded beside it
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('minor_unfounded_reason', v_code, 1, 1, 20, false, true);
    INSERT INTO public.staff_cases (kind, person_id, reason, state, home_country_code)
    VALUES ('minor', v_p, 'minor', 'review', v_code) RETURNING id INTO v_first;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, case_id, home_country_code)
    VALUES ('words', v_p, 'listing', v_ad, repeat('a', 64), v_first, v_code) RETURNING id INTO v_check;
    INSERT INTO public.staff_cases (kind, person_id, reporter_id, reason, state, outcome, decision, closed_at, home_country_code)
    VALUES ('minor', v_p, v_t, 'minor', 'closed', 'cleared', 'clear', now() - interval '1 minute', v_code) RETURNING id INTO v_case;
    INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, status, outcome, closed_at, case_id)
    VALUES (v_ad, v_t, v_code, 'under18', 'closed', 'cleared', now(), v_case);
    v_got := coalesce(public.reporter_limit(v_t, v_code), '-');
    PERFORM public.minor_to_person(v_check);
    v_got := v_got || ' ' || (SELECT c.state FROM public.staff_cases c WHERE c.id = v_case) || ' ' || coalesce(public.reporter_limit(v_t, v_code), '-');
    IF v_got IS DISTINCT FROM 'reasonUnavailable review -' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 14 proof (d): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 14 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040600') ON CONFLICT DO NOTHING;
