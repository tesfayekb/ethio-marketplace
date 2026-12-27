-- e2e-areas: feed,saved
-- Stage 5, lane C5C part 2, file 2: SAVED SEARCHES AND THE DAILY NOTICE (brief docs/governance/briefs/cursor-s5-d.md, contract 2).
--   1. saved_searches keeps what a buyer asked as it was asked, and how the search reads it today beside it; saved_search_hits, once an ad and a search.
--   2. Five doors, the caller's own rows alone: save_search, my_saved_searches, saved_search_set, saved_search_opened, saved_search_delete.
--   3. The matcher (every 15 minutes) and the teller (hourly; one notice a day for a person, at the person's market's hour).
--   4. The notice ads.saved_news with its e-mail, and three counts more a notice may carry (notice_facts_ok redeclared, md5 checked).
-- Chained after the mark 20261228120000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261228120000') THEN
    RAISE EXCEPTION 'cursor-s5-d file 2: the mark 20261228120000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261228120100') THEN
    RAISE EXCEPTION 'cursor-s5-d file 2: this file is already applied (mark 20261228120100)';
  END IF;
  IF to_regclass('public.saved_searches') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-d file 2: public.saved_searches already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.notice_facts_ok(jsonb)'::regprocedure) IS DISTINCT FROM 'aa1b0e4805915392c1376c6d8ff904b2' THEN
    RAISE EXCEPTION 'cursor-s5-d file 2: the live notice_facts_ok is not its last declaration''s body';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the saved searches: what a buyer asked, kept as asked; how it reads today beside it
