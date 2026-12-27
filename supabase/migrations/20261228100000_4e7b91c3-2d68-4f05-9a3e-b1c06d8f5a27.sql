-- e2e-areas: feed,saved
-- Stage 5, lane C5C part 2, file 1: SAVED ADS (brief docs/governance/briefs/cursor-s5-d.md, contract 1).
--   1. Six numbers more beside the search's own, each with its bounds; search_number reads one. A market may have its own hour.
--   2. A saved ad keeps the price of the day, the price its saver knows, a drop not told yet and the saver's private note.
--   3. A price that moved is kept until the saved searches have read it (saved_price_moved, listing_price_moves).
--   4. save_listing and my_saved_listings (redeclared whole, md5 checked before and after); saved_state, save_listing_note; find_cards.
--   5. find_count (redeclared whole, md5 checked): a count stops at staff's number, 500 at first, where it read a thousand (INC-2005).
-- Chained after the mark 20261227120100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227120100') THEN
    RAISE EXCEPTION 'cursor-s5-d file 1: the mark 20261227120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261228120000') THEN
    RAISE EXCEPTION 'cursor-s5-d file 1: this file is already applied (mark 20261228120000)';
  END IF;
  IF to_regclass('public.saved_search_mark') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-s5-d file 1: public.saved_search_mark already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.save_listing(text)'::regprocedure) IS DISTINCT FROM 'fb509af15364eca60fd33790c9842b5b' THEN
    RAISE EXCEPTION 'cursor-s5-d file 1: the live save_listing is not its last declaration''s body';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_saved_listings(jsonb,integer)'::regprocedure) IS DISTINCT FROM '5f5b0cf06f7c15bd1b45914f742e9461' THEN
    RAISE EXCEPTION 'cursor-s5-d file 1: the live my_saved_listings is not its last declaration''s body';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.find_count(uuid,uuid,jsonb)'::regprocedure) IS DISTINCT FROM '0e6e87bbb522da71d279778dc8316888' THEN
    RAISE EXCEPTION 'cursor-s5-d file 1: the live find_count is not its last declaration''s body';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the numbers, beside the search's own, each with its bounds (staff change them on the Search page)
INSERT INTO public.search_settings (key, value, note, least, most, whole) VALUES
  ('count_most', 500, 'a count of ads stops at this many, and says so with a plus', 100, 1000, true),
  ('saved_ads_max', 500, 'the ads one person may keep saved', 1, 5000, true),
  ('saved_searches_max', 20, 'the searches one person may keep saved', 1, 200, true),
  ('saved_alerts_max', 10, 'the saved searches of one person that tell of new ads', 0, 200, true),
  ('saved_rest_days', 90, 'after this many days unopened a saved search stops telling', 7, 3650, true),
  ('saved_news_hour', 4, 'the hour of the day, in UTC, from which the daily notice goes out where a market has no hour of its own', 0, 23, true);

CREATE FUNCTION public.search_number(p_key text)
RETURNS numeric
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_value numeric;
BEGIN
  -- a number nobody holds is a fault, never a limit left out
  SELECT s.value INTO STRICT v_value FROM public.search_settings s WHERE s.key = p_key;
  RETURN v_value;
END
$fn$;

-- a market's own hour (UTC) for the daily notice; none follows the number above
ALTER TABLE public.countries ADD COLUMN saved_news_hour smallint CHECK (saved_news_hour BETWEEN 0 AND 23);

-- ------------------------------------------------------------ 2. a saved ad: its price that day, the price its saver knows, a drop not told yet, a private note
ALTER TABLE public.saved_listings
  ADD COLUMN price_amount   numeric,
  ADD COLUMN price_currency character(3),
  ADD COLUMN known_amount   numeric,
  ADD COLUMN dropped_at     timestamptz,
  ADD COLUMN note           text CONSTRAINT saved_listings_note_check CHECK (char_length(note) BETWEEN 1 AND 300);
