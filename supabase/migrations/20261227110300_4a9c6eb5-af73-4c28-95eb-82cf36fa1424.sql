-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 4 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 5, THE POSTS: the ads that went live for a channel, read from the feed's own index; what each open post asks for;
--   the claim inside the channel's minute and day; what the service answered; the job of every minute. No write of an ad waits.
-- Chained after the mark 20261227130200; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130200') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 4: the mark 20261227130200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130300') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 4: the mark 20261227130300 is already recorded';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. what a post is drawn from, as one key: the words whose change edits it
CREATE FUNCTION public.channel_post_key(p_ad public.listings)
RETURNS text
LANGUAGE sql
STABLE
SET search_path = public
AS $key$
  SELECT md5(jsonb_build_array(p_ad.title, p_ad.price_mode, p_ad.price_amount, p_ad.price_currency, p_ad.price_period,
                               p_ad.price_bp, p_ad.price_negotiable, p_ad.price_unit, p_ad.price_unit_text)::text)
$key$;
COMMENT ON FUNCTION public.channel_post_key(public.listings) IS
  'cursor-stage3-x3 (contract 5): one key for an ad''s title and price as they stand: another key is an edited post. It is no secret and holds no word.';
REVOKE ALL ON FUNCTION public.channel_post_key(public.listings) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.channel_post_key(public.listings) TO service_role;