CREATE TABLE public.saved_searches (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  home_country_code character(2) REFERENCES public.countries (code),
  name              text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  category_id       uuid REFERENCES public.categories (id) ON DELETE CASCADE,
  location_id       uuid REFERENCES public.locations (id) ON DELETE CASCADE,
  find              jsonb NOT NULL CHECK (jsonb_typeof(find) = 'object'),
  asked             text NOT NULL,                    -- md5 of the category, the place and the find without its order
  category_key      uuid NOT NULL,                    -- the feed's own keys: the category or the nil key, the place or the nil key
  place_key         uuid NOT NULL,
  reads             jsonb,                            -- the find as the search reads it today; none when it cannot be read any more
  reads_at          timestamptz NOT NULL DEFAULT now(),
  reads_code        text,                             -- why it cannot: the find's own refusal
  open_word         boolean NOT NULL DEFAULT false,   -- it holds a word no ad has as typed, so it is read again before each match
  alerts            boolean NOT NULL DEFAULT true,
  paused_at         timestamptz,
  opened_at         timestamptz NOT NULL DEFAULT now(),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT saved_searches_asked_key UNIQUE (user_id, asked),
  CONSTRAINT saved_searches_reads_check CHECK ((reads IS NULL) = (reads_code IS NOT NULL))
);
CREATE INDEX saved_searches_match_idx ON public.saved_searches (category_key, place_key) WHERE paused_at IS NULL;
CREATE INDEX saved_searches_country_idx ON public.saved_searches (home_country_code);
CREATE INDEX saved_searches_category_idx ON public.saved_searches (category_id);
CREATE INDEX saved_searches_location_idx ON public.saved_searches (location_id);
CREATE TRIGGER saved_searches_updated_at BEFORE UPDATE ON public.saved_searches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- an ad found for a saved search. The key is what makes "told once" true (DEC-913)
CREATE TABLE public.saved_search_hits (
  search_id  uuid NOT NULL REFERENCES public.saved_searches (id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings (id) ON DELETE CASCADE,
  cause      text NOT NULL CHECK (cause IN ('new', 'price')),
  matched_at timestamptz NOT NULL DEFAULT now(),
  told_at    timestamptz,
  PRIMARY KEY (search_id, listing_id)
);
CREATE INDEX saved_search_hits_untold_idx ON public.saved_search_hits (search_id) WHERE told_at IS NULL;
CREATE INDEX saved_search_hits_listing_idx ON public.saved_search_hits (listing_id);
CREATE INDEX saved_search_hits_matched_idx ON public.saved_search_hits (matched_at);

ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_search_hits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.saved_searches FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.saved_searches TO service_role;
REVOKE ALL ON TABLE public.saved_search_hits FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.saved_search_hits TO service_role;
CREATE POLICY saved_searches_no_client ON public.saved_searches FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY saved_search_hits_no_client ON public.saved_search_hits FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
-- the matcher reads the ads by the moment they were first published
CREATE INDEX listings_published_first_idx ON public.listings (published_first_at) WHERE published_first_at IS NOT NULL;

INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('saved_search', 60, 3600);

-- ------------------------------------------------------------ 2. a find as it is kept: the parts asked, each written one way, never how it reads today
CREATE FUNCTION public.saved_find(p_find jsonb)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $fn$
  SELECT jsonb_strip_nulls(jsonb_build_object(
    'q', nullif(btrim(p_find ->> 'q'), ''),
    'sort', nullif(p_find ->> 'sort', 'best'),
    'here', CASE WHEN p_find -> 'here' = 'true'::jsonb THEN true END,
    'photos', CASE WHEN p_find -> 'photos' = 'true'::jsonb THEN true END,
    'price', p_find -> 'price',
    'f', CASE WHEN jsonb_array_length(coalesce(p_find -> 'f', '[]'::jsonb)) > 0
              THEN (SELECT jsonb_agg(e.value ORDER BY (e.value ->> 'k') COLLATE "C") FROM jsonb_array_elements(p_find -> 'f') e) END))
$fn$;

-- how a saved search reads today: the words' forms change as ads arrive, an answer or a category can go
CREATE FUNCTION public.saved_search_read(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_row  public.saved_searches%ROWTYPE;
  v_f    jsonb;
  v_code text;
BEGIN
  SELECT * INTO v_row FROM public.saved_searches s WHERE s.id = p_id FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  BEGIN
    PERFORM public.find_scope(v_row.category_id, v_row.location_id);
    v_f := public.find_normalise(v_row.category_id, v_row.find) -> 'f';
  EXCEPTION WHEN SQLSTATE 'P0D01' THEN
    v_f := NULL;
    v_code := split_part(SQLERRM, ':', 1);
  END;
  UPDATE public.saved_searches s
     SET reads = v_f, reads_code = v_code, reads_at = now(),
         open_word = v_f IS NOT NULL AND v_row.find ? 'q'
                     AND EXISTS (SELECT 1 FROM jsonb_array_elements(public.search_query(v_row.find ->> 'q') -> 'words') w WHERE w.value ->> 'kind' <> 'exact')
   WHERE s.id = p_id;
END
$fn$;

-- ------------------------------------------------------------ 3. the saved searches' doors, each the caller's own rows alone
CREATE FUNCTION public.save_search(p_name text, p_category_id uuid, p_location_id uuid, p_find jsonb, p_alerts boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  c_nil    constant uuid := '00000000-0000-0000-0000-000000000000';
  v_uid    uuid := auth.uid();
  v_name   text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]+', ' ', 'g'));
  v_find   jsonb;
  v_asked  text;
  v_id     uuid;
  v_alerts boolean := coalesce(p_alerts, true);
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'saved_search');
  IF v_name = '' THEN PERFORM public.door_refuse('nameRequired'); END IF;
  IF char_length(v_name) > 80 THEN PERFORM public.door_refuse('tooLong', '80'); END IF;
  -- the category, the place and every part of the find are judged by the find's own rules before a row is written
  PERFORM public.find_scope(p_category_id, p_location_id);
  PERFORM public.find_normalise(p_category_id, p_find);
  v_find := public.saved_find(coalesce(p_find, '{}'::jsonb));
  IF p_category_id IS NULL AND p_location_id IS NULL AND v_find - 'sort' - 'here' = '{}'::jsonb THEN
    PERFORM public.door_refuse('nothingAsked');
  END IF;
  v_asked := md5(coalesce(p_category_id, c_nil)::text || coalesce(p_location_id, c_nil)::text || (v_find - 'sort')::text);
  PERFORM pg_advisory_xact_lock(hashtextextended('saved_search:' || v_uid::text, 0));
  SELECT s.id, s.alerts INTO v_id, v_alerts FROM public.saved_searches s WHERE s.user_id = v_uid AND s.asked = v_asked;
  IF v_id IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'id', v_id, 'already', true, 'alerts', v_alerts);
  END IF;
  IF (SELECT count(*) FROM public.saved_searches s WHERE s.user_id = v_uid) >= public.search_number('saved_searches_max') THEN
    PERFORM public.door_refuse('searchLimit', trim_scale(public.search_number('saved_searches_max'))::text);
  END IF;
  -- over the limit of telling searches it is saved all the same, silent, and the answer says so
  v_alerts := coalesce(p_alerts, true)
              AND (SELECT count(*) FROM public.saved_searches s WHERE s.user_id = v_uid AND s.alerts) < public.search_number('saved_alerts_max');
  INSERT INTO public.saved_searches (user_id, home_country_code, name, category_id, location_id, find, asked, category_key, place_key, reads, alerts)
  VALUES (v_uid, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid), v_name, p_category_id, p_location_id, v_find, v_asked,
          coalesce(p_category_id, c_nil), coalesce(p_location_id, c_nil), '[]'::jsonb, v_alerts)
  RETURNING id INTO v_id;
  PERFORM public.saved_search_read(v_id);
  RETURN jsonb_build_object('ok', true, 'id', v_id, 'already', false, 'alerts', v_alerts);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('save_search', 'saved_search', SQLERRM);
END
$door$;

CREATE FUNCTION public.my_saved_searches()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('reader');
  RETURN jsonb_build_object(
    'searches', (SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', s.id, 'name', s.name, 'categoryId', s.category_id, 'locationId', s.location_id,
        'locationCountry', p.country_code,
        'locationNameEn', p.name_en, 'locationNameAm', p.name_am, 'find', s.find,
        'alerts', s.alerts, 'pausedAt', s.paused_at, 'readsCode', s.reads_code,
        -- found since it was last opened, and still there for a visitor
        'newCount', (SELECT count(*) FROM public.saved_search_hits h JOIN public.listings l ON l.id = h.listing_id
                      WHERE h.search_id = s.id AND h.matched_at > s.opened_at
                        AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))),
        'openedAt', s.opened_at, 'createdAt', s.created_at) ORDER BY s.created_at DESC, s.id), '[]'::jsonb)
      FROM public.saved_searches s LEFT JOIN public.locations p ON p.id = s.location_id WHERE s.user_id = v_ctx.uid),
    'limits', jsonb_build_object('searches', public.search_number('saved_searches_max'), 'alerts', public.search_number('saved_alerts_max'),
                                 'restDays', public.search_number('saved_rest_days')));
