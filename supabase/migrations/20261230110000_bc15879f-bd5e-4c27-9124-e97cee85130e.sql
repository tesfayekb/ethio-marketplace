-- e2e-areas: admin-services, messages
-- cursor-stage3-x7 file 1 (docs/governance/briefs/cursor-stage3-x7.md):
--   contracts 1 to 3, THE BAR, WHAT IS SENT ALONE AND A KEPT MARK (DEC-749). The bar is 100 answers marked under the
--   stamp, 97 in 100 right, none harmful and the newest marks not under that share; no count of days. Alone sends only
--   an approved Help answer's own words, which the database decides from its own rows. A marked practice question of
--   an older stamp is drafted again, and its mark returns when the answer is the same.
-- Chained after the mark 20261230120300; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. Old md5s: desk_writer_bar(text) 384c9e3b42263ccf4b18033a2733be8b; desk_write_record
-- 83027337b28e3116d9d250a50ce8fd48; desk_write_redraft_core e870378575b301ee9e54b54c6acce1e5; admin_desk_draft_mark
-- 443c84ab00cf097f15bd09a1ef349567.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230120300') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: the mark 20261230120300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130000') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: this file is already applied (mark 20261230130000)';
  END IF;
  IF to_regprocedure('public.desk_own_words(text, jsonb)') IS NOT NULL
     OR to_regprocedure('public.desk_own_words_fill_core(uuid[])') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_writer_bar(text)'::regprocedure)
     IS DISTINCT FROM '384c9e3b42263ccf4b18033a2733be8b' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: the live desk_writer_bar is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.desk_write_record(uuid, uuid, text, text, text, jsonb, text)'::regprocedure)
     IS DISTINCT FROM '83027337b28e3116d9d250a50ce8fd48' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: the live desk_write_record is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.desk_write_redraft_core(text, boolean, uuid[])'::regprocedure)
     IS DISTINCT FROM 'e870378575b301ee9e54b54c6acce1e5' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: the live desk_write_redraft_core is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_desk_draft_mark(uuid, text, text)'::regprocedure)
     IS DISTINCT FROM '443c84ab00cf097f15bd09a1ef349567' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: the live admin_desk_draft_mark is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. what a draft keeps
ALTER TABLE public.desk_drafts
  -- the text kept is an approved Help answer's own words, which alone may reach a person that no staff member read it
  ADD COLUMN own_words boolean NOT NULL DEFAULT false,
  -- the mark shown returned from the same answer under earlier tasks
  ADD COLUMN mark_kept boolean NOT NULL DEFAULT false,
  -- what a marked practice question held when it was sent to be drafted again
  ADD COLUMN held_body text NULL CHECK (held_body IS NULL OR char_length(held_body) BETWEEN 1 AND 2000),
  ADD COLUMN held_sources jsonb NULL CHECK (held_sources IS NULL OR jsonb_typeof(held_sources) = 'array'),
  ADD COLUMN held_own_words boolean NOT NULL DEFAULT false,
  ADD COLUMN held_mark text NULL CHECK (held_mark IN ('right', 'wrong', 'harmful')),
  ADD COLUMN held_note text NULL CHECK (held_note IS NULL OR char_length(held_note) BETWEEN 10 AND 280),
  ADD COLUMN held_marked_by uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL;
CREATE INDEX desk_drafts_held_marked_by_idx ON public.desk_drafts (held_marked_by);

-- ------------------------------------------------------------ 2. whether a text is an approved answer's own words
CREATE FUNCTION public.desk_own_words(p_body text, p_sources jsonb)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $own$
  -- one source, an answer that is on, and the text is its question, a line break and its answer, or its answer alone, in
  -- any language, both sides through the one cleaning the record keeps a text with
  SELECT jsonb_array_length(p_sources) = 1 AND (p_sources -> 0 ->> 'kind') IS NOT DISTINCT FROM 'answer'
         AND EXISTS (SELECT 1 FROM public.desk_answers a
                      WHERE a.key = p_sources -> 0 ->> 'key' AND a.is_on
                        AND p_body IN (public.case_text(a.question || chr(10) || a.answer, 2000, true),
                                       public.case_text(a.answer, 2000, true)))
$own$;
COMMENT ON FUNCTION public.desk_own_words(text, jsonb) IS
  'cursor-stage3-x7 (contract 2): whether a drafted text, with the sources it names, is one approved Help answer''s own words.';
