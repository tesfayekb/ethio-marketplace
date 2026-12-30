-- e2e-areas: admin-services, messages
-- cursor-stage3-x7 file 4 (docs/governance/briefs/cursor-stage3-x7-ruling-1.md):
--   ruling 1 point 2, THE SHARE SLIPS OVER A FULL SET ALONE: a change of the stamp empties every practice mark, so the
--   first marks to return are few. The share of the newest marks is read once there are as many as the bar's count.
--   The bar's numbers and answer stay. The comment on desk_write_claim says what a change of the stamp does.
-- Chained after the mark 20261230130200; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. desk_writer_bar(text), old md5 e4b0966648a086218906ba32d2d29089.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130200') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4: the mark 20261230130200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130300') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4: this file is already applied (mark 20261230130300)';
  END IF;
  IF to_regprocedure('public.desk_writer_slips(integer, integer, integer, integer)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_writer_bar(text)'::regprocedure)
     IS DISTINCT FROM 'e4b0966648a086218906ba32d2d29089' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4: the live desk_writer_bar is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. whether the newest marks are under the share
CREATE FUNCTION public.desk_writer_slips(p_marks integer, p_right integer, p_count integer, p_share integer)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $slips$
  -- fewer marks than the count say nothing yet; the count and the share are the caller's
  SELECT p_marks >= p_count AND p_right * 100 < p_marks * p_share
$slips$;
COMMENT ON FUNCTION public.desk_writer_slips(integer, integer, integer, integer) IS
  'cursor-stage3-x7 (ruling 1): whether a full set of marks, at least the count given, holds fewer right ones than the share given in 100.';
REVOKE ALL ON FUNCTION public.desk_writer_slips(integer, integer, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_slips(integer, integer, integer, integer) TO service_role;

-- ------------------------------------------------------------ 2. the bar, its share over a full set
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
  v_slipping := public.desk_writer_slips(v_recent, v_recent_right, c_reviews, c_right);
  RETURN jsonb_build_object(
    'reviewed', v_reviewed, 'right', v_right, 'harmful', v_harmful, 'since', v_since,
    -- days stays in the answer, which the level's page reads
    'needs', jsonb_build_object('reviews', c_reviews, 'right_percent', c_right, 'days', 0),
    'met', v_reviewed >= c_reviews AND v_right * 100 >= v_reviewed * c_right AND v_harmful <= c_harmful AND NOT v_slipping,
    'slipping', v_slipping);
END
$bar$;
REVOKE ALL ON FUNCTION public.desk_writer_bar(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_bar(text) TO service_role;

-- ------------------------------------------------------------ 3. what the claim says of itself: a comment alone
COMMENT ON FUNCTION public.desk_write_claim(integer, text) IS
  'cursor-stage3-x4 (contract 4), cursor-stage3-x5 (contract 2), cursor-stage3-x7 (contract 3): the drafts the desk writer answers now, at most two, each for three minutes and three tries; a change of the stamp drafts the practice questions again, a marked one keeping what it held.';

-- >>> BEGIN POST-CHECK
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.desk_writer_slips(integer, integer, integer, integer)'::regprocedure)
     IS DISTINCT FROM 'feb8e4c7dcb484304e035dd4c7524de9' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4: desk_writer_slips is not the body this file declares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_writer_bar(text)'::regprocedure)
     IS DISTINCT FROM '51653057bad066e4c7fa3de20e8f7ad5' THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4: desk_writer_bar is not the body this file declares';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x7-file-4
-- (a) closed; (b) the pure answer: no mark, one wrong among few, one mark under the count with none right, at the count
-- one right mark short of the share and at the share; (c) the bar under a scratch stamp with its count of marks, all made
-- now: one wrong too many, then at the share
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_stamp  text;
  v_needs  jsonb;
  v_count  integer;
  v_least  integer;
  v_wrong  integer;
  v_ans    jsonb;
  v_got    text := '';
  v_state  text;
  v_msg    text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x7f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_stamp := v_tag || '-stamp';
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('anon', 'public.desk_writer_slips(integer, integer, integer, integer)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_writer_slips(integer, integer, integer, integer)', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.desk_writer_slips(integer, integer, integer, integer)', 'EXECUTE')
       OR has_function_privilege('anon', 'public.desk_writer_bar(text)', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_writer_bar(text)', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.desk_writer_bar(text)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 4 proof (a): a function is open to a browser, or closed to the server';
    END IF;
    -- (b)
    v_got := public.desk_writer_slips(0, 0, 100, 97)::text;
    v_got := v_got || ' ' || public.desk_writer_slips(5, 4, 100, 97)::text;
    v_got := v_got || ' ' || public.desk_writer_slips(99, 0, 100, 97)::text;
    v_got := v_got || ' ' || public.desk_writer_slips(100, 96, 100, 97)::text;
    v_got := v_got || ' ' || public.desk_writer_slips(100, 97, 100, 97)::text;
    IF v_got IS DISTINCT FROM 'false false false true false' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 4 proof (b): the share answered %', v_got;
    END IF;
    -- (c): the count and the share are the bar's own; the fewest right marks that hold the share
    v_needs := public.desk_writer_bar(v_stamp) -> 'needs';
    v_count := (v_needs ->> 'reviews')::integer;
    v_least := ceil(v_count * (v_needs ->> 'right_percent')::integer / 100.0)::integer;
    v_got := '';
    FOREACH v_wrong IN ARRAY ARRAY[v_count - v_least + 1, v_count - v_least] LOOP
      INSERT INTO public.desk_drafts (question, state, body, stamp, mark, note, marked_at)
      SELECT v_tag, 'ready', 'e2e answer', v_stamp,
             CASE WHEN g <= v_wrong THEN 'wrong' ELSE 'right' END,
             CASE WHEN g <= v_wrong THEN 'e2e mig note' END, now()
        FROM generate_series(1, v_count) g;
      v_ans := public.desk_writer_bar(v_stamp);
      v_got := v_got || (v_ans ->> 'slipping') || ':' || (v_ans ->> 'met') || ':' || ((v_ans ->> 'reviewed')::integer = v_count)::text || ' ';
      DELETE FROM public.desk_drafts d WHERE d.stamp = v_stamp AND d.question = v_tag;
    END LOOP;
    IF v_got IS DISTINCT FROM 'true:false:true false:true:true ' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 4 proof (c): the bar answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x7-file-4-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x7-file-4-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.desk_drafts d WHERE d.question = v_tag) THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 4 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x7-file-4
INSERT INTO public.migration_marks (version) VALUES ('20261230130300') ON CONFLICT DO NOTHING;