END
$door$;

CREATE FUNCTION public.saved_search_set(p_id uuid, p_name text, p_alerts boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_uid  uuid := auth.uid();
  v_row  public.saved_searches%ROWTYPE;
  v_name text := btrim(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]]+', ' ', 'g'));
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'saved_search');
  PERFORM pg_advisory_xact_lock(hashtextextended('saved_search:' || v_uid::text, 0));
  SELECT * INTO v_row FROM public.saved_searches s WHERE s.id = p_id AND s.user_id = v_uid FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('notYours'); END IF;
  -- a part left out stays as it is
  IF p_name IS NOT NULL AND v_name = '' THEN PERFORM public.door_refuse('nameRequired'); END IF;
  IF char_length(v_name) > 80 THEN PERFORM public.door_refuse('tooLong', '80'); END IF;
  IF p_alerts AND NOT v_row.alerts
     AND (SELECT count(*) FROM public.saved_searches s WHERE s.user_id = v_uid AND s.alerts) >= public.search_number('saved_alerts_max') THEN
    PERFORM public.door_refuse('alertLimit', trim_scale(public.search_number('saved_alerts_max'))::text);
  END IF;
  UPDATE public.saved_searches s
     SET name = CASE WHEN p_name IS NULL THEN s.name ELSE v_name END,
         alerts = coalesce(p_alerts, s.alerts),
         -- turned on, it tells from now on: what came before is counted on the list, never told in a notice
         paused_at = CASE WHEN p_alerts THEN NULL ELSE s.paused_at END,
         opened_at = CASE WHEN p_alerts AND s.paused_at IS NOT NULL THEN now() ELSE s.opened_at END
   WHERE s.id = p_id RETURNING * INTO v_row;
  IF p_alerts THEN
    UPDATE public.saved_search_hits h SET told_at = now() WHERE h.search_id = p_id AND h.told_at IS NULL;
  END IF;
  RETURN jsonb_build_object('ok', true, 'name', v_row.name, 'alerts', v_row.alerts, 'pausedAt', v_row.paused_at);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_search_set', 'saved_search', SQLERRM);
END
$door$;

CREATE FUNCTION public.saved_search_opened(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'saved_search');
  UPDATE public.saved_searches s SET opened_at = now(), paused_at = NULL WHERE s.id = p_id AND s.user_id = auth.uid();
  IF NOT FOUND THEN PERFORM public.door_refuse('notYours'); END IF;
  -- what a person has looked at is not told later
  UPDATE public.saved_search_hits h SET told_at = now() WHERE h.search_id = p_id AND h.told_at IS NULL;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_search_opened', 'saved_search', SQLERRM);
END
$door$;

CREATE FUNCTION public.saved_search_delete(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'saved_search');
  DELETE FROM public.saved_searches s WHERE s.id = p_id AND s.user_id = auth.uid();
  IF NOT FOUND THEN PERFORM public.door_refuse('notYours'); END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_search_delete', 'saved_search', SQLERRM);
END
$door$;

-- ------------------------------------------------------------ 4. the matcher: each ad newly shown, and each price lowered into a search's range, once a search
CREATE FUNCTION public.saved_moved(p_from timestamptz, p_to timestamptz)
RETURNS TABLE (listing_id uuid, cause text, moved_at timestamptz, was_amount numeric, was_cmp numeric, currency character(3))
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the ads first published in this stretch of time, and those whose price was lowered in it
  SELECT l.id, 'new', l.published_first_at, NULL::numeric, NULL::numeric, NULL::character(3) FROM public.listings l
   WHERE l.published_first_at > p_from AND l.published_first_at <= p_to
  UNION ALL
  SELECT m.listing_id, 'price', m.moved_at, m.was_amount, m.was_cmp, m.currency FROM public.listing_price_moves m
   WHERE m.moved_at > p_from AND m.moved_at <= p_to
$fn$;

