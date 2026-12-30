-- e2e-areas: feed, admin
-- Stage 5, lane C5W2, file 2 of 3: THE WORDS A SEARCH FINDS NOTHING BY (DEC-861; brief docs/governance/briefs/cursor-s5-f.md, contract 4).
--   No AI is asked while a person searches. A word nothing holds is counted: its letters, how often and on which days. Never who
--   asked: beside the count stands one salted mark of the first address, to know a second one from it, and it goes the moment a
--   second one comes. A word from one address alone is kept fourteen days, read by nobody.
--   1. search_misses, and its writer search_miss_note, called by the search's route.
--   2. The nightly job search-words (its core src/server/jobs/search-words.ts): search_miss_claim hands it at most forty words two
--      addresses asked for; the AI says which category each means, or none; search_miss_record files a word as an everyday word
--      of that category (source `ai`), which staff see and remove on Admin, Catalog, Search. A word is asked about once.
--   3. The feature search_words, off, with its own day's budget.
-- Chained after the mark 20261230120000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120000') THEN
    RAISE EXCEPTION 'cursor-s5-f file 2: the mark 20261230120000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120100') THEN
    RAISE EXCEPTION 'cursor-s5-f file 2: this file is already applied (mark 20261230120100)';
  END IF;
  IF to_regclass('public.search_misses') IS NOT NULL OR EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'search-words')
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'search-words') THEN
    RAISE EXCEPTION 'cursor-s5-f file 2: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the words and their writer