-- ------------------------------------------------------------ 2. the ads that went live for a channel
CREATE FUNCTION public.channel_posts_find(p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $find$
DECLARE
  v_n integer;
BEGIN
  -- the feed's own index answers which ads a visitor is shown in a category and a place: one range of it for each level's rank
  INSERT INTO public.channel_posts (channel_id, listing_id, live_at)
  SELECT c.id, f.listing_id, f.published_at
    FROM public.site_channels c
   CROSS JOIN (SELECT DISTINCT r.feed_rank FROM public.level_ranks r) k
    JOIN public.feed_index f
      ON f.category_key = coalesce(c.category_id, '00000000-0000-0000-0000-000000000000'::uuid)
       AND f.place_key = coalesce(c.place_id, (SELECT a.id FROM public.locations a WHERE a.country_code = c.country_code AND a.level = 'country' ORDER BY a.id LIMIT 1))
       AND f.tier_rank = k.feed_rank AND f.published_at >= greatest(c.posts_from, now() - interval '1 day')
    JOIN public.listings l ON l.id = f.listing_id AND l.status = 'active'
   WHERE c.state = 'on' AND (p_only IS NULL OR c.id = ANY (p_only))
     AND NOT EXISTS (SELECT 1 FROM public.channel_objections o WHERE o.person_id = l.seller_id)
     AND NOT EXISTS (SELECT 1 FROM public.channel_posts p WHERE p.channel_id = c.id AND p.listing_id = f.listing_id
                       AND NOT (p.state IN ('removed', 'skipped') AND p.live_at < f.published_at))
  -- an ad that ended and went live again (its live time is newer) takes its own row again: never two for a channel and an ad
  ON CONFLICT (channel_id, listing_id) DO UPDATE
    SET state = 'queued', live_at = EXCLUDED.live_at, failure = NULL, chat_id = NULL, message_id = NULL, with_photo = NULL,
        content_key = NULL, attempts = 0, next_try_at = now(), changed_at = now()
    WHERE channel_posts.state IN ('removed', 'skipped') AND channel_posts.live_at < EXCLUDED.live_at;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$find$;
COMMENT ON FUNCTION public.channel_posts_find(uuid[]) IS
  'cursor-stage3-x3 (contract 5): one row for each channel that is on and each ad that went live for it since the moment it posts from. With a list of channels, those alone.';
REVOKE ALL ON FUNCTION public.channel_posts_find(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.channel_posts_find(uuid[]) TO service_role;


-- ------------------------------------------------------------ 3. what each open row asks for now
CREATE FUNCTION public.channel_posts_look(p_only uuid[] DEFAULT NULL)
RETURNS TABLE (post_id uuid, channel_id uuid, live_at timestamptz, next text, content_key text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $look$
  -- a read alone, over the rows that still stand: an ad's end, its sale and its edit are seen here, so no write of an ad waits for a channel
  SELECT p.id, p.channel_id, p.live_at,
         CASE
           WHEN p.state = 'queued' THEN CASE
             WHEN o.person_id IS NOT NULL THEN 'objected'
             WHEN p.live_at <= now() - interval '1 day' THEN 'stale'
             WHEN l.status = 'screening' THEN NULL
             WHEN NOT coalesce(s.shown, false) OR l.status <> 'active' THEN 'notShown'
             WHEN c.state = 'on' AND c.checked_at IS NOT NULL THEN 'post' END
           WHEN o.person_id IS NOT NULL THEN 'delete'
           -- an edited ad waits for its verdict: its post stands in the words already judged, and the verdict says what comes next
           WHEN l.status = 'screening' THEN NULL
           WHEN NOT coalesce(s.shown, false) THEN 'delete'
           -- a channel the bot may not write in is asked for nothing but a deletion until a good check
           WHEN c.checked_at IS NULL THEN NULL
           WHEN l.status = 'sold' THEN CASE WHEN p.state = 'posted' THEN 'mark' END
           WHEN p.state = 'marked' THEN 'edit'
           -- an edited title or price: once an hour at most
           WHEN p.content_key IS DISTINCT FROM public.channel_post_key(l) AND p.changed_at <= now() - interval '1 hour' THEN 'edit'
         END,
         public.channel_post_key(l)
    FROM public.channel_posts p
    JOIN public.site_channels c ON c.id = p.channel_id
    LEFT JOIN public.listings l ON l.id = p.listing_id
    LEFT JOIN public.channel_objections o ON o.person_id = l.seller_id
    LEFT JOIN LATERAL (SELECT true AS shown FROM public.feed_index f WHERE f.listing_id = p.listing_id
       AND f.category_key = coalesce(c.category_id, '00000000-0000-0000-0000-000000000000'::uuid)
       AND f.place_key = coalesce(c.place_id, (SELECT a.id FROM public.locations a WHERE a.country_code = c.country_code AND a.level = 'country' ORDER BY a.id LIMIT 1)) LIMIT 1) s ON true
   WHERE p.state IN ('queued', 'posted', 'marked') AND (p_only IS NULL OR p.channel_id = ANY (p_only))
     AND p.claim IS NULL AND p.next_try_at <= now()
$look$;
COMMENT ON FUNCTION public.channel_posts_look(uuid[]) IS
  'cursor-stage3-x3 (contract 5): what each open post asks for: post, edit, mark, delete, or the reason a waiting one is skipped; null for one that stands as it is.';
REVOKE ALL ON FUNCTION public.channel_posts_look(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.channel_posts_look(uuid[]) TO service_role;


-- ------------------------------------------------------------ 4. the claim
CREATE FUNCTION public.channel_posts_claim(p_claim uuid, p_limit integer DEFAULT 60, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (post_id uuid, channel_id uuid, next text, service text, chat_id bigint, message_id bigint, with_photo boolean, language text, listing text, attempts smallint)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
#variable_conflict use_column
BEGIN
  IF (public.pause_state() ->> 'channel_posts')::boolean THEN RETURN; END IF;
  -- one claim at a time: the limits below are counted, then spent
  PERFORM pg_advisory_xact_lock(hashtextextended('channel_posts_claim', 0));
  -- a run that ended without a word: a first post may stand at the service, so it is never sent again; the rest is asked anew
  UPDATE public.channel_posts p
     SET state = CASE WHEN p.doing = 'post' THEN 'failed' ELSE p.state END, failure = CASE WHEN p.doing = 'post' THEN 'lost' ELSE p.failure END,
         changed_at = CASE WHEN p.doing = 'post' THEN now() ELSE p.changed_at END, claim = NULL, lease_until = NULL, doing = NULL, doing_key = NULL
   WHERE p.lease_until <= now() AND (p_only IS NULL OR p.channel_id = ANY (p_only));
  UPDATE public.channel_posts p SET state = 'skipped', failure = k.next, changed_at = now()
    FROM public.channel_posts_look(p_only) k WHERE k.post_id = p.id AND k.next IN ('objected', 'notShown', 'stale');
  RETURN QUERY
  WITH asked AS (
    SELECT k.*, row_number() OVER (PARTITION BY k.channel_id, k.next = 'post' ORDER BY k.live_at DESC, k.post_id) AS rn
      FROM public.channel_posts_look(p_only) k WHERE k.next IN ('post', 'edit', 'mark', 'delete')),
  room AS (
    SELECT c.id, least(
             public.screening_dial('channel_posts_minute', c.country_code) - count(p.id) FILTER (WHERE p.sent_at > now() - interval '1 minute'),
             public.screening_dial('channel_posts_day', c.country_code) - count(p.id)) AS n
      FROM public.site_channels c
      LEFT JOIN public.channel_posts p ON p.channel_id = c.id AND p.sent_at > now() - interval '1 day'
     WHERE c.id IN (SELECT a.channel_id FROM asked a WHERE a.next = 'post') GROUP BY c.id, c.country_code),
  picked AS (
    SELECT a.post_id, a.next, a.content_key FROM asked a LEFT JOIN room r ON r.id = a.channel_id
     WHERE a.next <> 'post' OR a.rn <= r.n
     -- what must leave goes first, a new post last, the channels in turn
     ORDER BY array_position(ARRAY['delete', 'mark', 'edit', 'post'], a.next), a.rn, a.post_id
     LIMIT p_limit)
  UPDATE public.channel_posts p
     SET claim = p_claim, lease_until = now() + interval '5 minutes', doing = k.next, doing_key = k.content_key,
         sent_at = CASE WHEN k.next = 'post' THEN now() ELSE p.sent_at END
    FROM picked k, public.site_channels c
   WHERE p.id = k.post_id AND c.id = p.channel_id
  RETURNING p.id, p.channel_id, p.doing, c.service, coalesce(p.chat_id, c.chat_id), p.message_id, p.with_photo, c.language,
            (SELECT l.public_id FROM public.listings l WHERE l.id = p.listing_id), p.attempts;
END
$claim$;
COMMENT ON FUNCTION public.channel_posts_claim(uuid, integer, uuid[]) IS
  'cursor-stage3-x3 (contract 5): the next calls to a service: what each post asks for, inside the channel''s posts a minute and a day; nothing while channel_posts is paused. With a list of channels, those alone.';
REVOKE ALL ON FUNCTION public.channel_posts_claim(uuid, integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.channel_posts_claim(uuid, integer, uuid[]) TO service_role;


-- ------------------------------------------------------------ 5. what the service answered
CREATE FUNCTION public.channel_post_record(p_claim uuid, p_post uuid, p_outcome text, p_failure text DEFAULT NULL, p_wait_seconds integer DEFAULT NULL,
                                           p_message bigint DEFAULT NULL, p_with_photo boolean DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $record$
DECLARE
  v_tries constant integer := 5;
  -- a post that must go is asked for again each day after the first tries, for nine days more
  v_days  constant integer := 14;
  v_post  public.channel_posts%ROWTYPE;
  v_chat  bigint;
BEGIN
  IF p_outcome IS NULL OR p_outcome NOT IN ('done', 'gone', 'retry', 'failed', 'release') THEN
    RAISE EXCEPTION 'channel_post_record: unknown outcome %', coalesce(p_outcome, 'NULL');
  END IF;
  SELECT * INTO v_post FROM public.channel_posts p WHERE p.id = p_post AND p.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  SELECT c.chat_id INTO v_chat FROM public.site_channels c WHERE c.id = v_post.channel_id;
  IF p_outcome = 'done' AND v_post.doing = 'post' AND (p_message IS NULL OR v_chat IS NULL) THEN
    RAISE EXCEPTION 'channel_post_record: a post without its message';
  END IF;
  IF p_outcome = 'done' OR (p_outcome = 'gone' AND v_post.doing <> 'post') THEN
    UPDATE public.channel_posts p
       SET state = CASE WHEN p_outcome = 'gone' OR p.doing = 'delete' THEN 'removed' WHEN p.doing = 'mark' THEN 'marked' ELSE 'posted' END,
           failure = p_failure, changed_at = now(), attempts = 0, next_try_at = now(), content_key = p.doing_key,
           chat_id = coalesce(p.chat_id, v_chat), message_id = coalesce(p_message, p.message_id), with_photo = coalesce(p_with_photo, p.with_photo),
           posted_at = CASE WHEN p.doing = 'post' THEN now() ELSE p.posted_at END
     WHERE p.id = p_post;
  ELSIF p_outcome = 'release' OR (p_outcome = 'retry' AND p_wait_seconds IS NOT NULL) THEN
    -- the service named a wait, or the run stopped before the call: no try is counted, and an unsent post spends nothing
    UPDATE public.channel_posts p SET next_try_at = now() + make_interval(secs => greatest(coalesce(p_wait_seconds, 0), 0)),
           sent_at = CASE WHEN p.doing = 'post' THEN NULL ELSE p.sent_at END
     WHERE p.id = p_post;
  ELSIF p_outcome = 'retry' AND v_post.attempts + 1 < v_tries THEN
    UPDATE public.channel_posts p SET attempts = p.attempts + 1, failure = p_failure,
           next_try_at = now() + make_interval(mins => (p.attempts + 1) * (p.attempts + 1))
     WHERE p.id = p_post;
  ELSIF v_post.doing = 'delete' AND v_post.attempts + 1 < v_days THEN
    UPDATE public.channel_posts p SET attempts = p.attempts + 1, failure = coalesce(p_failure, 'failed'), next_try_at = now() + interval '1 day' WHERE p.id = p_post;
  ELSIF v_post.doing IN ('post', 'delete') THEN
    UPDATE public.channel_posts p SET state = 'failed', failure = coalesce(p_failure, 'failed'), changed_at = now() WHERE p.id = p_post;
  ELSE
    -- a change the service refuses is not asked again; the post still stands, and its end is still asked for
    UPDATE public.channel_posts p SET state = CASE WHEN p.doing = 'mark' THEN 'marked' ELSE 'posted' END, failure = coalesce(p_failure, 'failed'),
           content_key = p.doing_key, attempts = 0, next_try_at = now(), changed_at = now()
     WHERE p.id = p_post;
  END IF;
  UPDATE public.channel_posts p SET claim = NULL, lease_until = NULL, doing = NULL, doing_key = NULL WHERE p.id = p_post;
  RETURN true;
END
$record$;
COMMENT ON FUNCTION public.channel_post_record(uuid, uuid, text, text, integer, bigint, boolean) IS
  'cursor-stage3-x3 (contract 5): what became of a claimed call: done, gone (the message is not there), retry (after the time the service names, or up to five tries), failed, or release (nothing was asked). False for a claim that no longer holds the row.';
REVOKE ALL ON FUNCTION public.channel_post_record(uuid, uuid, text, text, integer, bigint, boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.channel_post_record(uuid, uuid, text, text, integer, bigint, boolean) TO service_role;


-- ------------------------------------------------------------ 6. the job: every minute, by its own route
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('channel-posts', 'route', NULL, 60);
DO $cron$ BEGIN PERFORM cron.schedule('channel-posts', '*/1 * * * *', 'SELECT public.job_call(''channel-posts'')'); END $cron$;

-- >>> BEGIN PROOF cursor-stage3-x3-file-4
-- (a) an ad found once for its channel, and not in another market, category or place, nor again; (b) the minute's limit, newest first;
-- (c) posted, edited after an hour, sold, live again, ended; (d) a person who objected; (e) the pause; (f) each answer of the service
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
  -- 'XY': a second scratch market
  v_else   character(2) := 'XY';
  v_far    uuid;
  v_cat2   uuid;
  v_here   uuid;
  v_all    uuid;
  v_place  uuid;
  v_kind   uuid;
  v_away   uuid;
  v_ad2    uuid := gen_random_uuid();
  v_run    uuid := gen_random_uuid();
  v_post   uuid;
  v_only   uuid[];
  v_name   text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof: a scratch code already exists';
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
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_s, v_b]) u, unnest(ARRAY['staff_config']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    v_name := 'e2e_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_else) THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof: a scratch code already exists'; END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_else, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_else, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' far', v_tag || '-far', true, v_anc) RETURNING id INTO v_far;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' other', v_tag || '-o', true, true, true, 9999) RETURNING id INTO v_cat2;
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'channel_posts' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO public.site_channels (name, country_code, category_id, place_id, language, state, chat_id, checked_at, posts_from)
    VALUES (v_name || 'a', v_code, v_cat, v_region, public.language_code('base'), 'on', -1001, now(), now() - interval '1 hour') RETURNING id INTO v_here;
    INSERT INTO public.site_channels (name, country_code, category_id, place_id, language, state, chat_id, checked_at, posts_from)
    VALUES (v_name || 'b', v_code, NULL, NULL, public.language_code('base'), 'on', -1002, now(), now() - interval '1 hour') RETURNING id INTO v_all;
    INSERT INTO public.site_channels (name, country_code, category_id, place_id, language, state, chat_id, checked_at, posts_from)
    VALUES (v_name || 'c', v_code, v_cat, v_far, public.language_code('base'), 'on', -1003, now(), now() - interval '1 hour') RETURNING id INTO v_place;
    INSERT INTO public.site_channels (name, country_code, category_id, place_id, language, state, chat_id, checked_at, posts_from)
    VALUES (v_name || 'd', v_code, v_cat2, NULL, public.language_code('base'), 'on', -1004, now(), now() - interval '1 hour') RETURNING id INTO v_kind;
    INSERT INTO public.site_channels (name, country_code, category_id, place_id, language, state, chat_id, checked_at, posts_from)
    VALUES (v_name || 'e', v_else, NULL, NULL, public.language_code('base'), 'on', -1005, now(), now() - interval '1 hour') RETURNING id INTO v_away;
    v_only := ARRAY[v_here, v_all, v_place, v_kind, v_away];
    -- (a)
    v_got := (public.channel_posts_find(v_only))::text;
    v_got := v_got || ' ' || (public.channel_posts_find(v_only))::text;
    v_got := v_got || ' ' || (SELECT string_agg(right(c.name, 1), ',' ORDER BY c.name) FROM public.channel_posts p JOIN public.site_channels c ON c.id = p.channel_id WHERE p.listing_id = v_ad);
    IF v_got IS DISTINCT FROM '2 0 a,b' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof (a): the ad was found %', v_got; END IF;
    -- (b)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad2, v_b, v_cat, v_city, v_tag || ' second ad', 'scratch description', v_code, 'active', now() + interval '1 second', now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad2, v_city, 1);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    SELECT d.dial, v_code, 1, d.floor, d.ceiling, d.is_switch, d.sealed FROM public.screening_dials d WHERE d.dial = 'channel_posts_minute' AND d.country_code IS NULL;
    v_only := ARRAY[v_here];
    v_got := (public.channel_posts_find(v_only))::text;
    v_got := v_got || ' ' || (SELECT string_agg(k.next || ':' || (k.listing = (SELECT l.public_id FROM public.listings l WHERE l.id = v_ad2))::text || ':' || k.chat_id, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, v_only));
    UPDATE public.channel_posts SET sent_at = now() - interval '2 minutes' WHERE channel_id = v_here AND listing_id = v_ad2;
    v_got := v_got || ' ' || (SELECT string_agg(k.next || ':' || (k.listing = v_pub)::text, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    IF v_got IS DISTINCT FROM '1 post:true:-1001 0 post:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof (b): the claims were %', v_got; END IF;
    -- (c)
    SELECT p.id INTO v_post FROM public.channel_posts p WHERE p.channel_id = v_here AND p.listing_id = v_ad;
    v_got := (public.channel_post_record(gen_random_uuid(), v_post, 'done', NULL, NULL, 11, true))::text;
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'done', NULL, NULL, 11, true))::text;
    v_got := v_got || ' ' || coalesce((SELECT k.next FROM public.channel_posts_look(v_only) k WHERE k.post_id = v_post), 'none');
    UPDATE public.listings SET price_amount = 90 WHERE id = v_ad;
    v_got := v_got || ' ' || coalesce((SELECT k.next FROM public.channel_posts_look(v_only) k WHERE k.post_id = v_post), 'none');
    UPDATE public.channel_posts SET changed_at = now() - interval '2 hours' WHERE id = v_post;
    v_got := v_got || ' ' || (SELECT string_agg(k.next || ':' || k.message_id || ':' || k.with_photo::text, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'done'))::text;
    -- an edit that waits for its verdict leaves the post as it stands
    UPDATE public.listings SET status = 'screening' WHERE id = v_ad;
    v_got := v_got || ' ' || coalesce((SELECT k.next FROM public.channel_posts_look(v_only) k WHERE k.post_id = v_post), 'none');
    UPDATE public.listings SET status = 'active' WHERE id = v_ad;
    v_got := v_got || ' ' || coalesce((SELECT k.next FROM public.channel_posts_look(v_only) k WHERE k.post_id = v_post), 'none');
    UPDATE public.listings SET status = 'sold', sold_at = now() WHERE id = v_ad;
    v_got := v_got || ' ' || (SELECT string_agg(k.next, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'done'))::text;
    v_got := v_got || ' ' || (SELECT p.state FROM public.channel_posts p WHERE p.id = v_post);
    UPDATE public.listings SET status = 'expired', sold_at = NULL WHERE id = v_ad;
    v_got := v_got || ' ' || (SELECT string_agg(k.next, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'done', 'notDeleted'))::text;
    v_got := v_got || ' ' || (SELECT p.state || ':' || p.failure FROM public.channel_posts p WHERE p.id = v_post);
    v_got := v_got || ' ' || (public.channel_posts_find(v_only))::text;
    IF v_got IS DISTINCT FROM 'false true none none edit:11:true true none none mark true marked delete true removed:notDeleted 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof (c): the post went %', v_got;
    END IF;
    -- (d)
    SELECT p.id INTO v_post FROM public.channel_posts p WHERE p.channel_id = v_here AND p.listing_id = v_ad2;
    v_got := (public.channel_post_record(v_run, v_post, 'done', NULL, NULL, 12, false))::text;
    v_got := v_got || ' ' || (public.channel_posts_find(ARRAY[v_all]))::text;
    INSERT INTO public.channel_objections (person_id, reason) VALUES (v_b, 'asked by letter, e2e');
    -- a channel with no good check still loses the post, and a deletion that failed is asked for again the next day
    UPDATE public.site_channels SET state = 'off', checked_at = NULL WHERE id = v_here;
    v_got := v_got || ' ' || (SELECT string_agg(k.next, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'failed', 'refused'))::text;
    v_got := v_got || ' ' || (SELECT p.state || ':' || (p.next_try_at = now() + interval '1 day')::text FROM public.channel_posts p WHERE p.id = v_post);
    UPDATE public.channel_posts SET next_try_at = now() WHERE id = v_post;
    v_got := v_got || ' ' || (SELECT string_agg(k.next, ',') FROM public.channel_posts_claim(v_run, 60, v_only) k);
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'gone'))::text;
    v_got := v_got || ' ' || (SELECT p.state FROM public.channel_posts p WHERE p.id = v_post);
    v_got := v_got || ' ' || (public.channel_posts_find(ARRAY[v_all]))::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    v_got := v_got || ' ' || (SELECT string_agg(p.state || ':' || p.failure, ',' ORDER BY p.failure) FROM public.channel_posts p WHERE p.channel_id = v_all);
    IF v_got IS DISTINCT FROM 'true 1 delete true posted:true delete true removed 0 0 skipped:notShown,skipped:objected' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof (d): the objection left %', v_got; END IF;
    -- (e)
    DELETE FROM public.channel_objections WHERE person_id = v_b;
    DELETE FROM public.channel_posts WHERE channel_id = v_all AND listing_id = v_ad2;
    v_got := (public.channel_posts_find(ARRAY[v_all]))::text;
    UPDATE public.pause_switches SET paused = true
     WHERE switch = 'channel_posts' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'channel_posts' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    IF v_got IS DISTINCT FROM '1 0 1' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof (e): the pause let %', v_got; END IF;
    -- (f)
    SELECT p.id INTO v_post FROM public.channel_posts p WHERE p.channel_id = v_all AND p.listing_id = v_ad2;
    v_got := (public.channel_post_record(v_run, v_post, 'retry', NULL, 30))::text;
    v_got := v_got || ' ' || (SELECT p.state || ':' || p.attempts || ':' || (p.next_try_at = now() + interval '30 seconds')::text || ':' || (p.sent_at IS NULL)::text FROM public.channel_posts p WHERE p.id = v_post);
    UPDATE public.channel_posts SET next_try_at = now(), attempts = 3 WHERE id = v_post;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'retry', 'refused'))::text;
    v_got := v_got || ' ' || (SELECT p.state || ':' || p.attempts FROM public.channel_posts p WHERE p.id = v_post);
    UPDATE public.channel_posts SET next_try_at = now(), sent_at = NULL WHERE id = v_post;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    v_got := v_got || ' ' || (public.channel_post_record(v_run, v_post, 'retry', 'refused'))::text;
    v_got := v_got || ' ' || (SELECT p.state || ':' || p.failure FROM public.channel_posts p WHERE p.id = v_post);
    -- a first post whose run ended without a word is never sent again
    UPDATE public.channel_posts SET state = 'queued', attempts = 0, next_try_at = now(), sent_at = NULL WHERE id = v_post;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    UPDATE public.channel_posts SET lease_until = now() WHERE id = v_post;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.channel_posts_claim(v_run, 60, ARRAY[v_all]));
    v_got := v_got || ' ' || (SELECT p.state || ':' || p.failure FROM public.channel_posts p WHERE p.id = v_post);
    IF v_got IS DISTINCT FROM 'true queued:0:true:true 1 true queued:4 1 true failed:refused 1 0 failed:lost' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof (f): the answers left %', v_got;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF has_function_privilege('authenticated', 'public.channel_posts_claim(uuid, integer, uuid[])', 'EXECUTE') THEN RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof: the claim is open to a browser'; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f4-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_else) OR EXISTS (SELECT 1 FROM public.site_channels c WHERE c.name LIKE 'e2e\_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr') || '%') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-4
INSERT INTO public.migration_marks (version) VALUES ('20261227130300') ON CONFLICT DO NOTHING;