-- p_only: the job reads every search from where it stopped; a list of searches (a proof, a test) is read alone from p_from, and moves no mark
CREATE FUNCTION public.saved_search_match(p_only uuid[] DEFAULT NULL, p_from timestamptz DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_many  constant integer := 500;
  v_from  timestamptz;
  v_to    timestamptz;
  v_last  timestamptz;
  v_ids   uuid[];
  v_n     integer;
  v_read  integer;
  v_hits  integer := 0;
  v_failed integer := 0;
  v_group record;
  v_id    uuid;
BEGIN
  IF p_only IS NULL THEN
    -- one run at a time; the mark is the lock
    SELECT m.read_to INTO v_from FROM public.saved_search_mark m FOR UPDATE SKIP LOCKED;
    IF NOT FOUND THEN RETURN jsonb_build_object('read', 0, 'hits', 0, 'busy', true); END IF;
    -- up to five minutes ago, and never past an ad whose answers and words are still being written (the find's own queue)
    SELECT least(now() - interval '5 minutes', min(q.queued_at)) INTO v_to FROM public.find_refresh_queue q;
  ELSE
    v_from := coalesce(p_from, now() - interval '1 hour');
    v_to := now() - interval '5 minutes';
  END IF;
  IF v_to <= v_from THEN RETURN jsonb_build_object('read', 0, 'hits', 0); END IF;

  -- at most so many ads a run, and never half of one moment
  IF p_only IS NULL THEN
    SELECT max(x.moved_at) INTO v_last FROM (SELECT v.moved_at FROM public.saved_moved(v_from, v_to) v ORDER BY v.moved_at LIMIT c_many) x HAVING count(*) = c_many;
    v_to := coalesce(v_last, v_to);
  END IF;
  SELECT count(*) INTO v_read FROM public.saved_moved(v_from, v_to);

  -- how a search reads can change: a word no ad had, once a day everything
  FOR v_id IN
    SELECT DISTINCT s.id FROM public.saved_moved(v_from, v_to) v
      JOIN public.feed_index f ON f.listing_id = v.listing_id
      JOIN public.saved_searches s ON s.category_key = f.category_key AND s.place_key = f.place_key AND s.paused_at IS NULL
     WHERE (p_only IS NULL OR s.id = ANY (p_only)) AND (s.open_word OR s.reads_at < now() - interval '1 day')
  LOOP
    -- each row in its own block (INC-1760): one that fails keeps nothing and is counted, and the next is still done
    BEGIN
      PERFORM public.saved_search_read(v_id);
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'saved_search_match: the search % was not read (%)', v_id, SQLSTATE;
    END;
  END LOOP;

  -- the moved ads of each place in the feed once, then equal searches once: a place and one reading
  FOR v_group IN
    WITH moved AS MATERIALIZED (
      SELECT v.listing_id, v.moved_at FROM public.saved_moved(v_from, v_to) v
        JOIN public.listings l ON l.id = v.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))),
    spot AS MATERIALIZED (
      SELECT f.category_key, f.place_key, array_agg(DISTINCT f.listing_id) AS ids, max(m.moved_at) AS newest
        FROM moved m JOIN public.feed_index f ON f.listing_id = m.listing_id GROUP BY f.category_key, f.place_key)
    SELECT s.category_key, s.place_key, s.reads, min(p.ids) AS ids
      FROM spot p JOIN public.saved_searches s ON s.category_key = p.category_key AND s.place_key = p.place_key
     WHERE s.paused_at IS NULL AND s.reads IS NOT NULL AND s.created_at < p.newest AND (p_only IS NULL OR s.id = ANY (p_only))
     GROUP BY s.category_key, s.place_key, s.reads
  LOOP
    BEGIN
      v_ids := ARRAY(SELECT p.id FROM public.find_passing(v_group.ids, v_group.reads) AS p(id));
      CONTINUE WHEN cardinality(v_ids) = 0;
      INSERT INTO public.saved_search_hits (search_id, listing_id, cause)
      SELECT s.id, v.listing_id, min(v.cause)
        FROM public.saved_searches s
        JOIN public.saved_moved(v_from, v_to) v ON v.listing_id = ANY (v_ids) AND v.moved_at > s.created_at
        JOIN public.listings l ON l.id = v.listing_id AND l.seller_id IS DISTINCT FROM s.user_id
       WHERE s.category_key = v_group.category_key AND s.place_key = v_group.place_key AND s.reads = v_group.reads AND s.paused_at IS NULL
         AND (p_only IS NULL OR s.id = ANY (p_only))
         -- a lowered price counts only where the old one was above the search's own highest
         AND (v.cause = 'new' OR EXISTS (
               SELECT 1 FROM jsonb_array_elements(v_group.reads) e
                WHERE (e.value ->> 'k' = '$price' AND v.was_cmp > (e.value -> 'max')::numeric)
                   OR (e.value ->> 'k' = '$amount' AND v.was_amount > (e.value -> 'max')::numeric
                       AND v_group.reads @> jsonb_build_array(jsonb_build_object('k', '$currency', 'v', v.currency::text)))))
       GROUP BY s.id, v.listing_id
      ON CONFLICT DO NOTHING;
      GET DIAGNOSTICS v_n = ROW_COUNT;
      v_hits := v_hits + v_n;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'saved_search_match: a reading of % searches was not matched (%)', (SELECT count(*) FROM public.saved_searches s WHERE s.reads = v_group.reads), SQLSTATE;
    END;
  END LOOP;

  IF p_only IS NULL THEN
    -- after a failed row the same stretch is read again for two hours (a hit is kept once); then the mark goes on, so no
    -- search that always fails holds up the others
    IF v_failed = 0 OR v_from < now() - interval '2 hours' THEN
      UPDATE public.saved_search_mark m SET read_to = v_to WHERE m.id;
    END IF;
    -- what is read is done with; a hit is kept while a person may still count it
    DELETE FROM public.listing_price_moves m WHERE m.moved_at <= v_to - interval '1 day';
    DELETE FROM public.saved_search_hits h WHERE h.matched_at < now() - interval '180 days';
  END IF;
  RETURN jsonb_build_object('read', v_read, 'hits', v_hits, 'failed', v_failed);
