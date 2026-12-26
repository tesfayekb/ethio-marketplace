-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 3 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 4, OUR CHANNELS (ACT-007): the services a channel stands on, the channels, their posts' store and the people who
--   objected; the staff doors under services and privacy_requests; the pause switch channel_posts. Every row ships empty.
-- Chained after the mark 20261227130100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130100') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 3: the mark 20261227130100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130200') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 3: the mark 20261227130200 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.pause_state()'::regprocedure)
     IS DISTINCT FROM '29ef3b3301d15bd834799e15c8b3db5a' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 3: the live pause_state is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the switch channel_posts, and the dials of a post
ALTER TABLE public.pause_switches
  DROP CONSTRAINT pause_switches_switch_check,
  ADD CONSTRAINT pause_switches_switch_check CHECK (switch IN ('signups', 'posting', 'reveals', 'messages', 'channel_posts'));
INSERT INTO public.pause_switches (switch) VALUES ('channel_posts'); -- park (DEC-350)
CREATE OR REPLACE FUNCTION public.pause_state()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $reader$
  SELECT jsonb_build_object(
    'signups', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'signups'), false),
    'posting', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'posting'), false),
    'reveals', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'reveals'), false),
    'messages', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'messages'), false),
    'channel_posts', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'channel_posts'), false))
    FROM public.pause_switches s
$reader$;
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('channel_posts_minute', NULL, 15, 1, 20, false, true),
  ('channel_posts_day', NULL, 200, 1, 1000, false, true);

-- ------------------------------------------------------------ 2. the kinds of service, the channels, their posts and who objected
CREATE TABLE public.site_channel_kinds (
  service    text PRIMARY KEY CHECK (service ~ '^[a-z]{2,20}$'),
  sort       smallint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.site_channel_kinds IS
  'cursor-stage3-x3 (ACT-007): the services a channel of ours can stand on, one row each. Service role only.';
REVOKE ALL ON public.site_channel_kinds FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.site_channel_kinds TO service_role;
ALTER TABLE public.site_channel_kinds ENABLE ROW LEVEL SECURITY;
CREATE POLICY site_channel_kinds_deny_select ON public.site_channel_kinds FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY site_channel_kinds_deny_insert ON public.site_channel_kinds FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY site_channel_kinds_deny_update ON public.site_channel_kinds FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY site_channel_kinds_deny_delete ON public.site_channel_kinds FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER site_channel_kinds_updated_at BEFORE UPDATE ON public.site_channel_kinds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.site_channel_kinds (service, sort) VALUES ('telegram', 1);

CREATE TABLE public.site_channels (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service      text NOT NULL DEFAULT 'telegram' REFERENCES public.site_channel_kinds (service) ON UPDATE CASCADE ON DELETE RESTRICT,
  name         text NOT NULL CHECK (name ~ '^[A-Za-z][A-Za-z0-9_]{4,31}$'),
  country_code character(2) NOT NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  category_id  uuid NULL REFERENCES public.categories (id) ON DELETE SET NULL,
  place_id     uuid NULL REFERENCES public.locations (id) ON DELETE SET NULL,
  language     text NOT NULL REFERENCES public.languages (code) ON UPDATE CASCADE ON DELETE RESTRICT,
  state        text NOT NULL DEFAULT 'off' CHECK (state IN ('off', 'on')),
  chat_id      bigint NULL,
  checked_at   timestamptz NULL,
  check_code   text NULL CHECK (check_code ~ '^[A-Za-z]{1,40}$'),
  posts_from   timestamptz NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_channels_on_check CHECK (state = 'off' OR (posts_from IS NOT NULL AND checked_at IS NOT NULL AND chat_id IS NOT NULL))
);
COMMENT ON TABLE public.site_channels IS
  'cursor-stage3-x3 (ACT-007): a channel of ours: its service and public name, the one market, category (NULL: all) and place (NULL: the whole market) it posts from, its language, the last good check and the moment it posts from. Service role only.';
CREATE UNIQUE INDEX site_channels_name_key ON public.site_channels (service, lower(name));
CREATE INDEX site_channels_country_idx ON public.site_channels (country_code);
CREATE INDEX site_channels_category_idx ON public.site_channels (category_id);
CREATE INDEX site_channels_place_idx ON public.site_channels (place_id);
CREATE INDEX site_channels_language_idx ON public.site_channels (language);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.site_channels
  FOR EACH ROW WHEN (NEW.country_code IS NOT NULL) EXECUTE FUNCTION public.market_row_check('country_code');
REVOKE ALL ON public.site_channels FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.site_channels TO service_role;
ALTER TABLE public.site_channels ENABLE ROW LEVEL SECURITY;
CREATE POLICY site_channels_deny_select ON public.site_channels FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY site_channels_deny_insert ON public.site_channels FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY site_channels_deny_update ON public.site_channels FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY site_channels_deny_delete ON public.site_channels FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER site_channels_updated_at BEFORE UPDATE ON public.site_channels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- a category or a place that is deleted leaves a narrower channel with none, which means all: such a channel goes off
CREATE FUNCTION public.site_channel_scope_gone()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF (OLD.category_id IS NOT NULL AND NEW.category_id IS NULL AND NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = OLD.category_id))
     OR (OLD.place_id IS NOT NULL AND NEW.place_id IS NULL AND NOT EXISTS (SELECT 1 FROM public.locations l WHERE l.id = OLD.place_id)) THEN
    NEW.state := 'off';
  END IF;
  RETURN NEW;
