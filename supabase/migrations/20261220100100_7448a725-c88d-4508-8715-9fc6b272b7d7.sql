-- e2e-areas: messages
-- cursor-stage3-x1 ruling 3, file 2 of 2: THE MINUTE'S REPLY-SPEED RUN REFRESHES ONLY THE SELLERS WHOSE FIGURE MAY HAVE MOVED (brief
-- docs/governance/briefs/cursor-stage3-x1.md; ruling 3 point 1 (c); DEC-652). The landed reply_speed_run refreshed every seller each
-- minute through reply_speed_core(now(), NULL): a cost that grows with every message ever stored, and a write of every stored figure each
-- minute. Now one run refreshes only:
--   - the sellers of conversations holding a message delivered after the newest stored figure's time less five minutes, never earlier than
--     the start of the reply_speed_days window (read through messages_delivered_at_idx, the partial index on delivered_at); and
--   - at most 500 sellers whose stored figure is older than one day, oldest first (the window moves on without any message: a figure a day
--     old is re-read, 500 at a time).
-- reply_speed_core is unchanged (its md5 is pinned below). The five minutes, the one day and the 500 are constants of the one function that
-- reads them, reply_speed_due; the cap is its defaulted third parameter so a proof can show the order on three rows.
--   1. seller_tools_reply_at_idx (new): a partial index on seller_tools (reply_at) WHERE reply_at IS NOT NULL, so the newest stored figure
--      and the oldest ones are read without a scan of the table.
--   2. reply_speed_due(timestamptz, uuid[], integer DEFAULT 500) (new, service role only, STABLE): the sellers one run refreshes, as of
--      p_at, optionally scoped to p_only (the run passes NULL; a proof passes its scratch sellers). Never NULL for a valid call.
--   3. reply_speed_run() (redeclared whole, DEC-383; it was LANGUAGE sql, now plpgsql: CREATE OR REPLACE changes the language, the
--      signature and the grants stay): asks reply_speed_due, refreshes exactly those sellers through reply_speed_core, answers the count
--      (a non-negative integer, as src/server/jobs/message-minute.ts reads it); no seller due is no work (0): the core is never called with
--      NULL, which it reads as every seller.
-- K4: the proof's scratch codes (XZ, XTS) are the proof's own, recorded here. Chained after file 1 of this ruling (the mark 20261220120000); its own
-- mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Rule 30: the proof never calls the live whole-table run: it
-- drives reply_speed_due and reply_speed_core scoped to its scratch sellers, through a helper that is the run's own three statements, and
-- pins the live run's body by md5 and by the two calls it must contain.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261220120000') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2: the mark 20261220120000 of file 1 of this ruling is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261220120100') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2: a mark at or past 20261220120100 is already recorded';
  END IF;
  IF to_regprocedure('public.reply_speed_due(timestamptz,uuid[],integer)') IS NOT NULL
     OR to_regclass('public.seller_tools_reply_at_idx') IS NOT NULL
     OR to_regclass('public.seller_tools') IS NULL
     OR to_regclass('public.messages_delivered_at_idx') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2: a name this file creates exists, or the table and index it reads are not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure)
       IS DISTINCT FROM 'f2b4782cd309369cd09e7325e4dc6b47'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.reply_speed_core(timestamptz,uuid[])'::regprocedure)
       IS DISTINCT FROM 'e1a012528ea8859f5a7c5825e50826eb' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2: a live body this file reads or redeclares is not the one it was written from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the index of the stored figures' time
CREATE INDEX seller_tools_reply_at_idx ON public.seller_tools (reply_at) WHERE reply_at IS NOT NULL;

-- ------------------------------------------------------------ 2. reply_speed_due (new)
CREATE FUNCTION public.reply_speed_due(p_at timestamptz, p_only uuid[], p_stale_cap integer DEFAULT 500)
RETURNS uuid[]
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $due$
DECLARE
  v_window timestamptz;
  v_floor  timestamptz;
  v_out    uuid[];