END
$fn$;

-- ------------------------------------------------------------ 5. the teller: one notice a day for a person, only on a day with something new
-- p_only: every person, or a list of persons (a proof, a test)
CREATE FUNCTION public.saved_news_tell(p_only uuid[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_hour   integer := extract(hour FROM now() AT TIME ZONE 'utc');
  v_cause  text := 'saved-news:' || to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD');
  v_usual  integer := public.search_number('saved_news_hour');
  v_rest   integer := public.search_number('saved_rest_days');
  v_user   uuid;
  v_ads    integer;
  v_drops  integer;
  v_told   integer := 0;
  v_failed integer := 0;
  v_rested integer;
BEGIN
  -- a search nobody has opened for a season stops looking, and says so on the list
  UPDATE public.saved_searches s SET paused_at = now() WHERE s.paused_at IS NULL AND s.opened_at < now() - make_interval(days => v_rest)
    AND (p_only IS NULL OR s.user_id = ANY (p_only));
  GET DIAGNOSTICS v_rested = ROW_COUNT;
  FOR v_user IN
    SELECT w.user_id
      FROM (SELECT s.user_id, s.home_country_code FROM public.saved_searches s
             WHERE s.alerts AND s.paused_at IS NULL AND EXISTS (SELECT 1 FROM public.saved_search_hits h WHERE h.search_id = s.id AND h.told_at IS NULL)
            UNION
            SELECT d.user_id, d.home_country_code FROM public.saved_listings d WHERE d.dropped_at IS NOT NULL) w
      LEFT JOIN public.countries c ON c.code = w.home_country_code
     -- a market's own hour, or the usual one; a missed hour is made up in the next
     WHERE v_hour >= coalesce(c.saved_news_hour, v_usual) AND (p_only IS NULL OR w.user_id = ANY (p_only))
       AND NOT EXISTS (SELECT 1 FROM public.notices n WHERE n.event = 'ads.saved_news' AND n.cause = v_cause AND n.user_id = w.user_id)
     GROUP BY w.user_id ORDER BY w.user_id LIMIT 5000
  LOOP
    -- each person in their own block (INC-1760): a failure tells nothing, is counted, and the next hour tries again
    BEGIN
      SELECT count(DISTINCT h.listing_id) INTO v_ads
        FROM public.saved_searches s JOIN public.saved_search_hits h ON h.search_id = s.id AND h.told_at IS NULL
        JOIN public.listings l ON l.id = h.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
       WHERE s.user_id = v_user AND s.alerts AND s.paused_at IS NULL;
      SELECT count(*) INTO v_drops
        FROM public.saved_listings d JOIN public.listings l ON l.id = d.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
       WHERE d.user_id = v_user AND d.dropped_at IS NOT NULL;
      CONTINUE WHEN v_ads + v_drops = 0;
      -- counts alone: no title, price or word of an ad or of a search is copied into a notice or an e-mail
      CONTINUE WHEN public.notify_emit('ads.saved_news', v_user, NULL, v_cause,
        jsonb_build_object('count', (v_ads + v_drops)::text, 'ads', v_ads::text, 'drops', v_drops::text)) IS NULL;
      UPDATE public.saved_search_hits h SET told_at = now()
        FROM public.saved_searches s, public.listings l
       WHERE s.id = h.search_id AND s.user_id = v_user AND s.alerts AND s.paused_at IS NULL AND h.told_at IS NULL
         AND l.id = h.listing_id AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()));
      UPDATE public.saved_listings d SET dropped_at = NULL, known_amount = l.price_amount
        FROM public.listings l WHERE l.id = d.listing_id AND d.user_id = v_user AND d.dropped_at IS NOT NULL
         AND l.sold_at IS NULL AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()));
      v_told := v_told + 1;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'saved_news_tell: a person was not told (%)', SQLSTATE;
    END;
  END LOOP;
  RETURN jsonb_build_object('told', v_told, 'rested', v_rested, 'failed', v_failed);
END
$fn$;

-- ------------------------------------------------------------ 6. the notice, its way out by e-mail, and the two jobs
-- three facts more, each a number: how many in all, of them ads and lowered prices
CREATE OR REPLACE FUNCTION public.notice_facts_ok(p_facts jsonb)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE PARALLEL SAFE
 SET search_path TO 'public'
