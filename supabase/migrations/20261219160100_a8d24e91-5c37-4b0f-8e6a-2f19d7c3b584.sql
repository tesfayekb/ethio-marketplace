-- e2e-areas: messages
-- cursor-stage3-x1 file 2 of 5: the ladder (brief docs/governance/briefs/cursor-stage3-x1.md, contracts 1 and 2; DEC-650, DEC-651, DEC-663,
-- Decision 1).
--   1. screening_dials: standing_window_days 90 (30 to 180), standing_limit_days_2 7 (1 to 14), standing_limit_days_3 30 (7 to 30),
--      standing_clean_days 180 (90 to 365), site rows sealed with their limits.
--   2. standing_strikes, standing_limits (new): a person's strikes per track (posting, messaging), one per judged item, with its step in the
--      window, its severe mark and a shop column (null until shops are built); a limit per strike at step 2 or 3. Written by standing_apply
--      alone (CF-MSG-7). staff_cases (new, premise (3)): the one place a case for staff lives: a person's fourth strike on a track, and a
--      report (file 3) the second judge did not settle.
--   3. standing_apply (new, service-only): a hide of the strike-giving class on a person's item: step 1 a warning, step 2 a limit of
--      standing_limit_days_2, step 3 of standing_limit_days_3, step 4 a case for staff; a severe code freezes both tracks through the held
--      item itself (message_frozen and the posting gate read it) and takes no limit; a strike ends after standing_clean_days with no newer
--      one on its track. With no code the item's hide was lifted (its appeal overturned it): its strike and its limit end; a severe strike
--      never does (DEC-447). The person is told standing.strike and standing.limit (file 1).
--      standing_state (new, service-only): the one reader: the live strikes (a total and per track), each track's limit end, the freeze,
--      and the live strikes' list (code, step, track, whether severe). my_standing (new): the caller's own standing, a reader door.
--   4. standing_appeal_overturned (new, a trigger on screening_appeals): an appeal overturned lifts its item's strike (premise (2): an ad's
--      appeal is the strike's appeal; a message's appeal is a question for the ruling).
--   5. The readers, each whole: message_gate (a messaging limit answers messagingLimited:<the limit's end>), message_fallback (a live
--      strike holds the person's messages for the AI), screening_posting_gate (the freeze, and a posting limit, answer postingHeld, the
--      limit's end its detail), reveal_listing_contact (contactHeld while the viewer or the seller carries a live strike), screening_apply
--      (a hide of the strike-giving class strikes the sender's messaging track, or the seller's posting track on a first reading of an ad).
-- standing_apply and standing_state take a trailing p_at (now when null): the time argument of the proofs' windows.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 1 (the mark 20261219170000); its own mark is
-- the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261219170000') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2: the mark 20261219170000 of file 1 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261219170100') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2: a mark at or past 20261219170100 is already recorded';
  END IF;
  IF to_regclass('public.standing_strikes') IS NOT NULL OR to_regclass('public.standing_limits') IS NOT NULL
     OR to_regclass('public.staff_cases') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial LIKE 'standing\_%') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid)'::regprocedure)
       IS DISTINCT FROM 'b439491493fabcd428c0c8f572a89b74'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_fallback(uuid)'::regprocedure)
       IS DISTINCT FROM 'ff432d77988420602caf96371f6897b2'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_posting_gate(uuid)'::regprocedure)
       IS DISTINCT FROM 'c19146dd3efd6a239655c3776bfbc524'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.reveal_listing_contact(text)'::regprocedure)
       IS DISTINCT FROM 'b74fa7a9d9d790be83eaa2c85e02377e'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure)
       IS DISTINCT FROM 'dd878f330a4c33821b95e4eb59b1d554' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the ladder's dials (site rows, sealed with their limits)
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('standing_window_days', NULL, 90, 30, 180, false, true),
  ('standing_limit_days_2', NULL, 7, 1, 14, false, true),
  ('standing_limit_days_3', NULL, 30, 7, 30, false, true),
  ('standing_clean_days', NULL, 180, 90, 365, false, true);

-- ------------------------------------------------------------ 2. the strikes, the limits, the cases
CREATE TABLE public.standing_strikes (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id         uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  track             text NOT NULL CHECK (track IN ('posting', 'messaging')),
  item_kind         text NOT NULL REFERENCES public.screening_kinds (kind),
  item_id           uuid NOT NULL,
  code              text NOT NULL CHECK (code ~ '^[a-z][a-z0-9_]{0,63}$'),
  severe            boolean NOT NULL,
  step              smallint NOT NULL CHECK (step BETWEEN 1 AND 4),
  shop_id           uuid NULL,
  overturned_at     timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT standing_strikes_item_once UNIQUE (item_kind, item_id),
  CONSTRAINT standing_strikes_severe_stays CHECK (NOT severe OR overturned_at IS NULL)
);
COMMENT ON TABLE public.standing_strikes IS
  'Cursor stage 3 x1 (contract 1): a person''s strike on one track, one per judged item, its step in the window when it landed, its code and severe mark; shop_id stays null until shops are built (bundle 2). Written by standing_apply alone (CF-MSG-7). Service role only.';
CREATE INDEX standing_strikes_person_idx ON public.standing_strikes (person_id, track, created_at DESC);
CREATE TRIGGER standing_strikes_updated_at BEFORE UPDATE ON public.standing_strikes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.standing_strikes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.standing_strikes TO service_role;
ALTER TABLE public.standing_strikes ENABLE ROW LEVEL SECURITY;
CREATE POLICY standing_strikes_deny_select ON public.standing_strikes FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY standing_strikes_deny_insert ON public.standing_strikes FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY standing_strikes_deny_update ON public.standing_strikes FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY standing_strikes_deny_delete ON public.standing_strikes FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.standing_limits (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  person_id         uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  track             text NOT NULL CHECK (track IN ('posting', 'messaging')),
  strike_id         uuid NOT NULL REFERENCES public.standing_strikes (id) ON DELETE CASCADE,
  ends_at           timestamptz NOT NULL,
  ended_at          timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT standing_limits_strike_once UNIQUE (strike_id),
  CONSTRAINT standing_limits_ends_later CHECK (ends_at > created_at)
);
COMMENT ON TABLE public.standing_limits IS
  'Cursor stage 3 x1 (contract 1): a limit on one track of a person, from a strike at step 2 or 3, until ends_at; ended_at when its strike was overturned. Written by standing_apply alone (CF-MSG-7). Service role only.';