BEGIN
  IF p_at IS NULL OR p_stale_cap IS NULL OR p_stale_cap < 0 THEN
    RETURN NULL;
  END IF;
  v_window := p_at - make_interval(days => public.screening_dial('reply_speed_days')::integer);
  -- the newest stored figure's time less five minutes (a message committed a little after a run read its table still shows up), never
  -- earlier than the start of the window: a message delivered before the window is not in any figure; with no stored figure, the window
  SELECT greatest(coalesce(max(t.reply_at) - interval '5 minutes', v_window), v_window) INTO v_floor
    FROM public.seller_tools t
   WHERE t.reply_at IS NOT NULL AND (p_only IS NULL OR t.user_id = ANY (p_only));
  -- the sellers of the conversations holding a message delivered since (messages_delivered_at_idx), and the oldest stored figures a day
  -- old or more, p_stale_cap of them, oldest first (seller_tools_reply_at_idx); a seller in both is once
  SELECT coalesce(array_agg(x.seller_id), ARRAY[]::uuid[]) INTO v_out
    FROM (
      SELECT c.seller_id
        FROM public.messages m
        JOIN public.conversations c ON c.id = m.conversation_id
       WHERE m.state = 'delivered' AND m.delivered_at > v_floor AND m.delivered_at <= p_at
         AND (p_only IS NULL OR c.seller_id = ANY (p_only))
      UNION
      SELECT s.user_id
        FROM (SELECT t.user_id
                FROM public.seller_tools t
               WHERE t.reply_at IS NOT NULL AND t.reply_at < p_at - interval '1 day' AND (p_only IS NULL OR t.user_id = ANY (p_only))
               ORDER BY t.reply_at, t.user_id
               LIMIT p_stale_cap) s
    ) x;
  RETURN v_out;
END
$due$;
COMMENT ON FUNCTION public.reply_speed_due(timestamptz, uuid[], integer) IS
  'Cursor stage 3 x1 (ruling 3, DEC-652): the sellers whose stored reply speed one minute''s run refreshes as of p_at (scoped to p_only when given, all when NULL): the sellers of conversations holding a message delivered after the newest stored figure''s time less five minutes (never before the start of the reply_speed_days window), plus the p_stale_cap (500) sellers whose figure is older than one day, oldest first. Never NULL for a valid call; NULL for no time or a negative cap. Service role only.';
