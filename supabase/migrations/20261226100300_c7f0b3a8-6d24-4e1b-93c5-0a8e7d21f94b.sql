-- e2e-areas: feed
-- Stage 5, lane C5B, file 4: AN AD IN A PLACE IS FOUND IN ONE STEP (ruling docs/governance/briefs/cursor-s5-b-ruling-2.md,
-- INC-1947).
--   search_ids (file 3) looks each matching ad up in feed_index by the ad, the category and the place. No index began with
--   the ad and held the other two, so the planner chose between the ad's own rows and a whole place by its statistics: with
--   many places (ethio-staging holds 112) it read the whole place once for every match, 100,500 rows each time.
--   feed_index_ad_place_idx answers the lookup with one descent whatever the statistics say. No function, grant or row
--   changes. feed_index_listing_idx, which this index covers, goes in a later file.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120200') THEN
    RAISE EXCEPTION 'cursor-s5-b file 4: the mark 20261226120200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226120300') THEN
    RAISE EXCEPTION 'cursor-s5-b file 4: this file is already applied (mark 20261226120300)';
  END IF;
  IF to_regclass('public.feed_index_ad_place_idx') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-b file 4: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE INDEX feed_index_ad_place_idx ON public.feed_index (listing_id, category_key, place_key);

-- >>> BEGIN PROOF cursor-s5-b-file-4
DO $proof$
DECLARE
  v_cols text;
BEGIN
  -- the index is whole (no predicate), valid, and holds the ad first, then the category and the place
  SELECT string_agg(a.attname, ',' ORDER BY k.n) INTO v_cols
    FROM pg_index i
    CROSS JOIN LATERAL unnest(i.indkey::smallint[]) WITH ORDINALITY k(att, n)
    JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.att
   WHERE i.indexrelid = 'public.feed_index_ad_place_idx'::regclass
     AND i.indrelid = 'public.feed_index'::regclass AND i.indisvalid AND i.indpred IS NULL;
  IF v_cols IS DISTINCT FROM 'listing_id,category_key,place_key' THEN
    RAISE EXCEPTION 'cursor-s5-b file 4 proof: the index reads %', v_cols;
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-b-file-4

INSERT INTO public.migration_marks (version) VALUES ('20261226120300') ON CONFLICT DO NOTHING;
