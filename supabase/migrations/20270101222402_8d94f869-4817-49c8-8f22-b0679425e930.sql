-- cursor-s2f1, file 10 — ONE DOOR AND ONE CORE FOR STOPPING AN ACCOUNT (brief docs/governance/briefs/cursor-s2f1.md, contracts 9 to 12,
-- 14 and 15; INC-1975).
--   account_action_apply: the one writer of a suspension, a ban and a lift: the record, the account's status, the Auth service's ban
--   and sessions, the ads through the state machine, the audit row and the notice. admin_account_action is its door and
--   admin_account_action_preview its staff reader, both under profiles:update. admin_set_account_status (today's screen) and
--   admin_standing_decide's suspend go through the same core and ask the same permission (account_action_permit). Nobody acts on
--   themselves or a super admin; a suspended account can be banned, a banned one only lifted. seller_level reads the account's
--   actions.
-- e2e-areas: admin-users, admin-standing, my-listings, auth

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040100') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the mark 20270102040100 must be applied first';
  END IF;
  IF to_regprocedure('public.account_action_apply(uuid,text,integer,text,uuid,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_set_account_status(uuid,text,text)'))
     IS DISTINCT FROM '41e250a25f5eba93706bb47d3150cfb5' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the live admin_set_account_status is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.admin_standing_decide(uuid,text,text,text)'))
     IS DISTINCT FROM 'df571617f6047ae72f4dad916b34cab5' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the live admin_standing_decide is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.seller_level(uuid)'))
     IS DISTINCT FROM 'a518b2383ab07f189f4ccaa148d5c092' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the live seller_level is not the body this file redeclares';
  END IF;
END
$precheck$;

-- ------------------------------------------------------------ 1. the two notices a person cannot switch off
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('account.suspended', 'member', NULL, NULL, 10, 'account', 'important', 'account', true),
  ('account.restored', 'member', NULL, NULL, 10, 'account', 'important', 'account', true);
-- INC-1675: an event ahead of its lists has its e-mail row, switched off until its words land
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES
  ('account.suspended', 'email', false, false), ('account.restored', 'email', false, false);

-- ------------------------------------------------------------ 2. the one core
CREATE FUNCTION public.account_action_apply(p_person uuid, p_action text, p_days integer, p_reason text, p_case uuid, p_by uuid)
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

-- ------------------------------------------------------------ 3. the permission every road to a suspension asks
CREATE FUNCTION public.account_action_permit(p_uid uuid)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $permit$
DECLARE
  v_allowed boolean;
  v_detail  text;
BEGIN
  SELECT s.allowed, s.detail INTO v_allowed, v_detail
    FROM public.has_permission_scoped_core(p_uid, 'profiles', 'update', NULL, 'global') s;
  IF NOT coalesce(v_allowed, false) THEN
    PERFORM public.door_refuse('permissionDenied', v_detail);
  END IF;
  PERFORM public.require_step_up_if_needed('profiles', 'update');
