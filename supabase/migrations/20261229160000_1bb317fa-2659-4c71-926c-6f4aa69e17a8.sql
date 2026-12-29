-- e2e-areas: admin-services, messages
-- cursor-stage3-x5 file 1 (docs/governance/briefs/cursor-stage3-x5.md):
--   contract 2, A PRACTICE QUESTION IS DRAFTED AGAIN WHEN THE TASKS CHANGE: before the claim takes its drafts, every
--   practice question nobody marked, ready, handed over or left, whose stamp is another than the stamp in use, waits
--   again with nothing kept of the old try. A marked draft, a request's draft and a draft being written are not touched.
-- Chained after the mark 20261229161400; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback. desk_write_claim(integer, text), old md5 19895d6c296b6cb51121fa24d4ecfca5.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229161400') THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 1: the mark 20261229161400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229170000') THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 1: this file is already applied (mark 20261229170000)';
  END IF;
  IF to_regprocedure('public.desk_write_redraft_core(text, boolean, uuid[])') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_write_claim(integer, text)'::regprocedure)
     IS DISTINCT FROM '19895d6c296b6cb51121fa24d4ecfca5' THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 1: the live desk_write_claim is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the practice questions that wait again
CREATE FUNCTION public.desk_write_redraft_core(p_stamp text, p_changed boolean, p_only uuid[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $redraft$
DECLARE
  v_n integer;
BEGIN
  -- a draft that ran out of tries holds no stamp: it waits again only for the call that changes the stamp in use
  UPDATE public.desk_drafts d
     SET state = 'waiting', body = NULL, sources = '[]'::jsonb, why = NULL, stamp = NULL, claim = NULL, lease = NULL, tries = 0
   WHERE d.case_id IS NULL AND d.mark IS NULL AND d.state IN ('ready', 'handed', 'left')
     AND (d.stamp <> p_stamp OR (d.stamp IS NULL AND p_changed))
     AND (p_only IS NULL OR d.id = ANY (p_only));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$redraft$;
COMMENT ON FUNCTION public.desk_write_redraft_core(text, boolean, uuid[]) IS
  'cursor-stage3-x5 (contract 2): the unmarked practice questions of another stamp wait again; with a list of ids it touches those rows alone, and a proof calls it with one.';
REVOKE ALL ON FUNCTION public.desk_write_redraft_core(text, boolean, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_redraft_core(text, boolean, uuid[]) TO service_role;

-- ------------------------------------------------------------ 2. the claim
CREATE OR REPLACE FUNCTION public.desk_write_claim(p_limit integer, p_stamp text)
RETURNS TABLE (id uuid, claim uuid, trial boolean, request uuid, subject text, letter text, language text, country text, person uuid)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
BEGIN
  IF p_stamp IS NULL OR char_length(p_stamp) NOT BETWEEN 1 AND 200 THEN
    RAISE EXCEPTION 'desk_write_claim: a claim names the stamp of the tasks in use';
  END IF;
  -- the stamp in use, which the level's page counts the bar by
  UPDATE public.desk_writer_levels l SET stamp = p_stamp WHERE l.country_code IS NULL AND l.stamp IS DISTINCT FROM p_stamp;
  -- cursor-stage3-x5 (contract 2): a change of the tasks drafts the unmarked practice questions again
  PERFORM public.desk_write_redraft_core(p_stamp, FOUND);
  RETURN QUERY SELECT * FROM public.desk_write_claim_core(p_limit, NULL);
END
$claim$;
COMMENT ON FUNCTION public.desk_write_claim(integer, text) IS
  'cursor-stage3-x4 (contract 4), cursor-stage3-x5 (contract 2): the drafts the desk writer answers now, at most two, each for three minutes and three tries; a change of the stamp drafts the unmarked practice questions again.';
REVOKE ALL ON FUNCTION public.desk_write_claim(integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_write_claim(integer, text) TO service_role;

-- >>> BEGIN POST-CHECK
DO $postcheck$
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.desk_write_claim(integer, text)'::regprocedure)
     IS DISTINCT FROM 'd0f76b7a3aecb4ff0d538b1c084a7c13' THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 1: desk_write_claim is not the body this file declares';
  END IF;
END
$postcheck$;
-- <<< END POST-CHECK

-- >>> BEGIN PROOF cursor-stage3-x5-file-1
-- (a) closed; (b) an unmarked practice draft of another stamp waits again, ready or handed over, and a marked one, a
-- request's, one of the stamp in use, a waiting and a claimed one stay; (c) one left with no stamp waits again only for
-- the call that changes the stamp; (d) a second call changes nothing; (e) the one that waits again is claimed again
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_p       uuid := gen_random_uuid();
  v_lang    text;
  v_old     text;
  v_new     text;
  v_case    uuid;
  v_ready   uuid;
  v_handed  uuid;
  v_left    uuid;
  v_marked  uuid;
  v_request uuid;
  v_same    uuid;
  v_waiting uuid;
  v_claimed uuid;
  v_ids     uuid[];
  v_got     text;
  v_state   text;
  v_msg     text;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x5f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_old := v_tag || '-old';
    v_new := v_tag || '-new';
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_write_redraft_core(text, boolean, uuid[])', 'EXECUTE')
       OR has_function_privilege('anon', 'public.desk_write_redraft_core(text, boolean, uuid[])', 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.desk_write_claim(integer, text)', 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.desk_write_claim(integer, text)', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof (a): the claim is open to a browser or closed to the server';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof: a scratch code already exists';
    END IF;
    SELECT g.code INTO v_lang FROM public.languages g WHERE g.is_base AND g.enabled_public;
    IF v_lang IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof: no base language on the site'; END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_p, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('desk_assistant', v_code, true);
    INSERT INTO public.desk_writer_levels (country_code, level) VALUES (v_code, 'draft');
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code)
    VALUES ('help', 'e2e scratch', v_p, 'new', v_code) RETURNING id INTO v_case;
    INSERT INTO public.desk_drafts (question, home_country_code, language, state, body, sources, stamp, tries)
    VALUES (v_tag, v_code, v_lang, 'ready', 'e2e old answer', '[{"kind":"note","key":"e2e"}]'::jsonb, v_old, 2) RETURNING id INTO v_ready;
    INSERT INTO public.desk_drafts (question, home_country_code, language, state, why, stamp, tries)
    VALUES (v_tag, v_code, v_lang, 'handed', 'cannot', v_old, 1) RETURNING id INTO v_handed;
    INSERT INTO public.desk_drafts (question, home_country_code, language, state, tries)
    VALUES (v_tag, v_code, v_lang, 'left', 3) RETURNING id INTO v_left;
    INSERT INTO public.desk_drafts (question, home_country_code, language, state, body, stamp, mark, note, marked_at)
    VALUES (v_tag, v_code, v_lang, 'ready', 'e2e marked answer', v_old, 'wrong', 'an e2e mig note', now()) RETURNING id INTO v_marked;
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, language, state, body, stamp)
    VALUES (v_case, 1, 1, v_code, v_lang, 'ready', 'e2e request answer', v_old) RETURNING id INTO v_request;
    INSERT INTO public.desk_drafts (question, home_country_code, language, state, body, stamp)
    VALUES (v_tag, v_code, v_lang, 'ready', 'e2e current answer', v_new) RETURNING id INTO v_same;
    INSERT INTO public.desk_drafts (question, home_country_code, language, tries)
    VALUES (v_tag, v_code, v_lang, 1) RETURNING id INTO v_waiting;
    INSERT INTO public.desk_drafts (question, home_country_code, language, state, claim, lease, tries)
    VALUES (v_tag, v_code, v_lang, 'claimed', gen_random_uuid(), now() + interval '3 minutes', 1) RETURNING id INTO v_claimed;
    v_ids := ARRAY[v_ready, v_handed, v_left, v_marked, v_request, v_same, v_waiting, v_claimed];
    -- (b)
    v_got := public.desk_write_redraft_core(v_new, false, v_ids)::text;
    v_got := v_got || ' ' || (
      SELECT string_agg(d.state || ':' || coalesce(d.why, '-') || ':' || (d.body IS NOT NULL)::text || ':' || jsonb_array_length(d.sources) || ':'
                        || CASE d.stamp WHEN v_old THEN 'old' WHEN v_new THEN 'new' ELSE '-' END || ':' || d.tries || ':' || coalesce(d.mark, '-'),
                        ',' ORDER BY array_position(v_ids, d.id))
        FROM public.desk_drafts d WHERE d.id = ANY (v_ids));
    IF v_got IS DISTINCT FROM '2 waiting:-:false:0:-:0:-,waiting:-:false:0:-:0:-,left:-:false:0:-:3:-,ready:-:true:0:old:0:wrong,'
                              || 'ready:-:true:0:old:0:-,ready:-:true:0:new:0:-,waiting:-:false:0:-:1:-,claimed:-:false:0:-:1:-' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof (b): the drafts answered %', v_got;
    END IF;
    -- (c) and (d)
    v_got := public.desk_write_redraft_core(v_new, true, v_ids)::text;
    v_got := v_got || ' ' || (SELECT d.state || ':' || d.tries FROM public.desk_drafts d WHERE d.id = v_left);
    v_got := v_got || ' ' || public.desk_write_redraft_core(v_new, true, v_ids) || ' ' || public.desk_write_redraft_core(v_new, false, v_ids);
    IF v_got IS DISTINCT FROM '1 waiting:0 0 0' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof (c): the left draft and the second calls answered %', v_got;
    END IF;
    -- (e)
    v_got := (SELECT count(*) FROM public.desk_write_claim_core(1, ARRAY[v_ready]))::text;
    v_got := v_got || ' ' || (SELECT d.state || ':' || d.tries FROM public.desk_drafts d WHERE d.id = v_ready);
    IF v_got IS DISTINCT FROM '1 claimed:1' THEN
      RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof (e): the claim answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x5-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x5-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x5f1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x5 file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x5-file-1
INSERT INTO public.migration_marks (version) VALUES ('20261229170000') ON CONFLICT DO NOTHING;