END
$trigger$;
COMMENT ON FUNCTION public.site_channel_scope_gone() IS
  'cursor-stage3-x3 (contract 4): a channel whose category or place was deleted goes off; it never widens to the whole market by itself.';
REVOKE ALL ON FUNCTION public.site_channel_scope_gone() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER site_channels_scope_gone BEFORE UPDATE OF category_id, place_id ON public.site_channels
  FOR EACH ROW EXECUTE FUNCTION public.site_channel_scope_gone();

CREATE TABLE public.channel_objections (
  person_id         uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  reason            text NOT NULL CHECK (char_length(reason) BETWEEN 10 AND 280),
  set_by            uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.channel_objections IS
  'cursor-stage3-x3 (ACT-007): a person who objected to their ads being posted in our channels: none is posted, and a post that stands is deleted. Service role only.';
CREATE INDEX channel_objections_set_by_idx ON public.channel_objections (set_by);
REVOKE ALL ON public.channel_objections FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.channel_objections TO service_role;
ALTER TABLE public.channel_objections ENABLE ROW LEVEL SECURITY;
CREATE POLICY channel_objections_deny_select ON public.channel_objections FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY channel_objections_deny_insert ON public.channel_objections FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY channel_objections_deny_update ON public.channel_objections FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY channel_objections_deny_delete ON public.channel_objections FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER channel_objections_updated_at BEFORE UPDATE ON public.channel_objections
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- listing_id is a bare id: a post outlives its ad's row, because the post itself still has to be deleted at the service
CREATE TABLE public.channel_posts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id  uuid NOT NULL REFERENCES public.site_channels (id) ON DELETE CASCADE,
  listing_id  uuid NOT NULL,
  live_at     timestamptz NOT NULL,
  state       text NOT NULL DEFAULT 'queued' CHECK (state IN ('queued', 'posted', 'marked', 'removed', 'skipped', 'failed')),
  failure     text NULL CHECK (failure ~ '^[A-Za-z]{1,40}$'),
  chat_id     bigint NULL,
  message_id  bigint NULL,
  with_photo  boolean NULL,
  content_key text NULL,
  posted_at   timestamptz NULL,
  changed_at  timestamptz NOT NULL DEFAULT now(),
  attempts    smallint NOT NULL DEFAULT 0,
  next_try_at timestamptz NOT NULL DEFAULT now(),
  claim       uuid NULL,
  lease_until timestamptz NULL,
  doing       text NULL CHECK (doing IN ('post', 'edit', 'mark', 'delete')),
  doing_key   text NULL,
  sent_at     timestamptz NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT channel_posts_once UNIQUE (channel_id, listing_id),
  CONSTRAINT channel_posts_sent_check CHECK (state NOT IN ('posted', 'marked') OR (chat_id IS NOT NULL AND message_id IS NOT NULL)),
  CONSTRAINT channel_posts_claim_check CHECK ((claim IS NULL) = (lease_until IS NULL) AND (claim IS NULL) = (doing IS NULL))
);
COMMENT ON TABLE public.channel_posts IS
  'cursor-stage3-x3 (ACT-007): one row for each channel and ad: what became of the ad''s post there. It keeps no word of the ad. Service role only.';