CREATE INDEX saved_listings_dropped_idx ON public.saved_listings (user_id) WHERE dropped_at IS NOT NULL;
-- an ad saved before today: the price of that day is not known, so none is said; from today on its saver knows today's
UPDATE public.saved_listings s SET known_amount = l.price_amount FROM public.listings l WHERE l.id = s.listing_id;

-- ------------------------------------------------------------ 3. a price that moved: what a saved search and a saved ad need of it
CREATE TABLE public.listing_price_moves (
  listing_id uuid PRIMARY KEY REFERENCES public.listings (id) ON DELETE CASCADE,
  was_amount numeric NOT NULL,
  was_cmp    numeric,
  currency   character(3) NOT NULL,
  moved_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_price_moves_at_idx ON public.listing_price_moves (moved_at);
ALTER TABLE public.listing_price_moves ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.listing_price_moves FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.listing_price_moves TO service_role;
CREATE POLICY listing_price_moves_no_client ON public.listing_price_moves FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- up to when the ads have been read for the saved searches: one row
CREATE TABLE public.saved_search_mark (
  id      boolean PRIMARY KEY DEFAULT true CHECK (id),
  read_to timestamptz NOT NULL
);
INSERT INTO public.saved_search_mark (read_to) VALUES (now());
ALTER TABLE public.saved_search_mark ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.saved_search_mark FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.saved_search_mark TO service_role;
CREATE POLICY saved_search_mark_no_client ON public.saved_search_mark FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE FUNCTION public.saved_price_moved()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  IF (NEW.price_mode, NEW.price_currency, NEW.price_period, NEW.price_unit) IS DISTINCT FROM (OLD.price_mode, OLD.price_currency, OLD.price_period, OLD.price_unit)
     OR NEW.price_amount IS NULL OR OLD.price_amount IS NULL THEN
    -- a price said another way is not lower and not higher: its savers start from it
    UPDATE public.saved_listings s SET known_amount = NEW.price_amount, dropped_at = NULL WHERE s.listing_id = NEW.id;
    RETURN NULL;
  END IF;
  UPDATE public.saved_listings s
     SET dropped_at = CASE WHEN NEW.price_amount < coalesce(s.known_amount, OLD.price_amount) THEN now() END,
         known_amount = coalesce(s.known_amount, OLD.price_amount)
   WHERE s.listing_id = NEW.id;
  IF NEW.price_amount < OLD.price_amount THEN
    INSERT INTO public.listing_price_moves AS m (listing_id, was_amount, was_cmp, currency)
    VALUES (NEW.id, OLD.price_amount, public.find_cmp_price(OLD.price_mode, OLD.price_amount, OLD.price_currency), OLD.price_currency)
    -- two drops before the next reading are one drop, from the higher price
    ON CONFLICT (listing_id) DO UPDATE SET
      was_amount = CASE WHEN m.currency = EXCLUDED.currency AND m.moved_at > (SELECT k.read_to FROM public.saved_search_mark k) THEN greatest(m.was_amount, EXCLUDED.was_amount) ELSE EXCLUDED.was_amount END,
      was_cmp = CASE WHEN m.currency = EXCLUDED.currency AND m.moved_at > (SELECT k.read_to FROM public.saved_search_mark k) THEN greatest(m.was_cmp, EXCLUDED.was_cmp) ELSE EXCLUDED.was_cmp END,
      currency = EXCLUDED.currency, moved_at = now();
  END IF;
  RETURN NULL;
END
$fn$;
CREATE TRIGGER saved_price_moved AFTER UPDATE OF price_mode, price_amount, price_currency, price_period, price_unit ON public.listings
  FOR EACH ROW WHEN ((NEW.price_mode, NEW.price_amount, NEW.price_currency, NEW.price_period, NEW.price_unit)
                     IS DISTINCT FROM (OLD.price_mode, OLD.price_amount, OLD.price_currency, OLD.price_period, OLD.price_unit))
  EXECUTE FUNCTION public.saved_price_moved();

-- ------------------------------------------------------------ 4. the saved ads' doors: the limit, the price of the day, the note, one read for a page of hearts
CREATE OR REPLACE FUNCTION public.save_listing(p_public_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid   uuid := auth.uid();
  v_id    uuid;
  v_count bigint;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'save');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  -- The public predicate (listings_public_read): a live ad, or a sold one within its 30 days. Anything else is not there.
  -- INC-786: held against a DELETE until the saved row is written; an ad gone first is not there.
  SELECT l.id INTO v_id FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR KEY SHARE;
  IF v_id IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- The owner does not save his own ad (D201 §5: no Save for the owner), so "Saved by N" counts buyers only.
  IF EXISTS (SELECT 1 FROM public.listings l WHERE l.id = v_id AND l.seller_id = v_uid) THEN
    PERFORM public.door_refuse('ownListing');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.saved_listings s WHERE s.user_id = v_uid AND s.listing_id = v_id) THEN
    -- C5C part 2: a list a person can still read; the number is a row of search_settings
    IF (SELECT count(*) FROM public.saved_listings s WHERE s.user_id = v_uid) >= public.search_number('saved_ads_max') THEN
      PERFORM public.door_refuse('savedLimit', trim_scale(public.search_number('saved_ads_max'))::text);
    END IF;
    -- INC-694 — personal data carries the saver's home country (Knowledge E3), from user_directory.
    -- C5C part 2: with the price of the day, for "price was" and for telling a lower one once.
    INSERT INTO public.saved_listings (user_id, listing_id, home_country_code, price_amount, price_currency, known_amount)
    SELECT v_uid, v_id, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid), l.price_amount, l.price_currency, l.price_amount
      FROM public.listings l WHERE l.id = v_id
    ON CONFLICT DO NOTHING;
  END IF;
  SELECT count(*) INTO v_count FROM public.saved_listings s WHERE s.listing_id = v_id;
  RETURN jsonb_build_object('ok', true, 'saved', true, 'count', v_count);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('save_listing', 'save', SQLERRM);
