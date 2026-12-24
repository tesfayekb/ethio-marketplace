-- e2e-areas: messages, admin-monetisation, admin-countries, my-listings
-- cursor-stage3-x2 file 1 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 1, A MARKET'S FEATURES (DEC-720): one table of features, one row per market and feature, one reader; the two
--   old switches (markets.messaging_open, market_settings.paid_levels) move into it and are dropped. No real market's
--   feature is turned on or marked ready here.
-- Chained after the mark 20261223160000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261223160000') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the mark 20261223160000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224030000') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: a mark at or past 20261224030000 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.message_gate(uuid,uuid,uuid,uuid)'::regprocedure)
     IS DISTINCT FROM 'f61a742d624b1f445f5b442a06a1485c' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live message_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_messaging(text)'::regprocedure)
     IS DISTINCT FROM 'e9ca273c03d84c666a217ebf96401277' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live listing_messaging is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.promote_options(uuid)'::regprocedure)
     IS DISTINCT FROM 'a434782eefe6bce9bb16a1c2604cbd0a' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live promote_options is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.set_listing_level(uuid,text)'::regprocedure)
     IS DISTINCT FROM '6bf9af3d6a3103aa69b1047c30b6ada4' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live set_listing_level is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.set_listing_reach(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'ee3e01f89b2ca6f6ae10b6ba9221c432' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live set_listing_reach is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_save_market_settings(integer,text,boolean,character,integer,integer)'::regprocedure)
     IS DISTINCT FROM '9d7a6d5a3def8e5ed80a8e1394ce153b' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live admin_save_market_settings is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_list_monetisation()'::regprocedure)
     IS DISTINCT FROM 'cf98d052dd78670623c02587a38efa46' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live admin_list_monetisation is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_set_market(text,jsonb)'::regprocedure)
     IS DISTINCT FROM 'cb6ea98697d244470b3e756d88681e56' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live admin_set_market is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_markets()'::regprocedure)
     IS DISTINCT FROM '496bd2c814577437004266f1b03fbc1e' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1: the live admin_markets is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ the kinds: a feature is a row
CREATE TABLE public.market_feature_kinds (
  feature     text PRIMARY KEY CHECK (feature ~ '^[a-z][a-z0-9_]{1,31}$'),
  -- a feature that charges people: opening a market never turns it on
  charges     boolean NOT NULL DEFAULT false,
  -- the state a new market's row is born with (a feature that charges takes the row for every other market instead)
  first_state text NOT NULL DEFAULT 'not_ready' CHECK (first_state IN ('not_ready', 'off')),
  sort        integer NOT NULL DEFAULT 100,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.market_feature_kinds IS
  'cursor-stage3-x2 (DEC-720): the features a market can have. Service-only; read through market_feature_on and admin_markets.';
REVOKE ALL ON public.market_feature_kinds FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.market_feature_kinds TO service_role;
ALTER TABLE public.market_feature_kinds ENABLE ROW LEVEL SECURITY;
CREATE POLICY market_feature_kinds_deny_select ON public.market_feature_kinds FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY market_feature_kinds_deny_insert ON public.market_feature_kinds FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY market_feature_kinds_deny_update ON public.market_feature_kinds FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY market_feature_kinds_deny_delete ON public.market_feature_kinds FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER market_feature_kinds_updated_at BEFORE UPDATE ON public.market_feature_kinds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.market_features (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- NULL is the row for every other market, as market_settings has one: held for a feature that charges alone
  country_code character(2) NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  feature      text NOT NULL REFERENCES public.market_feature_kinds (feature) ON UPDATE CASCADE ON DELETE RESTRICT,
  state        text NOT NULL CHECK (state IN ('not_ready', 'off', 'on')),
  on_since     timestamptz NULL,
  -- switched for this market by itself: the row for every other market no longer reaches it
  own          boolean NOT NULL DEFAULT false,
  changed_by   uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT market_features_market_feature_unique UNIQUE NULLS NOT DISTINCT (country_code, feature),
  CONSTRAINT market_features_since_check CHECK ((state = 'on') = (on_since IS NOT NULL))
);
COMMENT ON TABLE public.market_features IS
  'cursor-stage3-x2 (DEC-720): one row per market and feature: not_ready, off or on. Service-only; whether a feature is on is answered by market_feature_on alone (CF-MKF-1).';
CREATE INDEX market_features_feature_idx ON public.market_features (feature);
CREATE INDEX market_features_changed_by_idx ON public.market_features (changed_by);
REVOKE ALL ON public.market_features FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.market_features TO service_role;
ALTER TABLE public.market_features ENABLE ROW LEVEL SECURITY;
CREATE POLICY market_features_deny_select ON public.market_features FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY market_features_deny_insert ON public.market_features FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY market_features_deny_update ON public.market_features FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY market_features_deny_delete ON public.market_features FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER market_features_updated_at BEFORE UPDATE ON public.market_features
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.market_features
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');

-- a row's own day it was turned on: stamped with the state, so no writer can leave the two apart
CREATE FUNCTION public.market_features_stamp()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $stamp$
BEGIN
  IF NEW.state <> 'on' THEN
    NEW.on_since := NULL;
  ELSIF NEW.on_since IS NULL THEN
    NEW.on_since := now();
  END IF;
  RETURN NEW;
END
$stamp$;
REVOKE ALL ON FUNCTION public.market_features_stamp() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER market_features_stamp BEFORE INSERT OR UPDATE OF state, on_since ON public.market_features
  FOR EACH ROW EXECUTE FUNCTION public.market_features_stamp();

-- ------------------------------------------------------------ the fill: once, from the two old columns
INSERT INTO public.market_feature_kinds (feature, charges, first_state, sort)
VALUES ('messages', false, 'not_ready', 10), ('shops', false, 'not_ready', 20), ('paid_ads', true, 'off', 30);
INSERT INTO public.market_features (country_code, feature, state, on_since)
SELECT NULL, 'paid_ads', CASE WHEN s.paid_levels THEN 'on' ELSE 'off' END, s.paid_levels_since
  FROM public.market_settings s WHERE s.country_code IS NULL;
INSERT INTO public.market_features (country_code, feature, state)
SELECT NULL, 'paid_ads', 'off'
 WHERE NOT EXISTS (SELECT 1 FROM public.market_features f WHERE f.country_code IS NULL AND f.feature = 'paid_ads');
INSERT INTO public.market_features (country_code, feature, state)
SELECT m.country_code, 'messages', CASE WHEN m.messaging_open THEN 'on' ELSE 'not_ready' END FROM public.markets m;
INSERT INTO public.market_features (country_code, feature, state)
SELECT m.country_code, 'shops', 'not_ready' FROM public.markets m;
INSERT INTO public.market_features (country_code, feature, state, on_since)
SELECT m.country_code, 'paid_ads', CASE WHEN s.paid_levels THEN 'on' ELSE 'off' END, s.paid_levels_since
  FROM public.markets m
  LEFT JOIN LATERAL (SELECT x.paid_levels, x.paid_levels_since FROM public.market_settings x
                      WHERE x.country_code = m.country_code OR x.country_code IS NULL
                      ORDER BY (x.country_code IS NULL) LIMIT 1) s ON true;

-- a new market has every feature, and a new feature has every market (CF-MKF-2)
CREATE FUNCTION public.market_features_fill()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fill$
BEGIN
  IF TG_TABLE_NAME = 'market_feature_kinds' THEN
    IF NEW.charges THEN
      INSERT INTO public.market_features (country_code, feature, state) VALUES (NULL, NEW.feature, 'off') ON CONFLICT DO NOTHING;
    END IF;
    INSERT INTO public.market_features (country_code, feature, state)
    SELECT m.country_code, NEW.feature, NEW.first_state FROM public.markets m
    ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO public.market_features (country_code, feature, state, on_since)
    SELECT NEW.country_code, k.feature, coalesce(d.state, k.first_state), d.on_since
      FROM public.market_feature_kinds k
      LEFT JOIN public.market_features d ON k.charges AND d.country_code IS NULL AND d.feature = k.feature
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NULL;
END
$fill$;
REVOKE ALL ON FUNCTION public.market_features_fill() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER market_features_fill AFTER INSERT ON public.markets
  FOR EACH ROW EXECUTE FUNCTION public.market_features_fill();
CREATE TRIGGER market_features_fill AFTER INSERT ON public.market_feature_kinds
  FOR EACH ROW EXECUTE FUNCTION public.market_features_fill();

-- ------------------------------------------------------------ the one reader, the staff's list and the one writer
CREATE FUNCTION public.market_feature_on(p_country character, p_feature text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $on$
  -- the market's own row, else the row for every other market, else off (a country that is no market has nothing on)
  SELECT coalesce((SELECT f.state = 'on' FROM public.market_features f
                    WHERE f.feature = p_feature AND (f.country_code = p_country OR f.country_code IS NULL)
                    ORDER BY (f.country_code IS NULL) LIMIT 1), false)
$on$;
CREATE FUNCTION public.market_feature_row(p_country character, p_feature text)
RETURNS public.market_features
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $row$
  -- the stored row itself, for the consoles that show and save it: a NULL country is the row for every other market
  SELECT f.* FROM public.market_features f WHERE f.feature = p_feature AND f.country_code IS NOT DISTINCT FROM p_country
$row$;
CREATE FUNCTION public.market_features_of(p_country character)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $list$
  SELECT coalesce(jsonb_agg(jsonb_build_object('feature', f.feature, 'state', f.state, 'charges', k.charges) ORDER BY k.sort, k.feature), '[]'::jsonb)
    FROM public.market_features f JOIN public.market_feature_kinds k ON k.feature = f.feature
   WHERE f.country_code = p_country
$list$;
CREATE FUNCTION public.market_feature_write(p_country character, p_feature text, p_state text, p_since timestamptz, p_by uuid)
RETURNS void
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $write$
DECLARE
  v_was text;
BEGIN
  SELECT f.state INTO v_was FROM public.market_features f
   WHERE f.feature = p_feature AND f.country_code IS NOT DISTINCT FROM p_country FOR UPDATE;
  INSERT INTO public.market_features (country_code, feature, state, on_since, own, changed_by)
  VALUES (p_country, p_feature, p_state, p_since, p_country IS NOT NULL, p_by)
  ON CONFLICT ON CONSTRAINT market_features_market_feature_unique DO UPDATE
    SET state = EXCLUDED.state, on_since = EXCLUDED.on_since, own = EXCLUDED.own, changed_by = EXCLUDED.changed_by;
  -- the row for every other market reaches each market never switched by itself, with no settings of its own, that still stands as that row stood
  IF p_country IS NULL THEN
    UPDATE public.market_features f
       SET state = p_state, on_since = p_since, changed_by = p_by
     WHERE f.feature = p_feature AND f.country_code IS NOT NULL AND NOT f.own AND f.state = coalesce(v_was, 'off')
       AND NOT EXISTS (SELECT 1 FROM public.market_settings s WHERE s.country_code = f.country_code);
  END IF;
END
$write$;
CREATE FUNCTION public.market_features_open(p_country character, p_by uuid)
RETURNS text[]
LANGUAGE sql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $open$
  -- a market that opens: what is ready and free goes on; what charges, and what is not ready, stays
  WITH turned AS (
    UPDATE public.market_features f SET state = 'on', changed_by = p_by
      FROM public.market_feature_kinds k
     WHERE k.feature = f.feature AND NOT k.charges AND f.country_code = p_country AND f.state = 'off'
    RETURNING f.feature)
  SELECT coalesce(array_agg(t.feature ORDER BY t.feature), '{}'::text[]) FROM turned t
$open$;
REVOKE ALL ON FUNCTION public.market_feature_on(character, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_feature_on(character, text) TO service_role;
REVOKE ALL ON FUNCTION public.market_feature_row(character, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_feature_row(character, text) TO service_role;
REVOKE ALL ON FUNCTION public.market_features_of(character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_features_of(character) TO service_role;
REVOKE ALL ON FUNCTION public.market_feature_write(character, text, text, timestamptz, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_feature_write(character, text, text, timestamptz, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.market_features_open(character, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.market_features_open(character, uuid) TO service_role;

-- ------------------------------------------------------------ the readers of the two old columns
CREATE OR REPLACE FUNCTION public.message_gate(p_sender uuid, p_listing uuid, p_conversation uuid DEFAULT NULL, p_other uuid DEFAULT NULL)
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
  v_seller  uuid;
  v_other   uuid;
  v_closed  timestamptz;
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
  SELECT l.status, l.sold_at, l.expires_at, l.seller_id INTO v_status, v_sold_at, v_expires, v_seller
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
  -- 4a. cursor-stage3-x1 (DEC-682): the conversation, when one is named, is this ad's and the sender's, and no person ended it;
  -- the other person is its other party, or for a first message p_other (the asker a seller answers privately, ruling 1) or else
  -- the ad's seller; a block between the two, either way round, refuses either's new message
  IF p_conversation IS NOT NULL THEN
    SELECT CASE WHEN c.buyer_id = p_sender THEN c.seller_id ELSE c.buyer_id END INTO v_other
      FROM public.conversations c
     WHERE c.id = p_conversation AND c.listing_id = p_listing AND p_sender IN (c.buyer_id, c.seller_id);
    IF NOT FOUND THEN
      RETURN 'badValue';
    END IF;
    SELECT max(p.ended_at) INTO v_closed FROM public.conversation_parties p WHERE p.conversation_id = p_conversation;
    IF v_closed IS NOT NULL THEN
      RETURN 'conversationEnded';
    END IF;
  ELSE
    v_other := coalesce(p_other, v_seller);
  END IF;
  IF EXISTS (SELECT 1 FROM public.conversation_blocks b
              WHERE b.lifted_at IS NULL
                AND ((b.blocker_id = p_sender AND b.blocked_id = v_other) OR (b.blocker_id = v_other AND b.blocked_id = p_sender))) THEN
    RETURN 'blocked';
  END IF;
  -- 5. the ad's market has messaging off (a market with no row has it off)
  IF NOT public.market_feature_on(v_country, 'messages') THEN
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
CREATE OR REPLACE FUNCTION public.listing_messaging(p_listing text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx    public.door_ctx;
  v_id     uuid;
  v_seller uuid;
  v_status text;
  v_open   boolean := false;
BEGIN
  v_ctx := public.door_context('public');
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id, l.seller_id, l.status INTO v_id, v_seller, v_status FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  -- open: the ad takes a first message (message_store's rule for a new conversation) and its market has messaging on (message_gate's);
  -- an ad that is not there and one a visitor may not see answer alike
  IF v_status IN ('active', 'reduced') THEN
    v_open := public.market_feature_on(public.listing_place_country(v_id), 'messages');
  END IF;
  IF v_ctx.uid IS NULL THEN
    RETURN jsonb_build_object('open', v_open);
  END IF;
  RETURN jsonb_build_object('open', v_open, 'own', coalesce(v_seller = v_ctx.uid, false),
                            'conversation', (SELECT c.id FROM public.conversations c WHERE c.listing_id = v_id AND c.buyer_id = v_ctx.uid));
END
$door$;
CREATE OR REPLACE FUNCTION public.promote_options(p_listing_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_ctx      public.door_ctx;
  v_row      public.listings%ROWTYPE;
  v_country  char(2);
  v_market   public.market_settings%ROWTYPE;
  v_cur_sort integer;
  v_level    public.listing_packages%ROWTYPE;
  v_perks    jsonb;
  v_days     integer;
  v_price    jsonb;
  v_levels   jsonb := '[]'::jsonb;
  v_reach    text;
  v_rsort    integer;
  v_reaches  jsonb := '[]'::jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id AND seller_id = v_ctx.uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('listingNotFound'); END IF;
  SELECT loc.country_code INTO v_country FROM public.locations loc WHERE loc.id = v_row.location_id;
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotPlaced'); END IF;
  BEGIN
    v_market := public.market_settings_for(v_country);
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'marketNotSet' THEN RAISE; END IF;
    PERFORM public.door_refuse('marketNotSet');
  END;
  SELECT k.sort INTO v_cur_sort FROM public.listing_packages k WHERE k.key = v_row.tier AND k.kind = 'level';

  FOR v_level IN
    SELECT * FROM public.listing_packages k
     WHERE k.kind = 'level' AND k.enabled AND k.self_serve
     ORDER BY k.sort, k.key
  LOOP
    v_perks := public.level_perks_for(v_level.key, v_row.category_id, v_country);
    v_days  := (v_perks->>'days')::integer;
    v_price := public.product_price_for(v_level.key, v_row.category_id, v_country);
    v_levels := v_levels || jsonb_build_array(jsonb_build_object(
      'key', v_level.key,
      'name_en', v_level.name_en,
      'name_am', v_level.name_am,
      'sort', v_level.sort,
      'current', v_level.key = v_row.tier,
      'below', v_level.key <> v_row.tier AND (v_cur_sort IS NULL OR v_level.sort <= v_cur_sort),
      'days', v_days,
      'amount', v_price->'amount',
      'currency', v_price->>'currency',
      'availability', CASE WHEN v_perks IS NULL THEN 'levelNotAvailable'
                           WHEN v_days IS NULL OR v_days < 1 THEN 'seasonEnded'
                           WHEN v_price IS NULL THEN 'notOffered'
                           ELSE 'available' END));
  END LOOP;

  -- P-2 (c) M-3b (DEC-351): the reach rows beside the levels, by set_listing_reach's reads in its order — the ad's
  -- reach through the one resolver; every enabled self-serve reach row with its days, its price for the ad's
  -- category and country, and the refusal set_listing_reach would answer (includedReach, unknownReach, sameReach,
  -- lowerReach, notOffered), else available. creditsNotAvailable stays the door's answer at the moment of setting.
  v_reach := public.listing_effective_reach(p_listing_id);
  SELECT k.sort INTO v_rsort FROM public.listing_packages k WHERE k.key = v_reach AND k.kind = 'reach';
  FOR v_level IN
    SELECT * FROM public.listing_packages k
     WHERE k.kind = 'reach' AND k.enabled AND (k.self_serve OR k.key = v_market.included_reach OR k.key = v_reach)
     ORDER BY k.sort, k.key
  LOOP
    v_price := public.product_price_for(v_level.key, v_row.category_id, v_country);
    v_reaches := v_reaches || jsonb_build_array(jsonb_build_object(
      'key', v_level.key,
      'name_en', v_level.name_en,
      'name_am', v_level.name_am,
      'sort', v_level.sort,
      'current', v_level.key = v_reach,
      'below', v_level.key <> v_reach AND (v_rsort IS NULL OR v_level.sort <= v_rsort),
      'days', v_level.days,
      'amount', v_price->'amount',
      'currency', v_price->>'currency',
      'availability', CASE WHEN v_level.key = v_market.included_reach THEN 'includedReach'
                           WHEN v_rsort IS NULL THEN 'unknownReach'
                           WHEN v_row.reach IS NOT NULL AND v_level.key = v_row.reach THEN 'sameReach'
                           WHEN v_level.sort <= v_rsort THEN 'lowerReach'
                           WHEN v_price IS NULL THEN 'notOffered'
                           ELSE 'available' END));
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true,
    'status', v_row.status,
    'level', jsonb_build_object('key', v_row.tier, 'until', v_row.tier_until, 'source', v_row.tier_source),
    'country', v_country,
    'paidLevels', public.market_feature_on(v_country, 'paid_ads'),
    'currency', (SELECT c.currency_code FROM public.countries c WHERE c.code = v_country),
    'levels', v_levels,
    'reach', jsonb_build_object('key', v_reach, 'until', v_row.reach_until, 'source', v_row.reach_source,
                                'included', v_market.included_reach),
    'reaches', v_reaches);
END $function$;
CREATE OR REPLACE FUNCTION public.set_listing_level(p_listing_id uuid, p_level_key text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_row     public.listings%ROWTYPE;
  v_after   public.listings%ROWTYPE;
  v_level   public.listing_packages%ROWTYPE;
  v_cur     public.listing_packages%ROWTYPE;
  v_market  public.market_settings%ROWTYPE;
  v_country char(2);
  v_perks   jsonb;
  v_days    integer;
  v_price   jsonb;
  v_until   timestamptz;
  v_source  text;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'promote');
  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id AND seller_id = v_uid FOR UPDATE;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
  IF NOT FOUND THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_row.status NOT IN ('active', 'reduced', 'paused') THEN PERFORM public.door_refuse('notLive'); END IF;

  SELECT * INTO v_level FROM public.listing_packages
   WHERE key = p_level_key AND kind = 'level' AND enabled AND self_serve FOR SHARE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownLevel'); END IF;
  SELECT * INTO v_cur FROM public.listing_packages WHERE key = v_row.tier AND kind = 'level';
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownLevel'); END IF;
  IF v_level.key = v_cur.key THEN
    PERFORM public.door_refuse('sameLevel', v_row.tier_until::text);
  END IF;
  IF v_level.sort <= v_cur.sort THEN PERFORM public.door_refuse('lowerLevel'); END IF;

  SELECT loc.country_code INTO v_country FROM public.locations loc WHERE loc.id = v_row.location_id;
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotPlaced'); END IF;
  v_perks := public.level_perks_for(v_level.key, v_row.category_id, v_country);
  IF v_perks IS NULL THEN PERFORM public.door_refuse('levelNotAvailable'); END IF;
  v_days := (v_perks->>'days')::integer;
  IF v_days IS NULL OR v_days < 1 THEN PERFORM public.door_refuse('seasonEnded'); END IF;
  v_price := public.product_price_for(v_level.key, v_row.category_id, v_country);
  IF v_price IS NULL THEN PERFORM public.door_refuse('notOffered'); END IF;
  v_market := public.market_settings_for(v_country);
  IF public.market_feature_on(v_country, 'paid_ads') THEN PERFORM public.door_refuse('creditsNotAvailable'); END IF;

  -- The launch season: the level is set, nothing is charged (P-3 adds the credit spend here).
  v_source := 'launch';
  v_until  := now() + make_interval(days => v_days);
  UPDATE public.listings SET
    tier = v_level.key,
    tier_until = v_until,
    tier_source = v_source,
    expires_at = CASE WHEN v_level.extends_lifetime AND status <> 'paused'
                       AND expires_at IS NOT NULL AND expires_at < v_until THEN v_until ELSE expires_at END,
    kept_remaining = CASE WHEN v_level.extends_lifetime AND status = 'paused'
                           AND kept_remaining IS NOT NULL AND kept_remaining < v_until - now() THEN v_until - now() ELSE kept_remaining END,
    updated_at = now()
  WHERE id = p_listing_id
  RETURNING * INTO v_after;
  UPDATE public.package_prices SET used_count = used_count + 1 WHERE id = (v_price->>'price_id')::uuid;
  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_row.seller_id, 'edit',
            jsonb_build_object('tier', v_row.tier, 'tier_until', v_row.tier_until, 'tier_source', v_row.tier_source, 'expires_at', v_row.expires_at),
            jsonb_build_object('tier', v_after.tier, 'tier_until', v_after.tier_until, 'tier_source', v_after.tier_source, 'expires_at', v_after.expires_at),
            v_uid);
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (v_uid, 'listing.level_set', 'listing', p_listing_id::text,
            jsonb_strip_nulls(jsonb_build_object('from', v_row.tier, 'to', v_level.key, 'until', v_until, 'source', v_source,
                                                 'price_id', v_price->'price_id', 'amount', v_price->'amount',
                                                 'currency', v_price->'currency', 'credit_cost', v_price->'credit_cost')));
  -- Q3 — a paused ad with a level above the baseline resumes now, to the status it was paused from.
  IF v_row.status = 'paused' THEN
    PERFORM public.transition_listing_core(p_listing_id, v_row.resume_status);
  END IF;

  RETURN jsonb_build_object('ok', true, 'level', v_level.key, 'until', v_until, 'source', v_source,
                            'status', (SELECT l.status FROM public.listings l WHERE l.id = p_listing_id));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('set_listing_level', 'promote', SQLERRM);
END $function$;
CREATE OR REPLACE FUNCTION public.set_listing_reach(p_listing_id uuid, p_reach_key text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid     uuid := auth.uid();
  v_row     public.listings%ROWTYPE;
  v_after   public.listings%ROWTYPE;
  v_reach   public.listing_packages%ROWTYPE;
  v_cur     public.listing_packages%ROWTYPE;
  v_market  public.market_settings%ROWTYPE;
  v_country char(2);
  v_price   jsonb;
  v_until   timestamptz;
  v_source  text;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'promote');
  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id AND seller_id = v_uid FOR UPDATE;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
  IF NOT FOUND THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_row.status NOT IN ('active', 'reduced', 'paused') THEN PERFORM public.door_refuse('notLive'); END IF;

  SELECT * INTO v_reach FROM public.listing_packages
   WHERE key = p_reach_key AND kind = 'reach' AND enabled AND self_serve FOR SHARE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownReach'); END IF;
  SELECT loc.country_code INTO v_country FROM public.locations loc WHERE loc.id = v_row.location_id;
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotPlaced'); END IF;
  v_market := public.market_settings_for(v_country);
  IF v_reach.key = v_market.included_reach THEN PERFORM public.door_refuse('includedReach'); END IF;
  SELECT * INTO v_cur FROM public.listing_packages
   WHERE key = coalesce(v_row.reach, v_market.included_reach) AND kind = 'reach';
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownReach'); END IF;
  IF v_row.reach IS NOT NULL AND v_reach.key = v_row.reach THEN
    PERFORM public.door_refuse('sameReach', v_row.reach_until::text);
  END IF;
  IF v_reach.sort <= v_cur.sort THEN PERFORM public.door_refuse('lowerReach'); END IF;
  v_price := public.product_price_for(v_reach.key, v_row.category_id, v_country);
  IF v_price IS NULL THEN PERFORM public.door_refuse('notOffered'); END IF;
  IF public.market_feature_on(v_country, 'paid_ads') THEN PERFORM public.door_refuse('creditsNotAvailable'); END IF;

  v_source := 'launch';
  v_until  := now() + make_interval(days => v_reach.days);
  UPDATE public.listings SET
    reach = v_reach.key,
    reach_until = v_until,
    reach_source = v_source,
    updated_at = now()
  WHERE id = p_listing_id
  RETURNING * INTO v_after;
  UPDATE public.package_prices SET used_count = used_count + 1 WHERE id = (v_price->>'price_id')::uuid;
  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_row.seller_id, 'edit',
            jsonb_build_object('reach', v_row.reach, 'reach_until', v_row.reach_until, 'reach_source', v_row.reach_source),
            jsonb_build_object('reach', v_after.reach, 'reach_until', v_after.reach_until, 'reach_source', v_after.reach_source),
            v_uid);
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (v_uid, 'listing.reach_set', 'listing', p_listing_id::text,
            jsonb_strip_nulls(jsonb_build_object('from', v_row.reach, 'to', v_reach.key, 'until', v_until, 'source', v_source,
                                                 'price_id', v_price->'price_id', 'amount', v_price->'amount',
                                                 'currency', v_price->'currency', 'credit_cost', v_price->'credit_cost')));
  RETURN jsonb_build_object('ok', true, 'reach', v_reach.key, 'until', v_until, 'source', v_source);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('set_listing_reach', 'promote', SQLERRM);
END $function$;
CREATE OR REPLACE FUNCTION public.admin_save_market_settings(p_free_regular_ads integer, p_included_reach text, p_paid_levels boolean, p_country_code character DEFAULT NULL::bpchar, p_launch_credits integer DEFAULT NULL::integer, p_launch_days integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid   uuid := auth.uid();
  v_on    boolean := coalesce(p_paid_levels, false);
  v_old   public.market_settings%ROWTYPE;
  v_new   public.market_settings%ROWTYPE;
  v_paid  public.market_features%ROWTYPE;
  v_since timestamptz;
BEGIN
  -- The door's authority over the market it writes (its own argument; NULL = the row for every market), its second
  -- factor and its dial (staff_config), in one gate before any read of its own.
  PERFORM public.door_context('staff', 'packages', 'update', 'staff_config', p_country_code, 'match');

  IF p_country_code IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = p_country_code) THEN
    PERFORM public.door_refuse('unknownCountry');
  END IF;
  IF p_free_regular_ads IS NULL OR p_free_regular_ads < 0 THEN
    PERFORM public.door_refuse('badFreeAds');
  END IF;
  -- The reach row is the lock: an enabled reach product only.
  PERFORM 1 FROM public.listing_packages k WHERE k.key = p_included_reach AND k.kind = 'reach' AND k.enabled FOR UPDATE;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownReach');
  END IF;
  IF v_on AND (p_launch_credits IS NULL OR p_launch_days IS NULL) THEN
    PERFORM public.door_refuse('launchRequired');
  END IF;
  IF (p_launch_credits IS NOT NULL AND p_launch_credits < 1) OR (p_launch_days IS NOT NULL AND p_launch_days < 1) THEN
    PERFORM public.door_refuse('badLaunch');
  END IF;

  SELECT * INTO v_old FROM public.market_settings WHERE country_code IS NOT DISTINCT FROM p_country_code FOR UPDATE;
  -- the paid switch is the feature's row (paid_ads); a market with no settings of its own has never been switched by itself
  v_paid := public.market_feature_row(p_country_code, 'paid_ads');
  v_since := CASE WHEN NOT v_on THEN NULL
                  WHEN v_old.id IS NOT NULL AND v_paid.state = 'on' THEN v_paid.on_since
                  ELSE now() END;
  INSERT INTO public.market_settings
    (country_code, free_regular_ads, included_reach, launch_credits, launch_days, created_by, updated_by, updated_at)
  VALUES (p_country_code, p_free_regular_ads, p_included_reach, p_launch_credits, p_launch_days, v_uid, v_uid, now())
  ON CONFLICT ON CONSTRAINT market_settings_scope_unique DO UPDATE
    SET free_regular_ads = EXCLUDED.free_regular_ads,
        included_reach = EXCLUDED.included_reach,
        launch_credits = EXCLUDED.launch_credits,
        launch_days = EXCLUDED.launch_days,
        updated_by = EXCLUDED.updated_by,
        updated_at = now()
  RETURNING * INTO v_new;
  PERFORM public.market_feature_write(p_country_code, 'paid_ads', CASE WHEN v_on THEN 'on' ELSE 'off' END, v_since, v_uid);
  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (v_uid, 'market.saved', 'market_settings', v_new.id::text,
            jsonb_build_object(
              'old', CASE WHEN v_old.id IS NULL THEN NULL
                          ELSE to_jsonb(v_old) - 'created_by' - 'updated_by' - 'updated_at' - 'created_at'
                               || jsonb_build_object('paid_levels', coalesce(v_paid.state = 'on', false), 'paid_levels_since', v_paid.on_since) END,
              'new', to_jsonb(v_new) - 'created_by' - 'updated_by' - 'updated_at' - 'created_at'
                     || jsonb_build_object('paid_levels', v_on, 'paid_levels_since', v_since)));

  RETURN jsonb_build_object('ok', true, 'id', v_new.id, 'created', v_old.id IS NULL);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_save_market_settings', 'staff_config', SQLERRM);
END $function$;
CREATE OR REPLACE FUNCTION public.admin_list_monetisation()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  PERFORM public.door_context('staff-reader', 'packages', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object(
    'markets', coalesce((
      SELECT jsonb_agg(to_jsonb(m) - 'created_by' - 'updated_by'
                       || jsonb_build_object('paid_levels', coalesce(f.state = 'on', false), 'paid_levels_since', f.on_since)
                       || jsonb_build_object('created_by_name', pc.display_name, 'updated_by_name', pu.display_name)
                       ORDER BY m.country_code NULLS FIRST)
        FROM public.market_settings m
        LEFT JOIN LATERAL public.market_feature_row(m.country_code, 'paid_ads') f ON true
        LEFT JOIN public.profiles pc ON pc.user_id = m.created_by
        LEFT JOIN public.profiles pu ON pu.user_id = m.updated_by), '[]'::jsonb),
    'products', coalesce((
      SELECT jsonb_agg(to_jsonb(k) - 'created_by' - 'updated_by'
                       || jsonb_build_object('created_by_name', pc.display_name, 'updated_by_name', pu.display_name)
                       ORDER BY k.sort, k.key)
        FROM public.listing_packages k
        LEFT JOIN public.profiles pc ON pc.user_id = k.created_by
        LEFT JOIN public.profiles pu ON pu.user_id = k.updated_by), '[]'::jsonb),
    'overrides', coalesce((
      SELECT jsonb_agg(to_jsonb(o) - 'created_by' - 'updated_by'
                       || jsonb_build_object('created_by_name', pc.display_name, 'updated_by_name', pu.display_name)
                       ORDER BY o.level_key, o.category_id, o.country_code)
        FROM public.level_overrides o
        LEFT JOIN public.profiles pc ON pc.user_id = o.created_by
        LEFT JOIN public.profiles pu ON pu.user_id = o.updated_by), '[]'::jsonb),
    'prices', coalesce((
      SELECT jsonb_agg(to_jsonb(p) - 'created_by' - 'updated_by'
                       || jsonb_build_object('created_by_name', pc.display_name, 'updated_by_name', pu.display_name)
                       ORDER BY p.package_key, p.valid_from DESC, p.id)
        FROM public.package_prices p
        LEFT JOIN public.profiles pc ON pc.user_id = p.created_by
        LEFT JOIN public.profiles pu ON pu.user_id = p.updated_by), '[]'::jsonb));
END $function$;
CREATE OR REPLACE FUNCTION public.admin_set_market(p_country text, p_changes jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_scope  char(2);
  v_code   char(2);
  v_key    text;
  v_old    public.markets%ROWTYPE;
  v_exists boolean;
  v_status text;
  v_entity text;
  v_lang   text;
  v_tz     text;
  v_opened timestamptz;
  v_turned text[] := '{}'::text[];
BEGIN
  -- The door's authority, its second factor and its dial (staff_config), in one gate before its first read: a scoped grant
  -- passes for its own country only.
  SELECT c.code INTO v_scope FROM public.countries c WHERE c.code = upper(coalesce(p_country, ''));
  PERFORM public.door_context('staff', 'markets', 'update', 'staff_config', v_scope, 'match');

  IF NOT public.is_country_code(upper(coalesce(p_country, ''))) THEN PERFORM public.door_refuse('badCountryCode'); END IF;
  v_code := upper(coalesce(p_country, ''));
  IF v_scope IS NULL THEN PERFORM public.door_refuse('unknownCountry'); END IF;
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object' THEN PERFORM public.door_refuse('badValue', 'changes'); END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_changes) k LOOP
    IF v_key NOT IN ('status', 'legal_entity', 'default_language', 'time_zone') THEN
      PERFORM public.door_refuse('badValue', v_key);
    END IF;
  END LOOP;

  SELECT * INTO v_old FROM public.markets m WHERE m.country_code = v_code FOR UPDATE;
  v_exists := FOUND;
  -- the row is created for an active country only
  IF NOT v_exists AND NOT EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.is_active) THEN
    PERFORM public.door_refuse('badValue', 'country');
  END IF;

  -- what is not sent stays as it is; what is sent is judged for its shape and its meaning
  v_status := CASE WHEN v_exists THEN v_old.status ELSE 'planned' END;
  v_entity := v_old.legal_entity;
  v_lang := v_old.default_language;
  v_tz := v_old.time_zone;
  IF p_changes ? 'status' THEN
    IF jsonb_typeof(p_changes -> 'status') <> 'string' OR (p_changes ->> 'status') NOT IN ('planned', 'open', 'paused') THEN
      PERFORM public.door_refuse('badValue', 'status');
    END IF;
    v_status := p_changes ->> 'status';
  END IF;
  IF p_changes ? 'legal_entity' THEN
    IF jsonb_typeof(p_changes -> 'legal_entity') = 'null' THEN
      v_entity := NULL;
    ELSIF jsonb_typeof(p_changes -> 'legal_entity') <> 'string'
          OR char_length(btrim(p_changes ->> 'legal_entity')) NOT BETWEEN 2 AND 120 THEN
      PERFORM public.door_refuse('badValue', 'legal_entity');
    ELSE
      v_entity := btrim(p_changes ->> 'legal_entity');
    END IF;
  END IF;
  IF p_changes ? 'default_language' THEN
    IF jsonb_typeof(p_changes -> 'default_language') = 'null' THEN
      v_lang := NULL;
    ELSIF jsonb_typeof(p_changes -> 'default_language') <> 'string'
          OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_changes ->> 'default_language' AND l.enabled_public) THEN
      PERFORM public.door_refuse('badValue', 'default_language');
    ELSE
      v_lang := p_changes ->> 'default_language';
    END IF;
  END IF;
  IF p_changes ? 'time_zone' THEN
    IF jsonb_typeof(p_changes -> 'time_zone') = 'null' THEN
      v_tz := NULL;
    ELSIF jsonb_typeof(p_changes -> 'time_zone') <> 'string'
          OR NOT EXISTS (SELECT 1 FROM pg_timezone_names z WHERE z.name = p_changes ->> 'time_zone') THEN
      PERFORM public.door_refuse('badValue', 'time_zone');
    ELSE
      v_tz := p_changes ->> 'time_zone';
    END IF;
  END IF;
  -- planned to open (or a new row that opens at once) stamps the day it opened; a pause and a reopening keep it
  v_opened := coalesce(v_old.opened_at, CASE WHEN v_status = 'open' THEN now() END);

  IF v_exists AND v_status = v_old.status AND v_entity IS NOT DISTINCT FROM v_old.legal_entity
     AND v_lang IS NOT DISTINCT FROM v_old.default_language AND v_tz IS NOT DISTINCT FROM v_old.time_zone
     AND v_opened IS NOT DISTINCT FROM v_old.opened_at THEN
    RETURN jsonb_build_object('ok', true, 'country', v_code, 'changed', false);
  END IF;

  IF v_exists THEN
    UPDATE public.markets SET status = v_status, legal_entity = v_entity, default_language = v_lang, time_zone = v_tz,
           opened_at = v_opened, changed_by = auth.uid()
     WHERE country_code = v_code;
  ELSE
    INSERT INTO public.markets (country_code, status, legal_entity, default_language, time_zone, opened_at, changed_by)
    VALUES (v_code, v_status, v_entity, v_lang, v_tz, v_opened, auth.uid());
  END IF;
  -- DEC-720: a market that opens turns on every feature that is ready and does not charge
  IF v_status = 'open' AND (NOT v_exists OR v_old.status <> 'open') THEN
    v_turned := public.market_features_open(v_code, auth.uid());
  END IF;
  PERFORM public.log_audit('market.set', 'market', v_code,
    CASE WHEN v_turned = '{}'::text[] THEN '{}'::jsonb ELSE jsonb_build_object('features_on', v_turned) END || jsonb_build_object(
      'old', CASE WHEN v_exists THEN jsonb_build_object('status', v_old.status, 'legal_entity', v_old.legal_entity,
                                                         'default_language', v_old.default_language, 'time_zone', v_old.time_zone,
                                                         'opened_at', v_old.opened_at) END,
      'new', jsonb_build_object('status', v_status, 'legal_entity', v_entity, 'default_language', v_lang, 'time_zone', v_tz,
                                'opened_at', v_opened)));
  RETURN jsonb_build_object('ok', true, 'country', v_code, 'changed', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_market', 'staff_config', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.admin_markets()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'countries', 'view', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
             'country_code', c.code,
             'name_en', c.name_en,
             'is_active', c.is_active,
             'status', m.status,
             'data_region', m.data_region,
             'storage_partition', m.storage_partition,
             'legal_entity', m.legal_entity,
             'default_language', m.default_language,
             'time_zone', m.time_zone,
             'opened_at', m.opened_at,
             'updated_at', m.updated_at,
             'features', public.market_features_of(c.code),
             'checks', jsonb_build_array(
               jsonb_build_object('key', 'market', 'ok', m.country_code IS NOT NULL),
               jsonb_build_object('key', 'open', 'ok', coalesce(m.status = 'open', false)),
               jsonb_build_object('key', 'currency', 'ok', c.currency_code IS NOT NULL),
               jsonb_build_object('key', 'language', 'ok', m.default_language IS NOT NULL),
               jsonb_build_object('key', 'timeZone', 'ok', m.time_zone IS NOT NULL),
               jsonb_build_object('key', 'legalEntity', 'ok', m.legal_entity IS NOT NULL),
               jsonb_build_object('key', 'marketSettings', 'ok', EXISTS (
                 SELECT 1 FROM public.market_settings s WHERE s.country_code = c.code OR s.country_code IS NULL)),
               jsonb_build_object('key', 'places', 'ok', EXISTS (
                 SELECT 1 FROM public.locations l WHERE l.country_code = c.code AND l.parent_id IS NOT NULL)),
               jsonb_build_object('key', 'legal', 'ok', (
                 SELECT count(DISTINCT d.kind) = 3
                   FROM public.legal_documents d
                   JOIN public.legal_versions v ON v.document_id = d.id AND v.status = 'published'
                  WHERE d.kind IN ('terms', 'privacy', 'publishing') AND (d.country_code = c.code OR d.country_code IS NULL)))))
             ORDER BY c.code)
      FROM public.countries c
      LEFT JOIN public.markets m ON m.country_code = c.code
     WHERE m.country_code IS NOT NULL OR c.is_active),
    '[]'::jsonb);
END
$door$;

-- ------------------------------------------------------------ the two staff doors
CREATE FUNCTION public.admin_market_feature_ready(p_country text, p_feature text, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_scope char(2);
  v_row   public.market_features%ROWTYPE;
BEGIN
  SELECT m.country_code INTO v_scope FROM public.markets m WHERE m.country_code = upper(coalesce(p_country, ''));
  PERFORM public.door_context('staff', 'markets', 'update', 'staff_config', v_scope, 'match');
  IF v_scope IS NULL THEN PERFORM public.door_refuse('unknownCountry'); END IF;
  IF p_note IS NULL OR char_length(btrim(p_note)) NOT BETWEEN 1 AND 280 THEN PERFORM public.door_refuse('badValue', 'note'); END IF;
  PERFORM 1 FROM public.market_features f WHERE f.country_code = v_scope AND f.feature = p_feature FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownFeature'); END IF;
  v_row := public.market_feature_row(v_scope, p_feature);
  IF v_row.state <> 'not_ready' THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  PERFORM public.market_feature_write(v_scope, p_feature, 'off', NULL, auth.uid());
  PERFORM public.log_audit('market.feature_ready', 'market', v_scope,
    jsonb_build_object('feature', p_feature, 'old', v_row.state, 'new', 'off', 'note', btrim(p_note)));
  RETURN jsonb_build_object('ok', true, 'country', v_scope, 'feature', p_feature, 'state', 'off');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_market_feature_ready', 'staff_config', SQLERRM);
END
$door$;
CREATE FUNCTION public.admin_market_feature_set(p_country text, p_feature text, p_on boolean, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_scope char(2);
  v_row   public.market_features%ROWTYPE;
  v_next  text;
BEGIN
  SELECT m.country_code INTO v_scope FROM public.markets m WHERE m.country_code = upper(coalesce(p_country, ''));
  PERFORM public.door_context('staff', 'markets', 'update', 'staff_config', v_scope, 'match');
  IF v_scope IS NULL THEN PERFORM public.door_refuse('unknownCountry'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  IF p_note IS NULL OR char_length(btrim(p_note)) NOT BETWEEN 1 AND 280 THEN PERFORM public.door_refuse('badValue', 'note'); END IF;
  PERFORM 1 FROM public.market_features f WHERE f.country_code = v_scope AND f.feature = p_feature FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownFeature'); END IF;
  v_row := public.market_feature_row(v_scope, p_feature);
  v_next := CASE WHEN p_on THEN 'on' ELSE 'off' END;
  IF v_row.state = 'not_ready' THEN PERFORM public.door_refuse('notReady'); END IF;
  IF v_row.state = v_next THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- a feature that charges starts with its launch bundle, as admin_save_market_settings asks
  IF p_on AND (SELECT k.charges FROM public.market_feature_kinds k WHERE k.feature = p_feature)
     AND NOT EXISTS (SELECT 1 FROM (SELECT s.launch_credits, s.launch_days FROM public.market_settings s
                                     WHERE s.country_code = v_scope OR s.country_code IS NULL
                                     ORDER BY (s.country_code IS NULL) LIMIT 1) b
                      WHERE b.launch_credits IS NOT NULL AND b.launch_days IS NOT NULL) THEN
    PERFORM public.door_refuse('launchRequired');
  END IF;
  PERFORM public.market_feature_write(v_scope, p_feature, v_next, CASE WHEN p_on THEN now() END, auth.uid());
  PERFORM public.log_audit('market.feature_set', 'market', v_scope,
    jsonb_build_object('feature', p_feature, 'old', v_row.state, 'new', v_next, 'note', btrim(p_note)));
  RETURN jsonb_build_object('ok', true, 'country', v_scope, 'feature', p_feature, 'state', v_next);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_market_feature_set', 'staff_config', SQLERRM);
END
$door$;

-- ------------------------------------------------------------ the two old columns go: nothing reads them any more
ALTER TABLE public.market_settings DROP CONSTRAINT market_settings_launch_check;
ALTER TABLE public.market_settings DROP CONSTRAINT market_settings_since_check;
ALTER TABLE public.market_settings DROP COLUMN paid_levels, DROP COLUMN paid_levels_since;
ALTER TABLE public.markets DROP COLUMN messaging_open;

-- ------------------------------------------------------------ the grants
REVOKE ALL ON FUNCTION public.admin_market_feature_ready(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_market_feature_ready(text, text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_market_feature_set(text, text, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_market_feature_set(text, text, boolean, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_markets() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_markets() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_set_market(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_market(text, jsonb) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_list_monetisation() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_monetisation() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.promote_options(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.promote_options(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.set_listing_level(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_listing_level(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.set_listing_reach(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_listing_reach(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_save_market_settings(integer, text, boolean, character, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_market_settings(integer, text, boolean, character, integer, integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.message_gate(uuid, uuid, uuid, uuid) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-1
-- (a) the catalog; (b) a new market has every feature; (c) each staff move and each refused one; (d) a market opened with one
-- feature of each kind; (e) every moved reader for on and off; (f) the row for every other market
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XY', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_code2  character(2) := 'XY';
  v_cur    character(3) := 'XTS';
  v_staff  uuid := gen_random_uuid();
  v_plain  uuid := gen_random_uuid();
  v_seller uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_role   uuid;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_r1     text;
  v_lv     text;
  v_gate   text;
  v_kind   text;
  v_free   text;
  v_pub    text;
  v_ans    jsonb;
  v_got    text;
  v_fn     text;
  v_t      text;
  v_state  text;
  v_msg    text;
BEGIN
  -- (a)
  FOREACH v_t IN ARRAY ARRAY['public.market_features', 'public.market_feature_kinds'] LOOP
    IF has_any_column_privilege('anon', v_t, 'SELECT') OR has_any_column_privilege('authenticated', v_t, 'SELECT')
       OR NOT has_table_privilege('service_role', v_t, 'SELECT') OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = v_t::regclass) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (a): the grants of % differ', v_t;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.market_feature_on(character,text)', 'public.market_feature_row(character,text)', 'public.market_features_of(character)',
                              'public.market_feature_write(character,text,text,timestamptz,uuid)', 'public.market_features_open(character,uuid)'] LOOP
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (a): the grants of % differ', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.admin_market_feature_ready(text,text,text)', 'public.admin_market_feature_set(text,text,boolean,text)'] LOOP
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (a): the grants of % differ', v_fn;
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public'
              AND ((c.table_name = 'markets' AND c.column_name = 'messaging_open') OR (c.table_name = 'market_settings' AND c.column_name LIKE 'paid_levels%'))) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (a): an old column still stands';
  END IF;
  -- every market has every feature
  IF EXISTS (SELECT 1 FROM public.markets m CROSS JOIN public.market_feature_kinds k
              WHERE NOT EXISTS (SELECT 1 FROM public.market_features f WHERE f.country_code = m.country_code AND f.feature = k.feature)) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (a): a market lacks a feature''s row';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x2f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_kind := 'e2e_mig_' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    v_free := v_kind || '_f';
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_staff, v_plain, v_seller]) u;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('markets', 'update'), ('countries', 'view'), ('packages', 'view'), ('packages', 'update'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_staff, 'staff_config', 1000), (v_seller, 'promote', 1000) ON CONFLICT DO NOTHING;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'planned') ON CONFLICT DO NOTHING;
    -- (b) born with every feature: the two free ones not ready
    v_got := (SELECT string_agg(f.feature || ':' || f.state, ',' ORDER BY f.feature) FROM public.market_features f
               WHERE f.country_code = v_code AND f.feature IN ('messages', 'shops'));
    IF v_got IS DISTINCT FROM 'messages:not_ready,shops:not_ready' OR public.market_feature_on(v_code, 'messages') THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (b): a new market is born with %', v_got;
    END IF;
    -- one kind of each sort, scratch, reaches the market by the kinds' own trigger
    INSERT INTO public.market_feature_kinds (feature, charges, first_state, sort) VALUES (v_kind, true, 'off', 901), (v_free, false, 'off', 902);
    v_got := (SELECT string_agg(f.state, ',' ORDER BY f.feature) FROM public.market_features f WHERE f.country_code = v_code AND f.feature IN (v_kind, v_free));
    IF v_got IS DISTINCT FROM 'off,off' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (b): a new kind reached the market as %', v_got; END IF;
  END;
  BEGIN
    -- (c) a person with no permission, and each refused move; none writes
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_plain::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_plain::text)::text, true);
    v_got := public.admin_market_feature_ready(v_code, 'messages', 'a note') ->> 'message';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    v_got := v_got || ' ' || (public.admin_market_feature_set(v_code, 'messages', true, 'a note') ->> 'message')
                   || ' ' || (public.admin_market_feature_ready(v_code, 'messages', '  ') ->> 'message')
                   || ' ' || (public.admin_market_feature_ready(v_code, 'messages', repeat('n', 281)) ->> 'message')
                   || ' ' || (public.admin_market_feature_ready(v_code, 'e2e_mig_none', 'a note') ->> 'message')
                   || ' ' || (public.admin_market_feature_ready(v_code2, 'messages', 'a note') ->> 'message')
                   || ' ' || (public.admin_market_feature_ready(v_code, v_kind, 'a note') ->> 'message');
    IF v_got IS DISTINCT FROM 'permissionDenied notReady badValue:note badValue:note unknownFeature unknownCountry nothingChanged'
       OR EXISTS (SELECT 1 FROM public.audit_log a WHERE a.actor_id IN (v_staff, v_plain))
       OR (SELECT f.state FROM public.market_features f WHERE f.country_code = v_code AND f.feature = 'messages') <> 'not_ready' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (c): the refused moves answered %', v_got;
    END IF;
    -- the moves: ready, then (d) the market opens and the ready free feature goes on; what charges and what is not ready stay
    v_ans := public.admin_market_feature_ready(v_code, 'messages', 'a note');
    IF v_ans ->> 'state' IS DISTINCT FROM 'off' OR public.market_feature_on(v_code, 'messages') THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (c): made ready, the door answered %', v_ans;
    END IF;
    v_ans := public.admin_set_market(v_code, '{"status":"open"}'::jsonb);
  END;
  BEGIN
    v_got := (SELECT string_agg(f.state, ',' ORDER BY k.sort) FROM public.market_features f JOIN public.market_feature_kinds k ON k.feature = f.feature
               WHERE f.country_code = v_code AND f.feature IN ('messages', 'shops', v_kind, v_free));
    IF v_got IS DISTINCT FROM 'on,not_ready,off,on' OR (v_ans ->> 'ok')::boolean IS DISTINCT FROM true
       OR (SELECT count(*) FROM public.audit_log a WHERE a.actor_id = v_staff AND a.action = 'market.set' AND a.meta -> 'features_on' = to_jsonb(ARRAY[v_free, 'messages'])) <> 1
       OR (SELECT count(*) FROM public.audit_log a WHERE a.actor_id = v_staff AND a.action = 'market.feature_ready' AND a.meta ->> 'note' = 'a note') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (d): the opened market''s features are % (%)', v_got, v_ans;
    END IF;
    v_ans := (SELECT x -> 'features' FROM jsonb_array_elements(public.admin_markets()) x WHERE x ->> 'country_code' = v_code);
    IF v_ans -> 0 IS DISTINCT FROM '{"feature": "messages", "state": "on", "charges": false}'::jsonb OR jsonb_array_length(v_ans) <> (SELECT count(*) FROM public.market_feature_kinds) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (d): admin_markets answers the features %', v_ans;
    END IF;
    -- off, on again, and the same state twice
    v_got := (public.admin_market_feature_set(v_code, 'messages', false, 'a note') ->> 'state') || ' '
          || (public.admin_market_feature_set(v_code, 'messages', false, 'a note') ->> 'message') || ' '
          || (public.admin_market_feature_set(v_code, 'messages', NULL, 'a note') ->> 'message');
    IF v_got IS DISTINCT FROM 'off nothingChanged badValue:on' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (c): switched off, the door answered %', v_got; END IF;
    -- (e) a live ad in the scratch market, and the readers for off and on
    PERFORM set_config('request.jwt.claims', '{}', true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    v_r1 := 'e2e_mig_r1_' || substr(v_hex, 19, 8);
    v_lv := 'e2e_mig_lv_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001), (v_r1, 'reach', v_tag || ' reach two', 30, true, true, false, 9002);
    INSERT INTO public.listing_packages (key, kind, name_en, days, max_photos, placement, badge, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_lv, 'level', v_tag || ' level', 10, 6, 'boost', false, true, true, false, 9000);
    INSERT INTO public.package_prices (package_key, country_code, category_id, amount, currency, credit_cost, valid_from)
    VALUES (v_lv, v_code, NULL, 42.50, v_cur, 0, now() - interval '1 day'), (v_r1, v_code, NULL, 12.50, v_cur, 0, now() - interval '1 day');
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(v_hex, 1, 14)
     WHERE p.user_id = v_plain AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_plain AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_plain, v_seller]) u CROSS JOIN public.legal_versions v WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_seller, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    v_got := public.listing_messaging(v_pub) ->> 'open';
    v_gate := public.message_gate(v_plain, v_ad);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    v_ans := public.admin_market_feature_set(v_code, 'messages', true, 'a note');
  END;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || (public.listing_messaging(v_pub) ->> 'open');
    -- on, the gate goes on to its next question (a pause, or nothing)
    IF v_gate IS DISTINCT FROM 'messagingClosed' OR coalesce(public.message_gate(v_plain, v_ad), 'paused') <> 'paused' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (e): message_gate answered % for off, % for on', v_gate, public.message_gate(v_plain, v_ad);
    END IF;
    IF v_got IS DISTINCT FROM 'false true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (e): listing_messaging answered % for off and on', v_got; END IF;
    -- the paid switch by the console's save: refused with no bundle, on, seen by every reader, kept its day, off
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    v_got := (public.admin_save_market_settings(5, v_r0, true, v_code) ->> 'message') || ' ' || (public.admin_save_market_settings(5, v_r0, false, v_code) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_market_feature_set(v_code, 'paid_ads', true, 'a note') ->> 'message');
    v_ans := public.admin_save_market_settings(5, v_r0, true, v_code, 10, 30);
  END;
  BEGIN
    v_ans := (SELECT x FROM jsonb_array_elements(public.admin_list_monetisation() -> 'markets') x WHERE x ->> 'country_code' = v_code);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_seller::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_seller::text)::text, true);
    v_got := v_got || ' ' || (v_ans ->> 'paid_levels') || ' ' || ((v_ans ->> 'paid_levels_since') IS NOT NULL)::text
                   || ' ' || (public.promote_options(v_ad) ->> 'paidLevels')
                   || ' ' || (public.set_listing_level(v_ad, v_lv) ->> 'message') || ' ' || (public.set_listing_reach(v_ad, v_r1) ->> 'message');
    IF v_got IS DISTINCT FROM 'launchRequired true launchRequired true true true creditsNotAvailable creditsNotAvailable'
       OR (SELECT l.tier = v_lv OR l.reach IS NOT NULL FROM public.listings l WHERE l.id = v_ad) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (e): the paid switch on answered %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    v_ans := public.admin_market_feature_set(v_code, 'paid_ads', false, 'a note');
  END;
  BEGIN
    v_ans := (SELECT x FROM jsonb_array_elements(public.admin_list_monetisation() -> 'markets') x WHERE x ->> 'country_code' = v_code);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_seller::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_seller::text)::text, true);
    v_got := (v_ans ->> 'paid_levels') || ' ' || jsonb_typeof(v_ans -> 'paid_levels_since') || ' ' || (public.promote_options(v_ad) ->> 'paidLevels')
          || ' ' || coalesce(public.set_listing_level(v_ad, v_lv) ->> 'ok', 'none') || ' ' || coalesce(public.set_listing_reach(v_ad, v_r1) ->> 'ok', 'none');
    IF v_got IS DISTINCT FROM 'false null false true true' OR NOT v_ans ?& ARRAY['free_regular_ads', 'included_reach', 'launch_credits', 'launch_days', 'created_by_name']
       OR (SELECT count(*) FROM public.audit_log a WHERE a.actor_id = v_staff AND a.action = 'market.saved' AND a.meta #>> '{new,paid_levels}' = 'true' AND a.meta #>> '{old,paid_levels}' = 'false') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (e): the paid switch off answered % (%)', v_got, v_ans;
    END IF;
    -- (f) the row for every other market, on a scratch kind: a market with no settings of its own follows it, one with its own does not,
    -- one switched by itself does not either, and a market born later takes it
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code2, 'planned') ON CONFLICT DO NOTHING;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    PERFORM public.admin_market_feature_set(v_code2, v_free, true, 'a note');
    PERFORM public.admin_market_feature_set(v_code2, v_free, false, 'a note');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.market_feature_write(NULL, v_free, 'on', now(), NULL);
    PERFORM public.market_feature_write(NULL, v_kind, 'on', now(), NULL);
  END;
  BEGIN
    v_got := public.market_feature_on(v_code, v_kind)::text || ' ' || public.market_feature_on(v_code2, v_kind)::text || ' ' || public.market_feature_on('XQ', v_kind)::text
          || ' ' || public.market_feature_on('XQ', 'messages')::text || ' ' || public.market_feature_on(v_code2, v_free)::text;
    IF v_got IS DISTINCT FROM 'false true true false false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (f): the row for every other market answered %', v_got; END IF;
    DELETE FROM public.markets WHERE country_code = v_code2;
    INSERT INTO public.markets (country_code, status) VALUES (v_code2, 'planned');
  END;
  BEGIN
    IF NOT public.market_feature_on(v_code2, v_kind) THEN RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof (f): a market born later did not take the row'; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.market_feature_kinds k WHERE k.feature LIKE 'e2e_mig_%') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-1
INSERT INTO public.migration_marks (version) VALUES ('20261224030000') ON CONFLICT DO NOTHING;
