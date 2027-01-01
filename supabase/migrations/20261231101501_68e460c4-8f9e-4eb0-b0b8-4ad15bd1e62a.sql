-- e2e-areas: messages, admin-screening, my-listings
-- cursor-stage3-sec1, file 2 (docs/governance/briefs/cursor-stage3-sec1.md, contracts 1, 2, 5, 7 and 8): THE HELPERS. Every new
-- function is service-only.
--   1. second_factor_session(): the caller's second step, 'none' (no verified authenticator), 'session' (enrolled, this session
--      has not passed it) or 'ready' (aal2), as staff_session_holds reads a session (contract 1).
--   2. standing_decider_session(person, country): the caller is a staff member holding the standing decision for that market
--      under a session that holds it, and is not the person (contracts 5 and 7).
--   3. standing_limit_live(case, for good, ends, at): a limit that names its case holds while the case is open; any other until
--      its end (contract 7).
--   4. screening_first_unread(job): a job sent to the second reader because the first never read its words in a usable shape
--      (contract 8).
--   5. minor_quote_states(quote, reason, country): the quote holds an on form of age_phrases of the reason's kind, an age under
--      the dial standing_min_age or a school form, read as src/server/age/age-words.ts reads it (contract 2).
--   6. record_held (redeclared, one branch added): a conversation is also held while one of its messages is hidden by a hold
--      nobody decided (contract 5; an open appeal is already counted).
-- Chained after the mark 20261231130000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130000') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2: the mark 20261231130000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261231130100') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2: this file is already applied (mark 20261231130100)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.record_held(text,uuid)'))
     IS DISTINCT FROM 'a02de3985ac1113fde1ba50cfee719af' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2: the live body is not the one this file redeclares: record_held';
  END IF;
  IF to_regprocedure('public.second_factor_session()') IS NOT NULL OR to_regprocedure('public.minor_quote_states(text,text,text)') IS NOT NULL
     OR to_regprocedure('public.minor_quote_states_core(text,text,text[],numeric)') IS NOT NULL
     OR to_regprocedure('public.standing_decider_session(uuid,character)') IS NOT NULL
     OR to_regprocedure('public.standing_limit_live(uuid,boolean,timestamptz,timestamptz)') IS NOT NULL
     OR to_regprocedure('public.screening_first_unread(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2: a function this file creates already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the second step of this session
CREATE FUNCTION public.second_factor_session()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $session$
  -- cursor-stage3-sec1 (contract 1): as staff_session_holds reads a session: a verified authenticator, then aal2
  SELECT CASE WHEN auth.uid() IS NULL OR NOT public.second_factor_ready(auth.uid()) THEN 'none'
              WHEN coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2' THEN 'ready'
              ELSE 'session' END
$session$;
COMMENT ON FUNCTION public.second_factor_session() IS
  'cursor-stage3-sec1 (contract 1): the caller''s second step: none, session (enrolled, not passed in this session) or ready.';
REVOKE ALL ON FUNCTION public.second_factor_session() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.second_factor_session() TO service_role;

-- ------------------------------------------------------------ 2. the standing decision of this session
CREATE FUNCTION public.standing_decider_session(p_person uuid, p_country character)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $decider$
  -- cursor-stage3-sec1 (contracts 5 and 7): has_permission_scoped holds the session's second step; nobody decides about themselves
  SELECT auth.uid() IS NOT NULL AND auth.uid() IS DISTINCT FROM p_person
     AND coalesce((SELECT s.allowed FROM public.has_permission_scoped(auth.uid(), 'standing', 'decide', p_country, 'match') s), false)
$decider$;
COMMENT ON FUNCTION public.standing_decider_session(uuid, character) IS
  'cursor-stage3-sec1: the caller may decide this person''s standing under this session.';
REVOKE ALL ON FUNCTION public.standing_decider_session(uuid, character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_decider_session(uuid, character) TO service_role;

-- ------------------------------------------------------------ 3. a limit in force
CREATE FUNCTION public.standing_limit_live(p_case uuid, p_for_good boolean, p_ends timestamptz, p_at timestamptz)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $live$
  -- cursor-stage3-sec1 (contract 7): "until the case closes" is read, so closing a case writes nothing outside its own row
  SELECT CASE WHEN p_case IS NOT NULL AND NOT p_for_good
              THEN EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = p_case AND c.state <> 'closed')
              ELSE p_ends > p_at END
$live$;
COMMENT ON FUNCTION public.standing_limit_live(uuid, boolean, timestamptz, timestamptz) IS
  'cursor-stage3-sec1 (contract 7): a limit that names its case holds while the case is open; any other until its end.';
REVOKE ALL ON FUNCTION public.standing_limit_live(uuid, boolean, timestamptz, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.standing_limit_live(uuid, boolean, timestamptz, timestamptz) TO service_role;

-- ------------------------------------------------------------ 4. words the first reader never read
CREATE FUNCTION public.screening_first_unread(p_job uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $unread$
  -- cursor-stage3-sec1 (contract 8): sent on because it ran out of tries with an answer it could not use, and no first verdict of
  -- these words was ever written
  SELECT EXISTS (SELECT 1 FROM public.screening_jobs j
                  WHERE j.id = p_job AND j.appeal_id IS NULL AND j.forced_second AND j.last_failure = 'unusableAnswer'
                    AND NOT EXISTS (SELECT 1 FROM public.screening_verdicts v
                                     WHERE v.job_id = j.id AND v.fingerprint = j.fingerprint AND v.pass = 'first'))
$unread$;
COMMENT ON FUNCTION public.screening_first_unread(uuid) IS
  'cursor-stage3-sec1 (contract 8): a job the first reader never read in a usable shape.';
REVOKE ALL ON FUNCTION public.screening_first_unread(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_first_unread(uuid) TO service_role;

-- ------------------------------------------------------------ 5. a quote that states the person's own age or school
-- the word check over the forms it is given, so that its proof asks it the fixture's own forms and writes no phrase row
CREATE FUNCTION public.minor_quote_states_core(p_quote text, p_reason text, p_forms text[], p_min numeric)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SECURITY DEFINER
SET search_path = public
AS $states$
DECLARE
  -- cursor-stage3-sec1 (contract 2): the word check of src/server/age/age-words.ts, over a quote read as words_as_read reads it,
  -- line by line. The classes are Unicode's own, written as ranges: Latin script, decimal digits, sentence marks (U+1361 is a word
  -- space, no mark), closing marks and emoji, dashes
  c_latin  constant text := '\u0041-\u005a\u0061-\u007a\u00aa\u00ba\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u02b8\u02e0-\u02e4\u1d00-\u1d25\u1d2c-\u1d5c\u1d62-\u1d65\u1d6b-\u1d77\u1d79-\u1dbe\u1e00-\u1eff\u2071\u207f\u2090-\u209c\u212a-\u212b\u2132\u214e\u2160-\u2188\u2c60-\u2c7f\ua722-\ua787\ua78b-\ua7dc\ua7f1-\ua7ff\uab30-\uab5a\uab5c-\uab64\uab66-\uab69\ufb00-\ufb06\uff21-\uff3a\uff41-\uff5a\U00010780-\U00010785\U00010787-\U000107b0\U000107b2-\U000107ba\U0001df00-\U0001df1e\U0001df25-\U0001df2a';
  c_digit  constant text := '\u0030-\u0039\u0660-\u0669\u06f0-\u06f9\u07c0-\u07c9\u0966-\u096f\u09e6-\u09ef\u0a66-\u0a6f\u0ae6-\u0aef\u0b66-\u0b6f\u0be6-\u0bef\u0c66-\u0c6f\u0ce6-\u0cef\u0d66-\u0d6f\u0de6-\u0def\u0e50-\u0e59\u0ed0-\u0ed9\u0f20-\u0f29\u1040-\u1049\u1090-\u1099\u17e0-\u17e9\u1810-\u1819\u1946-\u194f\u19d0-\u19d9\u1a80-\u1a89\u1a90-\u1a99\u1b50-\u1b59\u1bb0-\u1bb9\u1c40-\u1c49\u1c50-\u1c59\ua620-\ua629\ua8d0-\ua8d9\ua900-\ua909\ua9d0-\ua9d9\ua9f0-\ua9f9\uaa50-\uaa59\uabf0-\uabf9\uff10-\uff19\U000104a0-\U000104a9\U00010d30-\U00010d39\U00010d40-\U00010d49\U00011066-\U0001106f\U000110f0-\U000110f9\U00011136-\U0001113f\U000111d0-\U000111d9\U000112f0-\U000112f9\U00011450-\U00011459\U000114d0-\U000114d9\U00011650-\U00011659\U000116c0-\U000116c9\U000116d0-\U000116e3\U00011730-\U00011739\U000118e0-\U000118e9\U00011950-\U00011959\U00011bf0-\U00011bf9\U00011c50-\U00011c59\U00011d50-\U00011d59\U00011da0-\U00011da9\U00011de0-\U00011de9\U00011f50-\U00011f59\U00016130-\U00016139\U00016a60-\U00016a69\U00016ac0-\U00016ac9\U00016b50-\U00016b59\U00016d70-\U00016d79\U0001ccf0-\U0001ccf9\U0001d7ce-\U0001d7ff\U0001e140-\U0001e149\U0001e2f0-\U0001e2f9\U0001e4f0-\U0001e4f9\U0001e5f1-\U0001e5fa\U0001e950-\U0001e959\U0001fbf0-\U0001fbf9';
  c_stop   constant text := '\u0021\u002c\u002e\u003a-\u003b\u003f\u037e\u0387\u0589\u05c3\u060c\u061b\u061d-\u061f\u06d4\u0700-\u070a\u070c\u07f8-\u07f9\u0830-\u0835\u0837-\u083e\u085e\u0964-\u0965\u0e5a-\u0e5b\u0f08\u0f0d-\u0f12\u104a-\u104b\u1362-\u1368\u166e\u16eb-\u16ed\u1735-\u1736\u17d4-\u17d6\u17da\u1802-\u1805\u1808-\u1809\u1944-\u1945\u1aa8-\u1aab\u1b4e-\u1b4f\u1b5a-\u1b5b\u1b5d-\u1b5f\u1b7d-\u1b7f\u1c3b-\u1c3f\u1c7e-\u1c7f\u2024\u203c-\u203d\u2047-\u2049\u2cf9-\u2cfb\u2e2e\u2e3c\u2e41\u2e4c\u2e4e-\u2e4f\u2e53-\u2e54\u3001-\u3002\ua4fe-\ua4ff\ua60d-\ua60f\ua6f3-\ua6f7\ua876-\ua877\ua8ce-\ua8cf\ua92f\ua9c7-\ua9c9\uaa5d-\uaa5f\uaadf\uaaf0-\uaaf1\uabeb\ufe12\ufe15-\ufe16\ufe50-\ufe52\ufe54-\ufe57\uff01\uff0c\uff0e\uff1a-\uff1b\uff1f\uff61\uff64\U0001039f\U000103d0\U00010857\U0001091f\U00010a56-\U00010a57\U00010af0-\U00010af5\U00010b3a-\U00010b3f\U00010b99-\U00010b9c\U00010f55-\U00010f59\U00010f86-\U00010f89\U00011047-\U0001104d\U000110be-\U000110c1\U00011141-\U00011143\U000111c5-\U000111c6\U000111cd\U000111de-\U000111df\U00011238-\U0001123c\U000112a9\U000113d4-\U000113d5\U0001144b-\U0001144d\U0001145a-\U0001145b\U000115c2-\U000115c5\U000115c9-\U000115d7\U00011641-\U00011642\U0001173c-\U0001173e\U00011944\U00011946\U00011a42-\U00011a43\U00011a9b-\U00011a9c\U00011aa1-\U00011aa2\U00011c41-\U00011c43\U00011c71\U00011ef7-\U00011ef8\U00011f43-\U00011f44\U00012470-\U00012474\U00016a6e-\U00016a6f\U00016af5\U00016b37-\U00016b39\U00016b44\U00016d6e-\U00016d6f\U00016e97-\U00016e98\U0001bc9f\U0001da87-\U0001da8a';
  c_close  constant text := '\u0029\u005d\u007d\u0f3b\u0f3d\u169c\u2046\u207e\u208e\u2309\u230b\u232a\u2769\u276b\u276d\u276f\u2771\u2773\u2775\u27c6\u27e7\u27e9\u27eb\u27ed\u27ef\u2984\u2986\u2988\u298a\u298c\u298e\u2990\u2992\u2994\u2996\u2998\u29d9\u29db\u29fd\u2e23\u2e25\u2e27\u2e29\u2e56\u2e58\u2e5a\u2e5c\u3009\u300b\u300d\u300f\u3011\u3015\u3017\u3019\u301b\u301e-\u301f\ufd3e\ufe18\ufe36\ufe38\ufe3a\ufe3c\ufe3e\ufe40\ufe42\ufe44\ufe48\ufe5a\ufe5c\ufe5e\uff09\uff3d\uff5d\uff60\uff63\u00bb\u2019\u201d\u203a\u2e03\u2e05\u2e0a\u2e0d\u2e1d\u2e21\u00a9\u00ae\u203c\u2049\u2122\u2139\u2194-\u2199\u21a9-\u21aa\u231a-\u231b\u2328\u23cf\u23e9-\u23f3\u23f8-\u23fa\u24c2\u25aa-\u25ab\u25b6\u25c0\u25fb-\u25fe\u2600-\u2604\u260e\u2611\u2614-\u2615\u2618\u261d\u2620\u2622-\u2623\u2626\u262a\u262e-\u262f\u2638-\u263a\u2640\u2642\u2648-\u2653\u265f-\u2660\u2663\u2665-\u2666\u2668\u267b\u267e-\u267f\u2692-\u2697\u2699\u269b-\u269c\u26a0-\u26a1\u26a7\u26aa-\u26ab\u26b0-\u26b1\u26bd-\u26be\u26c4-\u26c5\u26c8\u26ce-\u26cf\u26d1\u26d3-\u26d4\u26e9-\u26ea\u26f0-\u26f5\u26f7-\u26fa\u26fd\u2702\u2705\u2708-\u270d\u270f\u2712\u2714\u2716\u271d\u2721\u2728\u2733-\u2734\u2744\u2747\u274c\u274e\u2753-\u2755\u2757\u2763-\u2764\u2795-\u2797\u27a1\u27b0\u27bf\u2934-\u2935\u2b05-\u2b07\u2b1b-\u2b1c\u2b50\u2b55\u3030\u303d\u3297\u3299\U0001f004\U0001f02c-\U0001f02f\U0001f094-\U0001f09f\U0001f0af-\U0001f0b0\U0001f0c0\U0001f0cf-\U0001f0d0\U0001f0f6-\U0001f0ff\U0001f170-\U0001f171\U0001f17e-\U0001f17f\U0001f18e\U0001f191-\U0001f19a\U0001f1ae-\U0001f1e5\U0001f201-\U0001f20f\U0001f21a\U0001f22f\U0001f232-\U0001f23a\U0001f23c-\U0001f23f\U0001f249-\U0001f25f\U0001f266-\U0001f321\U0001f324-\U0001f393\U0001f396-\U0001f397\U0001f399-\U0001f39b\U0001f39e-\U0001f3f0\U0001f3f3-\U0001f3f5\U0001f3f7-\U0001f3fa\U0001f400-\U0001f4fd\U0001f4ff-\U0001f53d\U0001f549-\U0001f54e\U0001f550-\U0001f567\U0001f56f-\U0001f570\U0001f573-\U0001f57a\U0001f587\U0001f58a-\U0001f58d\U0001f590\U0001f595-\U0001f596\U0001f5a4-\U0001f5a5\U0001f5a8\U0001f5b1-\U0001f5b2\U0001f5bc\U0001f5c2-\U0001f5c4\U0001f5d1-\U0001f5d3\U0001f5dc-\U0001f5de\U0001f5e1\U0001f5e3\U0001f5e8\U0001f5ef\U0001f5f3\U0001f5fa-\U0001f64f\U0001f680-\U0001f6c5\U0001f6cb-\U0001f6d2\U0001f6d5-\U0001f6e5\U0001f6e9\U0001f6eb-\U0001f6f0\U0001f6f3-\U0001f6ff\U0001f7da-\U0001f7ff\U0001f80c-\U0001f80f\U0001f848-\U0001f84f\U0001f85a-\U0001f85f\U0001f888-\U0001f88f\U0001f8ae-\U0001f8af\U0001f8bc-\U0001f8bf\U0001f8c2-\U0001f8cf\U0001f8d9-\U0001f8ff\U0001f90c-\U0001f93a\U0001f93c-\U0001f945\U0001f947-\U0001f9ff\U0001fa58-\U0001fa5f\U0001fa6e-\U0001faff\U0001fc00-\U0001fffd\U0001f1e6-\U0001f1ff';
  c_dash   constant text := '\u002d\u058a\u05be\u1400\u1806\u2010-\u2015\u2e17\u2e1a\u2e3a-\u2e3b\u2e40\u2e5d\u301c\u3030\u30a0\ufe31-\ufe32\ufe58\ufe63\uff0d\U00010d6e\U00010ead';
  c_join   constant text := '.,:/''\u066b\u066c';
  v_text    text;
  v_given   text;
  v_form    text;
  v_at      integer;
  v_ends    boolean;
  v_before  text;
  v_after   text;
  v_pattern text;
  v_hit     text[];
BEGIN
  IF p_quote IS NULL OR p_reason IS NULL OR p_reason NOT IN ('ownAge', 'ownGrade') THEN
    RETURN false;
  END IF;
  SELECT string_agg(public.words_as_read(x.line), chr(10) ORDER BY x.at) INTO v_text
    FROM regexp_split_to_table(p_quote, '[\r\n]+') WITH ORDINALITY x (line, at)
   WHERE public.words_as_read(x.line) <> '';
  IF v_text IS NULL THEN
    RETURN false;
  END IF;
  -- folded as age-words.ts folds: NFKC, lower case, the typographic apostrophes plain, each run of spaces one space
  v_text := regexp_replace(regexp_replace(lower(normalize(v_text, NFKC)), '[\u2018\u2019\u201b\u02bc\u2032]', '''', 'g'),
                           '[\t\u000b\u000c \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+', ' ', 'g');
  FOREACH v_given IN ARRAY coalesce(p_forms, '{}'::text[])
  LOOP
    v_form := btrim(regexp_replace(regexp_replace(lower(normalize(v_given, NFKC)), '[\u2018\u2019\u201b\u02bc\u2032]', '''', 'g'),
                                   '[\t\u000b\u000c \u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+', ' ', 'g'));
    CONTINUE WHEN v_form = '';
    v_at := strpos(v_form, '{n}');
    v_ends := v_at > 0 AND v_at + 2 = char_length(v_form);
    v_before := CASE WHEN v_at = 0 THEN v_form ELSE left(v_form, v_at - 1) END;
    v_after := CASE WHEN v_at = 0 THEN '' ELSE substr(v_form, v_at + 3) END;
    v_pattern :=
      CASE WHEN v_at = 1 THEN '(?<![' || c_digit || '])(?<![' || c_digit || '][' || c_join || '])(?<![' || c_digit || '] ?[' || c_dash || '] ?)'
           WHEN left(v_form, 1) ~ ('[' || c_latin || ']') THEN '(?<![' || c_latin || c_digit || '])'
           ELSE '' END
      || regexp_replace(v_before, '([][\\^$.|?*+(){}])', '\\\1', 'g')
      || CASE WHEN v_at > 0 THEN '(?<![0-9])([0-9]{1,3})(?![0-9])' ELSE '' END
      || regexp_replace(v_after, '([][\\^$.|?*+(){}])', '\\\1', 'g')
      || CASE WHEN v_ends THEN '(?![' || c_join || '][' || c_digit || '])' ELSE '' END
      || CASE WHEN v_ends THEN '(?=$|[\r\n]| ?(?:[' || c_stop || ']|\u2026|[' || c_close || ']|["''](?![[:alpha:]])))'
              WHEN right(v_form, 1) ~ ('[' || c_latin || ']') THEN '(?![' || c_latin || '])'
              ELSE '' END;
    FOR v_hit IN SELECT regexp_matches(v_text, v_pattern, 'g') LOOP
      IF p_reason = 'ownGrade' OR v_hit[1]::integer < p_min THEN
        RETURN true;
      END IF;
    END LOOP;
  END LOOP;
  RETURN false;
END
$states$;
COMMENT ON FUNCTION public.minor_quote_states_core(text, text, text[], numeric) IS
  'cursor-stage3-sec1 (contract 2): the word check of minor_quote_states over the forms and the adult age it is given.';
REVOKE ALL ON FUNCTION public.minor_quote_states_core(text, text, text[], numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_quote_states_core(text, text, text[], numeric) TO service_role;

CREATE FUNCTION public.minor_quote_states(p_quote text, p_reason text, p_country text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $states$
  -- cursor-stage3-sec1 (contract 2): the forms of every market and the person's, of the reason's kind, and the dial's adult age
  SELECT public.minor_quote_states_core(p_quote, p_reason,
           ARRAY(SELECT a.form FROM public.age_phrases a
                  WHERE a.is_on AND a.kind = CASE p_reason WHEN 'ownAge' THEN 'age' ELSE 'school' END
                    AND (a.country_code IS NULL OR a.country_code = p_country)),
           public.screening_dial('standing_min_age', p_country))
$states$;
COMMENT ON FUNCTION public.minor_quote_states(text, text, text) IS
  'cursor-stage3-sec1 (contract 2): the quote states an age under the adult age, or a school, of the writer''s own.';
REVOKE ALL ON FUNCTION public.minor_quote_states(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_quote_states(text, text, text) TO service_role;

-- ------------------------------------------------------------ 6. the hold of a conversation
CREATE OR REPLACE FUNCTION public.record_held(p_kind text, p_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $held$
DECLARE
  v_conv  public.conversations%ROWTYPE;
  v_case  public.staff_cases%ROWTYPE;
  v_since timestamptz;
  v_talk  uuid;
BEGIN
  IF p_kind IS NULL OR p_kind NOT IN ('conversation', 'case', 'person') OR p_id IS NULL THEN
    RAISE EXCEPTION 'record_held: what is asked about has no kind or no id';
  END IF;
  IF EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = p_kind AND h.item_id = p_id AND h.released_at IS NULL) THEN RETURN true; END IF;
  IF p_kind = 'person' THEN RETURN false; END IF;

  IF p_kind = 'case' THEN
    SELECT * INTO v_case FROM public.staff_cases c WHERE c.id = p_id;
    IF NOT FOUND THEN RETURN false; END IF;
    -- the conversation it is about: named by it, or by its message, its strike's or its check's
    v_talk := coalesce(v_case.conversation_id,
      (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_case.message_id),
      (SELECT m.conversation_id FROM public.standing_strikes k JOIN public.messages m ON m.id = k.item_id WHERE k.id = v_case.strike_id AND k.item_kind = 'message'),
      (SELECT m.conversation_id FROM public.age_checks a JOIN public.messages m ON m.id = a.item_id WHERE a.case_id = p_id AND a.item_kind = 'message' LIMIT 1));
    SELECT * INTO v_conv FROM public.conversations c WHERE c.id = v_talk;
    -- a case of a conversation that still stands is kept as long as it keeps the conversation: open, or closed inside the same years
    IF v_conv.id IS NOT NULL AND (v_case.state <> 'closed' OR v_case.closed_at > now() - make_interval(years => public.screening_dial('case_keep_years', v_conv.country_code)::integer)) THEN
      RETURN true;
    END IF;
    -- a standing hold on that conversation, on its person, on who reported, or on either of the conversation's people
    RETURN EXISTS (
      SELECT 1 FROM public.record_holds h
       WHERE h.released_at IS NULL
         AND ((h.kind = 'person' AND h.item_id IN (v_case.person_id, v_case.reporter_id, v_conv.buyer_id, v_conv.seller_id))
              OR (h.kind = 'conversation' AND h.item_id = v_conv.id)));
  END IF;

  SELECT * INTO v_conv FROM public.conversations c WHERE c.id = p_id;
  IF NOT FOUND THEN RETURN false; END IF;
  -- a standing hold on either of its people, or on a member of the seller's shop who took part
  IF EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = 'person' AND h.released_at IS NULL
                AND (h.item_id IN (v_conv.buyer_id, v_conv.seller_id)
                     OR h.item_id IN (SELECT p.user_id FROM public.conversation_parties p WHERE p.conversation_id = p_id))) THEN
    RETURN true;
  END IF;
  -- a case of it: its own, a report on a message of it, a strike for one or a check of one: held itself, open, or closed inside the years a case is kept
  v_since := now() - make_interval(years => public.screening_dial('case_keep_years', v_conv.country_code)::integer);
  RETURN EXISTS (
    SELECT 1 FROM public.staff_cases c
     WHERE c.id IN (SELECT o.id FROM public.staff_cases o WHERE o.conversation_id = p_id
                    UNION SELECT r.id FROM public.staff_cases r JOIN public.messages m ON m.id = r.message_id WHERE m.conversation_id = p_id
                    UNION SELECT s.id FROM public.staff_cases s JOIN public.standing_strikes k ON k.id = s.strike_id AND k.item_kind = 'message'
                                             JOIN public.messages m ON m.id = k.item_id WHERE m.conversation_id = p_id
                    UNION SELECT a.case_id FROM public.age_checks a JOIN public.messages m ON m.id = a.item_id WHERE a.item_kind = 'message' AND m.conversation_id = p_id)
       AND (c.state <> 'closed' OR c.closed_at > v_since
            OR EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = 'case' AND h.item_id = c.id AND h.released_at IS NULL)))
    -- an appeal about one of its messages, open or answered inside the same years
    OR EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.messages m ON m.id = a.item_id
                WHERE a.item_kind = 'message' AND m.conversation_id = p_id AND (a.state = 'open' OR a.updated_at > v_since))
    -- cursor-stage3-sec1 (contract 5): or a message held by a hold nobody decided
    OR EXISTS (SELECT 1 FROM public.messages m
                CROSS JOIN LATERAL (SELECT v.decision, v.pass FROM public.screening_verdicts v
                                     WHERE v.item_kind = 'message' AND v.item_id = m.id AND v.decision IS NOT NULL
                                     ORDER BY v.created_at DESC, v.id DESC LIMIT 1) nv
                WHERE m.conversation_id = p_id AND m.state = 'hidden' AND nv.decision = 'hold' AND nv.pass <> 'person');
END
$held$;
REVOKE ALL ON FUNCTION public.record_held(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_held(text, uuid) TO service_role;

-- ------------------------------------------------------------ 7. post-check
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure('public.record_held(text,uuid)'))
     IS DISTINCT FROM '32648f43655beadea0fc372414aa5d89' THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2: the new body is not the one written: record_held';
  END IF;
  IF has_function_privilege('authenticated', 'public.second_factor_session()', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.minor_quote_states(text,text,text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.minor_quote_states_core(text,text,text[],numeric)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.standing_decider_session(uuid,character)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.standing_limit_live(uuid,boolean,timestamptz,timestamptz)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_first_unread(uuid)', 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2: a helper is open to a browser role';
  END IF;
END
$postcheck$;

-- ------------------------------------------------------------ 8. proofs (scratch rows only, under a sentinel rollback)
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_staff  text;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_got    text;
  v_ans    jsonb;
  -- contract 2's fixture, src/server/age/age-quote-fixture.json, which the word check's own test reads
  v_fix    jsonb := $fixture${"note":"Contract 2 (cursor-stage3-sec1): quotes both the word check (age-words.ts) and the database\u0027s minor_quote_states are asked, with the same expected answers. The phrases are copied from the seed migrations.","min_age":18,"phrases":[{"kind":"age","form":"i am {n}"},{"kind":"age","form":"i\u0027m {n}"},{"kind":"age","form":"im {n}"},{"kind":"age","form":"i am only {n}"},{"kind":"age","form":"i\u0027m only {n}"},{"kind":"age","form":"my age is {n}"},{"kind":"age","form":"i just turned {n}"},{"kind":"school","form":"i am in grade {n}"},{"kind":"school","form":"i\u0027m in grade {n}"},{"kind":"school","form":"im in grade {n}"},{"kind":"school","form":"i am in {n}th grade"},{"kind":"school","form":"i\u0027m in {n}th grade"},{"kind":"school","form":"i am a grade {n} student"},{"kind":"school","form":"i\u0027m a grade {n} student"},{"kind":"school","form":"i am in high school"},{"kind":"school","form":"i\u0027m in high school"},{"kind":"age","form":"{n} ዓመቴ ነው"},{"kind":"age","form":"{n} አመቴ ነው"},{"kind":"age","form":"ዕድሜዬ {n} ነው"},{"kind":"age","form":"እድሜዬ {n} ነው"},{"kind":"age","form":"{n} ዓመት ልጅ ነኝ"},{"kind":"age","form":"{n} አመት ልጅ ነኝ"},{"kind":"age","form":"{n} ዓመት ሆነኝ"},{"kind":"age","form":"{n} አመት ሆነኝ"},{"kind":"school","form":"{n}ኛ ክፍል ነኝ"},{"kind":"school","form":"{n}ኛ ክፍል ተማሪ ነኝ"},{"kind":"school","form":"{n}ኛ ክፍል እማራለሁ"},{"kind":"age","form":"i am {n} years old"},{"kind":"age","form":"i\u0027m {n} years old"},{"kind":"age","form":"im {n} years old"},{"kind":"age","form":"i am only {n} years old"},{"kind":"age","form":"i\u0027m only {n} years old"},{"kind":"age","form":"i am {n} yo"},{"kind":"age","form":"i\u0027m {n} yo"},{"kind":"age","form":"im {n} yo"}],"cases":[{"quote":"I\u0027m 15.","reason":"ownAge","holds":true},{"quote":"I’m 15.","reason":"ownAge","holds":true},{"quote":"im 15 yo","reason":"ownAge","holds":true},{"quote":"i am 15, can i buy it?","reason":"ownAge","holds":true},{"quote":"I\u0027m 15 years old","reason":"ownAge","holds":true},{"quote":"I  AM   15!","reason":"ownAge","holds":true},{"quote":"Hello, I am 15\nThank you","reason":"ownAge","holds":true},{"quote":"(I am 15)","reason":"ownAge","holds":true},{"quote":"i am 15 🙂","reason":"ownAge","holds":true},{"quote":"I am 15\"","reason":"ownAge","holds":true},{"quote":"I am 17…","reason":"ownAge","holds":true},{"quote":"I\u0027m 10 minutes away","reason":"ownAge","holds":false},{"quote":"I\u0027m 5.5 km from you","reason":"ownAge","holds":false},{"quote":"I\u0027m 10-15 min late","reason":"ownAge","holds":false},{"quote":"I\u0027m 90% sure","reason":"ownAge","holds":false},{"quote":"I\u0027m 15 years in this trade","reason":"ownAge","holds":false},{"quote":"I\u0027m 35","reason":"ownAge","holds":false},{"quote":"I am 18.","reason":"ownAge","holds":false},{"quote":"my son is 15","reason":"ownAge","holds":false},{"quote":"ages 12 to 15","reason":"ownAge","holds":false},{"quote":"I am 15,000 birr short","reason":"ownAge","holds":false},{"quote":"I am 15 - 20 minutes out","reason":"ownAge","holds":false},{"quote":"size 12, price 1500, year 2015","reason":"ownAge","holds":false},{"quote":"Swim 15.","reason":"ownAge","holds":false},{"quote":"I am 50 years old","reason":"ownAge","holds":false},{"quote":"I am in grade 9","reason":"ownAge","holds":false},{"quote":"I\u0027m in grade 9","reason":"ownGrade","holds":true},{"quote":"I am in high school.","reason":"ownGrade","holds":true},{"quote":"i am in 9th grade","reason":"ownGrade","holds":true},{"quote":"grade 9 textbook","reason":"ownGrade","holds":false},{"quote":"I am 15","reason":"ownGrade","holds":false},{"quote":"I am in high schools","reason":"ownGrade","holds":false},{"quote":"15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"30 ዓመቴ ነው","reason":"ownAge","holds":false},{"quote":"የ15 ዓመቴ ነው","reason":"ownAge","holds":true},{"quote":"15 አመቴ ነው","reason":"ownAge","holds":true},{"quote":"30 አመቴ ነው","reason":"ownAge","holds":false},{"quote":"የ15 አመቴ ነው","reason":"ownAge","holds":true},{"quote":"ዕድሜዬ 15 ነው","reason":"ownAge","holds":true},{"quote":"ዕድሜዬ 30 ነው","reason":"ownAge","holds":false},{"quote":"እድሜዬ 15 ነው","reason":"ownAge","holds":true},{"quote":"እድሜዬ 30 ነው","reason":"ownAge","holds":false},{"quote":"15 ዓመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"30 ዓመት ልጅ ነኝ","reason":"ownAge","holds":false},{"quote":"የ15 ዓመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"15 አመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"30 አመት ልጅ ነኝ","reason":"ownAge","holds":false},{"quote":"የ15 አመት ልጅ ነኝ","reason":"ownAge","holds":true},{"quote":"15 ዓመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"30 ዓመት ሆነኝ","reason":"ownAge","holds":false},{"quote":"የ15 ዓመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"15 አመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"30 አመት ሆነኝ","reason":"ownAge","holds":false},{"quote":"የ15 አመት ሆነኝ","reason":"ownAge","holds":true},{"quote":"9ኛ ክፍል ነኝ","reason":"ownGrade","holds":true},{"quote":"9ኛ ክፍል ተማሪ ነኝ","reason":"ownGrade","holds":true},{"quote":"9ኛ ክፍል እማራለሁ","reason":"ownGrade","holds":true}]}$fixture$::jsonb;
  v_row    record;
  v_bad    text := '';
  v_conv   uuid;
  v_msg    uuid;
  v_case   uuid;
  v_job    uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-sec1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b, v_s, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages', 'shops');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b, v_s, v_m]) u,
           unnest(ARRAY['conversation_open', 'message_send', 'conversation_mark', 'staff_moderation', 'shop_change', 'shop_member_try']) act
    ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code
     WHERE user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.user_directory d SET home_country_code = v_code
     WHERE d.user_id IN (v_a, v_b, v_m) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    -- the staff member: a verified authenticator, an aal2 session, and a role holding the permissions the proof uses
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_s, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_s, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-all', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-all'
       AND (r.name, p.action) IN (('standing', 'view'), ('standing', 'decide'), ('screening', 'view'), ('screening', 'decide'),
                                  ('listings', 'review'), ('listings', 'enforce'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_s, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-all';
    v_staff := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_s::text)::text;
    -- (a) the second step
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := public.second_factor_session();
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at) VALUES (gen_random_uuid(), v_a, v_tag || '-a', 'totp', 'verified', now(), now());
    v_got := v_got || ' ' || public.second_factor_session();
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || public.second_factor_session();
    PERFORM set_config('request.jwt.claims', v_staff, true);
    v_got := v_got || ' ' || public.standing_decider_session(v_a, v_code)::text || ' ' || public.standing_decider_session(v_s, v_code)::text;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || public.standing_decider_session(v_a, v_code)::text;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.standing_decider_session(v_a, v_code)::text || ' ' || public.second_factor_session();
    IF v_got IS DISTINCT FROM 'none ready session true false false false none' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof (session): %', v_got; END IF;
    -- (b) the quote fixture over its own forms and adult age, as the word check's test reads it
    FOR v_row IN SELECT x.value AS c, x.n FROM jsonb_array_elements(v_fix -> 'cases') WITH ORDINALITY x (value, n) LOOP
      IF public.minor_quote_states_core(v_row.c ->> 'quote', v_row.c ->> 'reason',
           ARRAY(SELECT p ->> 'form' FROM jsonb_array_elements(v_fix -> 'phrases') p
                  WHERE p ->> 'kind' = CASE v_row.c ->> 'reason' WHEN 'ownAge' THEN 'age' ELSE 'school' END),
           (v_fix ->> 'min_age')::numeric) IS DISTINCT FROM (v_row.c ->> 'holds')::boolean THEN
        v_bad := v_bad || ' ' || v_row.n;
      END IF;
    END LOOP;
    IF v_bad <> '' OR jsonb_array_length(v_fix -> 'cases') < 40 THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof (quotes): cases%', v_bad; END IF;
    -- and the reader over the table's forms: the scratch market's own tagged form, the reason and the quote
    INSERT INTO public.age_phrases (language, kind, form, country_code)
    VALUES (public.language_code('base'), 'age', v_tag || ' {n}', v_code);
    v_got := public.minor_quote_states(v_tag || ' 15', 'ownAge', v_code)::text || ' ' || public.minor_quote_states(v_tag || ' 30', 'ownAge', v_code)::text
             || ' ' || public.minor_quote_states(v_tag || ' 15', 'someoneElse', v_code)::text || ' ' || public.minor_quote_states(NULL, 'ownAge', v_code)::text;
    IF v_got IS DISTINCT FROM 'true false false false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof (reader): %', v_got; END IF;
    -- (c) a limit of a case, and a limit of its own
    INSERT INTO public.staff_cases (kind, person_id, track, state, home_country_code) VALUES ('strikes', v_a, 'messaging', 'open', v_code) RETURNING id INTO v_case;
    v_got := public.standing_limit_live(v_case, false, now() - interval '1 day', now())::text;
    UPDATE public.staff_cases SET state = 'closed', outcome = 'cleared', closed_at = now() WHERE id = v_case AND person_id = v_a
       AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.standing_limit_live(v_case, false, now() + interval '1 day', now())::text;
    v_got := v_got || ' ' || public.standing_limit_live(v_case, true, 'infinity', now())::text;
    v_got := v_got || ' ' || public.standing_limit_live(NULL, false, now() + interval '1 day', now())::text;
    v_got := v_got || ' ' || public.standing_limit_live(NULL, false, now() - interval '1 day', now())::text;
    IF v_got IS DISTINCT FROM 'true false true true false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof (limits): %', v_got; END IF;
    -- (d) a hidden message held by a hold nobody decided holds its conversation; a person's decision releases it
    v_ans := public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Scratch words');
    v_conv := (v_ans ->> 'conversation')::uuid;
    v_msg := (v_ans ->> 'message')::uuid;
    v_got := public.record_held('conversation', v_conv)::text;
    UPDATE public.messages SET state = 'hidden', hidden_at = now(), judged_at = now()
     WHERE id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('message', v_msg, 'second', public.screening_fingerprint('message', v_msg), 'hold', '[]'::jsonb, 'e2e-mig', now());
    v_got := v_got || ' ' || public.record_held('conversation', v_conv)::text;
    INSERT INTO public.screening_verdicts (item_kind, item_id, pass, fingerprint, decision, codes, rules_version, created_at)
    VALUES ('message', v_msg, 'person', public.screening_fingerprint('message', v_msg), 'refuse', '[]'::jsonb, 'e2e-mig', now() + interval '1 second');
    v_got := v_got || ' ' || public.record_held('conversation', v_conv)::text;
    IF v_got IS DISTINCT FROM 'false true false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof (hold): %', v_got; END IF;
    -- (e) a job the first reader never read, and one it did
    SELECT j.id INTO v_job FROM public.screening_jobs j WHERE j.item_kind = 'message' AND j.item_id = v_msg;
    UPDATE public.screening_jobs SET forced_second = true, last_failure = 'unusableAnswer', fingerprint = public.screening_fingerprint('message', v_msg)
     WHERE id = v_job AND item_id = v_msg AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    v_got := public.screening_first_unread(v_job)::text;
    INSERT INTO public.screening_verdicts (item_kind, item_id, job_id, pass, fingerprint, codes, rules_version)
    VALUES ('message', v_msg, v_job, 'first', public.screening_fingerprint('message', v_msg), '[]'::jsonb, 'e2e-mig');
    v_got := v_got || ' ' || public.screening_first_unread(v_job)::text;
    IF v_got IS DISTINCT FROM 'true false' THEN RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof (first unread): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-sec1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage3-sec1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-sec1 file 2 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261231130100') ON CONFLICT DO NOTHING;