CREATE INDEX standing_limits_person_idx ON public.standing_limits (person_id, track, ends_at DESC);
CREATE TRIGGER standing_limits_updated_at BEFORE UPDATE ON public.standing_limits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.standing_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.standing_limits TO service_role;
ALTER TABLE public.standing_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY standing_limits_deny_select ON public.standing_limits FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY standing_limits_deny_insert ON public.standing_limits FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY standing_limits_deny_update ON public.standing_limits FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY standing_limits_deny_delete ON public.standing_limits FOR DELETE TO anon, authenticated USING (false);

CREATE TABLE public.staff_cases (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind              text NOT NULL CHECK (kind IN ('strikes', 'report')),
  person_id         uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  track             text NULL CHECK (track IS NULL OR track IN ('posting', 'messaging')),
  strike_id         uuid NULL REFERENCES public.standing_strikes (id) ON DELETE SET NULL,
  reporter_id       uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  conversation_id   uuid NULL REFERENCES public.conversations (id) ON DELETE CASCADE,
  message_id        uuid NULL REFERENCES public.messages (id) ON DELETE SET NULL,
  reason            text NULL CHECK (reason IS NULL OR reason ~ '^[a-z][a-z_]{1,31}$'),
  state             text NOT NULL DEFAULT 'open' CHECK (state IN ('review', 'open', 'closed')),
  outcome           text NULL CHECK (outcome IS NULL OR outcome IN ('confirmed', 'cleared', 'decided')),
  closed_at         timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT staff_cases_shape CHECK ((kind = 'strikes') = (track IS NOT NULL) AND (kind = 'report' OR state <> 'review')),
  CONSTRAINT staff_cases_closing CHECK ((state = 'closed') = (closed_at IS NOT NULL) AND (state = 'closed') = (outcome IS NOT NULL))
);
COMMENT ON TABLE public.staff_cases IS
  'Cursor stage 3 x1 (premise (3)): a case for staff about one person: a fourth strike on a track (kind strikes, from standing_apply), or a report of a message (kind report: review while the second judge reads it, open when it did not settle it, closed with its outcome). Read by bundle 2''s desks. Service role only.';
CREATE UNIQUE INDEX staff_cases_open_strikes_idx ON public.staff_cases (person_id, track) WHERE kind = 'strikes' AND state <> 'closed';
CREATE UNIQUE INDEX staff_cases_report_once_idx ON public.staff_cases (reporter_id, message_id) WHERE kind = 'report';
CREATE INDEX staff_cases_person_idx ON public.staff_cases (person_id, created_at DESC);
CREATE INDEX staff_cases_open_idx ON public.staff_cases (state, created_at) WHERE state <> 'closed';
CREATE INDEX staff_cases_strike_idx ON public.staff_cases (strike_id);
CREATE INDEX staff_cases_reporter_idx ON public.staff_cases (reporter_id);
CREATE INDEX staff_cases_conversation_idx ON public.staff_cases (conversation_id);
CREATE INDEX staff_cases_message_idx ON public.staff_cases (message_id);
CREATE TRIGGER staff_cases_updated_at BEFORE UPDATE ON public.staff_cases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.staff_cases FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.staff_cases TO service_role;
ALTER TABLE public.staff_cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY staff_cases_deny_select ON public.staff_cases FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY staff_cases_deny_insert ON public.staff_cases FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY staff_cases_deny_update ON public.staff_cases FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY staff_cases_deny_delete ON public.staff_cases FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 3. the reader and the writer
CREATE FUNCTION public.standing_state(p_person uuid, p_at timestamptz DEFAULT NULL)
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
    SELECT max(lm.ends_at) INTO v_ends
      FROM public.standing_limits lm
     WHERE lm.person_id = p_person AND lm.track = v_track AND lm.ended_at IS NULL AND lm.created_at <= v_at AND lm.ends_at > v_at;
    v_total := v_total + v_live;
    v_out := v_out || jsonb_build_object(v_track, jsonb_build_object('strikes', v_live, 'limit_ends', v_ends));
    IF v_live > 0 THEN
      v_list := v_list || coalesce((
        SELECT jsonb_agg(jsonb_build_object('id', s.id, 'track', s.track, 'code', s.code, 'step', s.step, 'severe', s.severe, 'at', s.created_at)
                         ORDER BY s.created_at DESC, s.id)
          FROM public.standing_strikes s
         WHERE s.person_id = p_person AND s.track = v_track AND s.overturned_at IS NULL AND s.created_at <= v_at), '[]'::jsonb);
    END IF;
  END LOOP;
  RETURN v_out || jsonb_build_object('strikes', v_total, 'frozen', public.message_frozen(p_person), 'list', v_list);
END
$state$;
COMMENT ON FUNCTION public.standing_state(uuid, timestamptz) IS
  'Cursor stage 3 x1 (contract 1): the one reader of a person''s standing as of p_at (now when null): per track its live strikes (none once standing_clean_days passed with no newer one) and its limit''s end; the total, the freeze (message_frozen) and the live strikes'' list. Read by message_gate, message_fallback, screening_posting_gate, reveal_listing_contact, my_standing and the rules module. Reads only. Service role only.';
REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;

CREATE FUNCTION public.standing_apply(p_person uuid, p_track text, p_cause_kind text, p_cause_item uuid, p_code text, p_at timestamptz DEFAULT NULL)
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
    UPDATE public.standing_limits lm SET ended_at = v_at WHERE lm.strike_id = v_strike.id AND lm.ended_at IS NULL;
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
  INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code, created_at)
  VALUES (p_person, p_track, p_cause_kind, p_cause_item, p_code, v_severe, v_step, v_country, v_at)
  RETURNING * INTO v_strike;
  PERFORM public.notify_emit('standing.strike', p_person, NULL, 'strike:' || v_strike.id::text,
                             jsonb_build_object('kind', p_track, 'level', v_step::text));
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
$apply$;
COMMENT ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) IS
  'Cursor stage 3 x1 (contract 1): the one writer of a person''s strikes and limits, as of p_at (now when null). With a code: one strike per item, its step the count of the track''s strikes within standing_window_days: warned (1), limited (2 and 3, a limit of standing_limit_days_2 or _3), case (4, a staff case), frozen (a severe code; no limit); unchanged for an item already struck. With no code: the item''s strike and its limit end (overturned), a severe one never (unchanged). badValue for a missing argument or person. Tells standing.strike and standing.limit. Called by screening_apply and the appeal trigger. Service role only.';
