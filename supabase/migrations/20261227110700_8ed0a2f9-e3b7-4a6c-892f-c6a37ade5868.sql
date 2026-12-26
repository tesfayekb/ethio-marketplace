-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 8 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 10, A LIMIT'S MARKET ROW IS READ EVERYWHERE (INC-1728): a standing, the pace of a message's e-mail and a seller's
--   tools read each limit with the row's own country.
-- Chained after the mark 20261227130600; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130600') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the mark 20261227130600 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130700') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the mark 20261227130700 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_dial(text, text)'::regprocedure)
     IS DISTINCT FROM 'ca14cb20932ac1ade713176d8af237be' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live screening_dial is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.standing_apply(uuid, text, text, uuid, text, timestamptz)'::regprocedure)
     IS DISTINCT FROM 'facda17dd12138efd64023335b74e7b5' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live standing_apply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.standing_state(uuid, timestamptz)'::regprocedure)
     IS DISTINCT FROM '0854d346b19853600a1ba9595344854f' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live standing_state is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notice_outbox_pace()'::regprocedure)
     IS DISTINCT FROM 'b32e43b0bd8ae62b4aea6dca1381ebc1' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live notice_outbox_pace is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.saved_reply_set(uuid, text)'::regprocedure)
     IS DISTINCT FROM '986ce8d7f11fdfdd3ed6fe12028f74a5' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live saved_reply_set is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.seller_away_set(timestamptz, text, boolean)'::regprocedure)
     IS DISTINCT FROM '10d0341131396a1acd3d3963c51c69b6' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live seller_away_set is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.seller_reply_speed(text)'::regprocedure)
     IS DISTINCT FROM 'c9afc560cee1cbae2f452282fc727650' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8: the live seller_reply_speed is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 0. one lookup of a limit: the market's row, else the site's
CREATE FUNCTION public.dial_in_market(p_dial text, p_country text)
RETURNS numeric
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $dial$
DECLARE
  v_value numeric;
BEGIN
  SELECT d.value INTO v_value FROM public.screening_dials d
   WHERE d.dial = p_dial AND (d.country_code = p_country OR d.country_code IS NULL)
   ORDER BY d.country_code NULLS LAST LIMIT 1;
  -- a missing row is the site's own fault, never a refusal a person meets: a reader every notice passes would hand it to every door
  IF NOT FOUND THEN RAISE EXCEPTION 'dial_in_market: the site row of a dial is missing' USING DETAIL = p_dial; END IF;
  RETURN v_value;
END
$dial$;
COMMENT ON FUNCTION public.dial_in_market(text, text) IS
  'cursor-stage3-x3 (contract 10): a limit in a market, its own row or the site''s. screening_dial is the same lookup with a refusal for a name a caller sends.';
REVOKE ALL ON FUNCTION public.dial_in_market(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.dial_in_market(text, text) TO service_role;

CREATE OR REPLACE FUNCTION public.screening_dial(p_dial text, p_country text DEFAULT NULL)
RETURNS numeric
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial = p_dial AND d.country_code IS NULL) THEN
    PERFORM public.door_refuse('unknownDial', p_dial);
  END IF;
  -- cursor-stage3-x3 (contract 10): the one lookup
  RETURN public.dial_in_market(p_dial, p_country);
END
$function$;

-- ------------------------------------------------------------ 1. a person's standing: the person's own country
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
  -- cursor-stage3-x3 (contract 10): the ladder of the person's own market
  SELECT d.home_country_code INTO v_country FROM public.user_directory d WHERE d.user_id = p_person;
  v_window := public.dial_in_market('standing_window_days', v_country);
  v_days2 := public.dial_in_market('standing_limit_days_2', v_country);
  v_days3 := public.dial_in_market('standing_limit_days_3', v_country);
  v_severe := EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = p_code AND p.kind = 'severe');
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
$apply$;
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
  -- cursor-stage3-x3 (contract 10): the clean days of the person's own market
  v_clean := public.dial_in_market('standing_clean_days', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = p_person));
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
$state$;

-- ------------------------------------------------------------ 2. the pace of a message's e-mail: its reader's own country
CREATE OR REPLACE FUNCTION public.notice_outbox_pace()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $pace$
DECLARE
  v_event text;
  v_kind  text;
  v_pace  public.message_mail_pace%ROWTYPE;
  v_mins  numeric;