CREATE INDEX channel_posts_open_idx ON public.channel_posts (channel_id) WHERE state IN ('queued', 'posted', 'marked');
CREATE INDEX channel_posts_sent_idx ON public.channel_posts (channel_id, sent_at) WHERE sent_at IS NOT NULL;
CREATE INDEX channel_posts_page_idx ON public.channel_posts (channel_id, created_at DESC, id DESC);
CREATE INDEX channel_posts_listing_idx ON public.channel_posts (listing_id);
REVOKE ALL ON public.channel_posts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.channel_posts TO service_role;
ALTER TABLE public.channel_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY channel_posts_deny_select ON public.channel_posts FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY channel_posts_deny_insert ON public.channel_posts FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY channel_posts_deny_update ON public.channel_posts FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY channel_posts_deny_delete ON public.channel_posts FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER channel_posts_updated_at BEFORE UPDATE ON public.channel_posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. what the check route asks and says
CREATE FUNCTION public.site_channel_target(p_channel uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $target$
  SELECT jsonb_build_object('service', c.service, 'name', c.name) FROM public.site_channels c WHERE c.id = p_channel
$target$;
COMMENT ON FUNCTION public.site_channel_target(uuid) IS
  'cursor-stage3-x3 (contract 4): the service and the public name the check route asks the provider about, or null for no such channel.';
REVOKE ALL ON FUNCTION public.site_channel_target(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.site_channel_target(uuid) TO service_role;

CREATE FUNCTION public.site_channel_checked(p_channel uuid, p_name text, p_chat bigint, p_code text)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $checked$
BEGIN
  -- the answer belongs to the name that was asked about: a name changed meanwhile keeps no check
  IF p_code IS NULL THEN
    UPDATE public.site_channels c SET checked_at = now(), chat_id = p_chat, check_code = NULL
     WHERE c.id = p_channel AND c.name = p_name AND p_chat IS NOT NULL;
  ELSE
    -- a channel the bot may not write in goes off: nothing more is tried there until a good check
    UPDATE public.site_channels c SET checked_at = NULL, check_code = p_code, state = 'off'
     WHERE c.id = p_channel AND c.name = p_name;
  END IF;
  RETURN FOUND;
END
$checked$;
COMMENT ON FUNCTION public.site_channel_checked(uuid, text, bigint, text) IS
  'cursor-stage3-x3 (contract 4): the provider''s answer about a channel: no code is a good check with the channel''s own id there; a code ends the check and switches the channel off.';
REVOKE ALL ON FUNCTION public.site_channel_checked(uuid, text, bigint, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.site_channel_checked(uuid, text, bigint, text) TO service_role;


-- ------------------------------------------------------------ 4. the staff doors
CREATE FUNCTION public.admin_site_channels()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_out jsonb;
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'id', c.id, 'service', c.service, 'name', c.name, 'country', c.country_code, 'category', c.category_id, 'place', c.place_id,
           'language', c.language, 'on', c.state = 'on', 'checked_at', c.checked_at,
           'posted', n.posted, 'marked', n.marked, 'removed', n.removed, 'failed', n.failed,
           'last_failure', coalesce(c.check_code, (SELECT p.failure FROM public.channel_posts p
                                                    WHERE p.channel_id = c.id AND p.state = 'failed' ORDER BY p.changed_at DESC, p.id DESC LIMIT 1)))
           ORDER BY c.country_code, lower(c.name)), '[]'::jsonb)
    INTO v_out
    FROM public.site_channels c
    CROSS JOIN LATERAL (
      SELECT count(*) FILTER (WHERE p.posted_at > now() - interval '7 days') AS posted,
             count(*) FILTER (WHERE p.state = 'marked' AND p.changed_at > now() - interval '7 days') AS marked,
             count(*) FILTER (WHERE p.state = 'removed' AND p.changed_at > now() - interval '7 days') AS removed,
             count(*) FILTER (WHERE p.state = 'failed' AND p.changed_at > now() - interval '7 days') AS failed
        FROM public.channel_posts p WHERE p.channel_id = c.id) n;
  RETURN jsonb_build_object('rows', v_out);
