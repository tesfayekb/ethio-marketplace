-- e2e-areas: feed, admin
-- Stage 5, lane C5W2, file 4: THE STOP'S CORRECTIONS (ruling 1 on stop 1 of cursor-s5-f).
--   1. search_names_gone reads what stands once: file 1 read every name and word again for each of them, so a changed letter
--      cost the square of their number (1.9 seconds at 1,400 rows, 9.2 at 3,000, on the supervisor's machine).
--      search_rules_changed, which a changed letter fires, compared each word with each other word of its category the same way;
--      it numbers the words that read alike instead, and keeps the oldest of them as before.
--   2. A word the AI could not read is not asked about for ever: search_misses counts its tries, search_miss_record takes
--      `unread` for a word the answer left out or a call the word's text spoiled, and the third such night ends it as `none`.
--      A call that failed for the provider's own reason, a feature switched off and a spent budget are no try.
--      search_miss_claim hands over the untried words first, forty at a time; when none waits, those tried once in eights,
--      and those tried twice one by one, so one word that spoils an answer does not take the others with it.
-- Chained after the mark 20261230120200; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120200') THEN
    RAISE EXCEPTION 'cursor-s5-f file 4: the mark 20261230120200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120300') THEN
    RAISE EXCEPTION 'cursor-s5-f file 4: this file is already applied (mark 20261230120300)';
  END IF;
  IF (SELECT string_agg(md5(replace(p.prosrc, chr(13), '')), ',' ORDER BY p.proname) FROM pg_proc p
       WHERE p.oid IN ('public.search_miss_claim(integer)'::regprocedure, 'public.search_miss_record(jsonb)'::regprocedure, 'public.search_names_gone(jsonb)'::regprocedure, 'public.search_rules_changed()'::regprocedure))
     IS DISTINCT FROM '0de54449a31cba3a2731396645f3e43f,2dc116e4591fc73910840f859151d783,dc4459bba315c7acca0783ee292985a7,b0671072359a951645222bcdcef1ee07' THEN
    RAISE EXCEPTION 'cursor-s5-f file 4: a function this file redeclares is not the one this file expects';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. what went with a letter, read once