END $function$;

CREATE OR REPLACE FUNCTION public.my_saved_listings(p_after jsonb DEFAULT NULL::jsonb, p_size integer DEFAULT 20)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx   public.door_ctx;
  v_uid   uuid;
  v_c_at  timestamptz;
  v_c_id  uuid;
  v_cards jsonb := '[]'::jsonb;
  v_rec   record;
  v_n     integer := 0;
  v_next  jsonb := NULL;
  v_last_at timestamptz;
  v_last_id uuid;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_size IS NULL OR p_size < 1 OR p_size > 50 THEN PERFORM public.door_refuse('badSize'); END IF;
  IF p_after IS NOT NULL THEN
    v_c_id := public.json_uuid(p_after, 'i');
    BEGIN
      v_c_at := (p_after->>'a')::timestamptz;
    EXCEPTION WHEN others THEN
      PERFORM public.door_refuse('badValue', 'cursor');
    END;
    IF v_c_at IS NULL OR v_c_id IS NULL THEN PERFORM public.door_refuse('badValue', 'cursor'); END IF;
  END IF;
  FOR v_rec IN
    SELECT s.created_at AS saved_at, s.listing_id, s.price_amount AS saved_amount, s.price_currency AS saved_currency, s.note,
           l.public_id, l.title, l.price_amount, l.price_currency, l.price_mode, l.price_bp,
           l.price_negotiable, l.price_period, l.price_unit, l.price_unit_text,
           l.photos_soon, l.tier, l.category_id, l.location_id, l.published_at,
           public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) AS available,
           CASE WHEN l.status = 'sold' THEN coalesce((SELECT CASE WHEN 'rented' = ANY (c.capabilities) THEN 'rented'
                                               WHEN 'filled' = ANY (c.capabilities) THEN 'filled' END
                                     FROM public.categories c WHERE c.id = l.category_id), 'sold') END AS sold_word,
           l.reserved_at IS NOT NULL AS reserved,
           CASE WHEN l.price_drop_at > now() - interval '14 days' THEN l.price_was END AS price_was,
           loc.name_en AS location_name_en, loc.name_am AS location_name_am,
           f.placement, f.badge,
           (SELECT p.id FROM public.listing_photos p
             WHERE p.listing_id = l.id AND p.exif_stripped AND NOT p.unscreened
             ORDER BY p.display_order
             LIMIT 1) AS cover_photo_id
      FROM public.saved_listings s
      JOIN public.listings l ON l.id = s.listing_id
      LEFT JOIN public.locations loc ON loc.id = l.location_id
      -- P-2 (c) M-3c-a (DEC-352): the ad's all-categories, everywhere feed row carries its look.
      LEFT JOIN public.feed_index f
        ON f.listing_id = l.id AND f.category_key = '00000000-0000-0000-0000-000000000000'::uuid AND f.place_key = '00000000-0000-0000-0000-000000000000'::uuid
     WHERE s.user_id = v_uid
       AND (v_c_at IS NULL OR (s.created_at, s.listing_id) < (v_c_at, v_c_id))
     ORDER BY s.created_at DESC, s.listing_id DESC
     LIMIT p_size + 1
  LOOP
    -- INC-701 — the cursor names the LAST card of this page (the next page reads the rows below it); the extra row
    -- fetched only says that a next page exists.
    IF v_n = p_size THEN
      v_next := jsonb_build_object('a', v_last_at, 'i', v_last_id);
      EXIT;
    END IF;
    v_last_at := v_rec.saved_at;
    v_last_id := v_rec.listing_id;
    -- An ad no longer public travels as a grey card only: its ids (for Remove), when it was saved, and available false —
    -- no title, price, place, mark or photo, so nothing written after it left the public (an edit under review, an ad
    -- removed by staff) reaches a buyer through his list.
    IF NOT v_rec.available THEN
      v_cards := v_cards || jsonb_build_array(jsonb_build_object(
        'id', v_rec.listing_id,
        'publicId', v_rec.public_id,
        'savedAt', v_rec.saved_at,
        'note', v_rec.note,
        'available', false));
      v_n := v_n + 1;
      CONTINUE;
    END IF;
    v_cards := v_cards || jsonb_build_array(jsonb_build_object(
      'id', v_rec.listing_id,
      'publicId', v_rec.public_id,
      'title', v_rec.title,
      'priceAmount', v_rec.price_amount,
      'priceCurrency', v_rec.price_currency,
      'priceMode', v_rec.price_mode,
      'priceBp', v_rec.price_bp,
      'priceNegotiable', v_rec.price_negotiable,
      'pricePeriod', v_rec.price_period,
      'priceUnit', v_rec.price_unit,
      'priceUnitText', v_rec.price_unit_text,
      'photosSoon', v_rec.photos_soon,
      'coverPhotoId', v_rec.cover_photo_id,
      'soldWord', v_rec.sold_word,
      'reserved', v_rec.reserved,
      'priceWas', v_rec.price_was,
      'tier', v_rec.tier,
      -- P-2 (c) M-3c-a (DEC-352): the level's look — its key and the two axes the index row carries (written by
      -- feed_index_refresh from level_perks_for); NULL axes for a level unknown or switched off, or an ad with no such row.
      'level', jsonb_build_object('key', v_rec.tier, 'placement', v_rec.placement, 'badge', v_rec.badge),
      'publishedAt', v_rec.published_at,
      'categoryId', v_rec.category_id,
      'locationId', v_rec.location_id,
      'locationNameEn', v_rec.location_name_en,
      'locationNameAm', v_rec.location_name_am,
      'step', 1,
      'savedAt', v_rec.saved_at,
      -- C5C part 2: the price on the day it was saved (none for an ad saved before it was kept), and the saver's own note
      'savedPrice', CASE WHEN v_rec.saved_amount IS NOT NULL THEN jsonb_build_object('amount', v_rec.saved_amount, 'currency', v_rec.saved_currency) END,
      'note', v_rec.note,
      'available', v_rec.available));
    v_n := v_n + 1;
  END LOOP;
  RETURN jsonb_build_object(
    'cards', v_cards,
    -- P-2 (c) M-3c-a (DEC-351 §8): the dictionary the cards' level keys read — every enabled level row.
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en,
                                                            'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k
                WHERE k.kind = 'level' AND k.enabled),
    'next', v_next);