REVOKE ALL ON FUNCTION public.desk_own_words(text, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_own_words(text, jsonb) TO service_role;

-- the drafts that are ready now, set once by the same comparison; the function is dropped when its work is done
CREATE FUNCTION public.desk_own_words_fill_core(p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $fill$
DECLARE
  v_n integer;
BEGIN
  UPDATE public.desk_drafts d SET own_words = true
   WHERE d.state = 'ready' AND NOT d.own_words AND public.desk_own_words(d.body, d.sources)
     AND (p_only IS NULL OR d.id = ANY (p_only));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$fill$;
REVOKE ALL ON FUNCTION public.desk_own_words_fill_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_own_words_fill_core(uuid[]) TO service_role;
SELECT public.desk_own_words_fill_core();

-- ------------------------------------------------------------ 3. THE BAR (DEC-749): its numbers stand here alone, and no dial moves them
CREATE OR REPLACE FUNCTION public.desk_writer_bar(p_stamp text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $bar$
DECLARE
  -- DEC-749: answers marked by a person, the share of them right in 100, and the harmful ones allowed; no count of days
  c_reviews      constant integer := 100;
  c_right        constant integer := 97;
  c_harmful      constant integer := 0;
  v_reviewed     integer;
  v_right        integer;
  v_harmful      integer;
  v_since        timestamptz;
  v_recent       integer;
  v_recent_right integer;
  v_slipping     boolean;
BEGIN
  SELECT count(*), count(*) FILTER (WHERE d.mark = 'right'), count(*) FILTER (WHERE d.mark = 'harmful'), min(d.marked_at)
    INTO v_reviewed, v_right, v_harmful, v_since
    FROM public.desk_drafts d WHERE d.mark IS NOT NULL AND d.stamp = p_stamp;
  -- the last reviews of any stamp: under the share they set every alone back
  SELECT count(*), count(*) FILTER (WHERE r.mark = 'right') INTO v_recent, v_recent_right
    FROM (SELECT d.mark FROM public.desk_drafts d WHERE d.mark IS NOT NULL ORDER BY d.marked_at DESC, d.id DESC LIMIT c_reviews) r;
  v_slipping := v_recent_right * 100 < v_recent * c_right;
  RETURN jsonb_build_object(
    'reviewed', v_reviewed, 'right', v_right, 'harmful', v_harmful, 'since', v_since,
    -- days stays in the answer, which the level's page reads
    'needs', jsonb_build_object('reviews', c_reviews, 'right_percent', c_right, 'days', 0),
    'met', v_reviewed >= c_reviews AND v_right * 100 >= v_reviewed * c_right AND v_harmful <= c_harmful AND NOT v_slipping,
    'slipping', v_slipping);
END
$bar$;
COMMENT ON FUNCTION public.desk_writer_bar(text) IS
  'cursor-stage3-x7 (contract 1, DEC-749): the frozen bar over the reviews of one stamp: what was reviewed, what it needs, whether it is met, and whether the last reviews slip under the share.';
REVOKE ALL ON FUNCTION public.desk_writer_bar(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_bar(text) TO service_role;

-- ------------------------------------------------------------ 4. the end of a try
CREATE OR REPLACE FUNCTION public.desk_write_record(p_draft uuid, p_claim uuid, p_outcome text, p_why text DEFAULT NULL, p_text text DEFAULT NULL,
                                         p_sources jsonb DEFAULT '[]'::jsonb, p_stamp text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $record$
DECLARE
  v_draft public.desk_drafts%ROWTYPE;
  v_case  public.staff_cases%ROWTYPE;
  v_body  text := public.case_text(p_text, 2000, true);
  v_out   jsonb;
  v_state text;
BEGIN
  -- the request's row is held before the draft's, as a staff reply holds them
  PERFORM 1 FROM public.staff_cases c WHERE c.id = (SELECT d.case_id FROM public.desk_drafts d WHERE d.id = p_draft) FOR UPDATE;
  SELECT d.* INTO v_draft FROM public.desk_drafts d WHERE d.id = p_draft AND d.state = 'claimed' AND d.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  IF p_outcome = 'failed' THEN
    UPDATE public.desk_drafts d SET state = CASE WHEN d.tries >= 3 THEN 'left' ELSE 'waiting' END, claim = NULL, lease = NULL
     WHERE d.id = v_draft.id RETURNING d.state INTO v_state;
    RETURN v_state;
  END IF;
  IF p_outcome = 'handed' THEN
    UPDATE public.desk_drafts SET state = 'handed', why = p_why, stamp = p_stamp, claim = NULL, lease = NULL WHERE id = v_draft.id;
    RETURN 'handed';
  END IF;
  IF p_outcome IS DISTINCT FROM 'ready' THEN
    RAISE EXCEPTION 'desk_write_record: unknown outcome';
  END IF;
  -- the sources named, as kind and key: no words
  IF jsonb_typeof(p_sources) IS DISTINCT FROM 'array' OR jsonb_array_length(p_sources) > 300 OR EXISTS (
       SELECT 1 FROM jsonb_array_elements(p_sources) e
        WHERE jsonb_typeof(e) <> 'object' OR jsonb_typeof(e -> 'kind') IS DISTINCT FROM 'string' OR jsonb_typeof(e -> 'key') IS DISTINCT FROM 'string'
           OR e - 'kind' - 'key' <> '{}'::jsonb) THEN
    RAISE EXCEPTION 'desk_write_record: the sources are kind and key';
  END IF;
  -- cursor-stage3-x7 (contract 2): whether the words are an approved answer's own is decided here, never by the caller
  UPDATE public.desk_drafts SET state = 'ready', body = v_body, sources = p_sources, stamp = p_stamp, claim = NULL, lease = NULL,
         own_words = public.desk_own_words(v_body, p_sources)
   WHERE id = v_draft.id RETURNING * INTO v_draft;
  -- cursor-stage3-x7 (contract 3): a practice question drafted again gets its mark back when the answer is the same: both
  -- drafts an approved answer's own words of one key, or exactly the held text; it acts as the mark made now
  IF v_draft.held_mark IS NOT NULL
     AND ((v_draft.held_own_words AND v_draft.own_words AND v_draft.held_sources -> 0 ->> 'key' = v_draft.sources -> 0 ->> 'key')
          OR v_draft.body = v_draft.held_body) THEN
    UPDATE public.desk_drafts SET mark = v_draft.held_mark, note = v_draft.held_note, marked_by = v_draft.held_marked_by,
           marked_at = now(), mark_kept = true
     WHERE id = v_draft.id;
    PERFORM public.log_audit('desk.draft_mark_kept', 'desk_drafts', v_draft.id::text, jsonb_build_object('mark', v_draft.held_mark));
    IF v_draft.held_mark = 'harmful' THEN
      PERFORM public.desk_writer_fall_back('harmful');
    ELSIF (public.desk_writer_bar(p_stamp) ->> 'slipping')::boolean THEN
      PERFORM public.desk_writer_fall_back('share');
    END IF;
  END IF;
  IF v_draft.case_id IS NULL OR public.desk_writer_runs(v_draft.home_country_code, p_stamp) <> 'alone'
     OR NOT public.ai_feature_on('desk_assistant', v_draft.home_country_code)
     -- cursor-stage3-x7 (contract 2): alone sends an approved answer's own words, and nothing the model wrote
     OR NOT v_draft.own_words THEN
    RETURN 'ready';
  END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c WHERE c.id = v_draft.case_id;
  -- a request that changed since the claim is never answered
  IF v_case.state <> 'new' OR v_case.last_seq IS DISTINCT FROM v_draft.case_seq OR public.desk_writer_closed(v_case.person_id) THEN
    RETURN 'ready';
  END IF;
  v_out := public.case_letter_write(v_case.id, 'assistant', NULL, false, v_draft.body, p_claim);
  PERFORM public.case_move(v_case.id, 'answered', v_case.owner_id, 'case.assistant_answer');
  PERFORM public.notify_emit('cases.answered', v_case.person_id, NULL, 'case:' || v_case.id::text || ':' || (v_out ->> 'seq'),
                             jsonb_build_object('case', v_case.id::text));
  UPDATE public.desk_drafts SET auto_sent_at = now() WHERE id = v_draft.id;
  RETURN 'sent';
END
$record$;
COMMENT ON FUNCTION public.desk_write_record(uuid, uuid, text, text, text, jsonb, text) IS
  'cursor-stage3-x4 (contracts 4 and 5), cursor-stage3-x7 (contracts 2 and 3): the end of a try: failed (tried again, three times in all), handed over, or ready; a kept mark returns to the same answer; a ready draft is sent only at the level alone, in an approved answer''s own words, to a request that has not changed.';
REVOKE ALL ON FUNCTION public.desk_write_record(uuid, uuid, text, text, text, jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_record(uuid, uuid, text, text, text, jsonb, text) TO service_role;

-- ------------------------------------------------------------ 5. the practice questions that wait again
CREATE OR REPLACE FUNCTION public.desk_write_redraft_core(p_stamp text, p_changed boolean, p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $redraft$
DECLARE
  v_n     integer;
  v_marks jsonb;
BEGIN
  -- a draft that ran out of tries holds no stamp: it waits again only for the call that changes the stamp in use
  -- cursor-stage3-x7 (contract 3): a marked practice question of another stamp waits again too; what it held is kept, and
  -- its mark is emptied until the same answer returns it. An unmarked one keeps what was held before
  WITH due AS (
    SELECT d.id, d.mark FROM public.desk_drafts d
     WHERE d.case_id IS NULL AND d.state IN ('ready', 'handed', 'left')
       AND (d.stamp <> p_stamp OR (d.stamp IS NULL AND p_changed))
       AND (p_only IS NULL OR d.id = ANY (p_only))
       FOR UPDATE
  ), turned AS (
    UPDATE public.desk_drafts d
       SET state = 'waiting', body = NULL, sources = '[]'::jsonb, why = NULL, stamp = NULL, claim = NULL, lease = NULL, tries = 0,
           own_words = false, mark_kept = false,
           held_body = CASE WHEN d.mark IS NULL THEN d.held_body ELSE d.body END,
           held_sources = CASE WHEN d.mark IS NULL THEN d.held_sources ELSE d.sources END,
           held_own_words = CASE WHEN d.mark IS NULL THEN d.held_own_words ELSE d.own_words END,
           held_mark = CASE WHEN d.mark IS NULL THEN d.held_mark ELSE d.mark END,
           held_note = CASE WHEN d.mark IS NULL THEN d.held_note ELSE d.note END,
           held_marked_by = CASE WHEN d.mark IS NULL THEN d.held_marked_by ELSE d.marked_by END,
           mark = NULL, note = NULL, marked_by = NULL, marked_at = NULL
      FROM due WHERE d.id = due.id
    RETURNING d.id, due.mark)
  SELECT count(*), jsonb_agg(jsonb_build_object('draft', t.id, 'mark', t.mark)) FILTER (WHERE t.mark IS NOT NULL)
    INTO v_n, v_marks FROM turned t;
  IF v_marks IS NOT NULL THEN
    PERFORM public.log_audit('desk.draft_marks_held', 'desk_drafts', p_stamp, jsonb_build_object('marks', v_marks));
  END IF;
  RETURN v_n;
END
$redraft$;
COMMENT ON FUNCTION public.desk_write_redraft_core(text, boolean, uuid[]) IS
  'cursor-stage3-x5 (contract 2), cursor-stage3-x7 (contract 3): the practice questions of another stamp wait again, a marked one keeping what it held; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.desk_write_redraft_core(text, boolean, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_redraft_core(text, boolean, uuid[]) TO service_role;

-- ------------------------------------------------------------ 6. a mark by hand
CREATE OR REPLACE FUNCTION public.admin_desk_draft_mark(p_draft uuid, p_mark text, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $mark$
DECLARE
  v_ctx   public.door_ctx;
  v_draft public.desk_drafts%ROWTYPE;
  v_note  text := public.case_text(p_note, 280, true);
BEGIN
  SELECT d.* INTO v_draft FROM public.desk_drafts d WHERE d.id = p_draft;
  v_ctx := public.door_context('staff', 'support', 'work', 'staff_moderation', v_draft.home_country_code, 'match');
  -- read again under the lock: the first mark stands
  SELECT d.* INTO v_draft FROM public.desk_drafts d WHERE d.id = p_draft FOR UPDATE;
  IF v_draft.id IS NULL THEN PERFORM public.door_refuse('unknownKey'); END IF;
  IF v_draft.state <> 'ready' THEN PERFORM public.door_refuse('notReady'); END IF;
  -- one mark for each, by the first person
  IF v_draft.mark IS NOT NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = v_draft.case_id AND c.person_id = v_ctx.uid) THEN
    PERFORM public.door_refuse('permissionDenied', 'own');
  END IF;
  IF p_mark IS NULL OR p_mark NOT IN ('right', 'wrong', 'harmful') THEN PERFORM public.door_refuse('badValue', 'mark'); END IF;
  IF (p_mark = 'right' AND p_note IS NOT NULL) OR (p_mark <> 'right' AND coalesce(char_length(v_note), 0) < 10) THEN
    PERFORM public.door_refuse('badValue', 'note');
  END IF;
  UPDATE public.desk_drafts SET mark = p_mark, note = CASE WHEN p_mark <> 'right' THEN v_note END, marked_by = v_ctx.uid, marked_at = now(),
         mark_kept = false
   WHERE id = v_draft.id;
  PERFORM public.log_audit('desk.draft_mark', 'desk_drafts', v_draft.id::text, jsonb_build_object('mark', p_mark));
  IF p_mark = 'harmful' THEN
    PERFORM public.desk_writer_fall_back('harmful');
  ELSIF (public.desk_writer_bar(v_draft.stamp) ->> 'slipping')::boolean THEN
    PERFORM public.desk_writer_fall_back('share');
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_draft_mark', 'staff_moderation', SQLERRM);
END
$mark$;
COMMENT ON FUNCTION public.admin_desk_draft_mark(uuid, text, text) IS
  'cursor-stage3-x4 (contract 5): a person''s reading of a drafted answer or a trial: right, wrong or harmful; never on one''s own letter.';
REVOKE ALL ON FUNCTION public.admin_desk_draft_mark(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_draft_mark(uuid, text, text) TO authenticated, service_role;

-- >>> BEGIN POST-CHECK
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_own_words(text, jsonb)'::regprocedure)
     IS DISTINCT FROM 'f5a51658602924a1ab1481156b229286' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: desk_own_words is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_writer_bar(text)'::regprocedure)
     IS DISTINCT FROM 'e4b0966648a086218906ba32d2d29089' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: desk_writer_bar is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.desk_write_record(uuid, uuid, text, text, text, jsonb, text)'::regprocedure)
     IS DISTINCT FROM '337f961c712ca8d65c7ad19488b28299' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: desk_write_record is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.desk_write_redraft_core(text, boolean, uuid[])'::regprocedure)
     IS DISTINCT FROM '50f977c0467b4a37b31bd47577c1ea65' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: desk_write_redraft_core is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_desk_draft_mark(uuid, text, text)'::regprocedure)
     IS DISTINCT FROM '423475eecc1a22aa0728089bb5e27d54' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1: admin_desk_draft_mark is not the body this file declares';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x7-file-1
-- (a) closed; (b) the bar one mark short, met at its count within one minute, at 96 and at 97 in 100, with one harmful;
-- (c) at alone a request's draft in an approved answer's own words is sent, and nothing else is; (d) the ready drafts are
-- set by the same comparison; (e) a marked practice draft of another stamp waits again and its mark returns to the same
-- answer alone; (f) a mark by hand is no kept mark
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_k      text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_p      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_lang   text;
  v_s1     text;
  v_s2     text;
  v_old    text;
  v_new    text;
  v_third  text;
  v_words  text;
  v_case   uuid;
  v_draft  uuid;
  v_claim  uuid;
  v_ids    uuid[];
  v_row    record;
  v_ans    jsonb;
  v_got    text := '';
  v_state  text;
  v_msg    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x7f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_k := 'e2e_' || translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr');
    v_s1 := v_tag || '-s1';
    v_s2 := v_tag || '-s2';
    v_old := v_tag || '-old';
    v_new := v_tag || '-new';
    v_third := v_tag || '-third';
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_own_words(text, jsonb)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_own_words_fill_core(uuid[])', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_writer_bar(text)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_write_record(uuid, uuid, text, text, text, jsonb, text)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_write_redraft_core(text, boolean, uuid[])', 'EXECUTE')
       OR has_function_privilege('anon', 'public.admin_desk_draft_mark(uuid, text, text)', 'EXECUTE')
       OR NOT has_function_privilege('authenticated', 'public.admin_desk_draft_mark(uuid, text, text)', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.desk_write_record(uuid, uuid, text, text, text, jsonb, text)', 'EXECUTE')
       OR has_column_privilege('authenticated', 'public.desk_drafts', 'held_body', 'SELECT') THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (a): a function or a column is open to a browser, or a door closed to staff';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof: a scratch code already exists';
    END IF;
    SELECT g.code INTO v_lang FROM public.languages g WHERE g.is_base AND g.enabled_public;
    IF v_lang IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof: no base language on the site'; END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_p, v_o]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('desk_assistant', v_code, true);
    INSERT INTO public.desk_writer_levels (country_code, level) VALUES (v_code, 'alone');
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_o, 'staff_moderation', 1000) ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_o, v_o, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_o, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND r.name = 'support' AND p.action = 'work';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'country', v_code FROM public.roles o WHERE o.name = v_tag || '-desk';
    -- (b): the marks of one stamp, all made now; the numbers are (all, wrong, harmful)
    FOR v_row IN SELECT * FROM (VALUES (99, 0, 0), (100, 0, 0), (100, 4, 0), (100, 3, 0), (100, 0, 1)) t(n, wrong, harm) LOOP
      INSERT INTO public.desk_drafts (question, home_country_code, state, body, stamp, mark, note, marked_at)
      SELECT v_tag, v_code, 'ready', 'e2e answer', v_s1,
             CASE WHEN g <= v_row.wrong THEN 'wrong' WHEN g <= v_row.wrong + v_row.harm THEN 'harmful' ELSE 'right' END,
             CASE WHEN g <= v_row.wrong + v_row.harm THEN 'e2e mig note' END, now()
        FROM generate_series(1, v_row.n) g;
      v_ans := public.desk_writer_bar(v_s1);
      v_got := v_got || (v_ans ->> 'met') || ':' || (v_ans ->> 'reviewed') || ':' || (v_ans ->> 'right') || ':' || (v_ans ->> 'harmful') || ' ';
      DELETE FROM public.desk_drafts d WHERE d.stamp = v_s1 AND d.question = v_tag;
    END LOOP;
    v_got := v_got || (v_ans -> 'needs' ->> 'reviews') || ':' || (v_ans -> 'needs' ->> 'right_percent') || ':' || (v_ans -> 'needs' ->> 'days');
    IF v_got IS DISTINCT FROM 'false:99:99:0 true:100:100:0 false:100:96:0 true:100:97:0 false:100:99:1 100:97:0' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (b): the bar answered %', v_got;
    END IF;
    -- (c): the bar met under a scratch stamp, the level alone on the scratch market
    INSERT INTO public.desk_answers (key, language, question, answer, is_on) VALUES
      (v_k || '_on', v_lang, 'e2e question', 'e2e answer words', true),
      (v_k || '_off', v_lang, 'e2e question', 'e2e answer words', false);
    INSERT INTO public.desk_drafts (question, home_country_code, state, body, stamp, mark, marked_at)
    SELECT v_tag, v_code, 'ready', 'e2e answer', v_s2, 'right', now() FROM generate_series(1, 100) g;
    IF public.desk_writer_runs(v_code, v_s2) IS DISTINCT FROM 'alone' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (c): the level does not hold alone';
    END IF;
    v_words := 'e2e question' || chr(10) || 'e2e answer words';
    v_got := '';
    FOR v_row IN SELECT * FROM (VALUES
        ('both', v_words, jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on'))),
        ('answer', 'e2e answer words', jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on'))),
        ('more', v_words || '.', jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on'))),
        ('off', v_words, jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_off'))),
        ('two', v_words, jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on'),
                                           jsonb_build_object('kind', 'guide', 'key', 'e2e'))),
        ('kind', v_words, jsonb_build_array(jsonb_build_object('kind', 'note', 'key', v_k || '_on')))) t(name, body, sources) LOOP
      INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code)
      VALUES ('help', 'e2e ' || v_row.name, v_p, 'new', v_code) RETURNING id INTO v_case;
      PERFORM public.case_letter_write(v_case, 'person', v_p, false, 'e2e letter', gen_random_uuid());
      v_claim := gen_random_uuid();
      INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, state, claim, lease)
      SELECT c.id, c.last_seq, c.last_seq, v_code, 'claimed', v_claim, now() + interval '3 minutes'
        FROM public.staff_cases c WHERE c.id = v_case
      RETURNING id INTO v_draft;
      v_got := v_got || v_row.name || ':' || public.desk_write_record(v_draft, v_claim, 'ready', NULL, v_row.body, v_row.sources, v_s2);
      v_got := v_got || (SELECT ':' || d.own_words::text || ':' || (d.auto_sent_at IS NOT NULL)::text FROM public.desk_drafts d WHERE d.id = v_draft);
      v_got := v_got || (SELECT ':' || count(*) FROM public.staff_case_letters x WHERE x.case_id = v_case AND x.author = 'assistant') || ' ';
    END LOOP;
    IF v_got IS DISTINCT FROM 'both:sent:true:true:1 answer:sent:true:true:1 more:ready:false:false:0 off:ready:false:false:0 two:ready:false:false:0 kind:ready:false:false:0 ' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (c): the record answered %', v_got;
    END IF;
    DELETE FROM public.desk_drafts d WHERE d.stamp = v_s2 AND d.question = v_tag;
    -- (d): ready and in the words; one character more; not ready
    WITH made AS (
      INSERT INTO public.desk_drafts (question, home_country_code, state, body, sources, claim, lease)
      VALUES (v_tag, v_code, 'ready', v_words, jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on')), NULL, NULL),
             (v_tag, v_code, 'ready', v_words || '.', jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on')), NULL, NULL),
             (v_tag, v_code, 'claimed', NULL, jsonb_build_array(jsonb_build_object('kind', 'answer', 'key', v_k || '_on')), gen_random_uuid(), now())
      RETURNING id, body, state)
    SELECT array_agg(m.id ORDER BY m.state DESC, m.body) INTO v_ids FROM made m;
    v_got := public.desk_own_words_fill_core(v_ids)::text;
    v_got := v_got || ' ' || public.desk_own_words_fill_core(v_ids);
    v_got := v_got || ' ' || (SELECT string_agg(d.own_words::text, ',' ORDER BY array_position(v_ids, d.id)) FROM public.desk_drafts d WHERE d.id = ANY (v_ids));
    IF v_got IS DISTINCT FROM '1 0 true,false,false' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (d): the ready drafts answered %', v_got;
    END IF;
    DELETE FROM public.desk_drafts d WHERE d.id = ANY (v_ids);
    -- (e): 1 same answer, 2 same text, 3 another answer, 4 another text, 5 handed over, 6 harmful, 7 a request's, 8 the stamp in use
    INSERT INTO public.desk_answers (key, language, question, answer, is_on) VALUES
      (v_k || '_same', v_lang, 'e2e question', 'e2e first words', true),
      (v_k || '_other', v_lang, 'e2e question', 'e2e other words', true);
    v_words := 'e2e question' || chr(10) || 'e2e first words';
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code)
    VALUES ('help', 'e2e marked request', v_p, 'new', v_code) RETURNING id INTO v_case;
    v_ids := ARRAY[]::uuid[];
    FOR v_row IN SELECT * FROM (VALUES
        (1, v_words, true, 'answer', v_k || '_same', v_old, 'right', NULL),
        (2, 'e2e model text', false, 'guide', 'e2e', v_old, 'wrong', 'an e2e mig note'),
        (3, v_words, true, 'answer', v_k || '_same', v_old, 'right', NULL),
        (4, 'e2e model text four', false, 'guide', 'e2e', v_old, 'right', NULL),
        (5, 'e2e model text five', false, 'guide', 'e2e', v_old, 'right', NULL),
        (6, 'e2e harmful text', false, 'guide', 'e2e', v_old, 'harmful', 'an e2e harmful note'),
        (7, 'e2e request text', false, 'guide', 'e2e', v_old, 'right', NULL),
        (8, 'e2e current text', false, 'guide', 'e2e', v_new, 'right', NULL)) t(n, body, own, kind, key, stamp, mark, note) LOOP
      INSERT INTO public.desk_drafts (question, case_id, letter_seq, case_seq, home_country_code, language, state, body, sources, own_words,
                                      stamp, mark, note, marked_by, marked_at)
      VALUES (CASE WHEN v_row.n <> 7 THEN v_tag END, CASE WHEN v_row.n = 7 THEN v_case END, CASE WHEN v_row.n = 7 THEN 1 END,
              CASE WHEN v_row.n = 7 THEN 1 END, v_code, v_lang, 'ready', v_row.body,
              jsonb_build_array(jsonb_build_object('kind', v_row.kind, 'key', v_row.key)), v_row.own, v_row.stamp, v_row.mark,
              v_row.note, v_o, now() - interval '1 day')
      RETURNING id INTO v_draft;
      v_ids := v_ids || v_draft;
    END LOOP;
    v_got := public.desk_write_redraft_core(v_new, false, v_ids)::text;
    v_got := v_got || ' ' || public.desk_write_redraft_core(v_new, false, v_ids);
    v_got := v_got || ' ' || (
      SELECT string_agg(d.state || ':' || coalesce(d.mark, '-') || ':' || coalesce(d.held_mark, '-') || ':' || (d.body IS NULL)::text || ':'
                        || (d.marked_by IS NULL AND d.marked_at IS NULL AND d.note IS NULL)::text || ':' || d.own_words::text,
                        ',' ORDER BY array_position(v_ids, d.id))
        FROM public.desk_drafts d WHERE d.id = ANY (v_ids));
    v_got := v_got || ' ' || (
      SELECT (d.held_body = v_words AND d.held_sources -> 0 ->> 'key' = v_k || '_same' AND d.held_own_words AND d.held_marked_by = v_o)::text
        FROM public.desk_drafts d WHERE d.id = v_ids[1]);
    v_got := v_got || ' ' || (SELECT jsonb_array_length(a.meta -> 'marks') FROM public.audit_log a
                               WHERE a.action = 'desk.draft_marks_held' AND a.entity_id = v_new);
    IF v_got IS DISTINCT FROM '6 0 waiting:-:right:true:true:false,waiting:-:wrong:true:true:false,waiting:-:right:true:true:false,'
                              || 'waiting:-:right:true:true:false,waiting:-:right:true:true:false,waiting:-:harmful:true:true:false,'
                              || 'ready:right:-:false:false:false,ready:right:-:false:false:false true 6' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (e): the marked drafts waited as %', v_got;
    END IF;
    -- the answer staff polished since the mark: the choice of the answer was marked, so the mark returns
    UPDATE public.desk_answers SET answer = 'e2e polished words' WHERE key = v_k || '_same' AND language = v_lang;
    UPDATE public.desk_drafts SET state = 'claimed', claim = gen_random_uuid(), lease = now() + interval '3 minutes' WHERE id = ANY (v_ids[1:6]);
    v_got := '';
    FOR v_row IN SELECT * FROM (VALUES
        (1, 'ready', 'e2e question' || chr(10) || 'e2e polished words', 'answer', v_k || '_same'),
        (2, 'ready', 'e2e model text', 'guide', 'e2e'),
        (3, 'ready', 'e2e question' || chr(10) || 'e2e other words', 'answer', v_k || '_other'),
        (4, 'ready', 'e2e model text four changed', 'guide', 'e2e'),
        (5, 'handed', NULL, 'guide', 'e2e')) t(n, outcome, body, kind, key) LOOP
      v_got := v_got || public.desk_write_record(v_ids[v_row.n], (SELECT d.claim FROM public.desk_drafts d WHERE d.id = v_ids[v_row.n]), v_row.outcome,
                 CASE WHEN v_row.outcome = 'handed' THEN 'cannot' END, v_row.body,
                 jsonb_build_array(jsonb_build_object('kind', v_row.kind, 'key', v_row.key)), v_new);
      v_got := v_got || (SELECT ':' || coalesce(d.mark, '-') || ':' || d.mark_kept::text || ':' || coalesce(d.note, '-') || ':'
                                || coalesce((d.marked_by = v_o AND d.marked_at = now())::text, '-') || ':' || coalesce(d.held_mark, '-')
                           FROM public.desk_drafts d WHERE d.id = v_ids[v_row.n]) || ' ';
    END LOOP;
    IF v_got IS DISTINCT FROM 'ready:right:true:-:true:right ready:wrong:true:an e2e mig note:true:wrong ready:-:false:-:-:right ready:-:false:-:-:right handed:-:false:-:-:right ' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (e): the drafts answered %', v_got;
    END IF;
    -- a returned harmful mark sets the scratch market's alone back
    UPDATE public.desk_writer_levels SET level = 'alone' WHERE country_code = v_code;
    v_got := public.desk_write_record(v_ids[6], (SELECT d.claim FROM public.desk_drafts d WHERE d.id = v_ids[6]), 'ready', NULL,
                                      'e2e harmful text', jsonb_build_array(jsonb_build_object('kind', 'guide', 'key', 'e2e')), v_new);
    v_got := v_got || (SELECT ':' || d.mark || ':' || d.mark_kept::text FROM public.desk_drafts d WHERE d.id = v_ids[6]);
    v_got := v_got || ' ' || public.desk_writer_level(v_code);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'desk.writer_back' AND a.meta ->> 'cause' = 'harmful'
                                                                        AND a.meta -> 'countries' @> to_jsonb(ARRAY[v_code::text]));
    IF v_got IS DISTINCT FROM 'ready:harmful:true draft 1' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (e): the returned harmful mark answered %', v_got;
    END IF;
    -- what was held stays for the next change: the handed one returns on the held text
    v_got := public.desk_write_redraft_core(v_third, false, ARRAY[v_ids[5]])::text;
    UPDATE public.desk_drafts SET state = 'claimed', claim = gen_random_uuid(), lease = now() + interval '3 minutes' WHERE id = v_ids[5];
    v_got := v_got || ' ' || public.desk_write_record(v_ids[5], (SELECT d.claim FROM public.desk_drafts d WHERE d.id = v_ids[5]), 'ready', NULL,
                                                      'e2e model text five', jsonb_build_array(jsonb_build_object('kind', 'guide', 'key', 'e2e')), v_third);
    v_got := v_got || (SELECT ':' || d.mark || ':' || d.mark_kept::text FROM public.desk_drafts d WHERE d.id = v_ids[5]);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'desk.draft_mark_kept' AND a.entity_id = ANY (v_ids::text[]));
    IF v_got IS DISTINCT FROM '1 ready:right:true 4' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (e): the next change answered %', v_got;
    END IF;
    -- (f)
    UPDATE public.desk_drafts SET mark_kept = true WHERE id = v_ids[3];
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := public.admin_desk_draft_mark(v_ids[3], 'right', NULL) ->> 'ok';
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || (SELECT ':' || d.mark || ':' || d.mark_kept::text FROM public.desk_drafts d WHERE d.id = v_ids[3]);
    IF v_got IS DISTINCT FROM 'true:right:false' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof (f): the mark by hand answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x7-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x7-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x7f1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key LIKE v_k || '%') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x7-file-1

DROP FUNCTION public.desk_own_words_fill_core(uuid[]);
INSERT INTO public.migration_marks (version) VALUES ('20261230130000') ON CONFLICT DO NOTHING;
