-- e2e-areas: admin-services, messages
-- cursor-stage3-x5 file 3 (docs/governance/briefs/cursor-stage3-x5.md):
--   contract 4, THE HELP ANSWERS' RETIRED WORDS (INC-1771, INC-1775): the button's old words become Contact us in both
--   languages, the seeded answers take their new sentences, and a step to the form's old address goes to /help/contact.
--   Each change is made only where the row still holds the text it was seeded with; a row staff changed stays.
--   (K4: the rows are named by their key and language, as their seed named them, a recorded data exception.)
-- Chained after the mark 20261229170100; its own mark is the last line. Proofs on scratch keys only, under a sentinel
-- rollback. The function that does the work is dropped when its work is done.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229170100') THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 3: the mark 20261229170100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229170200') THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 3: this file is already applied (mark 20261229170200)';
  END IF;
  IF to_regprocedure('public.desk_help_words_core(jsonb, text[])') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 3: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the work, over every key or the keys named
CREATE FUNCTION public.desk_help_words_core(p_answers jsonb, p_only text[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $words$
DECLARE
  v_buttons integer;
  v_steps   integer;
  v_answers integer;
BEGIN
  -- a button that still says the seeded words, whatever the key
  UPDATE public.desk_answers a SET button = w.becomes
    FROM (VALUES ('Write to us', 'Contact us'), ('ይጻፉልን', 'ያግኙን')) w(was, becomes)
   WHERE a.button = w.was AND (p_only IS NULL OR a.key = ANY (p_only));
  GET DIAGNOSTICS v_buttons = ROW_COUNT;
  -- a step to the form's old address, its query kept
  UPDATE public.desk_answer_places p SET step = '/help/contact' || substr(p.step, char_length('/contact') + 1)
   WHERE (p.step = '/contact' OR p.step LIKE '/contact?%') AND (p_only IS NULL OR p.key = ANY (p_only));
  GET DIAGNOSTICS v_steps = ROW_COUNT;
  -- an answer that still holds the text it was seeded with: each entry is key, language, seeded text, new text
  UPDATE public.desk_answers a SET answer = e.becomes
    FROM (SELECT r ->> 0 AS key, r ->> 1 AS language, r ->> 2 AS was, r ->> 3 AS becomes FROM jsonb_array_elements(p_answers) r) e
   WHERE a.key = e.key AND a.language = e.language AND a.answer = e.was AND (p_only IS NULL OR a.key = ANY (p_only));
  GET DIAGNOSTICS v_answers = ROW_COUNT;
  RETURN v_buttons + v_steps + v_answers;
END
$words$;
REVOKE ALL ON FUNCTION public.desk_help_words_core(jsonb, text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_help_words_core(jsonb, text[]) TO service_role;

-- ------------------------------------------------------------ 2. the rows: the texts read from help-answers-x5.tsv and the seed by a script
SELECT public.desk_help_words_core(jsonb_build_array(
  jsonb_build_array('ad_category', 'en', 'Choose the closest one. If something is really missing, write to us and say which.', 'Choose the closest one. If something is really missing, contact us and say which.'),
  jsonb_build_array('ad_category', 'am', 'በጣም የሚቀርበውን ይምረጡ። በእርግጥ የጎደለ ነገር ካለ ይጻፉልንና የትኛው እንደሆነ ይንገሩን።', 'በጣም የሚቀርበውን ይምረጡ። በእርግጥ የጎደለ ነገር ካለ ያግኙንና የትኛው እንደሆነ ይንገሩን።'),
  jsonb_build_array('data_copy', 'en', 'Write to us under My personal data. We answer in My requests.', 'Contact us and choose My personal data. We answer in My requests.'),
  jsonb_build_array('data_copy', 'am', 'የግል መረጃዬ በሚለው ሥር ይጻፉልን። በጥያቄዎቼ ውስጥ እንመልሳለን።', 'ያግኙንና «የግል መረጃዬ» የሚለውን ይምረጡ። በ«ጥያቄዎቼ» ውስጥ እንመልስልዎታለን።'),
  jsonb_build_array('else_place', 'en', 'Write to us with the country and the name of the place.', 'Contact us with the country and the name of the place.'),
  jsonb_build_array('else_place', 'am', 'የአገሩንና የቦታውን ስም ይጻፉልን።', 'የአገሩንና የቦታውን ስም ይዘው ያግኙን።'),
  jsonb_build_array('else_broken', 'en', 'Load it again. If it still fails, write to us: which page, and what you pressed.', 'Load it again. If it still fails, contact us: which page, and what you pressed.'),
  jsonb_build_array('else_broken', 'am', 'ገጹን እንደገና ይክፈቱ። አሁንም ካልሠራ የትኛው ገጽ እንደሆነና ምን እንደተጫኑ ይጻፉልን።', 'ገጹን እንደገና ይክፈቱ። አሁንም ካልሠራ ያግኙን፤ የትኛው ገጽ እንደሆነና ምን እንደተጫኑ ይንገሩን።'),
  jsonb_build_array('else_idea', 'en', 'We read every one. Write to us.', 'We read every one. Contact us.'),
  jsonb_build_array('else_idea', 'am', 'እያንዳንዱን እናነባለን። ይጻፉልን።', 'እያንዳንዱን እናነባለን። ያግኙን።'),
  jsonb_build_array('acc_password', 'en', 'Open My settings, Sign-in and security. We ask for your password or a code first.', 'Open My settings, then Sign-in and security.'),
  jsonb_build_array('acc_password', 'am', 'በእኔ ቅንብሮች ውስጥ መግቢያ እና ደህንነት የሚለውን ይክፈቱ። መጀመሪያ የይለፍ ቃልዎን ወይም ኮድ እንጠይቃለን።', 'በእኔ ቅንብሮች ውስጥ መግቢያ እና ደህንነት የሚለውን ይክፈቱ።')
));

-- >>> BEGIN PROOF cursor-stage3-x5-file-3
-- (a) closed; (b) a row holding its seeded text changes, a row staff changed does not, a step keeps its query, a row of a
-- key outside the list stays; (c) a second run changes nothing
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_k     text;
  v_lang  text;
  v_keys  text[];
  v_rows  jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  BEGIN
    v_k := 'e2e_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY[v_k || '_a', v_k || '_b', v_k || '_c', v_k || '_d', v_k || '_e'];
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_help_words_core(jsonb, text[])', 'EXECUTE')
       OR has_function_privilege('anon', 'public.desk_help_words_core(jsonb, text[])', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 3 proof (a): the work is open to a browser';
    END IF;
    SELECT g.code INTO v_lang FROM public.languages g WHERE g.is_base AND g.enabled_public;
    IF v_lang IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x5 file 3 proof: no base language on the site'; END IF;
    INSERT INTO public.desk_answer_places (key, step) VALUES
      (v_keys[1], '/contact'), (v_keys[2], '/contact?topic=safety'), (v_keys[3], '/post'), (v_keys[4], '/contacts'), (v_keys[5], '/contact');
    INSERT INTO public.desk_answers (key, language, question, answer, button, is_on) VALUES
      (v_keys[1], v_lang, 'e2e question', 'e2e seeded', 'Write to us', false),
      (v_keys[2], v_lang, 'e2e question', 'e2e changed by staff', 'e2e staff words', false),
      (v_keys[3], v_lang, 'e2e question', 'e2e seeded', 'ይጻፉልን', false),
      (v_keys[4], v_lang, 'e2e question', 'e2e seeded', NULL, false),
      (v_keys[5], v_lang, 'e2e question', 'e2e seeded', 'Write to us', false);
    v_rows := jsonb_build_array(
      jsonb_build_array(v_keys[1], v_lang, 'e2e seeded', 'e2e new'),
      jsonb_build_array(v_keys[2], v_lang, 'e2e seeded', 'e2e new'),
      jsonb_build_array(v_keys[5], v_lang, 'e2e seeded', 'e2e new'));
    -- (b)
    v_got := public.desk_help_words_core(v_rows, v_keys[1:4])::text;
    v_got := v_got || ' ' || (
      SELECT string_agg(a.answer || ':' || coalesce(a.button, '-') || ':' || p.step, ',' ORDER BY array_position(v_keys, a.key))
        FROM public.desk_answers a JOIN public.desk_answer_places p ON p.key = a.key WHERE a.key = ANY (v_keys));
    IF v_got IS DISTINCT FROM '5 e2e new:' || 'Contact us' || ':/help/contact,e2e changed by staff:e2e staff words:/help/contact?topic=safety,'
                              || 'e2e seeded:' || 'ያግኙን' || ':/post,e2e seeded:-:/contacts,e2e seeded:' || 'Write to us' || ':/contact' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 3 proof (b): the rows answered %', v_got;
    END IF;
    -- (c)
    v_got := public.desk_help_words_core(v_rows, v_keys[1:4])::text;
    IF v_got IS DISTINCT FROM '0' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 3 proof (c): a second run changed % rows', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x5-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x5-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.desk_answer_places p WHERE p.key = ANY (v_keys))
     OR EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = ANY (v_keys)) THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x5-file-3

DROP FUNCTION public.desk_help_words_core(jsonb, text[]);
INSERT INTO public.migration_marks (version) VALUES ('20261229170200') ON CONFLICT DO NOTHING;