REVOKE ALL ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) TO service_role;

CREATE FUNCTION public.my_standing()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx := public.door_context('reader');
  v_uid uuid := v_ctx.uid;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  RETURN public.standing_state(v_uid, NULL);
END
$door$;
COMMENT ON FUNCTION public.my_standing() IS
  'Cursor stage 3 x1 (contract 1): the caller''s own standing as standing_state answers it: the live strikes with their codes and steps, each track''s limit end, the freeze. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_standing() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_standing() TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_standing() TO service_role;

-- ------------------------------------------------------------ 4. an appeal overturned lifts its item's strike
CREATE FUNCTION public.standing_appeal_overturned()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $overturned$
BEGIN
  IF NEW.state = 'overturned' AND OLD.state = 'open' THEN
    PERFORM public.standing_apply(NEW.appellant_id, CASE WHEN NEW.item_kind = 'listing' THEN 'posting' ELSE 'messaging' END,
                                  NEW.item_kind, NEW.item_id, NULL, NULL);
  END IF;
  RETURN NULL;
END
$overturned$;
COMMENT ON FUNCTION public.standing_appeal_overturned() IS
  'Cursor stage 3 x1 (contract 3): after an appeal turns overturned, the appellant''s strike on its item ends with its limit (standing_apply with no code; a severe strike stays). A trigger; no caller.';
REVOKE ALL ON FUNCTION public.standing_appeal_overturned() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_appeal_overturned() TO service_role;
CREATE TRIGGER standing_appeal_overturned AFTER UPDATE OF state ON public.screening_appeals
  FOR EACH ROW EXECUTE FUNCTION public.standing_appeal_overturned();

-- ------------------------------------------------------------ 5. the readers, each whole
CREATE OR REPLACE FUNCTION public.message_gate(p_sender uuid, p_listing uuid)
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
  v_limit   text;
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
  IF public.seller_public_alias(p_sender) IS NULL THEN
    RETURN 'noPublicName';
  END IF;
  -- 4. the ad: live ones, and ended ones for DEC-652's days
  SELECT l.status, l.sold_at, l.expires_at INTO v_status, v_sold_at, v_expires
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
  -- 5. the ad's market has messaging off (a market with no row has it off)
  IF NOT coalesce((SELECT m.messaging_open FROM public.markets m WHERE m.country_code = v_country), false) THEN
    RETURN 'messagingClosed';
  END IF;
  -- 6. staff paused messages
  IF (public.pause_state() ->> 'messages')::boolean THEN
    RETURN 'paused';
  END IF;
  -- 7. a messaging limit (the ladder, DEC-663): the person still reads; the limit's end is the detail, as a door's code:detail
  v_limit := public.standing_state(p_sender) #>> '{messaging,limit_ends}';
  IF v_limit IS NOT NULL THEN
    RETURN 'messagingLimited:' || v_limit;
  END IF;
  RETURN NULL;
END
$gate$;
REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.message_fallback(p_message uuid)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $fallback$
DECLARE
  v_conv  public.conversations%ROWTYPE;
  v_msg   public.messages%ROWTYPE;
  v_days  integer;
  v_count integer;
  v_lang  text;
  v_rules text;
BEGIN
  -- the conversation's row lock first, as the store and the apply door take it; then the message as it stands under the lock
  SELECT c.* INTO v_conv FROM public.conversations c
   WHERE c.id = (SELECT m.conversation_id FROM public.messages m WHERE m.id = p_message)
     FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT m.* INTO v_msg FROM public.messages m WHERE m.id = p_message;
  -- a message the judge, or an earlier call, has moved answers its state as it stands
  IF v_msg.state <> 'pending' THEN
    RETURN v_msg.state;
  END IF;
  -- both people have written: each party has a delivered message in this conversation before this one
  IF v_conv.buyer_id IS NULL OR v_conv.seller_id IS NULL
     OR NOT EXISTS (SELECT 1 FROM public.messages o WHERE o.conversation_id = v_conv.id AND o.sender_id = v_conv.buyer_id
                       AND o.state = 'delivered' AND o.seq < v_msg.seq)
     OR NOT EXISTS (SELECT 1 FROM public.messages o WHERE o.conversation_id = v_conv.id AND o.sender_id = v_conv.seller_id
                       AND o.state = 'delivered' AND o.seq < v_msg.seq) THEN
    RETURN 'pending';
  END IF;
  -- HELD, in the contract's order. 1. the sender's account is younger than the market's trust days, or has fewer delivered messages than
  -- its trust count; a sender whose account is gone is held
  v_days := public.screening_dial('message_trust_days', v_conv.country_code)::integer;
  v_count := public.screening_dial('message_trust_count', v_conv.country_code)::integer;
  IF NOT EXISTS (SELECT 1 FROM public.profiles pr
                  WHERE pr.user_id = v_msg.sender_id AND pr.created_at <= now() - make_interval(days => v_days))
     OR (SELECT count(*) FROM (SELECT 1 FROM public.messages o
                                WHERE o.sender_id = v_msg.sender_id AND o.state = 'delivered' LIMIT v_count) s) < v_count THEN
    RETURN 'pending';
  END IF;
  -- 2. the message's language: the newest verdict that read one on this message, else on the sender's newest judged message of this
  -- conversation, proven for the conversation's market under that verdict's rules version; none read is not proven
  SELECT v.language, v.rules_version INTO v_lang, v_rules
    FROM public.screening_verdicts v
    JOIN public.messages o ON o.id = v.item_id
   WHERE v.item_kind = 'message' AND v.language IS NOT NULL
     AND o.conversation_id = v_conv.id AND o.sender_id = v_msg.sender_id
   ORDER BY (o.id = v_msg.id) DESC, v.created_at DESC, v.id DESC
   LIMIT 1;
  IF v_lang IS NULL OR NOT public.screening_language_proven(v_lang, v_conv.country_code::text, v_rules) THEN
    RETURN 'pending';
  END IF;
  -- 3. a live strike on either track (the ladder, DEC-663): the AI reads the person's every message first
  IF (public.standing_state(v_msg.sender_id) ->> 'strikes')::integer > 0 THEN
    RETURN 'pending';
  END IF;
  UPDATE public.messages m
     SET state = 'delivered', delivered_at = now(), judged_at = NULL
   WHERE m.id = v_msg.id;
  PERFORM public.message_notify_received(v_msg.id);
  RETURN 'delivered';