END
$permit$;
REVOKE ALL ON FUNCTION public.account_action_permit(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_action_permit(uuid) TO service_role;

-- ------------------------------------------------------------ 4. the door and its preview
CREATE FUNCTION public.admin_account_action(p_person uuid, p_action text, p_days integer DEFAULT NULL, p_reason text DEFAULT NULL,
                                            p_case uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $action$
DECLARE
  v_ctx    public.door_ctx;
  v_reason text;
  v_out    jsonb;
BEGIN
  v_ctx := public.door_context('staff', 'profiles', 'update', 'staff_moderation', NULL, 'global');
  IF p_action IS NULL OR p_action NOT IN ('suspend', 'ban', 'lift') THEN PERFORM public.door_refuse('badValue', 'action'); END IF;
  v_reason := public.staff_reason(p_reason);
  IF p_case IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = p_case AND c.desk = 'standing' AND c.person_id = p_person) THEN
    PERFORM public.door_refuse('caseNotFound');
  END IF;
  v_out := public.account_action_apply(p_person, p_action, p_days, v_reason, p_case, v_ctx.uid);
  RETURN jsonb_build_object('ok', true, 'action', p_action, 'ads', v_out -> 'ads');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_account_action', 'staff_moderation', SQLERRM);
END
$action$;
REVOKE ALL ON FUNCTION public.admin_account_action(uuid, text, integer, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_account_action(uuid, text, integer, text, uuid) TO authenticated, service_role;

CREATE FUNCTION public.admin_account_action_preview(p_person uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $preview$
DECLARE
  v_ctx    public.door_ctx;
  v_status text;
  v_open   jsonb;
  v_before jsonb;
  v_ads    jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'profiles', 'update', NULL, NULL, 'global');
  SELECT p.account_status INTO v_status FROM public.profiles p WHERE p.user_id = p_person;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownUser'); END IF;
  SELECT jsonb_build_object('kind', a.kind, 'reason', a.reason, 'from', a.created_at, 'until', a.ends_at, 'number', a.public_number,
                            'appealed', a.appealed_at IS NOT NULL)
    INTO v_open FROM public.account_actions a WHERE a.person_id = p_person AND a.ended_at IS NULL;
  SELECT coalesce(jsonb_agg(jsonb_build_object('kind', x.kind, 'reason', x.reason, 'from', x.created_at, 'until', x.ends_at,
                                               'ended', x.ended_at, 'why', x.ended_reason, 'number', x.public_number)
                            ORDER BY x.created_at DESC, x.id), '[]'::jsonb)
    INTO v_before
    FROM (SELECT * FROM public.account_actions a WHERE a.person_id = p_person AND a.ended_at IS NOT NULL
           ORDER BY a.created_at DESC, a.id LIMIT 20) x;
  -- what a suspension hides, named; and how many a ban would remove
  SELECT jsonb_build_object(
           'hidden', count(*) FILTER (WHERE l.status IN ('active', 'reduced')),
           'removed', count(*) FILTER (WHERE l.status IN ('screening', 'active', 'reduced', 'paused', 'closed', 'sold', 'expired')),
           'rows', coalesce((SELECT jsonb_agg(jsonb_build_object('id', y.id, 'publicId', y.public_id, 'title', y.title, 'market', y.home_country_code)
                                              ORDER BY y.created_at, y.id)
                               FROM (SELECT m.* FROM public.listings m WHERE m.seller_id = p_person AND m.status IN ('active', 'reduced')
                                      ORDER BY m.created_at, m.id LIMIT 50) y), '[]'::jsonb))
    INTO v_ads FROM public.listings l WHERE l.seller_id = p_person;
  RETURN jsonb_build_object('ok', true, 'status', v_status,
    'closed', EXISTS (SELECT 1 FROM public.minor_pauses m WHERE m.person_id = p_person AND m.ended_at IS NULL AND m.closed_at IS NOT NULL),
    'open', v_open, 'before', v_before, 'ads', v_ads);
END
$preview$;
REVOKE ALL ON FUNCTION public.admin_account_action_preview(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_account_action_preview(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. today's screen goes through the core
CREATE OR REPLACE FUNCTION public.admin_set_account_status(
  p_user_id uuid, p_status text, p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_ctx    public.door_ctx;
  v_status text;
  v_open   boolean;
BEGIN
  v_ctx := public.door_context('staff', 'profiles', 'update', 'staff_moderation', NULL, 'global');

  IF p_status IS NULL OR p_status NOT IN ('active','deactivated') THEN
    PERFORM public.door_refuse('badValue', 'status');
  END IF;
  IF p_status = 'deactivated' AND COALESCE(btrim(p_reason), '') = '' THEN
    PERFORM public.door_refuse('required', 'reason');
  END IF;

  -- cursor-s2f1 (contract 11): through the one core: deactivated is a suspension of 90 days, active its lift
  SELECT p.account_status INTO v_status FROM public.profiles p WHERE p.user_id = p_user_id;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownUser'); END IF;
  v_open := EXISTS (SELECT 1 FROM public.account_actions a WHERE a.person_id = p_user_id AND a.ended_at IS NULL);
  IF p_status = 'deactivated' AND NOT v_open THEN
    PERFORM public.account_action_apply(p_user_id, 'suspend', 90, left(btrim(p_reason), 500), NULL, v_ctx.uid);
  ELSIF p_status = 'active' AND (v_open OR v_status = 'deactivated') THEN
    PERFORM public.account_action_apply(p_user_id, 'lift', NULL, coalesce(nullif(left(btrim(coalesce(p_reason, '')), 500), ''), 'lift'), NULL, v_ctx.uid);
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_account_status', 'staff_moderation', SQLERRM);
END $$;
REVOKE ALL ON FUNCTION public.admin_set_account_status(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_account_status(uuid, text, text) TO authenticated, service_role;
DO $cut_admin_set_account_status$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_account_status(uuid,text,text)'::regprocedure)
     IS DISTINCT FROM '10ab9d163bbd29ccdf10d6180f8aa12c' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the new admin_set_account_status is not the body this file names';
  END IF;
END
$cut_admin_set_account_status$;

-- ------------------------------------------------------------ 6. the standing desk's suspend goes through the core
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
  IF v_case.kind = 'strikes' AND p_decision = 'suspend' THEN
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
     IS DISTINCT FROM '09ec3c64b731e86418eef7673c32b127' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the new admin_standing_decide is not the body this file names';
  END IF;
END
$cut_admin_standing_decide$;

-- ------------------------------------------------------------ 7. a restricted seller includes one with an account action
CREATE OR REPLACE FUNCTION public.seller_level(p_person uuid)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $level$
DECLARE
  v_country  char(2);
  v_since    timestamptz;
  v_approved integer;
  v_history  interval;
BEGIN
  -- cursor-s2f1 (contract 9): from data alone
  IF (public.standing_state(p_person) -> 'posting' ->> 'strikes')::integer > 0 THEN
    RETURN 'restricted';
  END IF;
  SELECT d.home_country_code INTO v_country FROM public.user_directory d WHERE d.user_id = p_person;
  -- cursor-s2f1 (contract 9): an account action that stands, or ended within the history's days
  IF EXISTS (SELECT 1 FROM public.account_actions a WHERE a.person_id = p_person
              AND (a.ended_at IS NULL OR a.ended_at > now() - make_interval(days => public.dial_in_market('level_history_days', v_country)::integer))) THEN
    RETURN 'restricted';
  END IF;
  SELECT p.created_at INTO v_since FROM public.profiles p WHERE p.user_id = p_person;
  SELECT count(*) INTO v_approved FROM public.listings l WHERE l.seller_id = p_person AND l.published_at IS NOT NULL;
  IF v_since IS NULL
     OR v_since > now() - make_interval(days => public.dial_in_market('level_new_days', v_country)::integer)
     OR v_approved < public.dial_in_market('level_established_ads', v_country) THEN
    RETURN 'new';
  END IF;
  v_history := make_interval(days => public.dial_in_market('level_history_days', v_country)::integer);
  IF v_approved >= public.dial_in_market('level_trusted_ads', v_country) AND v_since <= now() - v_history
     AND NOT EXISTS (SELECT 1 FROM public.listing_reports r JOIN public.listings l ON l.id = r.listing_id
                      WHERE l.seller_id = p_person AND r.outcome = 'confirmed' AND r.closed_at > now() - v_history) THEN
    RETURN 'trusted';
  END IF;
  RETURN 'established';
END
$level$;
REVOKE ALL ON FUNCTION public.seller_level(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_level(uuid) TO service_role;
DO $cut_seller_level$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.seller_level(uuid)'::regprocedure)
     IS DISTINCT FROM 'e0722e724733b0cd288020637b4f278b' THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10: the new seller_level is not the body this file names';
  END IF;
END
$cut_seller_level$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the grants: the core and the permit service-only, the door and the preview for a signed-in caller.
--   (b) a suspension: refused to a caller without the permission and on oneself; it pauses the live ad alone, marks it, writes the
--       record and tells the person; the preview answers it; the person is restricted.
--   (c) a suspended account is banned: the ads go, the refused one stays, the Auth ban and no session; a lift clears the ban and brings
--       no ad back.
--   (d) today's screen: deactivated is a 90-day suspension, active its lift, the ad to review and back; the standing desk's suspend
--       asks profiles:update and writes the record with its case.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_s      uuid := gen_random_uuid();
  v_t      uuid := gen_random_uuid();
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_case   uuid;
  v_staff  text;
  v_other  text;
  v_ans    jsonb;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.account_action_apply(uuid,text,integer,text,uuid,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.account_action_permit(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_account_action(uuid,text,integer,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.admin_account_action_preview(uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_account_action(uuid,text,integer,text,uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.seller_level(uuid)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10 proof (a): the grants differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1j-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 10 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl || ARRAY[v_s, v_t]) u;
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
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT v_ads[g], v_sl[1], v_cat, v_city, v_tag || ' ad ' || g, 'scratch description ' || g, v_code,
           CASE g WHEN 2 THEN 'rejected' WHEN 3 THEN 'draft' ELSE 'active' END, now(), now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 3) g;
    UPDATE public.user_directory d SET home_country_code = v_code WHERE d.user_id = v_sl[1]
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-f', 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_s, v_t]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_s, v_t]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_s, v_t]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-mod', v_tag), (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-mod' AND (r.name, p.action) IN (('profiles', 'view'), ('profiles', 'update'), ('standing', 'view'), ('standing', 'decide'));
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type)
    SELECT CASE WHEN o.name = v_tag || '-mod' THEN v_s ELSE v_t END, o.id, 'global' FROM public.roles o WHERE o.name IN (v_tag || '-mod', v_tag || '-desk');
    INSERT INTO public.rate_overrides (user_id, action, max_count) SELECT u, 'staff_moderation', 1000 FROM unnest(ARRAY[v_s, v_t]) u ON CONFLICT DO NOTHING;
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    v_other := json_build_object('sub', v_t::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_t::text)::text;

    -- (b)
    PERFORM set_config('request.jwt.claims', v_other, true);
    v_got := split_part(public.admin_account_action(v_sl[1], 'suspend', 7, 'scratch reason of a stop') ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_account_action(v_s, 'suspend', 7, 'scratch reason of a stop') ->> 'message');
    v_ans := public.admin_account_action(v_sl[1], 'suspend', 7, 'scratch reason of a stop');
    v_got := v_got || ' ' || (v_ans ->> 'ok') || ':' || (v_ans ->> 'ads');
    v_ans := public.admin_account_action_preview(v_sl[1]);
    v_got := v_got || ' ' || (v_ans -> 'open' ->> 'kind') || ':' || (v_ans ->> 'status') || ':' || (v_ans -> 'ads' ->> 'hidden');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(l.status || (l.stopped_by IS NOT NULL)::int::text, ',' ORDER BY g.g)
                                FROM generate_series(1, 3) g JOIN public.listings l ON l.id = v_ads[g.g]);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'account.suspended' AND n.user_id = v_sl[1]);
    v_got := v_got || ' ' || public.seller_level(v_sl[1]);
    IF v_got IS DISTINCT FROM 'permissionDenied permissionDenied:own true:1 suspend:deactivated:0 paused1,rejected0,draft0 1 restricted' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 10 proof (b): %', v_got;
    END IF;

    -- (c)
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := (public.admin_account_action(v_sl[1], 'suspend', 7, 'scratch reason of a stop') ->> 'message');
    v_got := v_got || ' ' || (public.admin_account_action(v_sl[1], 'ban', NULL, 'scratch reason of a ban') ->> 'ads');
    v_got := v_got || ' ' || (public.admin_account_action(v_sl[1], 'ban', NULL, 'scratch reason of a ban') ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT string_agg(l.status, ',' ORDER BY g.g) FROM generate_series(1, 3) g JOIN public.listings l ON l.id = v_ads[g.g]);
    v_got := v_got || ' ' || (SELECT (u.banned_until > now() + interval '100 years')::text FROM auth.users u WHERE u.id = v_sl[1] AND u.email LIKE 'e2e-mig-%')
             || ':' || (SELECT count(*)::text FROM public.account_actions a WHERE a.person_id = v_sl[1] AND a.ended_at IS NULL AND a.kind = 'ban');
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_account_action(v_sl[1], 'lift', NULL, 'scratch reason of a lift') ->> 'ads');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT p.account_status || ':' || (u.banned_until IS NULL)::text FROM public.profiles p JOIN auth.users u ON u.id = p.user_id WHERE p.user_id = v_sl[1] AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ads[1]);
    IF v_got IS DISTINCT FROM 'nothingChanged 1 nothingChanged removed,rejected,draft true:1 0 active:true removed' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 10 proof (c): %', v_got;
    END IF;

    -- (d) today's screen on a second scratch seller with one live ad
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ads[4], v_sl[2], v_cat, v_city, v_tag || ' ad 4', 'scratch description 4', v_code, 'active', now(), now(),
            now() + interval '10 days', 'fixed', 100, v_cur);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := public.admin_set_account_status(v_sl[2], 'deactivated', 'scratch') ->> 'ok';
    v_got := v_got || ' ' || (public.admin_set_account_status(v_sl[2], 'deactivated', 'scratch') ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT a.kind || ':' || (a.ends_at > now() + interval '89 days')::text FROM public.account_actions a
                               WHERE a.person_id = v_sl[2] AND a.ended_at IS NULL)
             || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ads[4]);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || split_part(public.admin_set_account_status(v_sl[2], NULL, 'scratch') ->> 'message', ':', 1);
    v_got := v_got || ' ' || (public.admin_set_account_status(v_sl[2], 'active') ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT l.status || ':' || (l.stopped_by IS NULL)::text FROM public.listings l WHERE l.id = v_ads[4]);
    v_got := v_got || ' ' || (SELECT count(*)::text FROM public.notices n WHERE n.event = 'account.restored' AND n.user_id = v_sl[2]);
    INSERT INTO public.staff_cases (kind, person_id, track, state, home_country_code)
    VALUES ('strikes', v_sl[2], 'posting', 'open', v_code) RETURNING id INTO v_case;
    PERFORM set_config('request.jwt.claims', v_other, true);
    v_got := v_got || ' ' || split_part(public.admin_standing_decide(v_case, 'suspend', 'scratch reason of a stop') ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || (public.admin_standing_decide(v_case, 'suspend', 'scratch reason of a stop') ->> 'decision');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (SELECT (a.case_id = v_case)::text || ':' || (a.created_by = v_s)::text FROM public.account_actions a
                               WHERE a.person_id = v_sl[2] AND a.ended_at IS NULL);
    IF v_got IS DISTINCT FROM 'true true suspend:true paused badValue true screening:true 1 permissionDenied suspend true:true' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 10 proof (d): %', v_got;
    END IF;

    -- (e) an ad that was sent and never approved is not an approved ad
    UPDATE public.profiles p SET created_at = now() - interval '100 days' WHERE p.user_id = v_sl[3]
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code WHERE d.user_id = v_sl[3]
      AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.listings (seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_first_at, price_mode, price_amount, price_currency)
    SELECT v_sl[3], v_cat, v_city, v_tag || ' sent ad ' || g, 'scratch description ' || g, v_code, 'screening', now(), 'fixed', 100, v_cur
      FROM generate_series(1, 3) g;
    v_got := public.seller_level(v_sl[3]);
    UPDATE public.listings SET status = 'active', published_at = now() WHERE seller_id = v_sl[3];
    v_got := v_got || ' ' || public.seller_level(v_sl[3]);
    IF v_got IS DISTINCT FROM 'new established' THEN RAISE EXCEPTION 'cursor-s2f1 file 10 proof (e): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 10 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040200') ON CONFLICT DO NOTHING;