END $function$;

CREATE FUNCTION public.saved_state(p_public_ids text[])
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('reader');
  IF coalesce(cardinality(p_public_ids), 0) NOT BETWEEN 1 AND 50 THEN PERFORM public.door_refuse('badSize'); END IF;
  -- which of a page's ads the caller has saved: one call for a page of cards, and nobody else's list
  RETURN jsonb_build_object('saved', (SELECT coalesce(jsonb_agg(l.public_id ORDER BY l.public_id), '[]'::jsonb)
                                        FROM public.listings l JOIN public.saved_listings s ON s.listing_id = l.id AND s.user_id = v_ctx.uid
                                       WHERE l.public_id = ANY (p_public_ids)));
END
$door$;

CREATE FUNCTION public.save_listing_note(p_public_id text, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_uid  uuid := auth.uid();
  v_note text := nullif(btrim(regexp_replace(coalesce(p_note, ''), '[[:cntrl:]]+', ' ', 'g')), '');
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'save');
  IF char_length(v_note) > 300 THEN PERFORM public.door_refuse('tooLong', '300'); END IF;
  -- a note stands on the writer's own saved row, public ad or not; an empty one takes it away
  UPDATE public.saved_listings s SET note = v_note
    FROM public.listings l WHERE l.public_id = p_public_id AND s.listing_id = l.id AND s.user_id = v_uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('notSaved'); END IF;
  RETURN jsonb_build_object('ok', true, 'note', v_note);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('save_listing_note', 'save', SQLERRM);
