-- e2e-areas: messages, feed, account, ad-page, seller-name
-- cursor-stage3-x1b file 2 of 5: Away hides the ads (contract 2; INC-1694, DEC-713) (brief docs/governance/briefs/cursor-stage3-x1b.md).
-- HOW THE READERS LEARN IT (DEC-353: no call per card and no join per row). feed_page and seller_feed_page read only ads that hold a row in
-- feed_index, so the index's one writer leaves an away seller's ads out and neither reader changes by a byte. The sitemap's two readers
-- read listings itself: they take the hidden sellers once per statement, as an array. No door searches ads by their text; the ad's own
-- page (public_listing), the owner's lists and a person's saved ads do not read this and are as they were.
--   1. seller_tools.away_hides: the seller's ads are hidden by Away NOW. seller_away_set writes it, the return below clears it; the index's
--      writer, its check and the sitemap read this one fact and no clock, so they cannot disagree. A seller already away keeps the ads
--      shown until Away is set again (false for every stored row).
--   2. feed_index_refresh and feed_index_check, whole: a hidden seller's ad owes no index row. sitemap_listing_page, sitemap_listing_count,
--      whole: without the hidden sellers' ads.
--   3. seller_away_set, DROP and CREATE with a trailing p_hide (DEFAULT true): a change of the hiding queues the seller's shown ads for the
--      index (feed_reindex_enqueue_listings, drained each minute). my_seller_tools, whole: away.hide.
--   4. seller_away_return_core (p_at, p_only) and seller_away_return_run: the sellers whose Away has ended, their ads queued back; the job
--      seller-away-return (sql, every 60 seconds) runs it through job_run. An ad's own days are not touched by any of this.
-- PARK (DEC-350): the proof opens the messages pause for its scene in one statement, its value never read; the sentinel's rollback restores it.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after the mark 20261222010000; its own mark is the last
-- line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261222010000') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2: the mark 20261222010000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261222010100') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2: a mark at or past 20261222010100 is already recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'seller_tools' AND c.column_name = 'away_hides')
     OR to_regprocedure('public.seller_away_set(timestamptz,text,boolean)') IS NOT NULL
     OR to_regprocedure('public.seller_away_return_run()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'seller-away-return')
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'seller-away-return') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.feed_index_refresh(uuid)'))
       IS DISTINCT FROM 'b70f0e8364240efc2df88efada7f7386'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.feed_index_check(uuid)'))
       IS DISTINCT FROM '083810e97630d5fa4e23253f1c1fac1f'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.sitemap_listing_page(uuid,integer)'))
       IS DISTINCT FROM '8a3f75733a2e2245a9938a253e006d00'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.sitemap_listing_count()'))
       IS DISTINCT FROM '1c8c4f0782ac72552f11840ae9a4fab1'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.seller_away_set(timestamptz,text)'))
       IS DISTINCT FROM '3934d9d0087239e135c8e853d5672ee3'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.my_seller_tools()'))
       IS DISTINCT FROM 'bd38d3f5994e99e0c4eea574c4ffdb32' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2: a live body this file redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the fact
ALTER TABLE public.seller_tools
  ADD COLUMN away_hides boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT seller_tools_away_hides_while_away CHECK (NOT away_hides OR away_until IS NOT NULL);
COMMENT ON COLUMN public.seller_tools.away_hides IS
  'Cursor stage 3 x1b (contract 2, DEC-713): the person''s ads are hidden by Away now: out of feed_index and the sitemap. Written by seller_away_set (p_hide) and cleared by it or by seller_away_return_core once Away has ended.';
CREATE INDEX seller_tools_away_hides_idx ON public.seller_tools (away_until) WHERE away_hides;

-- ------------------------------------------------------------ 2. the index's writer and check, the sitemap, the doors
CREATE OR REPLACE FUNCTION public.feed_index_refresh(p_listing_id uuid)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  v_status      text;
  v_published   timestamptz;
  v_category_id uuid;
  v_location_id uuid;
  v_tier        text;
  v_sold_at     timestamptz;
  v_rank        smallint;
  v_country     character(2);
  v_perks       jsonb;
  v_hidden      boolean;
  v_n           integer := 0;
BEGIN
  -- The listing's row lock serialises two refreshes of the same listing.
  -- P-2 (a), DEC-341 — the level's feed rank is a row of level_ranks, read here with the status.
  -- P-2 (c) M-3c-a (DEC-352) — and the location's country (the row set_listing_level reads), for the look.
  SELECT l.status, l.published_at, l.category_id, l.location_id, l.tier, l.sold_at, r.feed_rank, loc.country_code,
         -- cursor-stage3-x1b (DEC-713): the seller is away with the ads hidden (one read a refresh, none a card)
         EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = l.seller_id AND st.away_hides)
    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country, v_hidden
    FROM public.listings l
    LEFT JOIN public.level_ranks r ON r.key = l.tier
    LEFT JOIN public.locations loc ON loc.id = l.location_id
   WHERE l.id = p_listing_id
     FOR UPDATE OF l;
  DELETE FROM public.feed_index WHERE listing_id = p_listing_id;
  -- Bundle 16 turn 3c (D175 1) — a sold ad stays in the feed for 30 days after it sold, read after the live ones.
  IF v_published IS NULL OR v_hidden
     OR NOT public.listing_is_public(v_status, v_sold_at, (SELECT public.sold_cutoff())) THEN
    RETURN 0;
  END IF;
  IF v_rank IS NULL THEN
    RAISE EXCEPTION 'feed_index_refresh: no rank for level %', v_tier;
  END IF;
  -- P-2 (c) M-3c-a (DEC-352): the card's look, one level_perks_for call a refresh, for the ad's category and its
  -- location's country; NULL perks write NULL axes.
  v_perks := public.level_perks_for(v_tier, v_category_id, v_country);
  INSERT INTO public.feed_index (category_key, place_key, tier_rank, published_at, listing_id, placement, badge)
  SELECT k.category_key, k.place_key,
         CASE WHEN v_status = 'sold' THEN -1 ELSE v_rank END, v_published, p_listing_id,
         v_perks->>'placement', (v_perks->>'badge')::boolean
    FROM public.feed_keys(
           v_category_id,
           ARRAY[v_location_id] || ARRAY(
             SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id)) k;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END $fn$;
