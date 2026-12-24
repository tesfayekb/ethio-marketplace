-- e2e-areas: messages, posting, my-listings, admin-listings
-- cursor-stage3-x2 file 2 (docs/governance/briefs/cursor-stage3-x2.md):
--   contracts 2 and 3, THE PREFERRED CONTACT AND THE AD PAGE'S DOORS (DEC-722, INC-1714, INC-1715): contact_pref takes
--   preferred; the ad's document, the two reveals and the ad's public read answer it; the two question doors take the ad's
--   public id; listing_messaging answers the seller's away end; a Posting strike names the ad's internal id.
-- Chained after the mark 20261224030000; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224030000') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the mark 20261224030000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224030100') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: a mark at or past 20261224030100 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_contact_refusals(jsonb)'::regprocedure)
     IS DISTINCT FROM 'd8b57864116db16570058346b4a9e04e' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live listing_contact_refusals is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.reveal_listing_contact(text)'::regprocedure)
     IS DISTINCT FROM '562d5df43bf105c23ce55777068453a7' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live reveal_listing_contact is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_reveal_listing_contact(uuid,text)'::regprocedure)
     IS DISTINCT FROM '61aaa18012b7b36eda9b3b000af60946' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live admin_reveal_listing_contact is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.public_listing(text,text)'::regprocedure)
     IS DISTINCT FROM '015d43ef4b389201fe07083c04f5330f' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live public_listing is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_question_ask(uuid,text)'::regprocedure)
     IS DISTINCT FROM 'd2df44d5c741b682d8b20a45c47d9874' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live listing_question_ask is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_questions(uuid,timestamptz,uuid,integer)'::regprocedure)
     IS DISTINCT FROM '7d128d9678499c6f0711c0853753ee4e' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live listing_questions is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.standing_state(uuid,timestamptz)'::regprocedure)
     IS DISTINCT FROM '4b5767890e77ef8e7e98e7477852f5bd' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live standing_state is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_messaging(text)'::regprocedure)
     IS DISTINCT FROM 'e933e32720396e2819662fd7c3f1708d' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live listing_messaging is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ contract 2: the preferred contact
CREATE FUNCTION public.listing_preferred_contact(p_pref jsonb)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $preferred$
  -- the channel the seller put first; absent, or a channel buyers are not shown, reads as messages
  SELECT CASE WHEN p_pref ->> 'preferred' IN ('phone', 'phone2', 'telegram', 'whatsapp')
               AND coalesce(p_pref -> (p_pref ->> 'preferred') ->> 'show', 'false') = 'true'
              THEN p_pref ->> 'preferred' ELSE 'messages' END