REVOKE ALL ON FUNCTION public.reply_speed_due(timestamptz, uuid[], integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_due(timestamptz, uuid[], integer) TO service_role;

-- ------------------------------------------------------------ 3. reply_speed_run (whole from 20261219160300, bounded)
CREATE OR REPLACE FUNCTION public.reply_speed_run()
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $run$
DECLARE
  v_at  timestamptz := now();
  v_due uuid[];
BEGIN
  -- the sellers whose stored figure may have moved: those of a conversation with a message delivered since the newest stored figure, and
  -- the oldest figures the window has moved past (reply_speed_due, DEC-652; ruling 3 point 1 (c)); never every seller, however many
  -- messages are stored
  v_due := public.reply_speed_due(v_at, NULL);
  IF v_due IS NULL THEN
    RAISE EXCEPTION 'reply_speed_run: reply_speed_due answered no set';
  END IF;
  -- no seller due is no work: the core is never called with NULL, which it reads as every seller
  IF cardinality(v_due) = 0 THEN
    RETURN 0;
  END IF;
  RETURN public.reply_speed_core(v_at, v_due);
END
$run$;
COMMENT ON FUNCTION public.reply_speed_run() IS
  'Cursor stage 3 x1 (contract 6, ruling 3): the minute run''s refresh of the reply speed of the sellers whose figure may have moved (reply_speed_due at now), through reply_speed_core; answers the count refreshed, 0 when none is due. Service role only.';
REVOKE ALL ON FUNCTION public.reply_speed_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_run() TO service_role;

-- ------------------------------------------------------------ the post-check: the run is the old body but for its named change
DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'aac4c8d48e8c5fd51a8383244e6c408e' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 post: the live body of public.reply_speed_run is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '' || chr(10) || 'DECLARE' || chr(10) || '  v_at  timestamptz := now();' || chr(10) || '  v_due uuid[];' || chr(10) || 'BEGIN' || chr(10) || '  -- the sellers whose stored figure may have moved: those of a conversation with a message delivered since the newest stored figure, and' || chr(10) || '  -- the oldest figures the window has moved past (reply_speed_due, DEC-652; ruling 3 point 1 (c)); never every seller, however many' || chr(10) || '  -- messages are stored' || chr(10) || '  v_due := public.reply_speed_due(v_at, NULL);' || chr(10) || '  IF v_due IS NULL THEN' || chr(10) || '    RAISE EXCEPTION ''reply_speed_run: reply_speed_due answered no set'';' || chr(10) || '  END IF;' || chr(10) || '  -- no seller due is no work: the core is never called with NULL, which it reads as every seller' || chr(10) || '  IF cardinality(v_due) = 0 THEN' || chr(10) || '    RETURN 0;' || chr(10) || '  END IF;' || chr(10) || '  RETURN public.reply_speed_core(v_at, v_due);' || chr(10) || 'END' || chr(10) || '', ''))) <> length('' || chr(10) || 'DECLARE' || chr(10) || '  v_at  timestamptz := now();' || chr(10) || '  v_due uuid[];' || chr(10) || 'BEGIN' || chr(10) || '  -- the sellers whose stored figure may have moved: those of a conversation with a message delivered since the newest stored figure, and' || chr(10) || '  -- the oldest figures the window has moved past (reply_speed_due, DEC-652; ruling 3 point 1 (c)); never every seller, however many' || chr(10) || '  -- messages are stored' || chr(10) || '  v_due := public.reply_speed_due(v_at, NULL);' || chr(10) || '  IF v_due IS NULL THEN' || chr(10) || '    RAISE EXCEPTION ''reply_speed_run: reply_speed_due answered no set'';' || chr(10) || '  END IF;' || chr(10) || '  -- no seller due is no work: the core is never called with NULL, which it reads as every seller' || chr(10) || '  IF cardinality(v_due) = 0 THEN' || chr(10) || '    RETURN 0;' || chr(10) || '  END IF;' || chr(10) || '  RETURN public.reply_speed_core(v_at, v_due);' || chr(10) || 'END' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 post: change 1 of public.reply_speed_run is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '' || chr(10) || 'DECLARE' || chr(10) || '  v_at  timestamptz := now();' || chr(10) || '  v_due uuid[];' || chr(10) || 'BEGIN' || chr(10) || '  -- the sellers whose stored figure may have moved: those of a conversation with a message delivered since the newest stored figure, and' || chr(10) || '  -- the oldest figures the window has moved past (reply_speed_due, DEC-652; ruling 3 point 1 (c)); never every seller, however many' || chr(10) || '  -- messages are stored' || chr(10) || '  v_due := public.reply_speed_due(v_at, NULL);' || chr(10) || '  IF v_due IS NULL THEN' || chr(10) || '    RAISE EXCEPTION ''reply_speed_run: reply_speed_due answered no set'';' || chr(10) || '  END IF;' || chr(10) || '  -- no seller due is no work: the core is never called with NULL, which it reads as every seller' || chr(10) || '  IF cardinality(v_due) = 0 THEN' || chr(10) || '    RETURN 0;' || chr(10) || '  END IF;' || chr(10) || '  RETURN public.reply_speed_core(v_at, v_due);' || chr(10) || 'END' || chr(10) || '', '' || chr(10) || '  SELECT public.reply_speed_core(now(), NULL);' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'f2b4782cd309369cd09e7325e4dc6b47' THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 post: public.reply_speed_run differs from the body it replaces by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the catalog: the new function's, the run's and the core's grants, flags and bodies as declared; both indexes read from pg_index;
--       the live run's body carries the two calls the proof's helper copies.
--   (b) the due set: the stale ones, oldest first and capped; a message delivered before the window is not due and one inside it is.
--   (c) the run (the helper, scoped to the scratch sellers): the stale ones refreshed alone; a run with no message delivered since the last
--       figure changes no row; with one new delivered reply it changes that seller's row alone.
-- >>> BEGIN PROOF cursor-stage3-x1-ruling-3-file-2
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
  v_b      uuid := gen_random_uuid();
  v_sel    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_ads    uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_pubs   text[] := ARRAY[]::text[];
  v_convs  uuid[] := ARRAY[]::uuid[];
  v_first  uuid[] := ARRAY[]::uuid[];
  v_reply  uuid;
  v_days   integer;
  v_t      timestamptz := now();
  v_a1     timestamptz;
  v_ans    jsonb;
  v_due    uuid[];
  v_n      integer;
  v_snap   text;
  v_snap2  text;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_fn     text;
  v_fns    text[] := ARRAY['public.reply_speed_due(timestamptz,uuid[],integer)', 'public.reply_speed_run()',
                           'public.reply_speed_core(timestamptz,uuid[])'];
  v_md5s   text[] := ARRAY['f2b00ddb94ad6ea07bc38671e6ad5277', 'aac4c8d48e8c5fd51a8383244e6c408e', 'e1a012528ea8859f5a7c5825e50826eb'];
  v_vol    text[] := ARRAY['s', 'v', 'v'];
  v_i      integer;
BEGIN
  -- (a) the catalog
  FOR v_i IN 1 .. array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (a): the grants of % differ', v_fn;
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = v_vol[v_i] AND p.proconfig::text LIKE '%search_path=%public%'
              FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (a): the flags of % differ', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;
  IF (SELECT p.prolang FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure) IS DISTINCT FROM
       (SELECT l.oid FROM pg_language l WHERE l.lanname = 'plpgsql')
     OR (SELECT p.prorettype FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure) IS DISTINCT FROM 'integer'::regtype
     OR (SELECT p.prorettype FROM pg_proc p WHERE p.oid = 'public.reply_speed_due(timestamptz,uuid[],integer)'::regprocedure) IS DISTINCT FROM 'uuid[]'::regtype THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (a): the run''s language or a return type differs';
  END IF;
  -- the live run holds the two calls the helper below copies
  IF (SELECT position('public.reply_speed_due(v_at, NULL)' IN p.prosrc) FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure) = 0
     OR (SELECT position('public.reply_speed_core(v_at, v_due)' IN p.prosrc) FROM pg_proc p WHERE p.oid = 'public.reply_speed_run()'::regprocedure) = 0 THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (a): the live run does not ask reply_speed_due and refresh exactly its answer';
  END IF;
  -- the two indexes, read from pg_index (never from a plan's text)
  IF NOT EXISTS (SELECT 1 FROM pg_index i
                  WHERE i.indexrelid = 'public.seller_tools_reply_at_idx'::regclass AND i.indrelid = 'public.seller_tools'::regclass
                    AND i.indisvalid AND i.indnatts = 1 AND i.indpred IS NOT NULL
                    AND (SELECT a.attname FROM pg_attribute a WHERE a.attrelid = i.indrelid AND a.attnum = i.indkey[0]) = 'reply_at')
     OR NOT EXISTS (SELECT 1 FROM pg_index i
                  WHERE i.indexrelid = 'public.messages_delivered_at_idx'::regclass AND i.indrelid = 'public.messages'::regclass
                    AND i.indisvalid AND i.indnatts = 1 AND i.indpred IS NOT NULL
                    AND (SELECT a.attname FROM pg_attribute a WHERE a.attrelid = i.indrelid AND a.attnum = i.indkey[0]) = 'delivered_at') THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (a): an index the due set reads is missing or not as declared';
  END IF;
  v_days := public.screening_dial('reply_speed_days')::integer;

  BEGIN
    v_tag := 'e2e-mig-s3x1r3b-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- the scene: one buyer, four sellers each with an ad, one conversation of the buyer on each ad
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sel || v_b) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person',
           seller_alias = 'Scratch ' || substr(p.user_id::text, 1, 8) || ' ' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_sel[1], v_sel[2], v_sel[3], v_sel[4], v_b)
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    v_lang := public.language_code('base');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig'
      FROM unnest(v_sel || v_b) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.markets SET messaging_open = true WHERE country_code = v_code;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof: the scratch market has no anchor'; END IF;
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
    SELECT v_ads[n], v_sel[n], v_cat, v_city, v_tag || ' ad ' || n, 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur
      FROM generate_series(1, 4) n;
    INSERT INTO public.listing_locations (listing_id, location_id, position) SELECT a, v_city, 1 FROM unnest(v_ads) a;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'messages';
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(v_sel || v_b) u, unnest(ARRAY['message_send', 'conversation_open', 'conversation_mark']) act;

    -- the proof's own helpers (rolled back with the rest)
    -- a message set delivered at a time (the proof's own scene, not the apply door's)
    CREATE FUNCTION pg_temp.s3x1r3b_set(p_msg uuid, p_at timestamptz) RETURNS void LANGUAGE sql AS $st$
      UPDATE public.messages SET state = 'delivered', delivered_at = p_at, judged_at = p_at, created_at = p_at WHERE id = p_msg
    $st$;
    -- the scratch sellers' stored figures as one line each (id, minutes, answered, time)
    CREATE FUNCTION pg_temp.s3x1r3b_snap(p_only uuid[]) RETURNS text LANGUAGE sql AS $sn$
      SELECT coalesce(string_agg(t.user_id::text || ':' || coalesce(t.reply_minutes::text, '-') || ':' || t.reply_count::text || ':' || coalesce(t.reply_at::text, '-'),
                                 ',' ORDER BY t.user_id), 'none')
        FROM public.seller_tools t WHERE t.user_id = ANY (p_only)
    $sn$;
    -- the live run's own three statements (reply_speed_run), as of a given time and scoped to given sellers; the live run is never called
    CREATE FUNCTION pg_temp.s3x1r3b_run(p_at timestamptz, p_only uuid[]) RETURNS integer LANGUAGE plpgsql AS $rn$
    DECLARE v_due uuid[];
    BEGIN
      v_due := public.reply_speed_due(p_at, p_only);
      IF v_due IS NULL THEN
        RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof: reply_speed_due answered no set';
      END IF;
      IF cardinality(v_due) = 0 THEN
        RETURN 0;
      END IF;
      RETURN public.reply_speed_core(p_at, v_due);
    END $rn$;
    REVOKE ALL ON FUNCTION pg_temp.s3x1r3b_set(uuid, timestamptz) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3x1r3b_snap(uuid[]) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.s3x1r3b_run(timestamptz, uuid[]) FROM PUBLIC;

    -- the conversations: the buyer asks each seller one day inside the window (the first three), the fourth before the window; the second
    -- and third sellers answer after 20 and 10 minutes, the first has not answered
    v_a1 := v_t - make_interval(days => v_days - 1);
    FOR v_i IN 1 .. 4 LOOP
      SELECT l.public_id INTO v_got FROM public.listings l WHERE l.id = v_ads[v_i];
      v_pubs := v_pubs || v_got;
      v_ans := public.message_store(v_b, v_pubs[v_i], NULL, gen_random_uuid(), 'hello');
      v_convs := v_convs || (v_ans ->> 'conversation')::uuid;
      v_first := v_first || (v_ans ->> 'message')::uuid;
      PERFORM pg_temp.s3x1r3b_set(v_first[v_i], CASE WHEN v_i = 4 THEN v_t - make_interval(days => v_days + 10) ELSE v_a1 END);
    END LOOP;
    v_ans := public.message_store(v_sel[2], NULL, v_convs[2], gen_random_uuid(), 'hi');
    PERFORM pg_temp.s3x1r3b_set((v_ans ->> 'message')::uuid, v_a1 + interval '20 minutes');
    v_ans := public.message_store(v_sel[3], NULL, v_convs[3], gen_random_uuid(), 'hi');
    PERFORM pg_temp.s3x1r3b_set((v_ans ->> 'message')::uuid, v_a1 + interval '10 minutes');
    -- a later message of the buyer in the second conversation, delivered thirteen hours ago: after the oldest stored figure's time and before
    -- the newest's less five minutes, so only a bound taken from the NEWEST figure leaves it out (it changes no figure: the first message
    -- and the answer stand)
    v_ans := public.message_store(v_b, NULL, v_convs[2], gen_random_uuid(), 'still there?');
    PERFORM pg_temp.s3x1r3b_set((v_ans ->> 'message')::uuid, v_t - interval '13 hours');
    IF array_length(v_convs, 1) <> 4 OR (SELECT count(DISTINCT c) FROM unnest(v_convs) c) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof: the scene''s four conversations are not four';
    END IF;

    -- the stored figures, planted at past times through the core (one scoped call each): the first seller's three days old, the second's
    -- two, the third's twelve hours; the fourth has none
    PERFORM public.reply_speed_core(v_t - interval '3 days', ARRAY[v_sel[1]]);
    PERFORM public.reply_speed_core(v_t - interval '2 days', ARRAY[v_sel[2]]);
    PERFORM public.reply_speed_core(v_t - interval '12 hours', ARRAY[v_sel[3]]);
    IF pg_temp.s3x1r3b_snap(v_sel) IS DISTINCT FROM (
         SELECT string_agg(x.s, ',' ORDER BY x.id) FROM (VALUES
           (v_sel[1], v_sel[1]::text || ':-:0:' || (v_t - interval '3 days')::text),
           (v_sel[2], v_sel[2]::text || ':20:1:' || (v_t - interval '2 days')::text),
           (v_sel[3], v_sel[3]::text || ':10:1:' || (v_t - interval '12 hours')::text)) x(id, s)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof: the planted figures are %', pg_temp.s3x1r3b_snap(v_sel);
    END IF;

    -- (b) the due set: the two figures a day old or more, and nothing delivered since the newest figure less five minutes
    v_due := public.reply_speed_due(v_t, v_sel);
    IF cardinality(v_due) <> 2 OR NOT (v_due @> ARRAY[v_sel[1], v_sel[2]]) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): the due set is % (the first and second sellers expected)', v_due;
    END IF;
    -- the cap, oldest first: one is the oldest figure's seller; none is none
    v_due := public.reply_speed_due(v_t, v_sel, 1);
    IF cardinality(v_due) <> 1 OR v_due[1] IS DISTINCT FROM v_sel[1] THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): a cap of one answered % (the oldest figure''s seller expected)', v_due;
    END IF;
    IF cardinality(public.reply_speed_due(v_t, v_sel, 0)) <> 0 OR public.reply_speed_due(v_t, v_sel, -1) IS NOT NULL OR public.reply_speed_due(NULL, v_sel) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): a zero cap, a negative cap or no time answered wrongly';
    END IF;
    -- the window's start: the fourth seller's only message was delivered before it, no figure is stored: not due; one inside it: due
    v_due := public.reply_speed_due(v_t, ARRAY[v_sel[4]]);
    IF cardinality(v_due) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): a message delivered before the window made its seller due: %', v_due;
    END IF;
    PERFORM pg_temp.s3x1r3b_set(v_first[4], v_t - make_interval(days => v_days - 2));
    v_due := public.reply_speed_due(v_t, ARRAY[v_sel[4]]);
    IF cardinality(v_due) <> 1 OR v_due[1] IS DISTINCT FROM v_sel[4] THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): a message delivered inside the window did not make its seller due: %', v_due;
    END IF;
    -- a figure older than the window: the bound is the window's start, not that figure's time less five minutes. The seller's first message
    -- back before the window, a figure stored at five days before it, and a later message delivered two days before the window: not due
    -- (a cap of none sets the stale part aside)
    PERFORM pg_temp.s3x1r3b_set(v_first[4], v_t - make_interval(days => v_days + 10));
    PERFORM public.reply_speed_core(v_t - make_interval(days => v_days + 5), ARRAY[v_sel[4]]);
    v_ans := public.message_store(v_b, NULL, v_convs[4], gen_random_uuid(), 'anyone there?');
    PERFORM pg_temp.s3x1r3b_set((v_ans ->> 'message')::uuid, v_t - make_interval(days => v_days + 2));
    IF NOT EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id = v_sel[4] AND t.reply_at = v_t - make_interval(days => v_days + 5)) THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): the fourth seller''s old figure was not stored';
    END IF;
    v_due := public.reply_speed_due(v_t, ARRAY[v_sel[4]], 0);
    IF cardinality(v_due) <> 0 THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (b): a message delivered before the window made its seller due through an old figure: %', v_due;
    END IF;

    -- (c) the run, scoped to the first three sellers: the two stale figures refreshed, the third's (twelve hours) untouched
    v_snap := pg_temp.s3x1r3b_snap(ARRAY[v_sel[3]]);
    v_n := pg_temp.s3x1r3b_run(v_t, ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    IF v_n <> 2
       OR NOT EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id = v_sel[1] AND t.reply_at = v_t AND t.reply_count = 0 AND t.reply_minutes IS NULL)
       OR NOT EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id = v_sel[2] AND t.reply_at = v_t AND t.reply_count = 1 AND t.reply_minutes = 20)
       OR pg_temp.s3x1r3b_snap(ARRAY[v_sel[3]]) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (c): the run of the two stale figures refreshed % row(s) or changed the third seller''s', v_n;
    END IF;
    -- a minute later, the newest figure's time (v_t) less five minutes is the bound: a message delivered ten minutes before it is older than
    -- the bound, so nothing is due and no row changes
    v_ans := public.message_store(v_b, NULL, v_convs[2], gen_random_uuid(), 'hello again');
    PERFORM pg_temp.s3x1r3b_set((v_ans ->> 'message')::uuid, v_t - interval '10 minutes');
    v_snap := pg_temp.s3x1r3b_snap(ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    v_due := public.reply_speed_due(v_t + interval '1 minute', ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    v_n := pg_temp.s3x1r3b_run(v_t + interval '1 minute', ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    IF cardinality(v_due) <> 0 OR v_n <> 0 OR pg_temp.s3x1r3b_snap(ARRAY[v_sel[1], v_sel[2], v_sel[3]]) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (c): a run with no message delivered since the last figure was due % and changed % row(s)', v_due, v_n;
    END IF;
    -- a message delivered four and a half minutes before the newest figure is inside the five minutes: the third seller's row alone is
    -- refreshed (its figure the same, its time the run's)
    v_ans := public.message_store(v_b, NULL, v_convs[3], gen_random_uuid(), 'one more thing');
    PERFORM pg_temp.s3x1r3b_set((v_ans ->> 'message')::uuid, v_t - interval '4 minutes 30 seconds');
    v_snap := pg_temp.s3x1r3b_snap(ARRAY[v_sel[1], v_sel[2]]);
    v_due := public.reply_speed_due(v_t + interval '1 minute', ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    v_n := pg_temp.s3x1r3b_run(v_t + interval '1 minute', ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    IF cardinality(v_due) <> 1 OR v_due[1] IS DISTINCT FROM v_sel[3] OR v_n <> 1
       OR NOT EXISTS (SELECT 1 FROM public.seller_tools t
                       WHERE t.user_id = v_sel[3] AND t.reply_at = v_t + interval '1 minute' AND t.reply_count = 1 AND t.reply_minutes = 10)
       OR pg_temp.s3x1r3b_snap(ARRAY[v_sel[1], v_sel[2]]) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (c): a message inside the five minutes made % seller(s) due (% row(s) refreshed)', v_due, v_n;
    END IF;
    -- the first seller answers (one new delivered reply, thirty seconds after the first figure): that seller's row alone changes; the
    -- third seller's message is now older than the bound (the run above stored a newer figure)
    v_ans := public.message_store(v_sel[1], NULL, v_convs[1], gen_random_uuid(), 'hi, still here');
    v_reply := (v_ans ->> 'message')::uuid;
    PERFORM pg_temp.s3x1r3b_set(v_reply, v_t + interval '30 seconds');
    v_snap := pg_temp.s3x1r3b_snap(ARRAY[v_sel[2], v_sel[3]]);
    v_n := pg_temp.s3x1r3b_run(v_t + interval '2 minutes', ARRAY[v_sel[1], v_sel[2], v_sel[3]]);
    IF v_n <> 1
       OR NOT EXISTS (SELECT 1 FROM public.seller_tools t
                       WHERE t.user_id = v_sel[1] AND t.reply_at = v_t + interval '2 minutes' AND t.reply_count = 1
                         AND t.reply_minutes = (v_days - 1) * 1440 + 1)
       OR pg_temp.s3x1r3b_snap(ARRAY[v_sel[2], v_sel[3]]) IS DISTINCT FROM v_snap THEN
      RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof (c): a run with one new delivered reply refreshed % row(s) or changed another seller''s (figure %)', v_n,
        pg_temp.s3x1r3b_snap(ARRAY[v_sel[1]]);
    END IF;

    RAISE EXCEPTION 'cursor-stage3-x1-ruling-3-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x1-ruling-3-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x1r3b-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.seller_tools t WHERE t.user_id IN (v_sel[1], v_sel[2], v_sel[3], v_sel[4], v_b)) THEN
    RAISE EXCEPTION 'cursor-stage3-x1 ruling 3 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x1-ruling-3-file-2

REVOKE ALL ON FUNCTION public.reply_speed_due(timestamptz, uuid[], integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_due(timestamptz, uuid[], integer) TO service_role;
REVOKE ALL ON FUNCTION public.reply_speed_run() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reply_speed_run() TO service_role;
INSERT INTO public.migration_marks (version) VALUES ('20261220120100') ON CONFLICT DO NOTHING;