END
$list$;
COMMENT ON FUNCTION public.admin_site_channels() IS
  'cursor-stage3-x3 (contract 4): our channels, each with what became of its posts in the last seven days and its last failure''s code.';
REVOKE ALL ON FUNCTION public.admin_site_channels() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_site_channels() TO authenticated, service_role;

CREATE FUNCTION public.admin_site_channel_set(p_id uuid, p_name text, p_country text, p_category uuid, p_place uuid, p_language text, p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_old  public.site_channels%ROWTYPE;
  v_new  public.site_channels%ROWTYPE;
BEGIN
  v_ctx := public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  IF p_name IS NULL OR p_name !~ '^[A-Za-z][A-Za-z0-9_]{4,31}$' THEN PERFORM public.door_refuse('badName'); END IF;
  IF p_country IS NULL OR NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN PERFORM public.door_refuse('badValue', 'country'); END IF;
  IF p_category IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_category AND c.is_active) THEN PERFORM public.door_refuse('badValue', 'category'); END IF;
  IF p_place IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.locations l WHERE l.id = p_place AND l.is_active AND l.country_code = p_country) THEN
    PERFORM public.door_refuse('badValue', 'place');
  END IF;
  IF p_language IS NULL OR NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = p_language AND g.enabled_public) THEN PERFORM public.door_refuse('badValue', 'language'); END IF;
  IF p_id IS NOT NULL THEN
    SELECT * INTO v_old FROM public.site_channels c WHERE c.id = p_id FOR UPDATE;
    IF NOT FOUND THEN PERFORM public.door_refuse('channelNotFound'); END IF;
  END IF;
  -- one row for a public name: two would post an ad twice in the same place
  IF EXISTS (SELECT 1 FROM public.site_channels c WHERE c.service = coalesce(v_old.service, 'telegram') AND lower(c.name) = lower(p_name) AND c.id IS DISTINCT FROM p_id) THEN
    PERFORM public.door_refuse('badName', 'taken');
  END IF;
  -- on needs a good check of this very name inside the past day
  IF p_on AND v_old.state IS DISTINCT FROM 'on'
     AND (v_old.name IS DISTINCT FROM p_name OR v_old.checked_at IS NULL OR v_old.checked_at <= now() - interval '24 hours') THEN
    PERFORM public.door_refuse('channelNotChecked');
  END IF;
  IF p_on AND v_old.name IS DISTINCT FROM p_name THEN PERFORM public.door_refuse('channelNotChecked'); END IF;
  IF p_id IS NULL THEN
    INSERT INTO public.site_channels (name, country_code, category_id, place_id, language)
    VALUES (p_name, p_country, p_category, p_place, p_language) RETURNING * INTO v_new;
  ELSE
    IF (v_old.name, v_old.country_code::text, v_old.category_id, v_old.place_id, v_old.language, v_old.state = 'on')
       IS NOT DISTINCT FROM (p_name, p_country, p_category, p_place, p_language, p_on) THEN
      PERFORM public.door_refuse('nothingChanged');
    END IF;
    UPDATE public.site_channels c
       SET name = p_name, country_code = p_country, category_id = p_category, place_id = p_place, language = p_language,
           state = CASE WHEN p_on THEN 'on' ELSE 'off' END,
           -- it posts what goes live from the moment it is switched on, or is given other ads to post, never what stood before
           posts_from = CASE WHEN p_on AND (v_old.state = 'off' OR (v_old.country_code::text, v_old.category_id, v_old.place_id) IS DISTINCT FROM (p_country, p_category, p_place))
                             THEN now() ELSE c.posts_from END,
           checked_at = CASE WHEN c.name = p_name THEN c.checked_at END,
           chat_id = CASE WHEN c.name = p_name THEN c.chat_id END,
           check_code = CASE WHEN c.name = p_name THEN c.check_code END
     WHERE c.id = p_id RETURNING * INTO v_new;
  END IF;
  PERFORM public.log_audit('channels.set', 'site_channel', v_new.id::text, jsonb_build_object(
    'before', CASE WHEN p_id IS NOT NULL THEN jsonb_build_object('name', v_old.name, 'country', v_old.country_code, 'category', v_old.category_id,
                'place', v_old.place_id, 'language', v_old.language, 'on', v_old.state = 'on') END,
    'after', jsonb_build_object('name', v_new.name, 'country', v_new.country_code, 'category', v_new.category_id,
                'place', v_new.place_id, 'language', v_new.language, 'on', v_new.state = 'on')));
  RETURN jsonb_build_object('ok', true, 'id', v_new.id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_site_channel_set', 'staff_config', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_site_channel_set(uuid, text, text, uuid, uuid, text, boolean) IS
  'cursor-stage3-x3 (contract 4): adds or changes a channel of ours; switched on only with a good check of its name inside the past twenty-four hours.';
REVOKE ALL ON FUNCTION public.admin_site_channel_set(uuid, text, text, uuid, uuid, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_site_channel_set(uuid, text, text, uuid, uuid, text, boolean) TO authenticated, service_role;

CREATE FUNCTION public.admin_site_channel_posts(p_channel uuid, p_state text DEFAULT NULL, p_before timestamptz DEFAULT NULL,
                                                p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_out jsonb;
BEGIN
  PERFORM public.door_context('staff-reader', 'services', 'view', NULL, NULL, 'global');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  IF p_state IS NOT NULL AND p_state NOT IN ('queued', 'posted', 'marked', 'removed', 'skipped', 'failed') THEN PERFORM public.door_refuse('badValue', 'state'); END IF;
  IF NOT EXISTS (SELECT 1 FROM public.site_channels c WHERE c.id = p_channel) THEN PERFORM public.door_refuse('channelNotFound'); END IF;
  WITH page AS (
    SELECT p.id, p.listing_id, p.state, p.failure, p.created_at, row_number() OVER (ORDER BY p.created_at DESC, p.id DESC) AS rn
      FROM public.channel_posts p
     WHERE p.channel_id = p_channel AND (p_state IS NULL OR p.state = p_state)
       AND (p_before IS NULL OR (p.created_at, p.id) < (p_before, p_before_id))
     ORDER BY p.created_at DESC, p.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'listing', l.public_id, 'state', g.state, 'failure', g.failure, 'at', g.created_at)
                              ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g LEFT JOIN public.listings l ON l.id = g.listing_id;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_site_channel_posts(uuid, text, timestamptz, uuid, integer) IS
  'cursor-stage3-x3 (contract 4): a channel''s posts, newest first, one page after another; the ad by its public id, null when the ad''s row is gone.';
REVOKE ALL ON FUNCTION public.admin_site_channel_posts(uuid, text, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_site_channel_posts(uuid, text, timestamptz, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_channel_objection_set(p_person uuid, p_on boolean, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx    public.door_ctx;
  v_there  boolean;
  v_home   character(2);
  v_reason text;
  v_was    boolean;
BEGIN
  SELECT true, p.home_country_code INTO v_there, v_home FROM public.profiles p WHERE p.user_id = p_person;
  v_ctx := public.door_context('staff', 'privacy_requests', 'work', 'staff_moderation', v_home, 'match');
  IF v_there IS NULL THEN PERFORM public.door_refuse('unknownUser'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  v_reason := public.staff_reason(p_reason);
  PERFORM 1 FROM public.profiles p WHERE p.user_id = p_person FOR UPDATE;
  v_was := EXISTS (SELECT 1 FROM public.channel_objections o WHERE o.person_id = p_person);
  IF v_was = p_on THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_on THEN
    INSERT INTO public.channel_objections (person_id, reason, set_by, home_country_code) VALUES (p_person, v_reason, v_ctx.uid, v_home);
  ELSE
    DELETE FROM public.channel_objections o WHERE o.person_id = p_person;
  END IF;
  PERFORM public.log_audit('channels.objection', 'user', p_person::text,
    jsonb_build_object('on', p_on, 'reason', v_reason, 'before', jsonb_build_object('on', v_was)));
  RETURN jsonb_build_object('ok', true, 'on', p_on);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_channel_objection_set', 'staff_moderation', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_channel_objection_set(uuid, boolean, text) IS
  'cursor-stage3-x3 (contract 5): the right to object: a person''s ads leave our channels and no new one is posted, or may be posted again.';
REVOKE ALL ON FUNCTION public.admin_channel_objection_set(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_channel_objection_set(uuid, boolean, text) TO authenticated, service_role;


-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.pause_state() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pause_state() TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-3
-- (a) a channel added off, refused on without its check, with a stale one and with another name's; (b) its fields' refusals;
-- (c) a check that fails switches it off; (d) its category deleted switches it off; (e) an objection; (f) who may
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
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
  v_id     uuid;
  v_gone   uuid;
  v_name   text;
  v_lang   text := public.language_code('base');
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_s, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_s, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_s, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_s, v_b]) u, unnest(ARRAY['staff_config', 'staff_moderation']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_a, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_a, v_a, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_a, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ch', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ch' AND (r.name, p.action) IN (('services', 'view'), ('services', 'manage'), ('privacy_requests', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_a, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-ch';
    v_name := 'e2e_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr');
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := coalesce(public.admin_site_channel_set(NULL, v_name, v_code, v_cat, v_city, v_lang, true) ->> 'message', 'ok');
    v_id := (public.admin_site_channel_set(NULL, v_name, v_code, v_cat, v_city, v_lang, false) ->> 'id')::uuid;
    v_got := v_got || ' ' || coalesce(public.admin_site_channel_set(v_id, v_name, v_code, v_cat, v_city, v_lang, true) ->> 'message', 'ok');
    v_got := v_got || ' ' || (public.site_channel_checked(v_id, v_name, -100123, NULL))::text;
    UPDATE public.site_channels SET checked_at = now() - interval '25 hours' WHERE id = v_id;
    v_got := v_got || ' ' || coalesce(public.admin_site_channel_set(v_id, v_name, v_code, v_cat, v_city, v_lang, true) ->> 'message', 'ok');
    UPDATE public.site_channels SET checked_at = now() - interval '23 hours' WHERE id = v_id;
    v_got := v_got || ' ' || coalesce(public.admin_site_channel_set(v_id, v_name || 'x', v_code, v_cat, v_city, v_lang, true) ->> 'message', 'ok');
    v_got := v_got || ' ' || coalesce(public.admin_site_channel_set(v_id, v_name, v_code, v_cat, v_city, v_lang, true) ->> 'message', 'ok');
    v_got := v_got || ' ' || coalesce(public.admin_site_channel_set(v_id, v_name, v_code, v_cat, v_city, v_lang, true) ->> 'message', 'ok');
    v_got := v_got || ' ' || (SELECT (r ->> 'on') || ',' || (r ->> 'posted') || ',' || (r ->> 'country') FROM jsonb_array_elements(public.admin_site_channels() -> 'rows') r WHERE r ->> 'id' = v_id::text);
    IF v_got IS DISTINCT FROM 'channelNotChecked channelNotChecked true channelNotChecked channelNotChecked ok nothingChanged true,0,' || v_code THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof (a): the channel answered %', v_got;
    END IF;
    -- (b)
    v_got := (public.admin_site_channel_set(NULL, 'four', v_code, NULL, NULL, v_lang, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_site_channel_set(NULL, upper(v_name), v_code, NULL, NULL, v_lang, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_site_channel_set(NULL, v_name || 'y', '00', NULL, NULL, v_lang, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_site_channel_set(NULL, v_name || 'y', v_code, v_city, NULL, v_lang, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_site_channel_set(NULL, v_name || 'y', v_code, NULL, v_cat, v_lang, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_site_channel_set(NULL, v_name || 'y', v_code, NULL, NULL, 'qqq', false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_site_channel_set(gen_random_uuid(), v_name || 'y', v_code, NULL, NULL, v_lang, false) ->> 'message');
    IF v_got IS DISTINCT FROM 'badName badName:taken badValue:country badValue:category badValue:place badValue:language channelNotFound' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof (b): the fields answered %', v_got;
    END IF;
    -- (c)
    v_got := (public.site_channel_checked(v_id, v_name || 'z', NULL, 'notAdmin'))::text;
    v_got := v_got || ' ' || (public.site_channel_checked(v_id, v_name, NULL, 'notAdmin'))::text;
    v_got := v_got || ' ' || (SELECT c.state || ':' || (c.checked_at IS NULL)::text || ':' || c.check_code FROM public.site_channels c WHERE c.id = v_id);
    IF v_got IS DISTINCT FROM 'false true off:true:notAdmin' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof (c): the failed check left %', v_got; END IF;
    -- (d)
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' gone', v_tag || '-gone', true, true, true, 9999) RETURNING id INTO v_gone;
    UPDATE public.site_channels SET category_id = v_gone, state = 'on', checked_at = now(), posts_from = now() WHERE id = v_id;
    DELETE FROM public.categories WHERE id = v_gone AND name_en LIKE 'e2e-mig-%';
    v_got := (SELECT c.state || ':' || (c.category_id IS NULL)::text FROM public.site_channels c WHERE c.id = v_id);
    IF v_got IS DISTINCT FROM 'off:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof (d): the deleted category left %', v_got; END IF;
    -- (e)
    v_got := (public.admin_channel_objection_set(v_s, true, 'short') ->> 'message');
    v_got := v_got || ' ' || (public.admin_channel_objection_set(v_s, true, 'asked by letter, e2e') ->> 'on');
    v_got := v_got || ' ' || (public.admin_channel_objection_set(v_s, true, 'asked by letter, e2e') ->> 'message');
    v_got := v_got || ' ' || (public.admin_channel_objection_set(gen_random_uuid(), true, 'asked by letter, e2e') ->> 'message');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_objections o WHERE o.person_id = v_s AND o.set_by = v_a);
    v_got := v_got || ' ' || (public.admin_channel_objection_set(v_s, false, 'taken back, e2e') ->> 'on');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_objections o WHERE o.person_id = v_s);
    IF v_got IS DISTINCT FROM 'reasonRequired true nothingChanged unknownUser 1 false 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof (e): the objection answered %', v_got; END IF;
    -- (f)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := (public.admin_site_channel_set(NULL, v_name || 'y', v_code, NULL, NULL, v_lang, false) ->> 'message');
    v_got := v_got || ' ' || (public.admin_channel_objection_set(v_s, true, 'asked by letter, e2e') ->> 'message');
    BEGIN
      PERFORM public.admin_site_channels();
      v_got := v_got || ' open';
    EXCEPTION WHEN SQLSTATE 'PGRST' OR SQLSTATE 'P0D01' THEN
      v_got := v_got || ' ' || coalesce(substring(SQLERRM FROM 'permissionDenied'), 'other');
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || has_table_privilege('authenticated', 'public.channel_posts', 'SELECT')::text;
    v_got := v_got || ' ' || has_function_privilege('anon', 'public.admin_site_channels()', 'EXECUTE')::text;
    IF v_got NOT LIKE 'permissionDenied% permissionDenied% permissionDenied% false false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof (f): the doors answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f3-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.site_channels c WHERE c.name = v_name) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-3
INSERT INTO public.migration_marks (version) VALUES ('20261227130200') ON CONFLICT DO NOTHING;