CREATE TABLE public.search_misses (
  word_norm  text PRIMARY KEY CHECK (char_length(word_norm) BETWEEN 3 AND 30),
  asks       integer NOT NULL DEFAULT 1 CHECK (asks > 0),
  -- two addresses asked: the word may be read by the nightly job; until then `mark` tells a second address from the first
  many       boolean NOT NULL DEFAULT false,
  salt       uuid NOT NULL DEFAULT gen_random_uuid(),
  mark       text,
  last_day   date NOT NULL DEFAULT current_date,
  state      text NOT NULL DEFAULT 'waiting' CHECK (state IN ('waiting', 'filed', 'none')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT search_misses_mark_check CHECK (many = (mark IS NULL))
);
COMMENT ON TABLE public.search_misses IS 'Stage 5 (C5W2, DEC-861): the words a search found nothing by, counted; no person and no address is kept.';
CREATE INDEX search_misses_waiting_idx ON public.search_misses (asks DESC, word_norm) WHERE many AND state = 'waiting';
CREATE INDEX search_misses_day_idx ON public.search_misses (last_day);
ALTER TABLE public.search_misses ENABLE ROW LEVEL SECURITY;
CREATE POLICY search_misses_no_select ON public.search_misses FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY search_misses_no_insert ON public.search_misses FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY search_misses_no_update ON public.search_misses FOR UPDATE TO anon, authenticated USING (false);
CREATE POLICY search_misses_no_delete ON public.search_misses FOR DELETE TO anon, authenticated USING (false);
REVOKE ALL ON public.search_misses FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.search_misses TO service_role;
CREATE TRIGGER search_misses_updated_at BEFORE UPDATE ON public.search_misses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE FUNCTION public.search_miss_note(p_words text[], p_who text)
RETURNS integer
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  c_rows constant integer := 20000;
  v_n    integer;
BEGIN
  IF coalesce(p_who, '') = '' THEN
    RAISE EXCEPTION 'search_miss_note: no address mark';
  END IF;
  -- letters alone: a number, an address or a name with a digit is never kept; four words of a search at most
  WITH given AS (
    SELECT DISTINCT public.search_norm(w.w) AS norm FROM unnest(p_words[1:4]) AS w(w)),
  fit AS (
    SELECT g.norm FROM given g WHERE g.norm ~ '^[[:alpha:]]{3,30}$'
       AND (EXISTS (SELECT 1 FROM public.search_misses m WHERE m.word_norm = g.norm) OR (SELECT count(*) FROM public.search_misses) < c_rows)
     ORDER BY g.norm),
  put AS (
    INSERT INTO public.search_misses AS m (word_norm, salt, mark)
    SELECT f.norm, s.salt, md5(p_who || s.salt::text) FROM fit f CROSS JOIN LATERAL (SELECT gen_random_uuid() AS salt WHERE f.norm IS NOT NULL) s
    ON CONFLICT (word_norm) DO UPDATE SET asks = m.asks + 1, last_day = current_date,
      many = m.many OR m.mark IS DISTINCT FROM md5(p_who || m.salt::text),
      mark = CASE WHEN m.many OR m.mark IS DISTINCT FROM md5(p_who || m.salt::text) THEN NULL ELSE m.mark END
    RETURNING 1)
  SELECT count(*) INTO v_n FROM put;
  RETURN v_n;
END
$fn$;
COMMENT ON FUNCTION public.search_miss_note(text[], text) IS 'Stage 5 (C5W2): the search''s route counts the words nothing held.';

-- ------------------------------------------------------------ 2. the nightly job's two doors
CREATE FUNCTION public.search_miss_claim(p_limit integer)
RETURNS TABLE (word text, asks integer)
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $fn$
BEGIN
  -- what one address alone asked for goes after fourteen days; what many asked for and nobody asks for any more, after ninety
  DELETE FROM public.search_misses m WHERE (NOT m.many AND m.last_day < current_date - 14) OR (m.many AND m.state <> 'filed' AND m.last_day < current_date - 90);
  -- a word the site has learned since is no miss
  UPDATE public.search_misses m SET state = 'filed' WHERE m.state = 'waiting' AND EXISTS (SELECT 1 FROM public.category_words w WHERE w.word_norm = m.word_norm);
  RETURN QUERY SELECT m.word_norm, m.asks FROM public.search_misses m WHERE m.many AND m.state = 'waiting'
                ORDER BY m.asks DESC, m.word_norm LIMIT least(greatest(coalesce(p_limit, 0), 0), 40);
END
$fn$;
COMMENT ON FUNCTION public.search_miss_claim(integer) IS 'Stage 5 (C5W2): the words the nightly job asks the AI about, at most forty, after the old ones are let go.';

CREATE FUNCTION public.search_miss_record(p_rows jsonb)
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
  -- only a word the job was handed, a category that takes ads or holds some that do, and a language the site knows
  WITH said AS (
    SELECT DISTINCT ON (m.word_norm) m.word_norm, c.id AS category_id, g.code AS lang
      FROM jsonb_array_elements(p_rows) e
      JOIN public.search_misses m ON m.word_norm = e.value ->> 'word' AND m.many AND m.state = 'waiting'
      LEFT JOIN public.categories c ON c.slug = e.value ->> 'slug' AND c.is_active
      LEFT JOIN public.languages g ON g.code = e.value ->> 'language'
     ORDER BY m.word_norm),
  put AS (
    INSERT INTO public.category_words (category_id, lang, word, fit, market, note, source)
    SELECT s.category_id, s.lang, s.word_norm, 'main', NULL, NULL, 'ai' FROM said s WHERE s.category_id IS NOT NULL AND s.lang IS NOT NULL
    ON CONFLICT ON CONSTRAINT category_words_one_row DO NOTHING
    RETURNING 1),
  done AS (
    UPDATE public.search_misses m SET state = CASE WHEN s.category_id IS NOT NULL AND s.lang IS NOT NULL THEN 'filed' ELSE 'none' END
      FROM said s WHERE m.word_norm = s.word_norm RETURNING m.state)
  SELECT (SELECT count(*) FROM put), (SELECT count(*) FROM done d WHERE d.state = 'none') INTO v_filed, v_none;
  IF v_filed > 0 THEN
    PERFORM public.log_audit('search.words.set', 'search_rule', 'category_words', jsonb_build_object('add', v_filed, 'source', 'ai'));
  END IF;
  RETURN jsonb_build_object('filed', v_filed, 'none', v_none);
END
$fn$;
COMMENT ON FUNCTION public.search_miss_record(jsonb) IS 'Stage 5 (C5W2): the AI''s reading of the words it was handed: an everyday word of a category, or none.';

REVOKE ALL ON FUNCTION public.search_miss_note(text[], text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_miss_note(text[], text) TO service_role;
REVOKE ALL ON FUNCTION public.search_miss_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_miss_claim(integer) TO service_role;
REVOKE ALL ON FUNCTION public.search_miss_record(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_miss_record(jsonb) TO service_role;

-- ------------------------------------------------------------ 3. the feature, off, and the job, once a night
ALTER TABLE public.ai_features DROP CONSTRAINT ai_features_feature_check;
ALTER TABLE public.ai_features ADD CONSTRAINT ai_features_feature_check CHECK (
  feature IN ('photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
              'background_removal', 'screening_first', 'screening_second', 'screening_test_first', 'screening_test_second',
              'ad_translation', 'desk_assistant', 'age_check', 'search_words')
  OR feature ~ '^e2e-[a-z0-9-]{1,40}$');
INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, daily_budget_cents, enabled, off_reason, off_at) VALUES
  ('search_words', 'call', 3000, 5, false, 'staff', now());
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('search-words', 'route', NULL, 86400);
DO $cron$ BEGIN PERFORM cron.schedule('search-words', '25 2 * * *', 'SELECT public.job_call(''search-words'')'); END $cron$;

-- >>> BEGIN PROOF cursor-s5-f-file-2
-- (a) the grants, the switch and the job; (b) what is counted and what never is; one address, then a second; (c) the job's words,
-- and one of them filed, one not, one of a category that is none; (d) nothing is asked twice, and the old go
DO $proof$
DECLARE
  v_fn    text;
  v_role  text;
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_w     text;
  v_cat   uuid;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  -- (a)
  FOREACH v_fn IN ARRAY ARRAY['public.search_miss_note(text[],text)', 'public.search_miss_claim(integer)', 'public.search_miss_record(jsonb)'] LOOP
    FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      IF has_function_privilege(v_role, v_fn::regprocedure, 'EXECUTE') OR has_table_privilege(v_role, 'public.search_misses', 'SELECT') THEN
        RAISE EXCEPTION 'cursor-s5-f file 2 proof (a): % reaches % or the words', v_role, v_fn;
      END IF;
    END LOOP;
  END LOOP;
  IF (public.ai_feature_gate('search_words', NULL) ->> 'on') IS DISTINCT FROM 'false'
     OR (SELECT s.kind || s.every_seconds FROM public.scheduled_jobs s WHERE s.job = 'search-words') IS DISTINCT FROM 'route86400'
     OR (SELECT c.schedule FROM cron.job c WHERE c.jobname = 'search-words') IS DISTINCT FROM '25 2 * * *' THEN
    RAISE EXCEPTION 'cursor-s5-f file 2 proof (a): the switch or the job is not as written';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_w := translate(substr(v_hex, 11, 12), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);

    -- (b) a number, a short word, a long one and a fifth word are left out; the same address twice is one address
    v_got := public.search_miss_note(ARRAY[upper(v_w) || 'a', '0911223344', v_w || '7', 'ab', v_w || 'e'], 'one')::text;
    v_got := v_got || public.search_miss_note(ARRAY[v_w || 'a', v_w || 'b', v_w || 'c', repeat('q', 31)], 'one');
    v_got := v_got || ',' || (SELECT string_agg(m.asks || m.many::text || (m.mark IS NULL)::text, '+' ORDER BY m.word_norm) FROM public.search_misses m WHERE m.word_norm LIKE v_w || '%')
             || ',' || (SELECT count(*) FROM public.search_miss_claim(40) x WHERE x.word LIKE v_w || '%');
    PERFORM public.search_miss_note(ARRAY[v_w || 'a', v_w || 'b', v_w || 'c', v_w || 'd'], 'two');
    PERFORM public.search_miss_note(ARRAY[v_w || 'a'], 'one');
    v_got := v_got || ',' || (SELECT string_agg(m.asks || m.many::text || (m.mark IS NULL)::text, '+' ORDER BY m.word_norm) FROM public.search_misses m WHERE m.word_norm LIKE v_w || '%');
    IF v_got IS DISTINCT FROM '13,2falsefalse+1falsefalse+1falsefalse,0,4truetrue+2truetrue+2truetrue+1falsefalse' THEN
      RAISE EXCEPTION 'cursor-s5-f file 2 proof (b): %', v_got;
    END IF;

    -- (c)
    v_got := (SELECT string_agg(right(x.word, 1), '' ORDER BY x.asks DESC, x.word) FROM public.search_miss_claim(40) x WHERE x.word LIKE v_w || '%');
    v_got := v_got || ',' || public.search_miss_record(jsonb_build_array(
      jsonb_build_object('word', v_w || 'a', 'slug', v_tag, 'language', 'en'), jsonb_build_object('word', v_w || 'b', 'slug', NULL, 'language', 'en'),
      jsonb_build_object('word', v_w || 'c', 'slug', v_tag || 'x', 'language', 'en'), jsonb_build_object('word', v_w || 'd', 'slug', v_tag, 'language', 'en'),
      jsonb_build_object('word', v_w || 'zz', 'slug', v_tag, 'language', 'en')))::text;
    v_got := v_got || ',' || (SELECT string_agg(right(w.word, 1) || w.fit || w.source, '+') FROM public.category_words w WHERE w.category_id = v_cat)
             || ',' || (SELECT string_agg(m.state, '+' ORDER BY m.word_norm) FROM public.search_misses m WHERE m.word_norm LIKE v_w || '%');
    IF v_got IS DISTINCT FROM 'abc,{"none": 2, "filed": 1},amainai,filed+none+none+waiting' THEN
      RAISE EXCEPTION 'cursor-s5-f file 2 proof (c): %', v_got;
    END IF;

    -- (d)
    UPDATE public.search_misses m SET last_day = current_date - 15 WHERE m.word_norm IN (v_w || 'b', v_w || 'd') AND m.word_norm LIKE v_w || '%';
    v_got := (SELECT count(*) FROM public.search_miss_claim(40) x WHERE x.word LIKE v_w || '%')::text;
    v_got := v_got || (SELECT string_agg(right(m.word_norm, 1), '' ORDER BY m.word_norm) FROM public.search_misses m WHERE m.word_norm LIKE v_w || '%');
    IF v_got IS DISTINCT FROM '0abc' THEN RAISE EXCEPTION 'cursor-s5-f file 2 proof (d): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-s5-f-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-f-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5f2-%') OR EXISTS (SELECT 1 FROM public.search_misses) THEN
    RAISE EXCEPTION 'cursor-s5-f file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-f-file-2

INSERT INTO public.migration_marks (version) VALUES ('20261230120100') ON CONFLICT DO NOTHING;