REVOKE ALL ON FUNCTION public.feed_index_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_refresh(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.feed_index_check(p_listing_id uuid DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
  WITH scope AS (
    SELECT l.id, l.status, l.published_at, l.category_id, l.location_id, l.tier, l.sold_at, l.seller_id
      FROM public.listings l
     WHERE p_listing_id IS NULL OR l.id = p_listing_id
  ),
  live AS (
    -- Bundle 16 turn 3c (D175 1) — a sold ad stays in the feed for 30 days after it sold, read after the live ones.
    SELECT s.*, r.feed_rank
      FROM scope s
      LEFT JOIN public.level_ranks r ON r.key = s.tier
     WHERE s.published_at IS NOT NULL
       AND public.listing_is_public(s.status, s.sold_at, (SELECT public.sold_cutoff()))
       -- cursor-stage3-x1b (DEC-713): an ad its seller's Away hides owes no row, as feed_index_refresh writes none
       AND NOT EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = s.seller_id AND st.away_hides)
  ),
  indexed AS (
    SELECT DISTINCT f.listing_id
      FROM public.feed_index f
     WHERE p_listing_id IS NULL OR f.listing_id = p_listing_id
  )
  SELECT jsonb_build_object(
    'active_listings',
      (SELECT count(*) FROM scope WHERE status = 'active'),
    'active_without_published_at',
      (SELECT count(*) FROM scope WHERE status = 'active' AND published_at IS NULL),
    'sold_shown',
      (SELECT count(*) FROM live WHERE status = 'sold'),
    'active_without_rows',
      (SELECT count(*) FROM live v WHERE NOT EXISTS (SELECT 1 FROM indexed i WHERE i.listing_id = v.id)),
    'rows_for_inactive',
      (SELECT count(*) FROM public.feed_index f JOIN scope s ON s.id = f.listing_id
        WHERE NOT EXISTS (SELECT 1 FROM live v WHERE v.id = s.id)),
    'listings_with_wrong_rows',
      (SELECT count(*) FROM live v
        WHERE EXISTS (SELECT 1 FROM indexed i WHERE i.listing_id = v.id)
          AND EXISTS (
            (SELECT f.category_key, f.place_key, f.tier_rank, f.published_at
               FROM public.feed_index f WHERE f.listing_id = v.id
             EXCEPT
             SELECT k.category_key, k.place_key, CASE WHEN v.status = 'sold' THEN -1 ELSE v.feed_rank END, v.published_at
               FROM public.feed_keys(v.category_id, ARRAY[v.location_id] || ARRAY(
                      SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = v.id)) k)
            UNION ALL
            (SELECT k.category_key, k.place_key, CASE WHEN v.status = 'sold' THEN -1 ELSE v.feed_rank END, v.published_at
               FROM public.feed_keys(v.category_id, ARRAY[v.location_id] || ARRAY(
                      SELECT ll.location_id FROM public.listing_locations ll WHERE ll.listing_id = v.id)) k
             EXCEPT
             SELECT f.category_key, f.place_key, f.tier_rank, f.published_at
               FROM public.feed_index f WHERE f.listing_id = v.id))),
    -- P-2 (c) M-3c-a (DEC-352): the look the index caches — a live ad with a row whose placement or badge is
    -- not level_perks_for's current answer for its level, category and location's country (the refresh's read).
    'listings_with_wrong_look',
      (SELECT count(*) FROM live v
         LEFT JOIN public.locations loc ON loc.id = v.location_id
        CROSS JOIN LATERAL (SELECT public.level_perks_for(v.tier, v.category_id, loc.country_code) AS p) w
        WHERE EXISTS (SELECT 1 FROM public.feed_index f
                       WHERE f.listing_id = v.id
                         AND (f.placement, f.badge) IS DISTINCT FROM (w.p->>'placement', (w.p->>'badge')::boolean)))
  );
$fn$;
REVOKE ALL ON FUNCTION public.feed_index_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.sitemap_listing_page(p_after uuid, p_limit integer)
RETURNS TABLE (id uuid, public_id text, title text, updated_at timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  -- listings_public_read (20261019223105), restated: a live ad, or a sold one inside its window.
  SELECT l.id, l.public_id, l.title, l.updated_at
    FROM public.listings l
   WHERE (p_after IS NULL OR l.id > p_after)
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     -- cursor-stage3-x1b (DEC-713): without the ads their seller's Away hides; the sellers are read once per statement
     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))
   ORDER BY l.id
   LIMIT greatest(1, least(coalesce(p_limit, 5000), 5000))
$function$;
REVOKE ALL ON FUNCTION public.sitemap_listing_page(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_page(uuid, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.sitemap_listing_count()
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT count(*)::integer
    FROM public.listings l
   WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     -- cursor-stage3-x1b (DEC-713): as sitemap_listing_page
     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))
$function$;
REVOKE ALL ON FUNCTION public.sitemap_listing_count() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_count() TO service_role;

DROP FUNCTION public.seller_away_set(timestamptz,text);
CREATE FUNCTION public.seller_away_set(p_until timestamptz, p_text text, p_hide boolean DEFAULT true)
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
     OR p_hide IS NULL OR p_until <= now() OR p_until > now() + make_interval(days => public.screening_dial('away_max_days')::integer) THEN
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
COMMENT ON FUNCTION public.seller_away_set(timestamptz, text, boolean) IS
  'Cursor stage 3 x1 (contract 6, DEC-680), x1b (contract 2, DEC-713): the caller''s Away mode on, with an end (later than now, at most away_max_days ahead), a text (1 to the message limit) and whether the caller''s ads are hidden meanwhile (p_hide, true unless said), or off with a NULL end (the text kept, hidden ads back). Hidden ads leave the feed, the seller''s page and the sitemap; their own page, their days and the owner''s lists are untouched. The text is judged in each Away reply the store writes (ruling 1). Rate-gated seller_tools.';
REVOKE ALL ON FUNCTION public.seller_away_set(timestamptz, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.seller_away_set(timestamptz, text, boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.my_seller_tools()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx public.door_ctx := public.door_context('reader');
  v_uid uuid := v_ctx.uid;
  v_row public.seller_tools%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT t.* INTO v_row FROM public.seller_tools t WHERE t.user_id = v_uid;
  RETURN jsonb_build_object(
    'away', jsonb_build_object('on', coalesce(v_row.away_until > now(), false), 'until', v_row.away_until,
                               'text', v_row.away_text,
                               -- cursor-stage3-x1b (DEC-713): the ads are hidden while this Away lasts
                               'hide', coalesce(v_row.away_until > now() AND v_row.away_hides, false)),
    'replies', coalesce((SELECT jsonb_agg(jsonb_build_object('reply', r.id, 'text', r.body) ORDER BY r.created_at, r.id)
                           FROM public.saved_replies r WHERE r.user_id = v_uid), '[]'::jsonb),
    'reply_speed', jsonb_build_object('minutes', v_row.reply_minutes, 'answered', coalesce(v_row.reply_count, 0)));
END
$door$;
COMMENT ON FUNCTION public.my_seller_tools() IS
  'Cursor stage 3 x1 (contract 6), x1b (DEC-713): the caller''s own seller tools: Away mode (on, its end, its text, whether it hides the ads now), the saved texts, and the stored reply speed. Reads only; a reader door, no dial.';
REVOKE ALL ON FUNCTION public.my_seller_tools() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_seller_tools() TO authenticated, service_role;

-- ------------------------------------------------------------ 3. the ads come back by themselves
CREATE FUNCTION public.seller_away_return_core(p_at timestamptz, p_only uuid[])
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $back$
DECLARE
  v_sellers uuid[];
BEGIN
  IF p_at IS NULL THEN
    RETURN NULL;
  END IF;
  WITH ended AS (
    UPDATE public.seller_tools t SET away_hides = false
     WHERE t.away_hides AND t.away_until <= p_at AND (p_only IS NULL OR t.user_id = ANY (p_only))
    RETURNING t.user_id
  )
  SELECT coalesce(array_agg(e.user_id), ARRAY[]::uuid[]) INTO v_sellers FROM ended e;
  IF cardinality(v_sellers) > 0 THEN
    PERFORM public.feed_reindex_enqueue_listings(ARRAY(
      SELECT l.id FROM public.listings l WHERE l.seller_id = ANY (v_sellers) AND l.status IN ('active', 'sold')));
  END IF;
  RETURN cardinality(v_sellers);
END
$back$;
COMMENT ON FUNCTION public.seller_away_return_core(timestamptz, uuid[]) IS
  'Cursor stage 3 x1b (contract 2, DEC-713): the sellers whose Away, as of p_at, has ended with their ads still hidden (p_only: those of these people alone; NULL: every one): the hiding ends and their shown ads are queued back into the feed index; answers how many sellers. Service role only.';
REVOKE ALL ON FUNCTION public.seller_away_return_core(timestamptz, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_away_return_core(timestamptz, uuid[]) TO service_role;

CREATE FUNCTION public.seller_away_return_run()
RETURNS integer
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $run$
  SELECT public.seller_away_return_core(now(), NULL)
$run$;
COMMENT ON FUNCTION public.seller_away_return_run() IS
  'Cursor stage 3 x1b (contract 2): seller_away_return_core over every seller, now. The job seller-away-return runs it through job_run. Service role only.';
REVOKE ALL ON FUNCTION public.seller_away_return_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_away_return_run() TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('seller-away-return', 'sql', 'seller_away_return_run', 60);
DO $cron$
BEGIN
  PERFORM cron.schedule('seller-away-return', '*/1 * * * *', 'SELECT public.job_run(''seller-away-return'')');
END $cron$;

-- ------------------------------------------------------------ the post-checks: each body is the old one but for its named changes
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.feed_index_refresh(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '20b40a3ee8c25f86df545e93fd270b96' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: the live body of public.feed_index_refresh is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  IF v_published IS NULL OR v_hidden' || chr(10) || '     OR NOT', ''))) <> length('  IF v_published IS NULL OR v_hidden' || chr(10) || '     OR NOT') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 3 of public.feed_index_refresh is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  IF v_published IS NULL OR v_hidden' || chr(10) || '     OR NOT', '  IF v_published IS NULL' || chr(10) || '     OR NOT');
  IF (length(v_src) - length(replace(v_src, 'r.feed_rank, loc.country_code,' || chr(10) || '         -- cursor-stage3-x1b (DEC-713): the seller is away with the ads hidden (one read a refresh, none a card)' || chr(10) || '         EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = l.seller_id AND st.away_hides)' || chr(10) || '    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country, v_hidden' || chr(10) || '', ''))) <> length('r.feed_rank, loc.country_code,' || chr(10) || '         -- cursor-stage3-x1b (DEC-713): the seller is away with the ads hidden (one read a refresh, none a card)' || chr(10) || '         EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = l.seller_id AND st.away_hides)' || chr(10) || '    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country, v_hidden' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 2 of public.feed_index_refresh is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'r.feed_rank, loc.country_code,' || chr(10) || '         -- cursor-stage3-x1b (DEC-713): the seller is away with the ads hidden (one read a refresh, none a card)' || chr(10) || '         EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = l.seller_id AND st.away_hides)' || chr(10) || '    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country, v_hidden' || chr(10) || '', 'r.feed_rank, loc.country_code' || chr(10) || '    INTO v_status, v_published, v_category_id, v_location_id, v_tier, v_sold_at, v_rank, v_country' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, '  v_perks       jsonb;' || chr(10) || '  v_hidden      boolean;' || chr(10) || '', ''))) <> length('  v_perks       jsonb;' || chr(10) || '  v_hidden      boolean;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 1 of public.feed_index_refresh is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_perks       jsonb;' || chr(10) || '  v_hidden      boolean;' || chr(10) || '', '  v_perks       jsonb;' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'b70f0e8364240efc2df88efada7f7386' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: public.feed_index_refresh differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.feed_index_check(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'a18115418aeb396f7889afb9cb4051c0' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: the live body of public.feed_index_check is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '       AND public.listing_is_public(s.status, s.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '       -- cursor-stage3-x1b (DEC-713): an ad its seller''s Away hides owes no row, as feed_index_refresh writes none' || chr(10) || '       AND NOT EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = s.seller_id AND st.away_hides)' || chr(10) || '', ''))) <> length('       AND public.listing_is_public(s.status, s.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '       -- cursor-stage3-x1b (DEC-713): an ad its seller''s Away hides owes no row, as feed_index_refresh writes none' || chr(10) || '       AND NOT EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = s.seller_id AND st.away_hides)' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 2 of public.feed_index_check is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '       AND public.listing_is_public(s.status, s.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '       -- cursor-stage3-x1b (DEC-713): an ad its seller''s Away hides owes no row, as feed_index_refresh writes none' || chr(10) || '       AND NOT EXISTS (SELECT 1 FROM public.seller_tools st WHERE st.user_id = s.seller_id AND st.away_hides)' || chr(10) || '', '       AND public.listing_is_public(s.status, s.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '');
  IF (length(v_src) - length(replace(v_src, 'l.location_id, l.tier, l.sold_at, l.seller_id' || chr(10) || '      FROM public.listings l' || chr(10) || '', ''))) <> length('l.location_id, l.tier, l.sold_at, l.seller_id' || chr(10) || '      FROM public.listings l' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 1 of public.feed_index_check is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'l.location_id, l.tier, l.sold_at, l.seller_id' || chr(10) || '      FROM public.listings l' || chr(10) || '', 'l.location_id, l.tier, l.sold_at' || chr(10) || '      FROM public.listings l' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '083810e97630d5fa4e23253f1c1fac1f' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: public.feed_index_check differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_page(uuid,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '480bf95f075c093f3bbb6ac3f24d5f6b' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: the live body of public.sitemap_listing_page is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '     -- cursor-stage3-x1b (DEC-713): without the ads their seller''s Away hides; the sellers are read once per statement' || chr(10) || '     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))' || chr(10) || '', ''))) <> length('     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '     -- cursor-stage3-x1b (DEC-713): without the ads their seller''s Away hides; the sellers are read once per statement' || chr(10) || '     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 1 of public.sitemap_listing_page is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '     -- cursor-stage3-x1b (DEC-713): without the ads their seller''s Away hides; the sellers are read once per statement' || chr(10) || '     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))' || chr(10) || '', '     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '8a3f75733a2e2245a9938a253e006d00' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: public.sitemap_listing_page differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_count()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'ae4e5e9449aa3140682a59e6175bca6d' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: the live body of public.sitemap_listing_count is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '   WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '     -- cursor-stage3-x1b (DEC-713): as sitemap_listing_page' || chr(10) || '     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))' || chr(10) || '', ''))) <> length('   WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '     -- cursor-stage3-x1b (DEC-713): as sitemap_listing_page' || chr(10) || '     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 1 of public.sitemap_listing_count is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '   WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '     -- cursor-stage3-x1b (DEC-713): as sitemap_listing_page' || chr(10) || '     AND l.seller_id <> ALL (ARRAY(SELECT st.user_id FROM public.seller_tools st WHERE st.away_hides))' || chr(10) || '', '   WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '1c8c4f0782ac72552f11840ae9a4fab1' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: public.sitemap_listing_count differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.seller_away_set(timestamptz,text,boolean)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '10d0341131396a1acd3d3963c51c69b6' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: the live body of public.seller_away_set is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '     SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text, away_hides = EXCLUDED.away_hides' || chr(10) || '  RETURNING * INTO v_row;' || chr(10) || '  -- the seller''s shown ads leave the index, or come back to it, with its next minute''s drain' || chr(10) || '  IF v_row.away_hides IS DISTINCT FROM v_hid THEN' || chr(10) || '    PERFORM public.feed_reindex_enqueue_listings(ARRAY(' || chr(10) || '      SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN (''active'', ''sold'')));' || chr(10) || '  END IF;' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''away'', true, ''until'', v_row.away_until, ''hide'', v_row.away_hides);', ''))) <> length('     SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text, away_hides = EXCLUDED.away_hides' || chr(10) || '  RETURNING * INTO v_row;' || chr(10) || '  -- the seller''s shown ads leave the index, or come back to it, with its next minute''s drain' || chr(10) || '  IF v_row.away_hides IS DISTINCT FROM v_hid THEN' || chr(10) || '    PERFORM public.feed_reindex_enqueue_listings(ARRAY(' || chr(10) || '      SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN (''active'', ''sold'')));' || chr(10) || '  END IF;' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''away'', true, ''until'', v_row.away_until, ''hide'', v_row.away_hides);') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 6 of public.seller_away_set is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '     SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text, away_hides = EXCLUDED.away_hides' || chr(10) || '  RETURNING * INTO v_row;' || chr(10) || '  -- the seller''s shown ads leave the index, or come back to it, with its next minute''s drain' || chr(10) || '  IF v_row.away_hides IS DISTINCT FROM v_hid THEN' || chr(10) || '    PERFORM public.feed_reindex_enqueue_listings(ARRAY(' || chr(10) || '      SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN (''active'', ''sold'')));' || chr(10) || '  END IF;' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''away'', true, ''until'', v_row.away_until, ''hide'', v_row.away_hides);', '     SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text' || chr(10) || '  RETURNING * INTO v_row;' || chr(10) || '  RETURN jsonb_build_object(''ok'', true, ''away'', true, ''until'', v_row.away_until);');
  IF (length(v_src) - length(replace(v_src, '(user_id, away_until, away_text, away_hides, home_country_code)' || chr(10) || '  VALUES (v_ctx.uid, p_until, v_text, p_hide, (', ''))) <> length('(user_id, away_until, away_text, away_hides, home_country_code)' || chr(10) || '  VALUES (v_ctx.uid, p_until, v_text, p_hide, (') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 5 of public.seller_away_set is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '(user_id, away_until, away_text, away_hides, home_country_code)' || chr(10) || '  VALUES (v_ctx.uid, p_until, v_text, p_hide, (', '(user_id, away_until, away_text, home_country_code)' || chr(10) || '  VALUES (v_ctx.uid, p_until, v_text, (');
  IF (length(v_src) - length(replace(v_src, '     OR p_hide IS NULL OR p_until <= now() OR', ''))) <> length('     OR p_hide IS NULL OR p_until <= now() OR') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 4 of public.seller_away_set is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '     OR p_hide IS NULL OR p_until <= now() OR', '     OR p_until <= now() OR');
  IF (length(v_src) - length(replace(v_src, 'PERFORM public.door_refuse(''nothingChanged''); END IF;' || chr(10) || '    IF v_hid THEN' || chr(10) || '      PERFORM public.feed_reindex_enqueue_listings(ARRAY(' || chr(10) || '        SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN (''active'', ''sold'')));' || chr(10) || '    END IF;' || chr(10) || '    RETURN', ''))) <> length('PERFORM public.door_refuse(''nothingChanged''); END IF;' || chr(10) || '    IF v_hid THEN' || chr(10) || '      PERFORM public.feed_reindex_enqueue_listings(ARRAY(' || chr(10) || '        SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN (''active'', ''sold'')));' || chr(10) || '    END IF;' || chr(10) || '    RETURN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 3 of public.seller_away_set is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, 'PERFORM public.door_refuse(''nothingChanged''); END IF;' || chr(10) || '    IF v_hid THEN' || chr(10) || '      PERFORM public.feed_reindex_enqueue_listings(ARRAY(' || chr(10) || '        SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN (''active'', ''sold'')));' || chr(10) || '    END IF;' || chr(10) || '    RETURN', 'PERFORM public.door_refuse(''nothingChanged''); END IF;' || chr(10) || '    RETURN');
  IF (length(v_src) - length(replace(v_src, '  -- cursor-stage3-x1b (DEC-713): whether the ads are hidden now, the row held to the end of the call: only a change of it moves ads' || chr(10) || '  SELECT t.away_hides INTO v_hid FROM public.seller_tools t WHERE t.user_id = v_ctx.uid FOR UPDATE;' || chr(10) || '  v_hid := coalesce(v_hid, false);' || chr(10) || '  IF p_until IS NULL THEN' || chr(10) || '    -- Away off; the text stays for next time, and hidden ads come back' || chr(10) || '    UPDATE public.seller_tools SET away_until = NULL, away_hides = false WHERE', ''))) <> length('  -- cursor-stage3-x1b (DEC-713): whether the ads are hidden now, the row held to the end of the call: only a change of it moves ads' || chr(10) || '  SELECT t.away_hides INTO v_hid FROM public.seller_tools t WHERE t.user_id = v_ctx.uid FOR UPDATE;' || chr(10) || '  v_hid := coalesce(v_hid, false);' || chr(10) || '  IF p_until IS NULL THEN' || chr(10) || '    -- Away off; the text stays for next time, and hidden ads come back' || chr(10) || '    UPDATE public.seller_tools SET away_until = NULL, away_hides = false WHERE') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 2 of public.seller_away_set is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  -- cursor-stage3-x1b (DEC-713): whether the ads are hidden now, the row held to the end of the call: only a change of it moves ads' || chr(10) || '  SELECT t.away_hides INTO v_hid FROM public.seller_tools t WHERE t.user_id = v_ctx.uid FOR UPDATE;' || chr(10) || '  v_hid := coalesce(v_hid, false);' || chr(10) || '  IF p_until IS NULL THEN' || chr(10) || '    -- Away off; the text stays for next time, and hidden ads come back' || chr(10) || '    UPDATE public.seller_tools SET away_until = NULL, away_hides = false WHERE', '  IF p_until IS NULL THEN' || chr(10) || '    -- Away off; the text stays for next time' || chr(10) || '    UPDATE public.seller_tools SET away_until = NULL WHERE');
  IF (length(v_src) - length(replace(v_src, '  v_row  public.seller_tools%ROWTYPE;' || chr(10) || '  v_hid  boolean;' || chr(10) || 'BEGIN', ''))) <> length('  v_row  public.seller_tools%ROWTYPE;' || chr(10) || '  v_hid  boolean;' || chr(10) || 'BEGIN') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 1 of public.seller_away_set is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_row  public.seller_tools%ROWTYPE;' || chr(10) || '  v_hid  boolean;' || chr(10) || 'BEGIN', '  v_row  public.seller_tools%ROWTYPE;' || chr(10) || 'BEGIN');
  IF md5(v_src) IS DISTINCT FROM '3934d9d0087239e135c8e853d5672ee3' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: public.seller_away_set differs from the body it replaces by more than the named changes';
  END IF;
END $post$;
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.my_seller_tools()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '30512a63248cb44c1d325e1d055ed566' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: the live body of public.my_seller_tools is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '                               ''text'', v_row.away_text,' || chr(10) || '                               -- cursor-stage3-x1b (DEC-713): the ads are hidden while this Away lasts' || chr(10) || '                               ''hide'', coalesce(v_row.away_until > now() AND v_row.away_hides, false)),', ''))) <> length('                               ''text'', v_row.away_text,' || chr(10) || '                               -- cursor-stage3-x1b (DEC-713): the ads are hidden while this Away lasts' || chr(10) || '                               ''hide'', coalesce(v_row.away_until > now() AND v_row.away_hides, false)),') THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: change 1 of public.my_seller_tools is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '                               ''text'', v_row.away_text,' || chr(10) || '                               -- cursor-stage3-x1b (DEC-713): the ads are hidden while this Away lasts' || chr(10) || '                               ''hide'', coalesce(v_row.away_until > now() AND v_row.away_hides, false)),', '                               ''text'', v_row.away_text),');
  IF md5(v_src) IS DISTINCT FROM 'bd38d3f5994e99e0c4eea574c4ffdb32' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 post: public.my_seller_tools differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: grants, flags and bodies; the old signature gone; no person already away has the ads hidden; the registry row and the cron
