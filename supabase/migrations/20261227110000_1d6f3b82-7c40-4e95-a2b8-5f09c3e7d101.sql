-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 1 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 1, A PERSON'S LINK (DEC-673): the channel telegram and its sender row, both unset and off; one link per person
--   and one person per chat, made by a one-time code kept as its hash; the person's three doors and what the webhook asks.
-- Chained after the mark 20261227120100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227120100') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 1: the mark 20261227120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130000') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 1: the mark 20261227130000 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.door_refusal_status(text)'::regprocedure)
     IS DISTINCT FROM 'f4faaa8157b490d32608dd2880f5c271' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 1: the live door_refusal_status is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dials, the channel (off) and its sender row
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('telegram_code_minutes', NULL, 15, 5, 60, false, true);
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('telegram_link', 5, 3600);
-- the sender row's from_name is the bot's public name; an address it has none
INSERT INTO public.mail_streams (stream, kind, from_name, from_address, reply_to, daily_budget)
VALUES ('telegram', 'transactional', NULL, NULL, NULL, 5000);
INSERT INTO public.notice_channels (channel, enabled, stream) VALUES ('telegram', false, 'telegram');

-- the refusals this set raises that are not the caller's input
CREATE OR REPLACE FUNCTION public.door_refusal_status(p_code text)
 RETURNS text
 LANGUAGE sql
 STABLE
 SET search_path = public
AS $fn$
  SELECT CASE p_code
           WHEN 'notSignedIn' THEN '401'
           WHEN 'permissionDenied' THEN '403'
           WHEN 'accountDeactivated' THEN '403'
           WHEN 'stepUpRequired' THEN '428'
           WHEN 'rateLimited' THEN '429'
           WHEN 'attributeNotFound' THEN '404'
           WHEN 'caseNotFound' THEN '404'
           WHEN 'channelNotFound' THEN '404'
           WHEN 'holdNotFound' THEN '404'
           WHEN 'codeUnknown' THEN '404'
           WHEN 'memberNotFound' THEN '404'
           WHEN 'messageNotFound' THEN '404'
           WHEN 'phraseNotFound' THEN '404'
           WHEN 'shopNotFound' THEN '404'
           WHEN 'categoryNotFound' THEN '404'
           WHEN 'changeGone' THEN '404'
           WHEN 'listingNotAvailable' THEN '404'
           WHEN 'listingNotFound' THEN '404'
           WHEN 'locationMissing' THEN '404'
           WHEN 'noActiveSession' THEN '404'
           WHEN 'noProfile' THEN '404'
           WHEN 'notYourListing' THEN '404'
           WHEN 'notYours' THEN '404'
           WHEN 'overrideNotFound' THEN '404'
           WHEN 'ownerDeleted' THEN '404'
           WHEN 'parentMissing' THEN '404'
           WHEN 'photoGone' THEN '404'
           WHEN 'photoNotFound' THEN '404'
           WHEN 'priceNotFound' THEN '404'
           WHEN 'reviewGone' THEN '404'
           WHEN 'unknownAttribute' THEN '404'
           WHEN 'unknownBatch' THEN '404'
           WHEN 'unknownCategory' THEN '404'
           WHEN 'unknownCountry' THEN '404'
           WHEN 'unknownEntity' THEN '404'
           WHEN 'unknownFeature' THEN '404'
           WHEN 'unknownKey' THEN '404'
           WHEN 'unknownPackage' THEN '404'
           WHEN 'unknownPermission' THEN '404'
           WHEN 'unknownPointer' THEN '404'
           WHEN 'unknownRole' THEN '404'
           WHEN 'unknownTranslation' THEN '404'
           WHEN 'unknownUser' THEN '404'
           WHEN 'unknownVersion' THEN '404'
           WHEN 'alreadyActive' THEN '409'
           WHEN 'addressUnconfirmed' THEN '409'
           WHEN 'caseClosed' THEN '409'
           WHEN 'caseTaken' THEN '409'
           WHEN 'channelNotChecked' THEN '409'
           WHEN 'notOpen' THEN '409'
           WHEN 'notReady' THEN '409'
           WHEN 'ownerStays' THEN '409'
           WHEN 'severeStays' THEN '409'
           WHEN 'shopExists' THEN '409'
           WHEN 'alreadyLinked' THEN '409'
           WHEN 'alreadyReported' THEN '409'
           WHEN 'batchAlreadyUndone' THEN '409'
           WHEN 'categoryInactive' THEN '409'
           WHEN 'draftNotEdited' THEN '409'
           WHEN 'illegalTransition' THEN '409'
           WHEN 'importRunning' THEN '409'
           WHEN 'inReview' THEN '409'
           WHEN 'languagePublished' THEN '409'
           WHEN 'listingChanged' THEN '409'
           WHEN 'listingNotEditable' THEN '409'
           WHEN 'listingRemoved' THEN '409'
           WHEN 'notADraft' THEN '409'
           WHEN 'notCopied' THEN '409'
           WHEN 'notDraft' THEN '409'
           WHEN 'notInForce' THEN '409'
           WHEN 'notLive' THEN '409'
           WHEN 'notPaused' THEN '409'
           WHEN 'notPublished' THEN '409'
           WHEN 'nothingToUndo' THEN '409'
           WHEN 'parentInactive' THEN '409'
           WHEN 'photoRemovalFinal' THEN '409'
           WHEN 'photosSoonNotEditable' THEN '409'
           WHEN 'pinNotEditable' THEN '409'
           WHEN 'priceEnded' THEN '409'
           WHEN 'renewFirst' THEN '409'
           WHEN 'seasonEnded' THEN '409'
           WHEN 'sessionActive' THEN '409'
           WHEN 'noRate' THEN '409'
           ELSE '400'
         END