BEGIN
  IF NEW.channel <> 'email' THEN
    RETURN NEW;
  END IF;
  SELECT n.event, n.facts ->> 'kind' INTO v_event, v_kind FROM public.notices n WHERE n.id = NEW.notice_id;
  IF v_event IS NULL OR v_event NOT IN ('messages.received_buying', 'messages.received_selling', 'messages.received_shop') THEN
    RETURN NEW;
  END IF;
  -- the reminder of a conversation still unopened is its own e-mail, outside the pace (DEC-676)
  IF v_kind IS NOT DISTINCT FROM 'reminder' THEN
    RETURN NEW;
  END IF;
  INSERT INTO public.message_mail_pace (user_id, home_country_code)
  VALUES (NEW.user_id, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = NEW.user_id))
  ON CONFLICT (user_id) DO NOTHING;
  SELECT * INTO v_pace FROM public.message_mail_pace p WHERE p.user_id = NEW.user_id FOR UPDATE;
  -- told once and not back since: no second e-mail until the person returns (DEC-675)
  IF v_pace.mailed_at IS NOT NULL AND (v_pace.returned_at IS NULL OR v_pace.returned_at < v_pace.mailed_at) THEN
    RETURN NULL;
  END IF;
  -- cursor-stage3-x3 (contract 10): the pace of the person's own market (a notice to a person names no country of its own)
  v_mins := public.dial_in_market('message_mail_pace_minutes', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = NEW.user_id));
  UPDATE public.message_mail_pace p SET mailed_at = now() WHERE p.user_id = NEW.user_id;
  NEW.run_after := greatest(NEW.run_after, now() + make_interval(mins => v_mins::integer));
  RETURN NEW;
END
$pace$;