AS $function$
  SELECT CASE
           WHEN jsonb_typeof(p_facts) = 'object' THEN
             NOT EXISTS (
               SELECT 1 FROM jsonb_each(p_facts) e
                WHERE e.key NOT IN ('listing', 'appeal', 'job', 'decision', 'state', 'level', 'kind', 'action', 'conversation', 'question', 'case', 'shop', 'count', 'ads', 'drops')
                   OR jsonb_typeof(e.value) <> 'string'
                   OR (e.value #>> '{}') !~ '^[a-z0-9_.:-]{1,64}$')
           ELSE false
         END
$function$;
INSERT INTO public.notice_events (event, audience, hourly_cap, grp, priority, panel) VALUES ('ads.saved_news', 'member', 1, 'ads', 'routine', 'account');
INSERT INTO public.notice_event_channels (event, channel, may_mute) VALUES ('ads.saved_news', 'email', true);
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES
  ('saved-match', 'sql', 'saved_search_match', 900), ('saved-news', 'sql', 'saved_news_tell', 3600);
DO $cron$ BEGIN
  PERFORM cron.schedule('saved-match', '*/15 * * * *', 'SELECT public.job_run(''saved-match'')');
  PERFORM cron.schedule('saved-news', '12 * * * *', 'SELECT public.job_run(''saved-news'')');
END $cron$;

-- ------------------------------------------------------------ 7. who may call what: a door for a signed-in person, the rest the service's alone
REVOKE ALL ON FUNCTION public.saved_find(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_find(jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.saved_search_read(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_search_read(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.saved_moved(timestamptz,timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_moved(timestamptz,timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.saved_search_match(uuid[],timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_search_match(uuid[],timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.saved_news_tell(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_news_tell(uuid[]) TO service_role;
REVOKE ALL ON FUNCTION public.notice_facts_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_facts_ok(jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.save_search(text,uuid,uuid,jsonb,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_search(text,uuid,uuid,jsonb,boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_saved_searches() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.my_saved_searches() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_search_set(uuid,text,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_search_set(uuid,text,boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_search_opened(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_search_opened(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_search_delete(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_search_delete(uuid) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-d-file-2
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.saved_find(jsonb)', '1d6b86b7ce2be446d2d694f6bf67921b'],
    ['public.saved_search_read(uuid)', '2a8f2fa7edf45c619a870f5dd68990c8'],
    ['public.save_search(text,uuid,uuid,jsonb,boolean)', '605f69df1c5d0e2fededda06a6e5f512'],
    ['public.my_saved_searches()', '84b6bf0ab9e04a8dd7eb8f5bf2a03bcf'],
    ['public.saved_search_set(uuid,text,boolean)', '679cbddc91b116d00661f263dc89e754'],
    ['public.saved_search_opened(uuid)', 'fc7c52a64ded3970d1687ff0fe06739f'],
    ['public.saved_search_delete(uuid)', '81f83e1129b86de73943a75684d2b9c3'],
    ['public.saved_moved(timestamp with time zone,timestamp with time zone)', 'efc3e023059d5a9c824f43039b38cec5'],
    ['public.saved_search_match(uuid[],timestamp with time zone)', '945ed0df42c8a4e962ccc77ce76bb093'],
    ['public.saved_news_tell(uuid[])', '773dba05fbc8a7addea5c0b21e70df37'],
    ['public.notice_facts_ok(jsonb)', '110b6a6d12b5ed2783b499450b22bec5']];
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_u      uuid := gen_random_uuid();   -- the seller
  v_b      uuid := gen_random_uuid();   -- the buyer
  v_o      uuid := gen_random_uuid();   -- another buyer
  v_code   char(2) := 'QX';
  v_cur    text := 'XTS';
  v_anc uuid; v_city uuid; v_region uuid; v_reach text; v_cat uuid; v_oth uuid;
  a uuid[] := ARRAY(SELECT gen_random_uuid() FROM generate_series(1, 8));
  p text[];
  v_j jsonb; v_s uuid; v_s2 uuid; v_s3 uuid; v_got text; v_state text; v_msg text; v_n integer; v_q text;
BEGIN
  -- the bodies this file declares, and no browser role may run one that is the service's
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure) IS DISTINCT FROM v_cases[i][2] THEN
      RAISE EXCEPTION 'cursor-s5-d file 2 proof: % is not the body this file declares', v_cases[i][1];
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_proc p, unnest(ARRAY['anon', 'authenticated']) AS r(role)
              WHERE p.pronamespace = 'public'::regnamespace AND p.proname = ANY (ARRAY['notice_facts_ok', 'saved_find', 'saved_moved', 'saved_news_tell', 'saved_search_match', 'saved_search_read'])
                AND has_function_privilege(r.role, p.oid, 'EXECUTE'))
     OR EXISTS (SELECT 1 FROM unnest(ARRAY['public.save_search(text,uuid,uuid,jsonb,boolean)', 'public.my_saved_searches()', 'public.saved_search_set(uuid,text,boolean)', 'public.saved_search_opened(uuid)', 'public.saved_search_delete(uuid)']) AS d(sig)
                 WHERE has_function_privilege('anon', d.sig, 'EXECUTE') OR NOT has_function_privilege('authenticated', d.sig, 'EXECUTE')) THEN
    RAISE EXCEPTION 'cursor-s5-d file 2 proof: a browser role may run what is the service''s, or a signed-in person may not run a door';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s5d2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_q := 'zel' || translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT x.id, v_tag || x.n || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM (VALUES (v_u, 'u'), (v_b, 'b'), (v_o, 'o')) x(id, n);
    INSERT INTO public.currencies (code, name_en, minor_units, display_order) VALUES (v_cur, v_tag, 2, 901);
    INSERT INTO public.fx_applied (currency, per_usd) VALUES (v_cur, 2);  -- a rate of its own, so the range reads the same before and after the currency filter's lane (DEC-944)
    INSERT INTO public.countries (code, name_en, is_active, currency_code) VALUES (v_code, v_tag, true, v_cur);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT l.id INTO v_anc FROM public.locations l WHERE l.country_code = v_code AND l.level = 'country' AND l.name_en = v_tag AND l.name_en LIKE 'e2e-mig-%';
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id) VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng) VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    v_reach := 'e2e_mig_r0_' || substr(v_hex, 19, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_reach, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_reach);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_tag || ' other', v_tag || '-o', true, true, 9999) RETURNING id INTO v_oth;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999), (NULL, v_oth, 9999);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT a[x.i], CASE WHEN x.i = 4 THEN v_b ELSE v_u END, CASE WHEN x.i = 5 THEN v_oth ELSE v_cat END, v_city, v_q || ' lamp ' || x.i, 'dependable', v_code, 'active', now() - x.age, now() - x.age,
           now() + interval '10 days', 'fixed', x.amount, v_cur
      FROM (VALUES (1, 50, interval '1 hour'), (2, 70, interval '1 hour'), (3, 200, interval '1 hour'), (4, 50, interval '1 hour'), (5, 50, interval '1 hour'),
                   (6, 50, interval '3 hours'), (7, 300, interval '3 hours'), (8, 90, interval '3 hours')) x(i, amount, age);
    p := ARRAY(SELECT l.public_id FROM unnest(a) WITH ORDINALITY u(id, o) JOIN public.listings l ON l.id = u.id ORDER BY u.o);
    v_n := public.search_terms_rebuild(ARRAY[v_q]);
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_b, 'role', 'authenticated')::text, true);

    v_j := public.save_listing(p[1]);
    v_j := public.save_listing(p[7]);
    -- (c) a search is saved once however its order; what asks nothing, has no name or asks a filter nobody holds is refused in the find's own words
    v_j := public.save_search(' Lamps ', v_cat, v_city, jsonb_build_object('q', v_q, 'price', jsonb_build_object('max', 100, 'cur', v_cur)), true);
    v_s := (v_j ->> 'id')::uuid;
    v_got := (v_j ->> 'already') || ',' || (v_j ->> 'alerts');
    v_j := public.save_search('Again', v_cat, v_city, jsonb_build_object('sort', 'new', 'q', ' ' || v_q || ' ', 'price', jsonb_build_object('cur', v_cur, 'max', 100)), true);
    v_got := v_got || ',' || (v_j ->> 'already') || ',' || ((v_j ->> 'id')::uuid = v_s) || ',' || (public.save_search('x', NULL, NULL, '{}', true) ->> 'message') || ',' || (public.save_search(' ', v_cat, NULL, '{}', true) ->> 'message')
      || ',' || (public.save_search('x', v_cat, NULL, '{"f":[{"k":"nobody","v":"x"}]}', true) ->> 'message') || ',' || (public.save_search('x', gen_random_uuid(), NULL, '{}', true) ->> 'message');
    UPDATE public.search_settings SET value = 1 WHERE key = 'saved_alerts_max';
    v_j := public.save_search('Everything', NULL, v_city, '{}', true);
    v_s2 := (v_j ->> 'id')::uuid;
    v_got := v_got || ',' || (v_j ->> 'alerts') || ',' || (public.saved_search_set(v_s2, NULL, true) ->> 'message');
    UPDATE public.search_settings SET value = 2 WHERE key = 'saved_searches_max';
    v_got := v_got || ',' || (public.save_search('Third', v_oth, NULL, '{}', true) ->> 'message');
    IF v_got IS DISTINCT FROM 'false,true,true,true,nothingAsked,nameRequired,unknownFilter:nobody,unknownCategory,false,alertLimit:1,searchLimit:2' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (c): %', v_got; END IF;
    -- (d) an ad shown since the search was saved, in its place, its category and its range, is found once: never the caller's own, an older one, a dearer one
    UPDATE public.saved_searches SET created_at = now() - interval '100 minutes', opened_at = now() - interval '100 minutes' WHERE user_id = v_b;
    v_j := public.saved_search_match(ARRAY[v_s, v_s2], now() - interval '2 hours');
    v_got := (v_j ->> 'hits') || ',' || (SELECT string_agg(array_position(a, h.listing_id)::text || h.cause, ';' ORDER BY array_position(a, h.listing_id)) FROM public.saved_search_hits h WHERE h.search_id = v_s)
      || ',' || (SELECT string_agg(array_position(a, h.listing_id)::text, ';' ORDER BY array_position(a, h.listing_id)) FROM public.saved_search_hits h WHERE h.search_id = v_s2);
    IF v_got IS DISTINCT FROM '6,1new;2new,1;2;3;5' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (d): %', v_got; END IF;
    v_got := public.saved_search_match(ARRAY[v_s, v_s2], now() - interval '90 minutes') ->> 'hits';
    IF v_got IS DISTINCT FROM '0' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (d2): a second reading found %', v_got; END IF;
    -- a search whose reading cannot be matched is counted as failed, and the other one is still read
    UPDATE public.saved_searches SET reads = '[{"k":"$price","min":"none"}]' WHERE id = v_s2;
    v_got := (SELECT concat_ws(',', x ->> 'failed', x ->> 'hits') FROM public.saved_search_match(ARRAY[v_s, v_s2], now() - interval '90 minutes') x);
    PERFORM public.saved_search_read(v_s2);
    IF v_got IS DISTINCT FROM '1,0' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (d3): a search that fails: %', v_got; END IF;
    -- (e) a price lowered into the range is found; one that was in it already is not; the saver of an ad is owed the drop
    UPDATE public.listings SET price_amount = 80 WHERE id IN (a[7], a[8]) AND title LIKE v_q || '%';
    UPDATE public.listing_price_moves SET moved_at = now() - interval '10 minutes' WHERE listing_id IN (a[7], a[8]);
    v_got := public.saved_search_match(ARRAY[v_s, v_s2], now() - interval '20 minutes') ->> 'hits';
    v_got := v_got || ',' || (SELECT string_agg(array_position(a, h.listing_id)::text || h.cause, ';' ORDER BY array_position(a, h.listing_id)) FROM public.saved_search_hits h WHERE h.search_id = v_s)
      || ',' || (SELECT string_agg(array_position(a, d.listing_id)::text || ':' || d.known_amount || ':' || (d.dropped_at IS NOT NULL), ';' ORDER BY array_position(a, d.listing_id)) FROM public.saved_listings d WHERE d.user_id = v_b);
    IF v_got IS DISTINCT FROM '1,1new;2new;7price,1:50.00:false;7:300.00:true' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (e): %', v_got; END IF;
    -- (f) one notice a day with the counts alone: the telling search's ads and the drop, never the silent search's; what it told is told
    -- the scratch market tells from midnight, so the hour of the apply decides nothing
    UPDATE public.countries SET saved_news_hour = 0 WHERE code = v_code AND name_en = v_tag;
    UPDATE public.saved_searches SET home_country_code = v_code WHERE user_id = v_b;
    UPDATE public.saved_listings SET home_country_code = v_code WHERE user_id = v_b;
    UPDATE public.listings SET status = 'removed' WHERE id = a[2] AND title LIKE v_q || '%';
    v_j := public.saved_news_tell(ARRAY[v_b]);
    v_got := (SELECT string_agg(n.facts::text, ';') FROM public.notices n WHERE n.user_id = v_b AND n.event = 'ads.saved_news');
    v_j := public.saved_news_tell(ARRAY[v_b]);
    v_got := v_got || ',' || (SELECT count(*) FROM public.notices n WHERE n.user_id = v_b AND n.event = 'ads.saved_news') || ',' || (SELECT count(*) FROM public.saved_search_hits h WHERE h.search_id = v_s AND h.told_at IS NULL)
      || ',' || (SELECT d.known_amount || ':' || (d.dropped_at IS NULL) FROM public.saved_listings d WHERE d.user_id = v_b AND d.listing_id = a[7]);
    IF v_got IS DISTINCT FROM '{"ads": "2", "count": "3", "drops": "1"},1,1,80.00:true' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (f): %', v_got; END IF;
    -- (g) the list counts what is new and still there; opening it starts again; a search left a season rests and opening wakes it; another's is nobody's
    v_got := (SELECT string_agg(s.value ->> 'name' || ':' || (s.value ->> 'newCount'), ';' ORDER BY s.value ->> 'name') FROM jsonb_array_elements(public.my_saved_searches() -> 'searches') s);
    UPDATE public.saved_searches SET opened_at = now() - interval '400 days' WHERE id = v_s2;
    v_j := public.saved_news_tell(ARRAY[v_b]);
    v_got := v_got || ',' || (v_j ->> 'rested') || ',' || (public.saved_search_opened(v_s2) ->> 'ok');
    v_got := v_got || ',' || (SELECT (s.paused_at IS NULL) FROM public.saved_searches s WHERE s.id = v_s2) || ',' || (public.saved_search_set(v_s, 'Lights', false) ->> 'name');
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_o, 'role', 'authenticated')::text, true);
    v_got := v_got || ',' || (public.saved_search_set(v_s, 'Mine', NULL) ->> 'message') || ',' || (public.saved_search_opened(v_s) ->> 'message') || ',' || (public.saved_search_delete(v_s) ->> 'message');
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_b, 'role', 'authenticated')::text, true);
    v_got := v_got || ',' || (public.saved_search_delete(v_s) ->> 'ok');
    v_got := v_got || ',' || (SELECT count(*) FROM public.saved_search_hits h WHERE h.search_id = v_s);
    IF v_got IS DISTINCT FROM 'Everything:3;Lamps:2,1,true,true,Lights,notYours,notYours,notYours,true,0' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (g): %', v_got; END IF;
    -- (i) a filter that is gone leaves the search unread, said in its code
    UPDATE public.saved_searches SET find = '{"f":[{"k":"nobody","v":"x"}]}' WHERE id = v_s2;
    PERFORM public.saved_search_read(v_s2);
    v_got := (SELECT s.reads_code || ',' || (s.reads IS NULL) FROM public.saved_searches s WHERE s.id = v_s2);
    IF v_got IS DISTINCT FROM 'unknownFilter,true' THEN RAISE EXCEPTION 'cursor-s5-d file 2 proof (i): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s5-d-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-d-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5d2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5d2-%') THEN
    RAISE EXCEPTION 'cursor-s5-d file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-d-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261228120100') ON CONFLICT DO NOTHING;