$fn$;

-- ------------------------------------------------------------ 2. the link and the one live code
CREATE TABLE public.telegram_links (
  user_id           uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  chat_id           bigint NOT NULL UNIQUE,
  home_country_code character(2) NULL,
  linked_at         timestamptz NOT NULL DEFAULT clock_timestamp(),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.telegram_links IS
  'cursor-stage3-x3 (DEC-673): the one private chat a person told the bot to write to. One per person, one person per chat; an ended link is removed. Never a way to sign in. Service role only.';
REVOKE ALL ON public.telegram_links FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.telegram_links TO service_role;
ALTER TABLE public.telegram_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY telegram_links_deny_select ON public.telegram_links FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY telegram_links_deny_insert ON public.telegram_links FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY telegram_links_deny_update ON public.telegram_links FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY telegram_links_deny_delete ON public.telegram_links FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER telegram_links_updated_at BEFORE UPDATE ON public.telegram_links
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.telegram_codes (
  user_id           uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  code_hash         text NOT NULL UNIQUE CHECK (code_hash ~ '^[0-9a-f]{64}$'),
  ends_at           timestamptz NOT NULL,
  used_at           timestamptz NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.telegram_codes IS
  'cursor-stage3-x3 (DEC-673): the one short-lived code a person sends to the bot, kept as its hash alone; a new one replaces it, and it links once. Service role only.';
REVOKE ALL ON public.telegram_codes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.telegram_codes TO service_role;
ALTER TABLE public.telegram_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY telegram_codes_deny_select ON public.telegram_codes FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY telegram_codes_deny_insert ON public.telegram_codes FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY telegram_codes_deny_update ON public.telegram_codes FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY telegram_codes_deny_delete ON public.telegram_codes FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER telegram_codes_updated_at BEFORE UPDATE ON public.telegram_codes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. what the doors and the webhook share
CREATE FUNCTION public.telegram_code_hash(p_code text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $hash$
  SELECT encode(sha256(convert_to('telegram:' || p_code, 'UTF8')), 'hex')
$hash$;
COMMENT ON FUNCTION public.telegram_code_hash(text) IS
  'cursor-stage3-x3 (contract 1): a link code as it is stored.';
REVOKE ALL ON FUNCTION public.telegram_code_hash(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_code_hash(text) TO service_role;

CREATE FUNCTION public.telegram_bot_name()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $bot$
  -- the channel's own sender row; a name of a wrong form is no name (it would be an address that leads elsewhere)
  SELECT s.from_name FROM public.notice_channels c JOIN public.mail_streams s ON s.stream = c.stream
   WHERE c.channel = 'telegram' AND s.from_name ~ '^[A-Za-z][A-Za-z0-9_]{4,31}$'
$bot$;
COMMENT ON FUNCTION public.telegram_bot_name() IS
  'cursor-stage3-x3 (contract 1): the bot''s public name, or null while it is not set.';
REVOKE ALL ON FUNCTION public.telegram_bot_name() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_bot_name() TO service_role;

CREATE FUNCTION public.telegram_language(p_user uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $lang$
  SELECT coalesce((SELECT p.preferred_language FROM public.profiles p WHERE p.user_id = p_user), public.language_code('base'))
$lang$;
COMMENT ON FUNCTION public.telegram_language(uuid) IS
  'cursor-stage3-x3 (contract 2): the language the bot answers a person in; the site''s base language for nobody.';
REVOKE ALL ON FUNCTION public.telegram_language(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_language(uuid) TO service_role;

CREATE FUNCTION public.telegram_link_drop(p_user uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $drop$
DECLARE
  v_had boolean;
BEGIN
  DELETE FROM public.telegram_links l WHERE l.user_id = p_user;
  v_had := FOUND;
  -- a code that has linked stays: the same code sent again is told apart from one never made
  DELETE FROM public.telegram_codes c WHERE c.user_id = p_user AND c.used_at IS NULL;
  UPDATE public.notice_outbox o SET state = 'skipped', last_failure = 'unlinked'
   WHERE o.user_id = p_user AND o.channel = 'telegram' AND o.state = 'queued';
  RETURN v_had;
END
$drop$;
COMMENT ON FUNCTION public.telegram_link_drop(uuid) IS
  'cursor-stage3-x3 (contract 1): the one end of a person''s link: the link, a code not used yet and the queued rows of the channel. True when a link stood.';
REVOKE ALL ON FUNCTION public.telegram_link_drop(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_link_drop(uuid) TO service_role;


-- ------------------------------------------------------------ 4. the person's three doors
CREATE FUNCTION public.my_telegram()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_since timestamptz;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT l.linked_at INTO v_since FROM public.telegram_links l WHERE l.user_id = v_ctx.uid;
  RETURN jsonb_build_object('linked', v_since IS NOT NULL, 'since', v_since, 'bot', public.telegram_bot_name(),
    'open', (SELECT c.enabled FROM public.notice_channels c WHERE c.channel = 'telegram'));
END
$door$;
COMMENT ON FUNCTION public.my_telegram() IS
  'cursor-stage3-x3 (contract 1): whether the caller has linked the bot and since when, the bot''s name and whether the channel is on. The chat is never answered.';
REVOKE ALL ON FUNCTION public.my_telegram() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_telegram() TO authenticated, service_role;

CREATE FUNCTION public.telegram_link_start()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_code text;
  v_bot  text;
  v_home character(2);
  v_ends timestamptz;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'telegram_link');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_bot := public.telegram_bot_name();
  IF v_bot IS NULL OR NOT EXISTS (SELECT 1 FROM public.notice_channels c WHERE c.channel = 'telegram' AND c.enabled) THEN
    PERFORM public.door_refuse('notOpen');
  END IF;
  SELECT p.home_country_code INTO v_home FROM public.profiles p WHERE p.user_id = v_ctx.uid;
  -- 24 random bytes are 32 characters of the provider's own alphabet
  v_code := translate(encode(extensions.gen_random_bytes(24), 'base64'), '+/', '-_');
  v_ends := now() + make_interval(mins => public.screening_dial('telegram_code_minutes', v_home)::integer);
  INSERT INTO public.telegram_codes (user_id, code_hash, ends_at, home_country_code)
  VALUES (v_ctx.uid, public.telegram_code_hash(v_code), v_ends, v_home)
  ON CONFLICT (user_id) DO UPDATE SET code_hash = EXCLUDED.code_hash, ends_at = EXCLUDED.ends_at, used_at = NULL,
                                      home_country_code = EXCLUDED.home_country_code;
  RETURN jsonb_build_object('ok', true, 'url', 'https://t.me/' || v_bot || '?start=' || v_code, 'ends_at', v_ends);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('telegram_link_start', 'telegram_link', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.telegram_link_start() IS
  'cursor-stage3-x3 (contract 1): a new one-time code for the caller as the bot''s address; the one before it ends.';
REVOKE ALL ON FUNCTION public.telegram_link_start() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.telegram_link_start() TO authenticated, service_role;

CREATE FUNCTION public.telegram_unlink()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_was boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'notice_pref');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_was := public.telegram_link_drop(v_ctx.uid);
  RETURN jsonb_build_object('ok', true, 'was_linked', v_was);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('telegram_unlink', 'notice_pref', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.telegram_unlink() IS
  'cursor-stage3-x3 (contract 1): the caller''s link ends at once, with the rows of the channel still waiting. Said again, it answers the same.';
REVOKE ALL ON FUNCTION public.telegram_unlink() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.telegram_unlink() TO authenticated, service_role;


-- ------------------------------------------------------------ 5. what the webhook asks, after its header matched
CREATE FUNCTION public.telegram_link_take(p_code text, p_chat bigint)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $take$
DECLARE
  v_code  public.telegram_codes%ROWTYPE;
  v_other uuid;
BEGIN
  IF p_chat IS NULL OR p_code IS NULL OR p_code !~ '^[A-Za-z0-9_-]{32}$' THEN
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  -- one chat at a time: two codes sent from it at once are taken one after the other
  PERFORM pg_advisory_xact_lock(hashtextextended('telegram_chat:' || p_chat::text, 0));
  SELECT * INTO v_code FROM public.telegram_codes c WHERE c.code_hash = public.telegram_code_hash(p_code) FOR UPDATE;
  IF NOT FOUND OR (v_code.used_at IS NULL AND v_code.ends_at <= now()) OR public.account_is_deactivated(v_code.user_id) THEN
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  IF v_code.used_at IS NOT NULL THEN
    -- the same message delivered again is answered as before; anyone else's use of it links nobody
    IF EXISTS (SELECT 1 FROM public.telegram_links l WHERE l.user_id = v_code.user_id AND l.chat_id = p_chat) THEN
      RETURN jsonb_build_object('linked', true, 'language', public.telegram_language(v_code.user_id));
    END IF;
    RETURN jsonb_build_object('linked', false, 'language', public.telegram_language(NULL));
  END IF;
  -- the chat moves to the account that proved the code; the other account's link ends
  SELECT l.user_id INTO v_other FROM public.telegram_links l WHERE l.chat_id = p_chat AND l.user_id <> v_code.user_id;
  IF FOUND THEN PERFORM public.telegram_link_drop(v_other); END IF;
  UPDATE public.telegram_codes c SET used_at = now() WHERE c.user_id = v_code.user_id;
  INSERT INTO public.telegram_links (user_id, chat_id, home_country_code)
  VALUES (v_code.user_id, p_chat, v_code.home_country_code)
  ON CONFLICT (user_id) DO UPDATE SET chat_id = EXCLUDED.chat_id, linked_at = clock_timestamp(),
                                      home_country_code = EXCLUDED.home_country_code;
  RETURN jsonb_build_object('linked', true, 'language', public.telegram_language(v_code.user_id));
END
$take$;
COMMENT ON FUNCTION public.telegram_link_take(text, bigint) IS
  'cursor-stage3-x3 (contract 2): a code sent from a private chat links that chat to the code''s person, once. The answer names no account.';
REVOKE ALL ON FUNCTION public.telegram_link_take(text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_link_take(text, bigint) TO service_role;

CREATE FUNCTION public.telegram_chat_end(p_chat bigint, p_at timestamptz)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $end$
DECLARE
  v_user uuid;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('telegram_chat:' || p_chat::text, 0));
  -- a link made after the message was written is not ended by it (a late or repeated delivery); the provider's time holds whole seconds
  SELECT l.user_id INTO v_user FROM public.telegram_links l WHERE l.chat_id = p_chat AND l.linked_at < p_at + interval '1 second';
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ended', false, 'language', public.telegram_language(NULL));
  END IF;
  PERFORM public.telegram_link_drop(v_user);
  RETURN jsonb_build_object('ended', true, 'language', public.telegram_language(v_user));
END
$end$;
COMMENT ON FUNCTION public.telegram_chat_end(bigint, timestamptz) IS
  'cursor-stage3-x3 (contract 2): a chat that said stop, blocked the bot or is gone: its link ends.';
REVOKE ALL ON FUNCTION public.telegram_chat_end(bigint, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_chat_end(bigint, timestamptz) TO service_role;

CREATE FUNCTION public.telegram_chat_language(p_chat bigint)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $lang$
  SELECT public.telegram_language((SELECT l.user_id FROM public.telegram_links l WHERE l.chat_id = p_chat))
$lang$;
COMMENT ON FUNCTION public.telegram_chat_language(bigint) IS
  'cursor-stage3-x3 (contract 2): the language the bot answers a chat in: its person''s, or the site''s base language before a link.';
REVOKE ALL ON FUNCTION public.telegram_chat_language(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.telegram_chat_language(bigint) TO service_role;


-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.door_refusal_status(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.door_refusal_status(text) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-1
-- (a) not open while the bot has no name or the channel is off; (b) a code used once, used twice, by another chat, ended and replaced;
-- (c) the chat moved to a second account; (d) an unlink with its queued row; (e) a late stop; (f) the tables closed to a browser
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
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
  v_url    text;
  v_one    text;
  v_two    text;
  v_note   uuid;
  v_chat   bigint := 7000000000000000 + floor(random() * 1000000000)::bigint;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s]) u, unnest(ARRAY['telegram_link', 'notice_pref']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- (a)
    UPDATE public.mail_streams SET from_name = NULL WHERE stream = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_channels SET enabled = true WHERE channel = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := (public.telegram_link_start() ->> 'message');
    UPDATE public.mail_streams SET from_name = 'e2e_mig_bot' WHERE stream = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    UPDATE public.notice_channels SET enabled = false WHERE channel = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (public.telegram_link_start() ->> 'message');
    UPDATE public.notice_channels SET enabled = true WHERE channel = 'telegram' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || (public.my_telegram())::text;
    IF v_got IS DISTINCT FROM 'notOpen notOpen {"bot": "e2e_mig_bot", "open": true, "since": null, "linked": false}' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (a): the closed channel answered %', v_got;
    END IF;
    -- (b)
    v_url := public.telegram_link_start() ->> 'url';
    v_one := substr(v_url, char_length('https://t.me/e2e_mig_bot?start=') + 1);
    v_got := (v_url LIKE 'https://t.me/e2e\_mig\_bot?start=%')::text;
    v_got := v_got || ' ' || (v_one ~ '^[A-Za-z0-9_-]{32}$')::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.telegram_codes c WHERE c.user_id = v_a AND c.code_hash = public.telegram_code_hash(v_one));
    v_two := substr(public.telegram_link_start() ->> 'url', char_length('https://t.me/e2e_mig_bot?start=') + 1);
    v_got := v_got || ' ' || (public.telegram_link_take(v_one, v_chat) ->> 'linked');
    v_got := v_got || ' ' || (public.telegram_link_take(v_two, v_chat) ->> 'linked');
    v_got := v_got || ' ' || (public.telegram_link_take(v_two, v_chat) ->> 'linked');
    v_got := v_got || ' ' || (public.telegram_link_take(v_two, v_chat + 1) ->> 'linked');
    v_got := v_got || ' ' || (public.telegram_link_take(repeat('x', 32), v_chat + 1) ->> 'linked');
    v_got := v_got || ' ' || (public.my_telegram() ->> 'linked');
    IF v_got IS DISTINCT FROM 'true true 1 false true true false false true' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (b): the codes answered %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_one := substr(public.telegram_link_start() ->> 'url', char_length('https://t.me/e2e_mig_bot?start=') + 1);
    UPDATE public.telegram_codes SET ends_at = now() WHERE user_id = v_b;
    v_got := (public.telegram_link_take(v_one, v_chat + 2) ->> 'linked');
    v_got := v_got || ' ' || (public.my_telegram() ->> 'linked');
    IF v_got IS DISTINCT FROM 'false false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (b): the ended code answered %', v_got; END IF;
    -- (c)
    v_one := substr(public.telegram_link_start() ->> 'url', char_length('https://t.me/e2e_mig_bot?start=') + 1);
    v_got := (public.telegram_link_take(v_one, v_chat) ->> 'linked');
    v_got := v_got || ' ' || (SELECT string_agg((l.user_id = v_b)::text, ',') FROM public.telegram_links l WHERE l.chat_id = v_chat);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.telegram_links l WHERE l.user_id = v_a);
    IF v_got IS DISTINCT FROM 'true true 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (c): the moved chat answered %', v_got; END IF;
    -- (d)
    INSERT INTO public.notices (event, user_id, cause, facts) VALUES ('cases.answered', v_b, 'e2e-mig:' || v_b::text, '{}'::jsonb) RETURNING id INTO v_note;
    INSERT INTO public.notice_outbox (notice_id, channel, user_id) VALUES (v_note, 'telegram', v_b), (v_note, 'email', v_b);
    v_got := (public.telegram_unlink() ->> 'was_linked');
    v_got := v_got || ' ' || (public.telegram_unlink() ->> 'was_linked');
    v_got := v_got || ' ' || (public.my_telegram() ->> 'linked');
    v_got := v_got || ' ' || (SELECT string_agg(o.channel || ':' || o.state || ':' || coalesce(o.last_failure, '-'), ',' ORDER BY o.channel) FROM public.notice_outbox o WHERE o.notice_id = v_note);
    v_got := v_got || ' ' || (public.telegram_link_take(v_one, v_chat) ->> 'linked');
    IF v_got IS DISTINCT FROM 'true false false email:queued:-,telegram:skipped:unlinked false' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (d): the unlink answered %', v_got;
    END IF;
    -- (e)
    v_one := substr(public.telegram_link_start() ->> 'url', char_length('https://t.me/e2e_mig_bot?start=') + 1);
    v_got := (public.telegram_link_take(v_one, v_chat) ->> 'linked');
    v_got := v_got || ' ' || (public.telegram_chat_end(v_chat, now() - interval '1 hour') ->> 'ended');
    v_got := v_got || ' ' || (public.telegram_chat_end(v_chat, clock_timestamp()) ->> 'ended');
    v_got := v_got || ' ' || (public.telegram_chat_end(v_chat, clock_timestamp()) ->> 'ended');
    v_got := v_got || ' ' || (public.telegram_chat_language(v_chat) = public.language_code('base'))::text;
    IF v_got IS DISTINCT FROM 'true false true false true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (e): the stop answered %', v_got; END IF;
    -- (f)
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := has_table_privilege('authenticated', 'public.telegram_links', 'SELECT')::text;
    v_got := v_got || ' ' || has_table_privilege('anon', 'public.telegram_codes', 'SELECT')::text;
    v_got := v_got || ' ' || has_function_privilege('authenticated', 'public.telegram_link_take(text, bigint)', 'EXECUTE')::text;
    v_got := v_got || ' ' || has_function_privilege('anon', 'public.my_telegram()', 'EXECUTE')::text;
    IF v_got IS DISTINCT FROM 'false false false false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof (f): the grants are %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-1
INSERT INTO public.migration_marks (version) VALUES ('20261227130000') ON CONFLICT DO NOTHING;