--       line, one each, through the runner. The run is never called here (it would sweep every seller); its core is, on the scratch seller.
--   (b) a live ad and a sold one are in the feed, on the seller's page and in the sitemap; Away on (hide unsaid) queues both, and once the
--       index took them (the sweep's own call, on the two ads) each reader answers none, the sitemap's count neither; the ad's own page still
--       answers, the seller still reads the ad, its days are as they were, and the index's check finds nothing wrong.
--   (c) the automatic reply is written as before.
--   (d) the return by its time argument: none at now, the seller once past the end, none again; both ads are back in every reader.
--   (e) hidden again; the end moved while hidden queues nothing; hide false brings the ads back while Away stays on; off brings them back;
--       a null hide is refused and changes nothing.
-- >>> BEGIN PROOF cursor-stage3-x1b-file-2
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
  v_c      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_sold   uuid := gen_random_uuid();
  v_pub    text;
  v_state  text;
  v_msg    text;
  v_conv   uuid;
  v_ans    jsonb;
  v_two    jsonb;
  v_got    text;
  v_ends   timestamptz;
  v_alias  text;
  v_fn     text;
BEGIN
  -- (a) the catalog
  FOREACH v_fn IN ARRAY ARRAY['public.feed_index_refresh(uuid)', 'public.feed_index_check(uuid)', 'public.sitemap_listing_page(uuid,integer)',
                              'public.sitemap_listing_count()', 'public.seller_away_return_core(timestamptz,uuid[])', 'public.seller_away_return_run()',
                              'public.seller_away_set(timestamptz,text,boolean)', 'public.my_seller_tools()'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
          IS DISTINCT FROM (v_fn IN ('public.seller_away_set(timestamptz,text,boolean)', 'public.my_seller_tools()'))
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.feed_index_refresh(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM '20b40a3ee8c25f86df545e93fd270b96'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.feed_index_check(uuid)'::regprocedure), chr(13), '')) IS DISTINCT FROM 'a18115418aeb396f7889afb9cb4051c0'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_page(uuid,integer)'::regprocedure), chr(13), '')) IS DISTINCT FROM '480bf95f075c093f3bbb6ac3f24d5f6b'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.sitemap_listing_count()'::regprocedure), chr(13), '')) IS DISTINCT FROM 'ae4e5e9449aa3140682a59e6175bca6d'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_away_set(timestamptz,text,boolean)'::regprocedure), chr(13), '')) IS DISTINCT FROM '10d0341131396a1acd3d3963c51c69b6'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.my_seller_tools()'::regprocedure), chr(13), '')) IS DISTINCT FROM '30512a63248cb44c1d325e1d055ed566'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_away_return_core(timestamptz,uuid[])'::regprocedure), chr(13), '')) IS DISTINCT FROM 'f7acb216852300850846dff8a3cdfbeb'
     OR md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.seller_away_return_run()'::regprocedure), chr(13), '')) IS DISTINCT FROM 'f6793f433fe4aae50d259f0d343eca66' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (a): a body differs from the one this file declares';
  END IF;
  IF to_regprocedure('public.seller_away_set(timestamptz,text)') IS NOT NULL OR EXISTS (SELECT 1 FROM public.seller_tools WHERE away_hides) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (a): the old signature stands, or a stored Away hides ads its person never chose to hide';
  END IF;
  SELECT s.kind || ':' || s.core || ':' || s.every_seconds::text INTO v_got FROM public.scheduled_jobs s WHERE s.job = 'seller-away-return';
  SELECT coalesce(v_got, '-') || ':' || count(*)::text || ':' || coalesce(min(j.schedule), '-') || ':' || coalesce(min(j.command), '-')
    INTO v_got FROM cron.job j WHERE j.jobname = 'seller-away-return';
  IF v_got IS DISTINCT FROM 'sql:seller_away_return_run:60:1:*/1 * * * *:SELECT public.job_run(''seller-away-return'')' THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (a): the job''s registry row and cron line are %', v_got;
  END IF;

  BEGIN
    -- the scratch scene: the buyer v_a, the seller v_b with the live ad v_ad, the stranger v_c; a scratch market with messaging on
    v_tag := 'e2e-mig-s3x1bf2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_c)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(ARRAY[v_a, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof: the scratch market has no anchor'; END IF;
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
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000
      FROM unnest(ARRAY[v_a, v_b, v_c]) u,
           unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark', 'message_report', 'seller_tools']) act
    ON CONFLICT DO NOTHING;
    -- the gate reads the switch itself, so no scratch row can stand for it: opened for the scene's people inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, sold_at,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_sold, v_b, v_cat, v_city, v_tag || ' sold', 'scratch description', v_code, 'sold', now(), now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_sold, v_city, 1);
    SELECT l.expires_at INTO v_ends FROM public.listings l WHERE l.id = v_ad;
    -- the index's queue as the sweep reads it, for the two scratch ads alone: a queued one refreshed, its row taken; answers how many
    CREATE FUNCTION pg_temp.x1b_drain(p_ads uuid[]) RETURNS integer LANGUAGE plpgsql AS $dr$
    DECLARE v_id uuid; v_n integer := 0;
    BEGIN
      FOR v_id IN SELECT q.listing_id FROM public.feed_reindex_queue q WHERE q.listing_id = ANY (p_ads) LOOP
        PERFORM public.feed_index_refresh(v_id);
        v_n := v_n + 1;
      END LOOP;
      DELETE FROM public.feed_reindex_queue WHERE listing_id = ANY (p_ads);
      RETURN v_n;
    END
    $dr$;
    REVOKE ALL ON FUNCTION pg_temp.x1b_drain(uuid[]) FROM PUBLIC;
    -- how many of the two ads each reader answers: the feed, the seller's page, the sitemap
    CREATE FUNCTION pg_temp.x1b_seen(p_cat uuid, p_city uuid, p_alias text, p_ads uuid[]) RETURNS text LANGUAGE plpgsql AS $sn$
    DECLARE v_out text;
    BEGIN
      SELECT count(*)::text INTO v_out FROM jsonb_array_elements(public.feed_page(p_cat, p_city, NULL, 50) -> 'cards') c WHERE (c ->> 'id')::uuid = ANY (p_ads);
      SELECT v_out || ',' || count(*)::text INTO v_out
        FROM jsonb_array_elements(public.seller_feed_page(p_alias, NULL, 50) -> 'cards') c
       WHERE (c ->> 'id')::uuid = ANY (p_ads);
      SELECT v_out || ',' || count(*)::text INTO v_out
        FROM unnest(p_ads) a
       WHERE EXISTS (SELECT 1 FROM public.sitemap_listing_page((SELECT l.id FROM public.listings l WHERE l.id < a ORDER BY l.id DESC LIMIT 1), 1) s WHERE s.id = a);
      RETURN v_out;
    END
    $sn$;
    REVOKE ALL ON FUNCTION pg_temp.x1b_seen(uuid, uuid, text, uuid[]) FROM PUBLIC;
    -- how many of the two the sitemap's count holds: its answer less every other ad it may hold, both read in one statement
    CREATE FUNCTION pg_temp.x1b_counted(p_ads uuid[]) RETURNS integer LANGUAGE sql AS $ct$
      SELECT public.sitemap_listing_count() - (SELECT count(*)::integer FROM public.listings l
        WHERE public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) AND l.id <> ALL (p_ads))
    $ct$;
    REVOKE ALL ON FUNCTION pg_temp.x1b_counted(uuid[]) FROM PUBLIC;
    -- the scene's own name for the seller
    v_alias := 'scratch_' || substr(v_b::text, 1, 8) || '_' || substr(v_hex, 1, 6);
    PERFORM public.feed_index_refresh(v_ad);
    PERFORM public.feed_index_refresh(v_sold);
    DELETE FROM public.feed_reindex_queue WHERE listing_id IN (v_ad, v_sold);
    -- (b) shown, then Away on
    v_got := pg_temp.x1b_seen(v_cat, v_city, v_alias, ARRAY[v_ad, v_sold]);
    v_got := v_got || '|' || pg_temp.x1b_counted(ARRAY[v_ad, v_sold])::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.seller_away_set(now() + interval '3 days', 'away for a few days');
  END;
  BEGIN
    IF v_got IS DISTINCT FROM '2,2,2|2' OR (v_ans ->> 'ok')::boolean IS NOT TRUE OR (v_ans ->> 'hide')::boolean IS NOT TRUE THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (b): before Away the readers answered %, Away on answered %', v_got, v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
  END;
  BEGIN
    v_got := v_got || '|' || pg_temp.x1b_seen(v_cat, v_city, v_alias, ARRAY[v_ad, v_sold]) || '|' || pg_temp.x1b_counted(ARRAY[v_ad, v_sold])::text;
    v_two := jsonb_build_object('page', public.public_listing(v_pub) IS NOT NULL, 'check', public.feed_index_check(v_ad), 'sold', public.feed_index_check(v_sold));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_two := v_two || jsonb_build_object('own', public.my_listing(v_ad) IS NOT NULL, 'tools', public.my_seller_tools() -> 'away');
    IF v_got IS DISTINCT FROM '2|0,0,0|0' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (b): Away queued, then the readers answered, then the sitemap counts of the two: %', v_got;
    END IF;
    IF v_two ->> 'page' IS DISTINCT FROM 'true' OR v_two ->> 'own' IS DISTINCT FROM 'true'
       OR v_two #>> '{tools,on}' IS DISTINCT FROM 'true' OR v_two #>> '{tools,hide}' IS DISTINCT FROM 'true'
       OR v_two #>> '{check,active_without_rows}' IS DISTINCT FROM '0' OR v_two #>> '{check,rows_for_inactive}' IS DISTINCT FROM '0'
       OR v_two #>> '{check,listings_with_wrong_rows}' IS DISTINCT FROM '0' OR v_two #>> '{sold,active_without_rows}' IS DISTINCT FROM '0'
       OR (SELECT l.expires_at FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM v_ends
       OR (SELECT l.status FROM public.listings l WHERE l.id = v_ad) IS DISTINCT FROM 'active' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (b): the hidden ad''s own page, its owner, its days or the index''s check answered %', v_two;
    END IF;
    -- (c) the automatic reply
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_ans := public.message_store(v_a, v_pub, NULL, gen_random_uuid(), 'is it still for sale?');
    v_conv := (v_ans ->> 'conversation')::uuid;
  END;
  BEGIN
    IF (SELECT count(*) FROM public.messages m WHERE m.conversation_id = v_conv AND m.sender_id = v_b AND m.body = 'away for a few days') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (c): the automatic reply is not written while the ads are hidden: %', v_ans;
    END IF;
    -- (d) the return, by its time argument
    v_got := public.seller_away_return_core(now(), ARRAY[v_b])::text;
    v_got := v_got || ',' || pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
    v_got := v_got || ',' || public.seller_away_return_core(now() + interval '4 days', ARRAY[v_b])::text;
  END;
  BEGIN
    v_got := v_got || ',' || pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
    v_got := v_got || ',' || public.seller_away_return_core(now() + interval '4 days', ARRAY[v_b])::text;
  END;
  BEGIN
    v_got := v_got || '|' || pg_temp.x1b_seen(v_cat, v_city, v_alias, ARRAY[v_ad, v_sold]) || '|' || pg_temp.x1b_counted(ARRAY[v_ad, v_sold])::text;
    IF v_got IS DISTINCT FROM '0,0,1,2,0|2,2,2|2' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (d): the return at now, its queue, past the end, its queue, again; the readers; the count: %', v_got;
    END IF;
    -- (e) hidden again, the end moved
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_ans := public.seller_away_set(now() + interval '3 days', 'away again', true);
    v_got := pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
    v_ans := public.seller_away_set(now() + interval '4 days', 'away longer', true);
  END;
  BEGIN
    v_got := v_got || ',' || pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text || '|' || pg_temp.x1b_seen(v_cat, v_city, v_alias, ARRAY[v_ad, v_sold]);
    v_two := jsonb_build_object('unsaid', public.seller_away_set(now() + interval '4 days', 'away longer', NULL));
    v_ans := public.seller_away_set(now() + interval '4 days', 'away, ads shown', false);
  END;
  BEGIN
    v_got := v_got || '|' || pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
    v_two := v_two || jsonb_build_object('shown', v_ans, 'tools', public.my_seller_tools() -> 'away');
  END;
  BEGIN
    v_got := v_got || ',' || pg_temp.x1b_seen(v_cat, v_city, v_alias, ARRAY[v_ad, v_sold]);
    IF v_got IS DISTINCT FROM '2,0|0,0,0|2,2,2,2' OR v_two #>> '{unsaid,message}' IS DISTINCT FROM 'badValue'
       OR v_two #>> '{shown,hide}' IS DISTINCT FROM 'false' OR v_two #>> '{tools,on}' IS DISTINCT FROM 'true' OR v_two #>> '{tools,hide}' IS DISTINCT FROM 'false' THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (e): hidden, moved, seen; shown again and seen: %; the answers %', v_got, v_two;
    END IF;
    v_ans := public.seller_away_set(now() + interval '3 days', 'away once more');
    v_got := pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
    v_ans := public.seller_away_set(NULL, NULL);
  END;
  BEGIN
    v_got := v_got || ',' || pg_temp.x1b_drain(ARRAY[v_ad, v_sold])::text;
    v_two := public.my_seller_tools() -> 'away';
  END;
  BEGIN
    v_got := v_got || '|' || pg_temp.x1b_seen(v_cat, v_city, v_alias, ARRAY[v_ad, v_sold]);
    IF v_got IS DISTINCT FROM '2,2|2,2,2' OR v_ans IS DISTINCT FROM '{"ok": true, "away": false}'::jsonb OR v_two ->> 'hide' IS DISTINCT FROM 'false'
       OR v_two ->> 'text' IS DISTINCT FROM 'away once more' OR EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id = v_b AND t.away_hides) THEN
      RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof (e): on, off, seen: %; the answers % and %', v_got, v_ans, v_two;
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1b-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1b-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1bf2-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id = v_b)
     OR EXISTS (SELECT 1 FROM public.feed_index f WHERE f.listing_id IN (v_ad, v_sold))
     OR EXISTS (SELECT 1 FROM public.feed_reindex_queue q WHERE q.listing_id IN (v_ad, v_sold)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1b file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1b-file-2

REVOKE ALL ON FUNCTION public.feed_index_refresh(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_refresh(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.feed_index_check(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.feed_index_check(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.sitemap_listing_page(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_page(uuid, integer) TO service_role;
REVOKE ALL ON FUNCTION public.sitemap_listing_count() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sitemap_listing_count() TO service_role;
REVOKE ALL ON FUNCTION public.seller_away_set(timestamptz, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.seller_away_set(timestamptz, text, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_seller_tools() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_seller_tools() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.seller_away_return_core(timestamptz, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_away_return_core(timestamptz, uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.seller_away_return_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_away_return_run() TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261222010100') ON CONFLICT DO NOTHING;