CREATE OR REPLACE FUNCTION public.search_names_gone(p_held jsonb) RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $fn$
  SELECT coalesce(jsonb_agg(h.value ORDER BY h.value #>> '{}'), '[]'::jsonb)
    FROM jsonb_each(p_held) h WHERE NOT (SELECT public.search_names_held()) ? h.key
$fn$;
REVOKE ALL ON FUNCTION public.search_names_gone(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_names_gone(jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.search_rules_changed()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- the folds as one pair of strings, and a new version: the catalogue's finder sees another version at its next sweep, is
  -- rebuilt, and queues every ad whose category's words changed with it
  INSERT INTO public.search_fold_map AS m (id, from_chars, to_chars, version)
  SELECT true, coalesce(string_agg(f.from_char, '' ORDER BY f.from_char COLLATE "C"), ''), coalesce(string_agg(f.to_char, '' ORDER BY f.from_char COLLATE "C"), ''), 1
    FROM public.search_folds f
  ON CONFLICT (id) DO UPDATE SET from_chars = excluded.from_chars, to_chars = excluded.to_chars, version = m.version + 1;
  -- the other names are kept as the normaliser reads them, so they follow it; a pair that now reads as an older one goes
  DELETE FROM public.search_aliases a USING (SELECT x.id, row_number() OVER (
      PARTITION BY public.search_norm(x.term), public.search_norm(x.alias) ORDER BY x.created_at, x.id) AS nth FROM public.search_aliases x) b
   WHERE a.id = b.id AND b.nth > 1;
  UPDATE public.search_aliases a SET term_norm = public.search_norm(a.term), alias_norm = public.search_norm(a.alias)
   WHERE (a.term_norm, a.alias_norm) IS DISTINCT FROM (public.search_norm(a.term), public.search_norm(a.alias));
  -- Stage 5 (C5W): so do the categories' everyday words; two that now read alike in one place are one
  DELETE FROM public.category_words a USING (SELECT x.id, row_number() OVER (
      PARTITION BY x.category_id, x.lang, x.market, public.search_norm(x.word) ORDER BY x.created_at, x.id) AS nth FROM public.category_words x) b
   WHERE a.id = b.id AND b.nth > 1;
  UPDATE public.category_words w SET word_norm = public.search_norm(w.word), word_key = public.search_key(w.word)
   WHERE (w.word_norm, w.word_key) IS DISTINCT FROM (public.search_norm(w.word), public.search_key(w.word));
  RETURN NULL;
END $function$;
REVOKE ALL ON FUNCTION public.search_rules_changed() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_rules_changed() TO service_role;

-- ------------------------------------------------------------ 2. a word's three tries
ALTER TABLE public.search_misses ADD COLUMN tries smallint NOT NULL DEFAULT 0 CHECK (tries BETWEEN 0 AND 3);

CREATE OR REPLACE FUNCTION public.search_miss_claim(p_limit integer)
RETURNS TABLE (word text, asks integer)
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_tried smallint;
BEGIN
  -- what one address alone asked for goes after fourteen days; what many asked for and nobody asks for any more, after ninety
  DELETE FROM public.search_misses m WHERE (NOT m.many AND m.last_day < current_date - 14) OR (m.many AND m.state <> 'filed' AND m.last_day < current_date - 90);
  -- a word the site has learned since is no miss
  UPDATE public.search_misses m SET state = 'filed' WHERE m.state = 'waiting' AND EXISTS (SELECT 1 FROM public.category_words w WHERE w.word_norm = m.word_norm);
  -- the untried first, forty at a time; those tried once in eights; those tried twice one by one
  SELECT min(m.tries) INTO v_tried FROM public.search_misses m WHERE m.many AND m.state = 'waiting';
  RETURN QUERY SELECT m.word_norm, m.asks FROM public.search_misses m WHERE m.many AND m.state = 'waiting' AND m.tries = v_tried
                ORDER BY m.asks DESC, m.word_norm
                LIMIT least(greatest(coalesce(p_limit, 0), 0), CASE v_tried WHEN 0 THEN 40 WHEN 1 THEN 8 ELSE 1 END);
END
$fn$;
REVOKE ALL ON FUNCTION public.search_miss_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_miss_claim(integer) TO service_role;

CREATE OR REPLACE FUNCTION public.search_miss_record(p_rows jsonb)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_filed integer;
  v_none  integer;
BEGIN
  IF jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) > 40 THEN
    RAISE EXCEPTION 'search_miss_record: at most forty rows';
  END IF;
  -- only a word the job was handed, a category that takes ads or holds some that do, and a language the site knows;
  -- `unread` is a word the AI gave no answer for: a try, and the third ends it
  WITH said AS (
    SELECT DISTINCT ON (m.word_norm) m.word_norm, c.id AS category_id, g.code AS lang, coalesce(e.value -> 'unread' = 'true'::jsonb, false) AS unread
      FROM jsonb_array_elements(p_rows) e
      JOIN public.search_misses m ON m.word_norm = e.value ->> 'word' AND m.many AND m.state = 'waiting'
      LEFT JOIN public.categories c ON c.slug = e.value ->> 'slug' AND c.is_active
      LEFT JOIN public.languages g ON g.code = e.value ->> 'language'
     ORDER BY m.word_norm),
  put AS (
    INSERT INTO public.category_words (category_id, lang, word, fit, market, note, source)
    SELECT s.category_id, s.lang, s.word_norm, 'main', NULL, NULL, 'ai' FROM said s WHERE NOT s.unread AND s.category_id IS NOT NULL AND s.lang IS NOT NULL
    ON CONFLICT ON CONSTRAINT category_words_one_row DO NOTHING
    RETURNING 1),
  done AS (
    UPDATE public.search_misses m SET tries = CASE WHEN s.unread THEN m.tries + 1 ELSE m.tries END,
      state = CASE WHEN s.unread THEN CASE WHEN m.tries >= 2 THEN 'none' ELSE 'waiting' END
                   WHEN s.category_id IS NOT NULL AND s.lang IS NOT NULL THEN 'filed' ELSE 'none' END
      FROM said s WHERE m.word_norm = s.word_norm RETURNING m.state)
  SELECT (SELECT count(*) FROM put), (SELECT count(*) FROM done d WHERE d.state = 'none') INTO v_filed, v_none;
  IF v_filed > 0 THEN
    PERFORM public.log_audit('search.words.set', 'search_rule', 'category_words', jsonb_build_object('add', v_filed, 'source', 'ai'));
  END IF;
  RETURN jsonb_build_object('filed', v_filed, 'none', v_none);
END
$fn$;
REVOKE ALL ON FUNCTION public.search_miss_record(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_miss_record(jsonb) TO service_role;

-- >>> BEGIN PROOF cursor-s5-f-file-4
-- (a) the grants; (b) what went is named, and what stands is not; of the words and the names a letter makes one, the oldest
-- stays, and the same word under another category stays with it; (c) three unread nights end a word, the untried go first, and
-- an answer after a try files the word
DO $proof$
DECLARE
  v_fn    text;
  v_role  text;
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_w     text;
  v_cat   uuid;
  v_kept  uuid;
  v_gone  uuid;
  v_held  jsonb;
  v_cat2  uuid;
  v_l1    text := chr(11568);
  v_l2    text := chr(11569);
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.search_names_gone(jsonb)', 'public.search_rules_changed()', 'public.search_miss_claim(integer)', 'public.search_miss_record(jsonb)'] LOOP
    FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      IF has_function_privilege(v_role, v_fn::regprocedure, 'EXECUTE') THEN
        RAISE EXCEPTION 'cursor-s5-f file 4 proof (a): % reaches %', v_role, v_fn;
      END IF;
    END LOOP;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_w := translate(substr(v_hex, 11, 12), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);

    -- (b)
    INSERT INTO public.category_words (category_id, lang, word, fit, source) VALUES (v_cat, 'en', v_w || 'kept', 'main', 'curator') RETURNING id INTO v_kept;
    INSERT INTO public.category_words (category_id, lang, word, fit, source) VALUES (v_cat, 'en', v_w || 'gone', 'main', 'curator') RETURNING id INTO v_gone;
    v_held := public.search_names_held();
    DELETE FROM public.category_words w WHERE w.id = v_gone;
    v_got := (v_held ?& ARRAY[v_kept::text, v_gone::text])::text || (public.search_names_gone(v_held))::text;
    IF v_got IS DISTINCT FROM 'true["en: ' || v_w || 'gone"]' THEN RAISE EXCEPTION 'cursor-s5-f file 4 proof (b): %', v_got; END IF;

    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' second', v_tag || '-2', true, true, true, 9999) RETURNING id INTO v_cat2;
    INSERT INTO public.category_words (category_id, lang, word, fit, source, note, created_at)
    SELECT x.cat, 'en', v_w || x.l, 'main', 'curator', x.n, now() - x.b
      FROM (VALUES (v_cat, v_l1, 'older', interval '1 minute'), (v_cat, v_l2, 'newer', interval '0'), (v_cat2, v_l2, 'elsewhere', interval '0')) x(cat, l, n, b);
    INSERT INTO public.search_aliases (term, alias, term_norm, alias_norm, created_at)
    SELECT v_w || 'a', v_w || x.l, public.search_norm(v_w || 'a'), public.search_norm(v_w || x.l), now() - x.b FROM (VALUES (v_l1, interval '1 minute'), (v_l2, interval '0')) x(l, b);
    INSERT INTO public.search_folds (from_char, to_char, script) VALUES (v_l1, v_l2, 'scratch');
    v_got := (SELECT string_agg(w.note || (w.word_norm = v_w || v_l2)::text, '+' ORDER BY w.note) FROM public.category_words w WHERE w.category_id IN (v_cat, v_cat2) AND w.note IS NOT NULL)
             || ',' || (SELECT string_agg((a.alias = v_w || v_l1)::text, '+') FROM public.search_aliases a WHERE a.term = v_w || 'a');
    IF v_got IS DISTINCT FROM 'elsewheretrue+oldertrue,true' THEN RAISE EXCEPTION 'cursor-s5-f file 4 proof (b), a letter: %', v_got; END IF;

    -- (c) a real word that waits is set aside inside this block, so the count of untried words is the proof's own
    UPDATE public.search_misses m SET state = 'none' WHERE m.state = 'waiting';
    PERFORM public.search_miss_note(ARRAY[v_w || 'a', v_w || 'b'], 'one');
    PERFORM public.search_miss_note(ARRAY[v_w || 'a', v_w || 'b'], 'two');
    -- each step is a statement of its own: a statement sees nothing of what a function it calls has written
    v_got := (SELECT string_agg(right(x.word, 1), '' ORDER BY x.word) FROM public.search_miss_claim(40) x);
    v_got := v_got || (public.search_miss_record(jsonb_build_array(jsonb_build_object('word', v_w || 'a', 'unread', true), jsonb_build_object('word', v_w || 'b', 'unread', true))))::text;
    PERFORM public.search_miss_note(ARRAY[v_w || 'c'], 'one');
    PERFORM public.search_miss_note(ARRAY[v_w || 'c'], 'two');
    v_got := v_got || (SELECT string_agg(right(x.word, 1), '' ORDER BY x.word) FROM public.search_miss_claim(40) x);
    PERFORM public.search_miss_record(jsonb_build_array(jsonb_build_object('word', v_w || 'c', 'slug', NULL, 'language', 'en')));
    v_got := v_got || (SELECT string_agg(right(x.word, 1), '' ORDER BY x.word) FROM public.search_miss_claim(40) x);
    v_got := v_got || (public.search_miss_record(jsonb_build_array(jsonb_build_object('word', v_w || 'a', 'unread', true), jsonb_build_object('word', v_w || 'b', 'unread', true))))::text;
    v_got := v_got || (SELECT string_agg(right(x.word, 1), '' ORDER BY x.word) FROM public.search_miss_claim(40) x);
    v_got := v_got || (public.search_miss_record(jsonb_build_array(jsonb_build_object('word', v_w || 'a', 'unread', true), jsonb_build_object('word', v_w || 'b', 'slug', v_tag, 'language', 'en'))))::text;
    v_got := v_got || (SELECT string_agg(m.state || m.tries, '+' ORDER BY m.word_norm) FROM public.search_misses m WHERE m.word_norm LIKE v_w || '%');
    v_got := v_got || ',' || (SELECT count(*) FROM public.search_miss_claim(40));
    IF v_got IS DISTINCT FROM 'ab{"none": 0, "filed": 0}cab{"none": 0, "filed": 0}a{"none": 1, "filed": 1}none3+filed2+none0,0' THEN
      RAISE EXCEPTION 'cursor-s5-f file 4 proof (c): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-f-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-f-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5f4-%') OR EXISTS (SELECT 1 FROM public.search_misses m WHERE m.word_norm LIKE v_w || '%')
     OR EXISTS (SELECT 1 FROM public.search_folds WHERE from_char IN (v_l1, v_l2)) THEN
    RAISE EXCEPTION 'cursor-s5-f file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-f-file-4

INSERT INTO public.migration_marks (version) VALUES ('20261230120300') ON CONFLICT DO NOTHING;