$preferred$;
REVOKE ALL ON FUNCTION public.listing_preferred_contact(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_preferred_contact(jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.listing_contact_refusals(p_pref jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_ref  jsonb := '[]'::jsonb;
  v_key  text;
  v_obj  jsonb;
  v_val  text;
  v_ok   boolean;
BEGIN
  IF p_pref IS NULL OR jsonb_typeof(p_pref) <> 'object' THEN
    RETURN jsonb_build_array(jsonb_build_object('field','contact_pref','reason','badShape'));
  END IF;
  IF p_pref->'messages' <> 'true'::jsonb THEN
    v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.messages','reason','messagesRequired'));
  END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_pref) k LOOP
    IF v_key NOT IN ('messages','phone','phone2','telegram','whatsapp','preferred') THEN
      v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.'||v_key,'reason','unknownKey'));
    END IF;
  END LOOP;
  FOREACH v_key IN ARRAY ARRAY['phone','phone2','telegram','whatsapp'] LOOP
    CONTINUE WHEN NOT (p_pref ? v_key);
    v_obj := p_pref -> v_key;
    IF jsonb_typeof(v_obj) <> 'object'
       OR jsonb_typeof(v_obj->'show') <> 'boolean'
       OR EXISTS (SELECT 1 FROM jsonb_object_keys(v_obj) k WHERE k NOT IN ('show','value')) THEN
      v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.'||v_key,'reason','badShape'));
      CONTINUE;
    END IF;
    v_val := NULLIF(btrim(coalesce(v_obj->>'value','')), '');
    IF v_val IS NULL THEN
      IF (v_obj->>'show')::boolean THEN
        v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.'||v_key,'reason','showNeedsValue'));
      END IF;
      CONTINUE;
    END IF;
    v_ok := CASE v_key
      WHEN 'telegram' THEN regexp_replace(v_val, '^@', '') ~ '^[A-Za-z0-9_]{5,32}$'
      ELSE v_val ~ '^\+[0-9]{7,15}$'
    END;
    IF NOT v_ok THEN
      v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.'||v_key,'reason','badHandle','detail',v_val));
    END IF;
  END LOOP;
  -- DEC-722: the preferred contact is messages or a channel the same choice shows to buyers
  IF p_pref ? 'preferred' THEN
    IF jsonb_typeof(p_pref->'preferred') <> 'string' OR p_pref->>'preferred' NOT IN ('messages','phone','phone2','telegram','whatsapp') THEN
      v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.preferred','reason','badShape'));
    ELSIF p_pref->>'preferred' <> 'messages'
       AND coalesce(p_pref->(p_pref->>'preferred')->>'show', 'false') <> 'true' THEN
      v_ref := v_ref || jsonb_build_array(jsonb_build_object('field','contact_pref.preferred','reason','preferredNotShown'));
    END IF;
  END IF;
  RETURN v_ref;
END $$;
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
  v_preferred text;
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

  -- the ladder (DEC-663, DEC-710): while the VIEWER carries a live strike on the messaging track, no contact detail is shown; a
  -- posting strike does not close it, and the seller's standing is not read by this door at all
  IF v_row.seller_id <> v_uid
     AND (public.standing_state(v_uid) #>> '{messaging,strikes}')::integer > 0 THEN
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

  -- DEC-722: an object keeps no order, so the order is a list beside it: the preferred channel first, then as the form lists them
  v_preferred := public.listing_preferred_contact(v_row.contact_pref);
  RETURN jsonb_build_object('ok', true, 'channels', v_channels, 'preferred', v_preferred,
                            'order', (SELECT coalesce(jsonb_agg(k.key ORDER BY (k.key = v_preferred) DESC,
                                                                  array_position(ARRAY['phone', 'phone2', 'telegram', 'whatsapp'], k.key)), '[]'::jsonb)
                                        FROM jsonb_object_keys(v_channels) k(key)));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('reveal_listing_contact', 'contact_reveal', SQLERRM);
END $function$;
CREATE OR REPLACE FUNCTION public.admin_reveal_listing_contact(p_listing_id uuid, p_channel text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid   uuid := auth.uid();
  v_row   public.listings%ROWTYPE;
  v_entry jsonb;
  v_value text;
BEGIN
  -- D129, DEC-400 — the reveal is its own permission and asks no second factor; its dial is review_reveal.
  PERFORM public.door_context('staff', 'listings', 'reveal', 'review_reveal', NULL, 'global');
  IF p_channel IS NULL OR p_channel NOT IN ('phone', 'phone2', 'whatsapp') THEN
    PERFORM public.door_refuse('badValue', 'channel');
  END IF;

  SELECT * INTO v_row FROM public.listings l WHERE l.id = p_listing_id;
  IF NOT FOUND OR v_row.status <> 'screening' THEN
    PERFORM public.door_refuse('listingNotFound');
  END IF;

  v_entry := coalesce(v_row.contact_pref, '{}'::jsonb) -> p_channel;
  v_value := btrim(coalesce(v_entry->>'value', ''));
  IF coalesce((v_entry->>'show')::boolean, false) IS NOT TRUE OR v_value = '' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'notShown');
  END IF;

  INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (v_uid, 'listing.contact_revealed', 'listing', p_listing_id::text,
            jsonb_build_object('channel', p_channel));

  RETURN jsonb_build_object('ok', true, 'channel', p_channel, 'value', v_value,
                            'preferred', public.listing_preferred_contact(v_row.contact_pref));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_reveal_listing_contact', 'review_reveal', SQLERRM);
END $$;
-- the ad's public document (over rule 30's 10 KB): one line, by computed insertion guarded by md5
DO $ins$
DECLARE
  v_src text; v_new text; v_args text; v_result text; v_secdef boolean; v_volatile "char"; v_config text[];
  v_f1a text := '    ''contact_channels'', v_channels,' || chr(10) || '';
  v_f1b text := '    ''contact_channels'', v_channels,' || chr(10) || '    ''preferred'', public.listing_preferred_contact(l.contact_pref),' || chr(10) || '';
BEGIN
  SELECT replace(p.prosrc, chr(13), ''), pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile, p.proconfig
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config
    FROM pg_proc p WHERE p.oid = 'public.public_listing_json(public.listings, uuid)'::regprocedure;
  IF md5(replace(v_src, chr(13), '')) <> '26f176eb3ebc0c711ee4f868656a3f42' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live public_listing_json is not the body this file changes (%)', md5(replace(v_src, chr(13), ''));
  END IF;
  IF (length(v_src) - length(replace(v_src, v_f1a, ''))) / length(v_f1a) <> 1 THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the fragment is not unique in public_listing_json';
  END IF;
  v_new := replace(v_src, v_f1a, v_f1b);
  IF md5(replace(v_new, chr(13), '')) <> 'cf7957364e12d1c7eb74c6911f913ccc' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the new body of public_listing_json differs (%)', md5(replace(v_new, chr(13), ''));
  END IF;
  IF v_config IS DISTINCT FROM ARRAY['search_path=public'] OR NOT v_secdef OR v_volatile <> 's' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2: the live header of public_listing_json differs (% % %)', v_secdef, v_volatile, v_config;
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.%I(%s) RETURNS %s LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $s3x2$%s$s3x2$',
    'public_listing_json', v_args, v_result, v_new);
END
$ins$;
REVOKE ALL ON FUNCTION public.public_listing_json(public.listings, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.public_listing_json(public.listings, uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.public_listing(p_public_id text, p_language text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_row  public.listings%ROWTYPE;
BEGIN
  -- A signed-in caller is counted here; an anonymous caller is counted by the route, by hashed address.
  PERFORM public.door_context('public', NULL, NULL, 'listing_read');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    RETURN NULL;
  END IF;
  -- listings_public_read (20261015023155), restated: live, or sold within 30 days. Anything else is "not there".
  SELECT * INTO v_row FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()));
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  -- DEC-722: whether the ad's market has messages on, read at the request (no document of this door is held anywhere)
  RETURN public.public_listing_json(v_row, auth.uid())
         || jsonb_build_object('messaging', public.market_feature_on(public.listing_place_country(v_row.id), 'messages'))
         || jsonb_build_object('translation', public.public_listing_translation(v_row, lower(p_language),
              CASE WHEN p_language IS NULL THEN false
                   ELSE coalesce((SELECT f.enabled FROM public.ai_features f WHERE f.feature = 'ad_translation'), false) END));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('public_listing', 'listing_read', SQLERRM);
END $function$;

-- ------------------------------------------------------------ contract 3: the ad page's doors take the public id
DROP FUNCTION public.listing_question_ask(uuid, text);
CREATE FUNCTION public.listing_question_ask(p_listing text, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_ad      public.listings%ROWTYPE;
  v_country character(2);
  v_id      uuid;
  v_listing uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_listing IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  -- cursor-stage3-x2 (INC-1714): the ad by its public id, as listing_messaging takes it; an id of no ad is an ad that is not there
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  IF v_listing IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- the one gate of person-to-person text, first: the messages pause, the account, the acceptance, the ladder, a block with the seller
  v_gate := public.message_gate(v_ctx.uid, v_listing, NULL);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, v_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  -- held against a delete until the question and its job are written
  SELECT l.* INTO v_ad FROM public.listings l WHERE l.id = v_listing FOR KEY SHARE;
  IF NOT FOUND OR v_ad.status NOT IN ('active', 'reduced') THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_ad.seller_id = v_ctx.uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  v_country := public.listing_place_country(v_ad.id);
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code)
  VALUES (v_ad.id, v_ctx.uid, v_text, v_country)
  RETURNING id INTO v_id;
  PERFORM public.screening_enqueue('question', v_id);
  RETURN jsonb_build_object('ok', true, 'question', v_id, 'state', 'pending');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_ask', 'message_send', SQLERRM);
END
$door$;
DROP FUNCTION public.listing_questions(uuid, timestamptz, uuid, integer);
CREATE FUNCTION public.listing_questions(p_listing text, p_before timestamptz, p_before_id uuid, p_limit integer)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_out     jsonb;
  v_listing uuid;
BEGIN
  IF p_listing IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN PERFORM public.door_refuse('badValue'); END IF;
  -- a further page starts after the last row's pair, its time and its id: both are given, or neither
  IF (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  -- the pairs are the ad's content: shown only while the ad is live (DEC-690); the ad by its public id (INC-1714)
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing AND l.status IN ('active', 'reduced');
  END IF;
  IF v_listing IS NULL THEN
    RETURN NULL;
  END IF;
  WITH page AS (
    SELECT q.id, q.body, q.answer, q.published_at,
           row_number() OVER (ORDER BY q.published_at DESC, q.id DESC) AS rn
      FROM public.listing_questions q
     WHERE q.listing_id = v_listing AND q.published_at IS NOT NULL
       AND (p_before IS NULL OR q.published_at < p_before OR (q.published_at = p_before AND q.id < p_before_id))
     ORDER BY q.published_at DESC, q.id DESC
     LIMIT p_limit + 1
  )
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'question', g.id, 'text', g.body, 'answer', g.answer, 'published_at', g.published_at)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out
    FROM page g;
  RETURN v_out;
END
$door$;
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
  RETURN v_out || jsonb_build_object('strikes', v_total, 'frozen', public.message_frozen(p_person), 'list', v_list);
END
$state$;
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
  v_away   timestamptz;
BEGIN
  v_ctx := public.door_context('public');
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id, l.seller_id, l.status INTO v_id, v_seller, v_status FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  -- open: the ad takes a first message (message_store's rule for a new conversation) and its market has messaging on (message_gate's);
  -- an ad that is not there and one a visitor may not see answer alike
  IF v_status IN ('active', 'reduced') THEN
    v_open := public.market_feature_on(public.listing_place_country(v_id), 'messages');
    -- contract 3: the seller's away end, while the seller is away and the ad is live
    SELECT t.away_until INTO v_away FROM public.seller_tools t WHERE t.user_id = v_seller AND t.away_until > now();
  END IF;
  IF v_ctx.uid IS NULL THEN
    RETURN jsonb_build_object('open', v_open, 'away_until', v_away);
  END IF;
  RETURN jsonb_build_object('open', v_open, 'away_until', v_away, 'own', coalesce(v_seller = v_ctx.uid, false),
                            'conversation', (SELECT c.id FROM public.conversations c WHERE c.listing_id = v_id AND c.buyer_id = v_ctx.uid));
END
$door$;

-- ------------------------------------------------------------ the grants
REVOKE ALL ON FUNCTION public.listing_contact_refusals(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.listing_contact_refusals(jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.reveal_listing_contact(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reveal_listing_contact(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_reveal_listing_contact(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reveal_listing_contact(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.public_listing(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_listing(text, text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_question_ask(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_ask(text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_questions(text, timestamptz, uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_questions(text, timestamptz, uuid, integer) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.standing_state(uuid, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_state(uuid, timestamptz) TO service_role;
REVOKE ALL ON FUNCTION public.listing_messaging(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.listing_messaging(text) TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x2-file-2
-- (a) the catalog; (b) preferred absent, good and refused; (c) the ad's document, the reveal's order and the staff's reveal;
-- (d) the question doors by public id; (e) the away end; (f) a Posting strike's ad
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_lang   text;
  v_ans    jsonb;
  v_got    text;
  v_fn     text;
  v_pref   jsonb := '{"messages": true, "phone": {"show": true, "value": "+10000000001"}, "telegram": {"show": true, "value": "e2e_mig_t"}, "whatsapp": {"show": false, "value": "+10000000002"}, "preferred": "telegram"}';
  v_state  text;
  v_msg    text;
BEGIN
  -- (a)
  IF to_regprocedure('public.listing_question_ask(uuid,text)') IS NOT NULL OR to_regprocedure('public.listing_questions(uuid,timestamptz,uuid,integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (a): a question door still takes the internal id';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.listing_question_ask(text,text)', 'public.listing_questions(text,timestamptz,uuid,integer)', 'public.listing_messaging(text)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM (v_fn <> 'public.listing_question_ask(text,text)')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (a): the grants of % differ', v_fn;
    END IF;
  END LOOP;
  -- (b) the judge of the choice, and the one reading of it
  v_got := jsonb_array_length(public.listing_contact_refusals(v_pref - 'preferred'))::text || ' ' || jsonb_array_length(public.listing_contact_refusals(v_pref))::text
        || ' ' || jsonb_array_length(public.listing_contact_refusals(v_pref || '{"preferred": "messages"}'))::text
        || ' ' || (public.listing_contact_refusals(v_pref || '{"preferred": "whatsapp"}') #>> '{0,reason}')
        || ' ' || (public.listing_contact_refusals(v_pref || '{"preferred": "phone2"}') #>> '{0,reason}')
        || ' ' || (public.listing_contact_refusals(v_pref || '{"preferred": "email"}') #>> '{0,reason}')
        || ' ' || (public.listing_contact_refusals(v_pref || '{"preferred": 1}') #>> '{0,field}');
  IF v_got IS DISTINCT FROM '0 0 0 preferredNotShown preferredNotShown badShape contact_pref.preferred' THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (b): the contact judge answered %', v_got;
  END IF;
  v_got := public.listing_preferred_contact(NULL) || ' ' || public.listing_preferred_contact('{"messages": true}') || ' ' || public.listing_preferred_contact(v_pref)
        || ' ' || public.listing_preferred_contact(v_pref || '{"preferred": "whatsapp"}');
  IF v_got IS DISTINCT FROM 'messages messages telegram messages' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (b): the preferred contact read as %', v_got; END IF;

  BEGIN
    v_tag := 'e2e-mig-s3x2f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM unnest(ARRAY[v_a, v_b]) u JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature = 'messages';
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, contact_pref,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_b, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', v_pref, now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['message_send', 'contact_reveal', 'listing_read']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch IN ('messages', 'reveals') AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- (c)
    v_ans := public.public_listing(v_pub);
    v_got := (v_ans ->> 'preferred') || ' ' || (v_ans ->> 'messaging');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.reveal_listing_contact(v_pub);
    v_got := v_got || ' ' || (v_ans ->> 'preferred') || ' ' || (v_ans ->> 'order') || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans -> 'channels') k);
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.listings SET contact_pref = v_pref - 'preferred' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    UPDATE public.market_features SET state = 'off' WHERE country_code = v_code AND feature = 'messages';
  END;
  BEGIN
    v_ans := public.public_listing(v_pub);
    v_got := v_got || ' ' || (v_ans ->> 'preferred') || ' ' || (v_ans ->> 'messaging');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.reveal_listing_contact(v_pub);
    v_got := v_got || ' ' || (v_ans ->> 'preferred') || ' ' || (v_ans ->> 'order');
    IF v_got IS DISTINCT FROM 'telegram true telegram ["telegram", "phone"] phone,telegram messages false messages ["phone", "telegram"]' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (c): the ad and the reveal answered %', v_got;
    END IF;
    -- (d) by the public id; an id of no ad, a bad form, the internal id as text, NULL
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature = 'messages';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_ans := public.listing_question_ask(v_pub, 'does it come with a charger?');
    v_got := (v_ans ->> 'state') || ' ' || (public.listing_question_ask('2222222222', 'a question') ->> 'message')
          || ' ' || (public.listing_question_ask(v_ad::text, 'a question') ->> 'message') || ' ' || (public.listing_question_ask(NULL, 'a question') ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.listing_questions SET state = 'passed', answer = 'yes', answer_state = 'passed', answer_public = true, answered_at = now(), published_at = now() WHERE listing_id = v_ad;
  END;
  BEGIN
    v_got := v_got || ' ' || (public.listing_questions(v_pub, NULL, NULL, 10) #>> '{rows,0,answer}') || ' ' || coalesce(public.listing_questions(v_ad::text, NULL, NULL, 10)::text, 'none')
          || ' ' || coalesce(public.listing_questions('2222222222', NULL, NULL, 10)::text, 'none');
    IF v_got IS DISTINCT FROM 'pending listingNotAvailable listingNotAvailable badValue yes none none' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (d): the question doors answered %', v_got;
    END IF;
    -- (e) not away, away, away on an ad that is not live
    v_got := jsonb_typeof(public.listing_messaging(v_pub) -> 'away_until');
    INSERT INTO public.seller_tools (user_id, away_until, away_text) VALUES (v_b, now() + interval '3 days', 'away')
    ON CONFLICT (user_id) DO UPDATE SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text;
  END;
  BEGIN
    v_got := v_got || ' ' || ((public.listing_messaging(v_pub) ->> 'away_until')::timestamptz > now() + interval '2 days')::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || ((public.listing_messaging(v_pub) ->> 'away_until')::timestamptz > now() + interval '2 days')::text;
    UPDATE public.listings SET status = 'paused' WHERE id = v_ad AND title LIKE 'e2e-mig-%';
    v_got := v_got || ' ' || jsonb_typeof(public.listing_messaging(v_pub) -> 'away_until');
    IF v_got IS DISTINCT FROM 'null true true null' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (e): the away end answered %', v_got; END IF;
    -- (f) a Posting strike names the ad's internal id
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.standing_apply(v_b, 'posting', 'listing', v_ad, 'e2e_mig_code');
  END;
  BEGIN
    IF public.standing_state(v_b) #>> '{list,0,listing}' IS DISTINCT FROM v_ad::text THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof (f): the Posting strike answers %', public.standing_state(v_b);
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-2
INSERT INTO public.migration_marks (version) VALUES ('20261224030100') ON CONFLICT DO NOTHING;