END
$fallback$;
REVOKE ALL ON FUNCTION public.message_fallback(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_fallback(uuid) TO service_role;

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
  IF (v_state ->> 'frozen')::boolean THEN
    PERFORM public.door_refuse('postingHeld');
  END IF;
  IF v_state #>> '{posting,limit_ends}' IS NOT NULL THEN
    PERFORM public.door_refuse('postingHeld', v_state #>> '{posting,limit_ends}');
  END IF;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_posting_gate(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_posting_gate(uuid) TO service_role;
COMMENT ON FUNCTION public.screening_posting_gate(uuid) IS
  'Cursor stage 2 T1, stage 3 x1: refuses postingHeld while the seller has an ad held with the severe mark (the pipeline''s hold) in a market whose switch is on, while the seller is frozen (standing_state), and while a posting limit lasts (its end the detail). A hold placed by hand from review carries no mark and stops no posting. Reads only. Asked at every posting door after its own gate. Service role only.';

CREATE OR REPLACE FUNCTION public.reveal_listing_contact(p_public_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid       uuid := auth.uid();
  v_row       public.listings%ROWTYPE;
  v_channels  jsonb;
  v_cap       integer;
  v_sellers   integer;
  v_today     integer;
  v_fresh     boolean;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'contact_reveal');
  -- C2a (Part C): a staff pause on contact reveals closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'reveals')::boolean THEN PERFORM public.door_refuse('paused', 'reveals'); END IF;
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  -- INC-786: held against a DELETE until the day's reveal row is written; an ad gone first is not there.
  SELECT * INTO v_row FROM public.listings WHERE public_id = p_public_id FOR KEY SHARE;
  IF NOT FOUND THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- D201 rule 11 — a sold ad has no contact; a draft, a removed or an expired ad none either. The owner always sees his own.
  IF v_row.seller_id <> v_uid AND v_row.status <> 'active' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  -- Bundle 22 turn 6 (the operator 2026-10-19: no use of an account without accepting) — a viewer who owes a Terms
  -- or Privacy acceptance reveals nothing until he has accepted; the owner always sees his own.
  IF v_row.seller_id <> v_uid AND public.legal_acceptance_pending(v_uid, v_row.id) THEN
    PERFORM public.door_refuse('acceptanceRequired');
  END IF;

  -- the ladder (DEC-663): while the viewer or the seller carries a live strike, no contact detail is shown
  IF v_row.seller_id <> v_uid
     AND ((public.standing_state(v_uid) ->> 'strikes')::integer > 0
          OR (public.standing_state(v_row.seller_id) ->> 'strikes')::integer > 0) THEN
    PERFORM public.door_refuse('contactHeld');
  END IF;

  IF v_row.seller_id <> v_uid
     AND NOT EXISTS (SELECT 1 FROM public.contact_reveals r
                      WHERE r.listing_id = v_row.id
                        AND r.viewer_id = v_uid
                        AND r.day = current_date) THEN
    -- D201 §6 (a) — DISTINCT SELLERS: ten different sellers in 24 hours is the ceiling (the dial, or the viewer's own
    -- override); this ad's seller does not count against it, so a viewer may always return to a seller he has reached.
    SELECT coalesce(o.max_count, d.max_count) INTO v_cap
      FROM public.rate_dials d
      LEFT JOIN public.rate_overrides o ON o.user_id = v_uid AND o.action = d.action
     WHERE d.action = 'contact_reveal_sellers';
    IF v_cap IS NULL THEN RAISE EXCEPTION 'unknown rate dial: contact_reveal_sellers'; END IF;
    SELECT count(DISTINCT l.seller_id) INTO v_sellers
      FROM public.contact_reveals r
      JOIN public.listings l ON l.id = r.listing_id
     WHERE r.viewer_id = v_uid
       AND r.created_at > now() - interval '24 hours'
       AND l.seller_id <> v_row.seller_id;
    IF v_sellers >= v_cap THEN
      -- INC-694 — the flag names a person: it carries his home country (Knowledge E3), from user_directory.
      INSERT INTO public.reveal_flags (viewer_id, day, sellers, home_country_code)
      VALUES (v_uid, current_date, v_sellers, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid))
      ON CONFLICT (viewer_id, day) DO UPDATE
        SET sellers = greatest(public.reveal_flags.sellers, EXCLUDED.sellers),
            hits = public.reveal_flags.hits + 1,
            last_at = now();
      RETURN jsonb_build_object('ok', false, 'reason', 'sellersCapReached',
                                'resets_at', (date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day') AT TIME ZONE 'utc');
    END IF;

    -- D201 §6 (b) — A NEW ACCOUNT: younger than 24 hours, with no listing and no reveal before today, is held to five
    -- reveals on its first day. Not a second dial: a ceiling computed here, under the 30-a-day gate at the door.
    SELECT (pr.created_at > now() - interval '24 hours')
           AND NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.seller_id = v_uid)
           AND NOT EXISTS (SELECT 1 FROM public.contact_reveals r WHERE r.viewer_id = v_uid AND r.day < current_date)
      INTO v_fresh
      FROM public.profiles pr WHERE pr.user_id = v_uid;
    IF coalesce(v_fresh, false) THEN
      SELECT count(*) INTO v_today FROM public.contact_reveals r
       WHERE r.viewer_id = v_uid AND r.day = current_date;
      IF v_today >= 5 THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'rateLimited',
                                  'resets_at', (date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day') AT TIME ZONE 'utc');
      END IF;
    END IF;

    -- INC-694 — the day row names the viewer: it carries his home country (Knowledge E3), from user_directory.
    INSERT INTO public.contact_reveals (listing_id, viewer_id, day, home_country_code)
    VALUES (v_row.id, v_uid, current_date, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid))
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
    INTO v_channels
    FROM jsonb_each(coalesce(v_row.contact_pref, '{}'::jsonb)) e
   WHERE e.key <> 'messages'
     AND coalesce((e.value->>'show')::boolean, false);

  RETURN jsonb_build_object('ok', true, 'channels', v_channels);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('reveal_listing_contact', 'contact_reveal', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.reveal_listing_contact(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reveal_listing_contact(text) TO authenticated;
GRANT ALL ON FUNCTION public.reveal_listing_contact(text) TO service_role;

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

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '9e331797c9cce640fb7a88ba8eedf995' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: the live body of public.message_gate is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- 7. a messaging limit (the ladder, DEC-663): the person still reads; the limit''s end is the detail, as a door''s code:detail' || chr(10) || '  v_limit := public.standing_state(p_sender) #>> ''{messaging,limit_ends}'';' || chr(10) || '  IF v_limit IS NOT NULL THEN' || chr(10) || '    RETURN ''messagingLimited:'' || v_limit;' || chr(10) || '  END IF;' || chr(10) || '  RETURN NULL;', ''))) <> length('  -- 7. a messaging limit (the ladder, DEC-663): the person still reads; the limit''s end is the detail, as a door''s code:detail' || chr(10) || '  v_limit := public.standing_state(p_sender) #>> ''{messaging,limit_ends}'';' || chr(10) || '  IF v_limit IS NOT NULL THEN' || chr(10) || '    RETURN ''messagingLimited:'' || v_limit;' || chr(10) || '  END IF;' || chr(10) || '  RETURN NULL;') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 2 of public.message_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- 7. a messaging limit (the ladder, DEC-663): the person still reads; the limit''s end is the detail, as a door''s code:detail' || chr(10) || '  v_limit := public.standing_state(p_sender) #>> ''{messaging,limit_ends}'';' || chr(10) || '  IF v_limit IS NOT NULL THEN' || chr(10) || '    RETURN ''messagingLimited:'' || v_limit;' || chr(10) || '  END IF;' || chr(10) || '  RETURN NULL;', '  -- 7. phase 2''s blocks, strikes and limits join here; nothing in this file' || chr(10) || '  RETURN NULL;');
  IF (length(v_src) - length(replace(v_src, '  v_country character(2);' || chr(10) || '  v_limit   text;' || chr(10) || 'BEGIN', ''))) <> length('  v_country character(2);' || chr(10) || '  v_limit   text;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 1 of public.message_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_country character(2);' || chr(10) || '  v_limit   text;' || chr(10) || 'BEGIN', '  v_country character(2);' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM 'b439491493fabcd428c0c8f572a89b74' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: public.message_gate differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.message_fallback(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'c6b6d001cdd553f2c9b0aa0e7efcfc45' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: the live body of public.message_fallback is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- 3. a live strike on either track (the ladder, DEC-663): the AI reads the person''s every message first' || chr(10) || '  IF (public.standing_state(v_msg.sender_id) ->> ''strikes'')::integer > 0 THEN' || chr(10) || '    RETURN ''pending'';' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('  -- 3. a live strike on either track (the ladder, DEC-663): the AI reads the person''s every message first' || chr(10) || '  IF (public.standing_state(v_msg.sender_id) ->> ''strikes'')::integer > 0 THEN' || chr(10) || '    RETURN ''pending'';' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 1 of public.message_fallback is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- 3. a live strike on either track (the ladder, DEC-663): the AI reads the person''s every message first' || chr(10) || '  IF (public.standing_state(v_msg.sender_id) ->> ''strikes'')::integer > 0 THEN' || chr(10) || '    RETURN ''pending'';' || chr(10) || '  END IF;' || chr(10) || '', '  -- (phase 2''s strike joins here)' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'ff432d77988420602caf96371f6897b2' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: public.message_fallback differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_posting_gate(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'c441f8b0e218064e1598d5de1e55e372' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: the live body of public.screening_posting_gate is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '  -- the ladder: a severe code freezes posting with messaging (DEC-454); a posting limit holds posting until its end (the detail)' || chr(10) || '  v_state := public.standing_state(p_seller);' || chr(10) || '  IF (v_state ->> ''frozen'')::boolean THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '  IF v_state #>> ''{posting,limit_ends}'' IS NOT NULL THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'', v_state #>> ''{posting,limit_ends}'');' || chr(10) || '  END IF;' || chr(10) || 'END', ''))) <> length('    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '  -- the ladder: a severe code freezes posting with messaging (DEC-454); a posting limit holds posting until its end (the detail)' || chr(10) || '  v_state := public.standing_state(p_seller);' || chr(10) || '  IF (v_state ->> ''frozen'')::boolean THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '  IF v_state #>> ''{posting,limit_ends}'' IS NOT NULL THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'', v_state #>> ''{posting,limit_ends}'');' || chr(10) || '  END IF;' || chr(10) || 'END') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 2 of public.screening_posting_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '  -- the ladder: a severe code freezes posting with messaging (DEC-454); a posting limit holds posting until its end (the detail)' || chr(10) || '  v_state := public.standing_state(p_seller);' || chr(10) || '  IF (v_state ->> ''frozen'')::boolean THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || '  IF v_state #>> ''{posting,limit_ends}'' IS NOT NULL THEN' || chr(10) || '    PERFORM public.door_refuse(''postingHeld'', v_state #>> ''{posting,limit_ends}'');' || chr(10) || '  END IF;' || chr(10) || 'END', '    PERFORM public.door_refuse(''postingHeld'');' || chr(10) || '  END IF;' || chr(10) || 'END');
  IF (length(v_src) - length(replace(v_src, '' || chr(10) || 'DECLARE' || chr(10) || '  v_state jsonb;' || chr(10) || 'BEGIN' || chr(10) || '  IF p_seller IS NULL THEN', ''))) <> length('' || chr(10) || 'DECLARE' || chr(10) || '  v_state jsonb;' || chr(10) || 'BEGIN' || chr(10) || '  IF p_seller IS NULL THEN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 1 of public.screening_posting_gate is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '' || chr(10) || 'DECLARE' || chr(10) || '  v_state jsonb;' || chr(10) || 'BEGIN' || chr(10) || '  IF p_seller IS NULL THEN', '' || chr(10) || 'BEGIN' || chr(10) || '  IF p_seller IS NULL THEN');
  IF md5(v_src) IS DISTINCT FROM 'c19146dd3efd6a239655c3776bfbc524' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: public.screening_posting_gate differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.reveal_listing_contact(text)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '81a4981ddf3e24b3fe1db83408edb8eb' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: the live body of public.reveal_listing_contact is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    PERFORM public.door_refuse(''acceptanceRequired'');' || chr(10) || '  END IF;' || chr(10) || '' || chr(10) || '  -- the ladder (DEC-663): while the viewer or the seller carries a live strike, no contact detail is shown' || chr(10) || '  IF v_row.seller_id <> v_uid' || chr(10) || '     AND ((public.standing_state(v_uid) ->> ''strikes'')::integer > 0' || chr(10) || '          OR (public.standing_state(v_row.seller_id) ->> ''strikes'')::integer > 0) THEN' || chr(10) || '    PERFORM public.door_refuse(''contactHeld'');' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> length('    PERFORM public.door_refuse(''acceptanceRequired'');' || chr(10) || '  END IF;' || chr(10) || '' || chr(10) || '  -- the ladder (DEC-663): while the viewer or the seller carries a live strike, no contact detail is shown' || chr(10) || '  IF v_row.seller_id <> v_uid' || chr(10) || '     AND ((public.standing_state(v_uid) ->> ''strikes'')::integer > 0' || chr(10) || '          OR (public.standing_state(v_row.seller_id) ->> ''strikes'')::integer > 0) THEN' || chr(10) || '    PERFORM public.door_refuse(''contactHeld'');' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 1 of public.reveal_listing_contact is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    PERFORM public.door_refuse(''acceptanceRequired'');' || chr(10) || '  END IF;' || chr(10) || '' || chr(10) || '  -- the ladder (DEC-663): while the viewer or the seller carries a live strike, no contact detail is shown' || chr(10) || '  IF v_row.seller_id <> v_uid' || chr(10) || '     AND ((public.standing_state(v_uid) ->> ''strikes'')::integer > 0' || chr(10) || '          OR (public.standing_state(v_row.seller_id) ->> ''strikes'')::integer > 0) THEN' || chr(10) || '    PERFORM public.door_refuse(''contactHeld'');' || chr(10) || '  END IF;' || chr(10) || '', '    PERFORM public.door_refuse(''acceptanceRequired'');' || chr(10) || '  END IF;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'b74fa7a9d9d790be83eaa2c85e02377e' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: public.reveal_listing_contact differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '68a03fc081460df5b4a6ccd70959e49a' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: the live body of public.screening_apply is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  -- the ladder (contract 1): a first reading''s refusal that is not all fixable, or a hold, strikes the seller''s posting track, once' || chr(10) || '  -- per ad; the class is the one mapping message_verdict_outcome holds (its hidden state)' || chr(10) || '  IF v_job.appeal_id IS NULL AND v_verdict.decision IN (''refuse'', ''hold'') THEN' || chr(10) || '    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    IF v_out ->> ''state'' = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '      v_strike := public.standing_apply((SELECT l.seller_id FROM public.listings l WHERE l.id = v_job.item_id), ''posting'', ''listing'',' || chr(10) || '                                        v_job.item_id, v_out ->> ''code'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '  IF v_verdict.decision = ''hold'' THEN', ''))) <> length('  -- the ladder (contract 1): a first reading''s refusal that is not all fixable, or a hold, strikes the seller''s posting track, once' || chr(10) || '  -- per ad; the class is the one mapping message_verdict_outcome holds (its hidden state)' || chr(10) || '  IF v_job.appeal_id IS NULL AND v_verdict.decision IN (''refuse'', ''hold'') THEN' || chr(10) || '    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    IF v_out ->> ''state'' = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '      v_strike := public.standing_apply((SELECT l.seller_id FROM public.listings l WHERE l.id = v_job.item_id), ''posting'', ''listing'',' || chr(10) || '                                        v_job.item_id, v_out ->> ''code'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '  IF v_verdict.decision = ''hold'' THEN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 3 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- the ladder (contract 1): a first reading''s refusal that is not all fixable, or a hold, strikes the seller''s posting track, once' || chr(10) || '  -- per ad; the class is the one mapping message_verdict_outcome holds (its hidden state)' || chr(10) || '  IF v_job.appeal_id IS NULL AND v_verdict.decision IN (''refuse'', ''hold'') THEN' || chr(10) || '    v_out := public.message_verdict_outcome(v_verdict.decision, v_verdict.codes);' || chr(10) || '    IF v_out ->> ''state'' = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '      v_strike := public.standing_apply((SELECT l.seller_id FROM public.listings l WHERE l.id = v_job.item_id), ''posting'', ''listing'',' || chr(10) || '                                        v_job.item_id, v_out ->> ''code'');' || chr(10) || '    END IF;' || chr(10) || '  END IF;' || chr(10) || '  IF v_verdict.decision = ''hold'' THEN', '  IF v_verdict.decision = ''hold'' THEN');
  IF (length(v_src) - length(replace(v_src, '    -- the ladder (contract 1): a hide of the strike-giving class strikes the sender''s messaging track, once per message' || chr(10) || '    IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '      v_strike := public.standing_apply(v_msg.sender_id, ''messaging'', ''message'', v_msg.id, v_out ->> ''code'');' || chr(10) || '    END IF;' || chr(10) || '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN', ''))) <> length('    -- the ladder (contract 1): a hide of the strike-giving class strikes the sender''s messaging track, once per message' || chr(10) || '    IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '      v_strike := public.standing_apply(v_msg.sender_id, ''messaging'', ''message'', v_msg.id, v_out ->> ''code'');' || chr(10) || '    END IF;' || chr(10) || '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 2 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- the ladder (contract 1): a hide of the strike-giving class strikes the sender''s messaging track, once per message' || chr(10) || '    IF v_target = ''hidden'' AND v_out ->> ''code'' IS NOT NULL THEN' || chr(10) || '      v_strike := public.standing_apply(v_msg.sender_id, ''messaging'', ''message'', v_msg.id, v_out ->> ''code'');' || chr(10) || '    END IF;' || chr(10) || '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN', '    IF v_target = ''delivered'' AND v_msg.state = ''pending'' THEN');
  IF (length(v_src) - length(replace(v_src, '  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || '  v_strike  text;' || chr(10) || 'BEGIN', ''))) <> length('  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || '  v_strike  text;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: change 1 of public.screening_apply is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || '  v_strike  text;' || chr(10) || 'BEGIN', '  v_msg     public.messages%ROWTYPE;' || chr(10) || '  v_out     jsonb;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM 'dd878f330a4c33821b95e4eb59b1d554' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 post: public.screening_apply differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the dials; the three tables closed; the functions' grants, flags and bodies as declared.
--   (b) the ladder on a scratch person, by time arguments: a strike 100 days ago and one now are each step 1 (the window); three more now
--       are a 7-day limit, a 30-day limit and a case for staff; a fifth adds no second open case; an item struck twice is unchanged.
--       standing_state counts them, answers the later limit's end, and answers none once 180 clean days pass.
--   (c) the gate: before any strike the scratch buyer may write; under the limit the gate answers messagingLimited with the limit's end.
--   (d) contact: the reveal door answers the buyer while clean and contactHeld once the buyer carries a strike, and to a clean viewer
--       while the seller carries one.
--   (e) a severe code: frozen, no limit; no overturn lifts it (the freeze itself is the held item, b2's path). An overturn ends a strike with its
--       limit: the limit's end falls back to the earlier limit's.
--   (f) a posting limit: the posting gate refuses postingHeld with the limit's end as its detail.
-- >>> BEGIN PROOF cursor-stage3-x1-file-2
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
  v_rule   text;
  v_sev    text;
  v_items  uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_out    text[] := ARRAY[]::text[];
  v_st     jsonb;
  v_got    text;
  v_ans    jsonb;
  v_fn     text;
  v_fns    text[] := ARRAY['public.standing_state(uuid,timestamptz)', 'public.standing_apply(uuid,text,text,uuid,text,timestamptz)',
                           'public.standing_appeal_overturned()', 'public.message_gate(uuid,uuid)', 'public.message_fallback(uuid)',
                           'public.screening_posting_gate(uuid)', 'public.screening_apply(uuid,uuid)'];
BEGIN
  -- (a) the catalog
  SELECT string_agg(d.dial || ':' || d.value || ':' || d.floor || ':' || d.ceiling || ':' || d.sealed, ',' ORDER BY d.dial) INTO v_got
    FROM public.screening_dials d WHERE d.country_code IS NULL AND d.dial LIKE 'standing\_%';
  IF v_got IS DISTINCT FROM 'standing_clean_days:180:90:365:true,standing_limit_days_2:7:1:14:true,standing_limit_days_3:30:7:30:true,standing_window_days:90:30:180:true' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (a): the dials are %', v_got;
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(ARRAY['public.standing_strikes', 'public.standing_limits', 'public.staff_cases']) t
              WHERE has_table_privilege('anon', t, 'SELECT') OR has_table_privilege('authenticated', t, 'SELECT')
                 OR has_table_privilege('authenticated', t, 'INSERT') OR has_table_privilege('authenticated', t, 'UPDATE')
                 OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = t::regclass)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (a): a new table is not closed';
  END IF;
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF has_function_privilege('anon', 'public.my_standing()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.my_standing()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.reveal_listing_contact(text)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.reveal_listing_contact(text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (a): the grants of a door differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.standing_state(uuid,timestamptz)'::regprocedure), chr(13), '')) IS DISTINCT FROM '07b74362f2149dc42b699869847ccd11'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.standing_apply(uuid,text,text,uuid,text,timestamptz)'::regprocedure), chr(13), '')) IS DISTINCT FROM '588cb7208559d9a2a2edb642275c8bee'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_standing()'::regprocedure), chr(13), '')) IS DISTINCT FROM '83088cfa17d8643b8e7d03254b62c97e'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.standing_appeal_overturned()'::regprocedure), chr(13), '')) IS DISTINCT FROM 'f7b96ed595e28f2a51fd330ac0068aa9'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '9e331797c9cce640fb7a88ba8eedf995'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.message_fallback(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'c6b6d001cdd553f2c9b0aa0e7efcfc45'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_posting_gate(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'c441f8b0e218064e1598d5de1e55e372'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.reveal_listing_contact(text)'::regprocedure), chr(13), '')) IS DISTINCT FROM '81a4981ddf3e24b3fe1db83408edb8eb'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.screening_apply(uuid,uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '68a03fc081460df5b4a6ccd70959e49a' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (a): a body differs from the one this file declares';
  END IF;
  SELECT p.code INTO v_rule FROM public.screening_policy p WHERE p.kind = 'rule' ORDER BY p.code LIMIT 1;
  SELECT p.code INTO v_sev FROM public.screening_policy p WHERE p.kind = 'severe' ORDER BY p.code LIMIT 1;
  IF v_rule IS NULL OR v_sev IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof: the policy holds no rule or no severe code';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x1f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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
      RAISE EXCEPTION 's3x1f2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 's3x1f2 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'contact_reveal', 1000 FROM unnest(ARRAY[v_a, v_b]) u ON CONFLICT DO NOTHING;

    -- (c) and (d) while clean: the buyer may write, and Show contact answers
    IF public.message_gate(v_a, v_ad) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (c): the clean buyer''s gate answers %', public.message_gate(v_a, v_ad);
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.reveal_listing_contact(v_pub);
  END;
  BEGIN
    IF v_ans ->> 'ok' IS DISTINCT FROM 'true' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (d): the clean buyer was not shown the contact: %', v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (b) the ladder: 100 days ago, then now (the window has passed: step 1 again)
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[1], v_rule, now() - interval '100 days');
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[2], v_rule, NULL);
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[3], v_rule, NULL);
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[4], v_rule, NULL);
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[5], v_rule, NULL);
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[6], v_rule, NULL);
    v_out := v_out || public.standing_apply(v_a, 'messaging', 'message', v_items[6], v_rule, NULL);
  END;
  BEGIN
    IF array_to_string(v_out, ',') IS DISTINCT FROM 'warned,warned,limited,limited,case,case,unchanged' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (b): the ladder answered %', array_to_string(v_out, ',');
    END IF;
    IF (SELECT string_agg(s.step::text, ',' ORDER BY s.created_at, s.step) FROM public.standing_strikes s WHERE s.person_id = v_a) IS DISTINCT FROM '1,1,2,3,4,4'
       OR (SELECT count(*) FROM public.standing_limits lm WHERE lm.person_id = v_a) <> 2
       OR (SELECT count(*) FROM public.staff_cases c WHERE c.person_id = v_a AND c.kind = 'strikes' AND c.state = 'open' AND c.track = 'messaging') <> 1
       OR (SELECT count(*) FROM public.notices n WHERE n.user_id = v_a AND n.event = 'standing.strike') <> 6
       OR (SELECT count(*) FROM public.notices n WHERE n.user_id = v_a AND n.event = 'standing.limit') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (b): the rows of the ladder differ';
    END IF;
    v_st := public.standing_state(v_a, NULL);
  END;
  BEGIN
    IF (v_st ->> 'strikes')::integer <> 6 OR (v_st #>> '{messaging,strikes}')::integer <> 6 OR (v_st #>> '{posting,strikes}')::integer <> 0
       OR (v_st #>> '{messaging,limit_ends}')::timestamptz NOT BETWEEN now() + interval '29 days 23 hours' AND now() + interval '30 days 1 hour'
       OR v_st #>> '{posting,limit_ends}' IS NOT NULL OR (v_st ->> 'frozen')::boolean OR jsonb_array_length(v_st -> 'list') <> 6 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (b): standing_state answered %', v_st;
    END IF;
    -- 180 clean days later nothing is live and no limit lasts
    v_st := public.standing_state(v_a, now() + interval '181 days');
  END;
  BEGIN
    IF (v_st ->> 'strikes')::integer <> 0 OR v_st #>> '{messaging,limit_ends}' IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (b): after 180 clean days standing_state answered %', v_st;
    END IF;
    -- (c) the gate under the limit
    v_got := public.message_gate(v_a, v_ad);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'messagingLimited:' || (public.standing_state(v_a, NULL) #>> '{messaging,limit_ends}') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (c): the limited buyer''s gate answers %', v_got;
    END IF;
    -- (d) the buyer carries strikes: Show contact is refused
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.reveal_listing_contact(v_pub);
  END;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_ans ->> 'message' IS DISTINCT FROM 'contactHeld' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (d): the struck buyer was answered %', v_ans;
    END IF;
    -- (e) the overturn of the 30-day strike ends its limit: the limit's end falls back to the 7-day one
    v_got := public.standing_apply(v_a, 'messaging', 'message', v_items[4], NULL, NULL);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'overturned'
       OR (public.standing_state(v_a, NULL) #>> '{messaging,limit_ends}')::timestamptz NOT BETWEEN now() + interval '6 days 23 hours' AND now() + interval '7 days 1 hour'
       OR NOT EXISTS (SELECT 1 FROM public.standing_limits lm JOIN public.standing_strikes s ON s.id = lm.strike_id
                       WHERE s.item_id = v_items[4] AND lm.ended_at IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (e): the overturn answered % and left %', v_got, public.standing_state(v_a, NULL);
    END IF;
    -- (d) the other direction: the buyer's strikes cleared by hand (the proof's own rows), the seller struck: the buyer is refused the
    -- seller's contact
    UPDATE public.standing_strikes SET overturned_at = now() WHERE person_id = v_a AND overturned_at IS NULL;
    v_got := public.standing_apply(v_b, 'messaging', 'message', gen_random_uuid(), v_rule, NULL);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.reveal_listing_contact(v_pub);
  END;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'warned' OR (public.standing_state(v_a, NULL) ->> 'strikes')::integer <> 0
       OR v_ans ->> 'message' IS DISTINCT FROM 'contactHeld' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (d): a clean viewer of a struck seller was answered %', v_ans;
    END IF;
    -- (e) a severe code on the seller's ad: frozen, no limit
    v_got := public.standing_apply(v_b, 'posting', 'listing', v_ad, v_sev, NULL);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'frozen'
       OR NOT EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id = v_b AND s.severe AND s.step = 1 AND s.track = 'posting')
       OR EXISTS (SELECT 1 FROM public.standing_limits lm WHERE lm.person_id = v_b) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (e): the severe code answered %', v_got;
    END IF;
    v_got := public.standing_apply(v_b, 'posting', 'listing', v_ad, NULL, NULL);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'unchanged'
       OR NOT EXISTS (SELECT 1 FROM public.standing_strikes s WHERE s.person_id = v_b AND s.severe AND s.overturned_at IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (e): an overturn lifted a severe strike (%)', v_got;
    END IF;
    -- (f) a posting limit on the buyer: two posting strikes now
    v_got := public.standing_apply(v_a, 'posting', 'listing', gen_random_uuid(), v_rule, NULL);
    v_got := v_got || ',' || public.standing_apply(v_a, 'posting', 'listing', gen_random_uuid(), v_rule, NULL);
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'warned,limited' THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (f): two posting strikes answered %', v_got;
    END IF;
    BEGIN
      PERFORM public.screening_posting_gate(v_a);
      v_got := 'passed';
    EXCEPTION WHEN SQLSTATE 'P0D01' THEN
      v_got := SQLERRM;
    END;
  END;
  BEGIN
    IF v_got IS DISTINCT FROM 'postingHeld:' || (public.standing_state(v_a, NULL) #>> '{posting,limit_ends}') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof (f): the limited seller''s posting gate answered %', v_got;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1f2-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.standing_strikes WHERE person_id IN (v_a, v_b)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1-file-2

REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.my_standing() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_standing() TO authenticated;
GRANT EXECUTE ON FUNCTION public.my_standing() TO service_role;
REVOKE ALL ON FUNCTION public.standing_appeal_overturned() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_appeal_overturned() TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261219170100') ON CONFLICT DO NOTHING;