-- ------------------------------------------------------------ 3. a seller's tools: the seller's own country
CREATE OR REPLACE FUNCTION public.saved_reply_set(p_reply uuid, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_text text;
  v_row  public.saved_replies%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_reply IS NULL THEN
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_ctx.uid FOR KEY SHARE;
    IF (SELECT count(*) FROM public.saved_replies r WHERE r.user_id = v_ctx.uid) >= public.screening_dial('saved_replies_max', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid)) THEN
      PERFORM public.door_refuse('savedReplyLimit');
    END IF;
    INSERT INTO public.saved_replies (user_id, body, home_country_code)
    VALUES (v_ctx.uid, v_text, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
    RETURNING * INTO v_row;
  ELSE
    UPDATE public.saved_replies r SET body = v_text
     WHERE r.id = p_reply AND r.user_id = v_ctx.uid
    RETURNING * INTO v_row;
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'reply'); END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'reply', v_row.id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_reply_set', 'seller_tools', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.seller_away_set(p_until timestamptz, p_text text, p_hide boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_text text;
  v_row  public.seller_tools%ROWTYPE;
  v_hid  boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  -- the Away text reaches buyers: a person who owes an acceptance sets none until it is given
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  -- cursor-stage3-x1b (DEC-713): whether the ads are hidden now, the row held to the end of the call: only a change of it moves ads
  SELECT t.away_hides INTO v_hid FROM public.seller_tools t WHERE t.user_id = v_ctx.uid FOR UPDATE;
  v_hid := coalesce(v_hid, false);
  IF p_until IS NULL THEN
    -- Away off; the text stays for next time, and hidden ads come back
    UPDATE public.seller_tools SET away_until = NULL, away_hides = false WHERE user_id = v_ctx.uid AND away_until IS NOT NULL;
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    IF v_hid THEN
      PERFORM public.feed_reindex_enqueue_listings(ARRAY(
        SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN ('active', 'sold')));
    END IF;
    RETURN jsonb_build_object('ok', true, 'away', false);
  END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit()
     OR p_hide IS NULL OR p_until <= now() OR p_until > now() + make_interval(days => public.screening_dial('away_max_days', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))::integer) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- not judged here (ruling 1): each Away reply the store writes from this text waits for the judge as any message
  INSERT INTO public.seller_tools (user_id, away_until, away_text, away_hides, home_country_code)
  VALUES (v_ctx.uid, p_until, v_text, p_hide, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
  ON CONFLICT (user_id) DO UPDATE
     SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text, away_hides = EXCLUDED.away_hides
  RETURNING * INTO v_row;
  -- the seller's shown ads leave the index, or come back to it, with its next minute's drain
  IF v_row.away_hides IS DISTINCT FROM v_hid THEN
    PERFORM public.feed_reindex_enqueue_listings(ARRAY(
      SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN ('active', 'sold')));
  END IF;
  RETURN jsonb_build_object('ok', true, 'away', true, 'until', v_row.away_until, 'hide', v_row.away_hides);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('seller_away_set', 'seller_tools', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.seller_reply_speed(p_listing text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_seller uuid;
  v_row    public.seller_tools%ROWTYPE;
BEGIN
  IF p_listing IS NULL OR p_listing !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    RETURN NULL;
  END IF;
  SELECT l.seller_id INTO v_seller FROM public.listings l WHERE l.public_id = p_listing AND l.status IN ('active', 'reduced');
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT t.* INTO v_row FROM public.seller_tools t WHERE t.user_id = v_seller;
  -- shown only from reply_speed_min answered conversations: fewer says nothing true
  RETURN jsonb_build_object('minutes', CASE WHEN coalesce(v_row.reply_count, 0) >= public.screening_dial('reply_speed_min', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_seller))
                                            THEN v_row.reply_minutes END);
END
$door$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.screening_dial(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_dial(text, text) TO service_role;
REVOKE ALL ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_apply(uuid, text, text, uuid, text, timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.notice_outbox_pace() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_outbox_pace() TO service_role;
REVOKE ALL ON FUNCTION public.saved_reply_set(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saved_reply_set(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.seller_away_set(timestamptz, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.seller_away_set(timestamptz, text, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.seller_reply_speed(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.seller_reply_speed(text) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-8
-- each moved reader answers a scratch market's own row: (a) a standing; (b) the mail pace; (c) a saved reply, Away and the reply speed
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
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
  v_note   uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f8-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 8 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 8 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_s]) u, unnest(ARRAY['seller_tools']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, w.value, d.floor, d.ceiling, d.is_switch, d.sealed
      FROM (VALUES ('standing_limit_days_2', 2), ('standing_clean_days', 90), ('message_mail_pace_minutes', 5), ('saved_replies_max', 1), ('away_max_days', 1), ('reply_speed_min', 1)) w(dial, value)
      JOIN public.screening_dials d ON d.dial = w.dial AND d.country_code IS NULL;
    -- (a)
    v_got := public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), 'e2e_code', now() - interval '1 second');
    v_got := v_got || ' ' || public.standing_apply(v_a, 'messaging', 'message', gen_random_uuid(), 'e2e_code', now());
    v_got := v_got || ' ' || (SELECT (l.ends_at = now() + interval '2 days')::text FROM public.standing_limits l WHERE l.person_id = v_a);
    v_got := v_got || ' ' || (public.standing_state(v_a, now() + interval '80 days') ->> 'strikes');
    v_got := v_got || ' ' || (public.standing_state(v_a, now() + interval '100 days') ->> 'strikes');
    IF v_got IS DISTINCT FROM 'warned limited true 2 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 8 proof (a): the standing answered %', v_got; END IF;
    -- (b)
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES ('messages.received_buying', v_a, 'e2e-mig:' || v_a::text, '{}'::jsonb) RETURNING id INTO v_note;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id) VALUES (v_note, 'email', v_a);
    v_got := (SELECT (o.run_after = now() + interval '5 minutes')::text FROM public.notice_outbox o WHERE o.notice_id = v_note);
    IF v_got IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 8 proof (b): the pace answered %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    v_got := (public.saved_reply_set(NULL, 'an e2e reply') ->> 'ok');
    v_got := v_got || ' ' || (public.saved_reply_set(NULL, 'an e2e reply') ->> 'message');
    v_got := v_got || ' ' || (public.seller_away_set(now() + interval '2 days', 'an e2e away', false) ->> 'message');
    v_got := v_got || ' ' || (public.seller_away_set(now() + interval '12 hours', 'an e2e away', false) ->> 'ok');
    UPDATE public.seller_tools SET reply_count = 1, reply_minutes = 9 WHERE user_id = v_s;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || coalesce(public.seller_reply_speed(v_pub) ->> 'minutes', 'none');
    IF v_got IS DISTINCT FROM 'true savedReplyLimit badValue true 9' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 8 proof (c): the seller''s tools answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-8-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-8-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f8-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 8 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-8
INSERT INTO public.migration_marks (version) VALUES ('20261227130700') ON CONFLICT DO NOTHING;