END
$door$;

CREATE FUNCTION public.find_cards(p_public_ids text[])
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $fn$
  -- the cards of the ads a visitor may see among these, in the order given: what a device remembers of what it opened
  WITH seen AS (
    SELECT l.id, min(u.o) AS o
      FROM unnest(p_public_ids) WITH ORDINALITY u(public_id, o)
      JOIN public.listings l ON l.public_id = u.public_id AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     GROUP BY l.id)
  SELECT jsonb_build_object(
    'cards', public.listing_cards(ARRAY(SELECT s.id FROM seen s ORDER BY s.o), array_fill(1, ARRAY[(SELECT count(*)::integer FROM seen)])),
    'levels', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', k.key, 'sort', k.sort, 'name_en', k.name_en, 'name_am', k.name_am, 'is_baseline', k.is_baseline)
                                         ORDER BY k.sort, k.key), '[]'::jsonb)
                 FROM public.listing_packages k WHERE k.kind = 'level' AND k.enabled))
$fn$;

-- ------------------------------------------------------------ a count stops at staff's number (INC-2005; redeclared whole)
CREATE OR REPLACE FUNCTION public.find_count(p_category_id uuid, p_location_id uuid, p_find jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  c_nil     constant uuid := '00000000-0000-0000-0000-000000000000';
  v_cat     uuid;
  v_steps   uuid[];
  v_find    jsonb;
  v_last    integer;
  v_n       integer;
  v_bounded boolean;
  -- INC-2005: a thousand ads were read for a number nobody needs whole; how far a count goes is staff's number
  v_cap     integer;
BEGIN
  PERFORM public.door_context('public');
  v_cap := public.search_number('count_most');
  SELECT s.category_key, s.steps INTO v_cat, v_steps FROM public.find_scope(p_category_id, p_location_id) s;
  v_find := public.find_normalise(p_category_id, p_find);
  IF v_find -> 'here' = 'true'::jsonb THEN
    v_steps := v_steps[1:1];
  END IF;
  v_last := public.find_last_step(v_cat, v_steps, v_find -> 'f');
  SELECT count(*) FILTER (WHERE r.tier_rank >= -100), coalesce(bool_or(r.tier_rank < -100), false)
    INTO v_n, v_bounded
    FROM public.find_ids(v_cat, v_steps[v_last], NULL, v_find -> 'f', 'new', NULL, v_cap) r;
  -- never a guess: past the bounds and short of the cap, the count is unknown
  RETURN jsonb_build_object(
    'count', CASE WHEN v_n >= v_cap THEN v_cap WHEN v_bounded THEN NULL ELSE v_n END,
    'capped', v_n >= v_cap,
    'place', nullif(v_steps[v_last], c_nil));
END $function$;

-- ------------------------------------------------------------ 5. who may call what: a door for a signed-in person, the rest the service's alone
REVOKE ALL ON FUNCTION public.search_number(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_number(text) TO service_role;
REVOKE ALL ON FUNCTION public.saved_price_moved() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_price_moved() TO service_role;
REVOKE ALL ON FUNCTION public.find_cards(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_cards(text[]) TO service_role;
REVOKE ALL ON FUNCTION public.save_listing(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_listing(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.my_saved_listings(jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.my_saved_listings(jsonb,integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_state(text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.saved_state(text[]) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.save_listing_note(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_listing_note(text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.find_count(uuid,uuid,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.find_count(uuid,uuid,jsonb) TO service_role;

-- >>> BEGIN PROOF cursor-s5-d-file-1
DO $proof$
DECLARE
  v_cases text[][] := ARRAY[
    ['public.search_number(text)', 'b11ae558bf2691354f11014b397e762d'],
    ['public.saved_price_moved()', 'ce1f91bce797cb9c7625d7e290a493da'],
    ['public.save_listing(text)', 'f0b95031e98f5b59cedb4d4928b5cffd'],
    ['public.my_saved_listings(jsonb,integer)', 'bcf1e990205936a792a3c97c43441679'],
    ['public.saved_state(text[])', '30b929133a59b4af4df4b854f0a18938'],
    ['public.save_listing_note(text,text)', '0deb9349f477b23155872d90ceeec5a2'],
    ['public.find_cards(text[])', 'c35a99b542aac0d1855cf55b72ee838d'],
    ['public.find_count(uuid,uuid,jsonb)', '4a1b998b824d8724bc99666318256cae']];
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
      RAISE EXCEPTION 'cursor-s5-d file 1 proof: % is not the body this file declares', v_cases[i][1];
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_proc p, unnest(ARRAY['anon', 'authenticated']) AS r(role)
              WHERE p.pronamespace = 'public'::regnamespace AND p.proname = ANY (ARRAY['find_cards', 'find_count', 'saved_price_moved', 'search_number'])
                AND has_function_privilege(r.role, p.oid, 'EXECUTE'))
     OR EXISTS (SELECT 1 FROM unnest(ARRAY['public.save_listing(text)', 'public.my_saved_listings(jsonb,integer)', 'public.saved_state(text[])', 'public.save_listing_note(text,text)']) AS d(sig)
                 WHERE has_function_privilege('anon', d.sig, 'EXECUTE') OR NOT has_function_privilege('authenticated', d.sig, 'EXECUTE')) THEN
    RAISE EXCEPTION 'cursor-s5-d file 1 proof: a browser role may run what is the service''s, or a signed-in person may not run a door';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s5d1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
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

    -- (a) a saved ad keeps the price of the day and its saver's note; the number of saved ads has a limit
    v_got := (public.save_listing(p[1]) ->> 'ok') || ',' || (public.save_listing(p[7]) ->> 'ok') || ',' || (public.save_listing_note(p[7], E'  ask about\nthe shade ') ->> 'note')
      || ',' || (public.save_listing_note(p[2], 'x') -> 'refusals' -> 0 ->> 'reason') || ',' || (public.save_listing_note(p[7], repeat('n', 301)) ->> 'message');
    v_j := public.my_saved_listings(NULL, 10);
    v_got := v_got || ',' || (SELECT string_agg(coalesce(c.value -> 'savedPrice' ->> 'amount', '-') || ':' || coalesce(c.value ->> 'note', '-'), ';' ORDER BY c.value ->> 'title') FROM jsonb_array_elements(v_j -> 'cards') c);
    UPDATE public.search_settings SET value = 2 WHERE key = 'saved_ads_max';
    v_got := v_got || ',' || (public.save_listing(p[2]) ->> 'message') || ',' || (public.save_listing(p[1]) ->> 'ok');
    IF v_got IS DISTINCT FROM 'true,true,ask about the shade,notSaved,tooLong:300,50.00:-;300.00:ask about the shade,savedLimit:2,true' THEN RAISE EXCEPTION 'cursor-s5-d file 1 proof (a): %', v_got; END IF;
    -- (b) one read says which of a page's ads the caller saved, and never another's
    v_got := (SELECT count(*) FROM jsonb_array_elements(public.saved_state(p) -> 'saved'))::text;
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_o, 'role', 'authenticated')::text, true);
    v_got := v_got || ',' || (public.saved_state(p) -> 'saved')::text;
    PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', v_b, 'role', 'authenticated')::text, true);
    IF v_got IS DISTINCT FROM '2,[]' THEN RAISE EXCEPTION 'cursor-s5-d file 1 proof (b): %', v_got; END IF;
    UPDATE public.listings SET status = 'removed' WHERE id = a[2] AND title LIKE v_q || '%';
    -- (c) the cards of what a device remembers: those a visitor may see, in the order asked
    v_got := (SELECT string_agg(array_position(p, c.value ->> 'publicId')::text, ';' ORDER BY c.o) FROM jsonb_array_elements(public.find_cards(ARRAY[p[3], p[2], p[1], 'zzzzzzzzzz']) -> 'cards') WITH ORDINALITY c(value, o));
    IF v_got IS DISTINCT FROM '3;1' THEN RAISE EXCEPTION 'cursor-s5-d file 1 proof (c): %', v_got; END IF;
    -- (d) a lowered price is owed to the saver once, a raised one is not, and a price said another way starts again
    UPDATE public.listings SET price_amount = 80 WHERE id = a[7] AND title LIKE v_q || '%';
    UPDATE public.listings SET price_amount = 90 WHERE id = a[1] AND title LIKE v_q || '%';
    v_got := (SELECT string_agg(array_position(a, d.listing_id)::text || ':' || d.known_amount || ':' || (d.dropped_at IS NOT NULL), ';' ORDER BY array_position(a, d.listing_id)) FROM public.saved_listings d WHERE d.user_id = v_b);
    UPDATE public.listings SET price_mode = 'contact', price_amount = NULL, price_currency = NULL WHERE id = a[7] AND title LIKE v_q || '%';
    v_got := v_got || ',' || (SELECT coalesce(d.known_amount::text, 'none') || ':' || (d.dropped_at IS NOT NULL) FROM public.saved_listings d WHERE d.user_id = v_b AND d.listing_id = a[7])
      || ',' || (SELECT string_agg(array_position(a, m.listing_id)::text || ':' || m.was_amount, ';') FROM public.listing_price_moves m WHERE m.listing_id = ANY (a));
    IF v_got IS DISTINCT FROM '1:50.00:false;7:300.00:true,none:false,7:300.00' THEN
      RAISE EXCEPTION 'cursor-s5-d file 1 proof (d): %', v_got;
    END IF;
    -- (e) a count stops at staff's number and says so; below it, it is exact
    UPDATE public.search_settings SET least = 1, value = 2 WHERE key = 'count_most';
    v_got := (public.find_count(v_cat, v_city, '{}') ->> 'count') || ':' || (public.find_count(v_cat, v_city, '{}') ->> 'capped');
    UPDATE public.search_settings SET value = 900 WHERE key = 'count_most';
    v_j := public.find_count(v_cat, v_city, '{}');
    v_got := v_got || ',' || (v_j ->> 'count') || ':' || (v_j ->> 'capped');
    IF v_got IS DISTINCT FROM '2:true,6:false' THEN RAISE EXCEPTION 'cursor-s5-d file 1 proof (e): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s5-d-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-d-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5d1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5d1-%') THEN
    RAISE EXCEPTION 'cursor-s5-d file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-d-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261228120000') ON CONFLICT DO NOTHING;
