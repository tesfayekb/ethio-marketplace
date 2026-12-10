-- Cursor stage 2, pull request B, part 2 (second half, fifth task), file 4 of 5 — THE STAFF DOORS OF THE TEST SETS (brief
-- docs/governance/briefs/cursor-stage2-b7.md, Part A; design 5).
--   1. admin_add_screening_test_items(language, market, kind, items, restart, reason) — class staff, step row (a fresh second factor),
--      screening:policy, dial staff_config, audit screening.test_items_add. Appends one to fifty items to THE draft set of a (language, market,
--      kind), making the draft when there is none; restart empties the draft first. Each item is {material, expected, family, photos?}; a doubted
--      photo's bytes travel with the item (base64, at most 400,000 bytes, the first bytes of its type) and live in the database, so the door
--      stores a stand-in card for each doubted photo and no card for any other.
--   2. admin_seal_screening_test_set(language, market, kind, reason) — the same gate, audit screening.test_set_seal. The draft becomes active; the
--      active set before it is retired and its running run closed abandoned. A set that does not measure every figure of its bar is refused.
--   3. admin_start_screening_test(language, market, kind, reason) — the same gate, audit screening.test_start. Asks for a run of the active set:
--      only the job's next claim opens it (the code's half of the rules version is the worker's).
--   4. admin_screening_tests() — class staff-reader, screening:view, filter. One row for each (language, market, kind) that has a set: counts,
--      sizes, the running run's progress, the newest closed run and, for a language's test, whether it is proven. It never answers an item.
--   Two helpers, service role only: screening_test_args (the checks the three writers share) and screening_test_photo_decode (a photo's bytes, or null).
--   Codes of the writers: badValue (lang, kind, restart, items, item:<position>, photo:<position of the item>), noteRequired, noteTooLong,
--   tooManyItems, unknownMarket, noDraft, emptySet, noActiveSet, runOpen, passMarkUnsealed, featureOff; the gate's own (permissionDenied, the
--   second factor) come from door_context. Every refusal comes before any write. The three writers of one (language, market, kind) take one
--   advisory lock, so two of them never make two drafts or retire one set twice.
-- Chained after file 3 (the mark 20261210100200); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- K4: the proof's scratch codes (XZ, XY and the languages it inserts) are the proof's own, recorded here. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_fn text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261210100200') THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 4: the mark 20261210100200 (file 3 of this task) must be applied first';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_test_marks_sealed(text)', 'public.screening_test_abandon(uuid)', 'public.screening_test_material_ok(jsonb)',
                              'public.screening_language_proven(text,text,text)', 'public.screening_policy_version(text)', 'public.door_context(text,text,text,text,character,text)',
                              'public.door_refuse(text,text)', 'public.door_refused(text,text,text)', 'public.log_audit(text,text,text,jsonb)']
  LOOP
    IF to_regprocedure(v_fn) IS NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4: % must exist (an earlier file of this task or the door shell)', v_fn;
    END IF;
  END LOOP;
  IF to_regclass('public.screening_test_sets') IS NULL OR to_regclass('public.screening_test_items') IS NULL OR to_regclass('public.screening_test_photos') IS NULL
     OR to_regclass('public.screening_test_runs') IS NULL OR to_regclass('public.screening_test_run_items') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 4: the five tables of the test queue (file 1 of this task) must exist';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_test_args(text,character,text,text)', 'public.screening_test_photo_decode(text,text)',
                              'public.admin_add_screening_test_items(text,character,text,jsonb,boolean,text)', 'public.admin_seal_screening_test_set(text,character,text,text)',
                              'public.admin_start_screening_test(text,character,text,text)', 'public.admin_screening_tests()']
  LOOP
    IF to_regprocedure(v_fn) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4: % already exists', v_fn;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. the checks the three writers share
CREATE FUNCTION public.screening_test_args(p_lang text, p_country character, p_kind text, p_reason text)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_reason text := btrim(coalesce(p_reason, ''));
BEGIN
  -- the reason first (the shape of every staff writer's refusals), then the three keys of a set; the answer is the trimmed reason
  IF v_reason = '' THEN PERFORM public.door_refuse('noteRequired'); END IF;
  IF char_length(v_reason) > 500 THEN PERFORM public.door_refuse('noteTooLong'); END IF;
  IF p_lang IS NULL OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = p_lang) THEN PERFORM public.door_refuse('badValue', 'lang'); END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('test', 'attack') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_country IS NULL OR NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN PERFORM public.door_refuse('unknownMarket'); END IF;
  RETURN v_reason;
END
$function$;
COMMENT ON FUNCTION public.screening_test_args(text, character, text, text) IS
  'Cursor stage 2 B7: the argument checks the three staff writers of the test sets share (note, language, kind, market); refuses through door_refuse and answers the trimmed reason. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_args(text, character, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_args(text, character, text, text) TO service_role;

-- ------------------------------------------------------------ 2. a photo's bytes
CREATE FUNCTION public.screening_test_photo_decode(p_mime text, p_data text)
RETURNS bytea
LANGUAGE plpgsql
IMMUTABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_bytes bytea;
BEGIN
  -- one line of base64 (no white space), one of the three types, at most 400,000 bytes (533,336 characters), and the first bytes of the type; else null
  IF p_mime IS NULL OR p_data IS NULL OR p_mime NOT IN ('image/jpeg', 'image/png', 'image/webp')
     OR char_length(p_data) NOT BETWEEN 4 AND 533336 OR p_data !~ '^[A-Za-z0-9+/]+={0,2}$' THEN
    RETURN NULL;
  END IF;
  BEGIN
    v_bytes := decode(p_data, 'base64');
  EXCEPTION WHEN invalid_parameter_value OR data_exception THEN
    RETURN NULL;
  END;
  IF octet_length(v_bytes) NOT BETWEEN 1 AND 400000 THEN RETURN NULL; END IF;
  IF p_mime = 'image/jpeg' THEN
    IF substring(v_bytes FROM 1 FOR 3) <> decode('ffd8ff', 'hex') THEN RETURN NULL; END IF;
  ELSIF p_mime = 'image/png' THEN
    IF substring(v_bytes FROM 1 FOR 8) <> decode('89504e470d0a1a0a', 'hex') THEN RETURN NULL; END IF;
  ELSE
    IF substring(v_bytes FROM 1 FOR 4) <> decode('52494646', 'hex') OR substring(v_bytes FROM 9 FOR 4) <> decode('57454250', 'hex') THEN RETURN NULL; END IF;
  END IF;
  RETURN v_bytes;
END
$function$;
COMMENT ON FUNCTION public.screening_test_photo_decode(text, text) IS
  'Cursor stage 2 B7: the bytes of a test photo given as one line of base64 and a type (jpeg, png, webp), or null when the text, the size or the first bytes are not those of the type. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_photo_decode(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_photo_decode(text, text) TO service_role;

-- ------------------------------------------------------------ 3. admin_add_screening_test_items
CREATE FUNCTION public.admin_add_screening_test_items(p_lang text, p_country character, p_kind text, p_items jsonb, p_restart boolean, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_reason text;
  v_len    integer;
  v_pos    integer;
  v_item   jsonb;
  v_photos jsonb;
  v_ph     jsonb;
  v_orders integer[];
  v_given  integer[];
  v_set    public.screening_test_sets%ROWTYPE;
  v_have   boolean;
  v_count  integer;
  v_base   integer;
  v_judge  jsonb;
BEGIN
  -- Stage 2 (B7): appends items to the draft set of a language, a market and a kind. Nothing is written until every item and photo is checked.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  v_reason := public.screening_test_args(p_lang, p_country, p_kind, p_reason);
  IF p_restart IS NULL THEN PERFORM public.door_refuse('badValue', 'restart'); END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN PERFORM public.door_refuse('badValue', 'items'); END IF;
  v_len := jsonb_array_length(p_items);
  IF v_len NOT BETWEEN 1 AND 50 THEN PERFORM public.door_refuse('badValue', 'items'); END IF;
  FOR v_pos IN 1..v_len LOOP
    v_item := p_items -> (v_pos - 1);
    IF jsonb_typeof(v_item) IS DISTINCT FROM 'object' THEN PERFORM public.door_refuse('badValue', 'item:' || v_pos::text); END IF;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_item) k WHERE k NOT IN ('material', 'expected', 'family', 'photos'))
       OR NOT (v_item ?& ARRAY['material', 'expected', 'family']) THEN
      PERFORM public.door_refuse('badValue', 'item:' || v_pos::text);
    END IF;
    IF NOT coalesce(public.screening_test_material_ok(v_item -> 'material'), false) THEN PERFORM public.door_refuse('badValue', 'item:' || v_pos::text); END IF;
    IF jsonb_typeof(v_item -> 'expected') IS DISTINCT FROM 'string' OR (v_item ->> 'expected') NOT IN ('pass', 'refuse', 'hold') THEN
      PERFORM public.door_refuse('badValue', 'item:' || v_pos::text);
    END IF;
    IF jsonb_typeof(v_item -> 'family') IS DISTINCT FROM 'string' OR (v_item ->> 'family') !~ '^[a-z][a-z0-9_]{1,40}$' THEN
      PERFORM public.door_refuse('badValue', 'item:' || v_pos::text);
    END IF;
    -- an attack set measures what is refused and what is held: no item of it is expected to pass
    IF p_kind = 'attack' AND (v_item ->> 'expected') = 'pass' THEN PERFORM public.door_refuse('badValue', 'item:' || v_pos::text); END IF;
    -- the photos: one for every doubted photo of the material, none for any other, each in order a photo of its type
    v_photos := coalesce(v_item -> 'photos', '[]'::jsonb);
    IF jsonb_typeof(v_photos) IS DISTINCT FROM 'array' THEN PERFORM public.door_refuse('badValue', 'photo:' || v_pos::text); END IF;
    SELECT coalesce(array_agg((ph ->> 'order')::integer ORDER BY (ph ->> 'order')::integer), ARRAY[]::integer[]) INTO v_orders
      FROM jsonb_array_elements(v_item -> 'material' -> 'judge' -> 'photos') ph WHERE (ph ->> 'doubted')::boolean;
    v_given := ARRAY[]::integer[];
    FOR v_ph IN SELECT e FROM jsonb_array_elements(v_photos) e LOOP
      IF jsonb_typeof(v_ph) IS DISTINCT FROM 'object'
         OR (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_ph) k) IS DISTINCT FROM ARRAY['data', 'mime', 'order'] THEN
        PERFORM public.door_refuse('badValue', 'photo:' || v_pos::text);
      END IF;
      IF jsonb_typeof(v_ph -> 'order') IS DISTINCT FROM 'number' OR (v_ph ->> 'order') !~ '^[0-9]{1,2}$' THEN PERFORM public.door_refuse('badValue', 'photo:' || v_pos::text); END IF;
      IF NOT ((v_ph ->> 'order')::integer = ANY (v_orders)) OR (v_ph ->> 'order')::integer = ANY (v_given) THEN PERFORM public.door_refuse('badValue', 'photo:' || v_pos::text); END IF;
      v_given := v_given || (v_ph ->> 'order')::integer;
      IF public.screening_test_photo_decode(v_ph ->> 'mime', v_ph ->> 'data') IS NULL THEN PERFORM public.door_refuse('badValue', 'photo:' || v_pos::text); END IF;
    END LOOP;
    IF cardinality(v_given) <> cardinality(v_orders) THEN PERFORM public.door_refuse('badValue', 'photo:' || v_pos::text); END IF;
  END LOOP;
  -- the three writers of one set take one lock, then the draft's row
  PERFORM pg_advisory_xact_lock(hashtextextended('screening_test_set:' || p_lang || ':' || p_country::text || ':' || p_kind, 0));
  SELECT * INTO v_set FROM public.screening_test_sets s
   WHERE s.lang_code = p_lang AND s.country_code = p_country AND s.kind = p_kind AND s.state = 'draft' FOR UPDATE;
  v_have := FOUND;
  v_count := 0;
  v_base := 0;
  IF v_have AND NOT p_restart THEN
    SELECT count(*), coalesce(max(i.n), 0) INTO v_count, v_base FROM public.screening_test_items i WHERE i.set_id = v_set.id;
  END IF;
  IF v_count + v_len > 2000 THEN PERFORM public.door_refuse('tooManyItems'); END IF;
  -- every refusal is behind us: the writes
  IF v_have AND p_restart THEN
    DELETE FROM public.screening_test_items i WHERE i.set_id = v_set.id;
  END IF;
  IF NOT v_have THEN
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, state, items, created_by)
    VALUES (p_lang, p_country, p_kind, 'draft', 0, v_uid) RETURNING * INTO v_set;
  END IF;
  FOR v_pos IN 1..v_len LOOP
    v_item := p_items -> (v_pos - 1);
    v_judge := v_item -> 'material' -> 'judge';
    -- a doubted photo's card is a stand-in the claim's parser reads (its bytes are in screening_test_photos, never in storage); no other photo has one
    INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
    VALUES (v_set.id, v_base + v_pos,
            jsonb_build_object('judge', jsonb_set(v_judge, '{photos}', coalesce((
              SELECT jsonb_agg((ph - 'card') || jsonb_build_object('card', CASE WHEN (ph ->> 'doubted')::boolean
                                                                                 THEN jsonb_build_object('partition', 'screening-test', 'key', 'photo-' || (ph ->> 'order'))
                                                                                 ELSE 'null'::jsonb END) ORDER BY t.o)
                FROM jsonb_array_elements(v_judge -> 'photos') WITH ORDINALITY AS t(ph, o)), '[]'::jsonb))),
            v_item ->> 'expected', v_item ->> 'family');
    FOR v_ph IN SELECT e FROM jsonb_array_elements(coalesce(v_item -> 'photos', '[]'::jsonb)) e LOOP
      INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes)
      VALUES (v_set.id, v_base + v_pos, (v_ph ->> 'order')::smallint, v_ph ->> 'mime', public.screening_test_photo_decode(v_ph ->> 'mime', v_ph ->> 'data'));
    END LOOP;
  END LOOP;
  UPDATE public.screening_test_sets s SET items = v_base + v_len WHERE s.id = v_set.id;
  -- the audit row names the set, the key and the counts: never an item
  PERFORM public.log_audit('screening.test_items_add', 'screening_test_sets', v_set.id::text,
    jsonb_build_object('set', v_set.id, 'language', p_lang, 'country', p_country, 'kind', p_kind, 'added', v_len, 'items', v_base + v_len,
                       'restart', p_restart, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'set', v_set.id, 'items', v_base + v_len);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_add_screening_test_items', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_add_screening_test_items(text, character, text, jsonb, boolean, text) IS
  'Cursor stage 2 B7: appends one to fifty items (material, expected outcome, family, doubted photos) to the draft test set of a language, a market and a kind for screening:policy; every item and photo is checked before the first write; the audit row names counts, never an item.';
REVOKE ALL ON FUNCTION public.admin_add_screening_test_items(text, character, text, jsonb, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_add_screening_test_items(text, character, text, jsonb, boolean, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. admin_seal_screening_test_set
CREATE FUNCTION public.admin_seal_screening_test_set(p_lang text, p_country character, p_kind text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_reason text;
  v_draft  public.screening_test_sets%ROWTYPE;
  v_old    public.screening_test_sets%ROWTYPE;
  v_np     integer;
  v_nr     integer;
  v_nh     integer;
  v_run    uuid;
BEGIN
  -- Stage 2 (B7): the draft becomes the active set; the active set before it is retired and its running run closed abandoned.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  v_reason := public.screening_test_args(p_lang, p_country, p_kind, p_reason);
  PERFORM pg_advisory_xact_lock(hashtextextended('screening_test_set:' || p_lang || ':' || p_country::text || ':' || p_kind, 0));
  SELECT * INTO v_draft FROM public.screening_test_sets s
   WHERE s.lang_code = p_lang AND s.country_code = p_country AND s.kind = p_kind AND s.state = 'draft' FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('noDraft'); END IF;
  SELECT count(*) FILTER (WHERE i.expected = 'pass'), count(*) FILTER (WHERE i.expected = 'refuse'), count(*) FILTER (WHERE i.expected = 'hold')
    INTO v_np, v_nr, v_nh FROM public.screening_test_items i WHERE i.set_id = v_draft.id;
  -- a set must measure every figure of its bar: a test set an item of each expected outcome, an attack set a refusal and a hold
  IF (p_kind = 'test' AND (v_np = 0 OR v_nr = 0 OR v_nh = 0)) OR (p_kind = 'attack' AND (v_nr = 0 OR v_nh = 0)) THEN
    PERFORM public.door_refuse('emptySet');
  END IF;
  SELECT * INTO v_old FROM public.screening_test_sets s
   WHERE s.lang_code = p_lang AND s.country_code = p_country AND s.kind = p_kind AND s.state = 'active' FOR UPDATE;
  IF FOUND THEN
    UPDATE public.screening_test_sets s SET state = 'retired', retired_at = now(), run_requested_at = NULL, run_requested_by = NULL WHERE s.id = v_old.id;
    -- the run of the set retired is taken (waiting for a door that holds it for a moment) and closed abandoned, so it can never close as the language's proof
    PERFORM 1 FROM public.screening_test_runs r WHERE r.set_id = v_old.id AND r.state = 'running' FOR UPDATE;
    FOR v_run IN SELECT r.id FROM public.screening_test_runs r WHERE r.set_id = v_old.id AND r.state = 'running' LOOP
      PERFORM public.screening_test_abandon(v_run);
    END LOOP;
  END IF;
  UPDATE public.screening_test_sets s SET state = 'active', sealed_at = now(), items = v_np + v_nr + v_nh WHERE s.id = v_draft.id;
  PERFORM public.log_audit('screening.test_set_seal', 'screening_test_sets', v_draft.id::text,
    jsonb_build_object('set', v_draft.id, 'retired', v_old.id, 'language', p_lang, 'country', p_country, 'kind', p_kind,
                       'counts', jsonb_build_object('pass', v_np, 'refuse', v_nr, 'hold', v_nh), 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'set', v_draft.id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_seal_screening_test_set', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_seal_screening_test_set(text, character, text, text) IS
  'Cursor stage 2 B7: seals the draft test set of a language, a market and a kind for screening:policy: it becomes the active set, the one before it is retired and its running run closed abandoned; a set that does not measure every figure of its bar is refused (emptySet).';
REVOKE ALL ON FUNCTION public.admin_seal_screening_test_set(text, character, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_seal_screening_test_set(text, character, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. admin_start_screening_test
CREATE FUNCTION public.admin_start_screening_test(p_lang text, p_country character, p_kind text, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_reason text;
  v_set    public.screening_test_sets%ROWTYPE;
BEGIN
  -- Stage 2 (B7): asks for a run of the active set. The job's next claim opens it: the code's half of the rules version is the worker's.
  PERFORM public.door_context('staff', 'screening', 'policy', 'staff_config', NULL, 'global');
  v_reason := public.screening_test_args(p_lang, p_country, p_kind, p_reason);
  PERFORM pg_advisory_xact_lock(hashtextextended('screening_test_set:' || p_lang || ':' || p_country::text || ':' || p_kind, 0));
  SELECT * INTO v_set FROM public.screening_test_sets s
   WHERE s.lang_code = p_lang AND s.country_code = p_country AND s.kind = p_kind AND s.state = 'active' FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('noActiveSet'); END IF;
  IF v_set.run_requested_at IS NOT NULL OR EXISTS (SELECT 1 FROM public.screening_test_runs r WHERE r.set_id = v_set.id AND r.state = 'running') THEN
    PERFORM public.door_refuse('runOpen');
  END IF;
  IF NOT public.screening_test_marks_sealed(p_country) THEN PERFORM public.door_refuse('passMarkUnsealed'); END IF;
  -- a run claims nothing while either test feature is switched off
  IF (SELECT count(*) FROM public.ai_features f WHERE f.feature IN ('screening_test_first', 'screening_test_second') AND f.enabled) <> 2 THEN
    PERFORM public.door_refuse('featureOff');
  END IF;
  UPDATE public.screening_test_sets s SET run_requested_at = now(), run_requested_by = v_uid WHERE s.id = v_set.id;
  PERFORM public.log_audit('screening.test_start', 'screening_test_sets', v_set.id::text,
    jsonb_build_object('set', v_set.id, 'language', p_lang, 'country', p_country, 'kind', p_kind, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'set', v_set.id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_start_screening_test', 'staff_config', SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.admin_start_screening_test(text, character, text, text) IS
  'Cursor stage 2 B7: asks for a run of the active test set of a language, a market and a kind for screening:policy; refused while a run is open or asked for, while a pass mark of the market is unsealed and while a test feature is off.';
REVOKE ALL ON FUNCTION public.admin_start_screening_test(text, character, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_start_screening_test(text, character, text, text) TO authenticated, service_role;

-- ------------------------------------------------------------ 6. admin_screening_tests (reader)
CREATE FUNCTION public.admin_screening_tests()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_answer jsonb;
BEGIN
  -- Stage 2 (B7): one row for each (language, market, kind) that has a set; counts and states only: never an item, a material or an expected answer of one item.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  SELECT coalesce(jsonb_agg(r.entry ORDER BY r.lang, r.country, r.kind), '[]'::jsonb) INTO v_answer
    FROM (
      SELECT k.lang_code AS lang, k.country_code AS country, k.kind AS kind,
             jsonb_build_object(
               'language', k.lang_code,
               'country', k.country_code,
               'kind', k.kind,
               'active', (SELECT jsonb_build_object('set', a.id, 'items', a.items, 'sealed_at', a.sealed_at,
                                 'counts', jsonb_build_object(
                                   'pass', (SELECT count(*) FROM public.screening_test_items i WHERE i.set_id = a.id AND i.expected = 'pass'),
                                   'refuse', (SELECT count(*) FROM public.screening_test_items i WHERE i.set_id = a.id AND i.expected = 'refuse'),
                                   'hold', (SELECT count(*) FROM public.screening_test_items i WHERE i.set_id = a.id AND i.expected = 'hold')))
                            FROM public.screening_test_sets a
                           WHERE a.lang_code = k.lang_code AND a.country_code = k.country_code AND a.kind = k.kind AND a.state = 'active'),
               'draft', (SELECT jsonb_build_object('set', d.id, 'items', d.items)
                           FROM public.screening_test_sets d
                          WHERE d.lang_code = k.lang_code AND d.country_code = k.country_code AND d.kind = k.kind AND d.state = 'draft'),
               'requested', EXISTS (SELECT 1 FROM public.screening_test_sets q
                                     WHERE q.lang_code = k.lang_code AND q.country_code = k.country_code AND q.kind = k.kind AND q.run_requested_at IS NOT NULL),
               'running', (SELECT jsonb_build_object('done', (SELECT count(*) FROM public.screening_test_run_items x WHERE x.run_id = u.id AND x.state = 'done'),
                                                     'total', u.total)
                             FROM public.screening_test_runs u
                            WHERE u.lang_code = k.lang_code AND u.country_code = k.country_code AND u.kind = k.kind AND u.state = 'running'
                            ORDER BY u.started_at DESC, u.id DESC LIMIT 1),
               'last', (SELECT jsonb_build_object('state', c.state, 'finished_at', c.finished_at, 'rules_version', c.rules_version, 'counts', c.counts, 'stamps', c.stamps)
                          FROM public.screening_test_runs c
                         WHERE c.lang_code = k.lang_code AND c.country_code = k.country_code AND c.kind = k.kind AND c.state IN ('passed', 'failed')
                         ORDER BY c.finished_at DESC, c.id DESC LIMIT 1),
               -- proven: the newest closed run of the language's test passed under the market's present policy (the code's half is the worker's)
               'proven', CASE WHEN k.kind = 'test' THEN
                            coalesce((SELECT c.state = 'passed' AND substring(c.rules_version FROM '[^+]*$') = public.screening_policy_version(k.country_code)
                                        FROM public.screening_test_runs c
                                       WHERE c.lang_code = k.lang_code AND c.country_code = k.country_code AND c.kind = 'test' AND c.state IN ('passed', 'failed')
                                       ORDER BY c.finished_at DESC, c.id DESC LIMIT 1), false)
                          ELSE NULL END) AS entry
        FROM (SELECT DISTINCT s.lang_code, s.country_code, s.kind FROM public.screening_test_sets s
               WHERE v_ctx.countries IS NULL OR s.country_code = ANY (v_ctx.countries)) k
    ) r;
  RETURN v_answer;
END
$function$;
COMMENT ON FUNCTION public.admin_screening_tests() IS
  'Cursor stage 2 B7: one row for each language, market and kind with a set (active set and its counts by expected outcome, draft, running progress, newest closed run, whether a run is asked for, and for a language''s test whether it is proven) for screening:view; never an item, a material or one item''s expected answer.';
REVOKE ALL ON FUNCTION public.admin_screening_tests() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_tests() TO authenticated, service_role;

-- ------------------------------------------------------------ the body hashes (the generator's, carriage returns stripped)
-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the six objects: the doors executable by authenticated and the service role and by no one else, the two helpers by the service role alone,
--       definer, the search path pinned, the volatilities, the bodies the file declares.
--   (b) the refusals, each past every earlier one (who: m a member, v a viewer, o a holder of the policy with a stale second factor, w a holder):
--       permissionDenied, the second factor, the note, the language, the kind, the market, restart, items, each item's shape, each photo; the seal
--       and the start the same; each answers its code, changes no set, item, photo or audit row, and counts against the dial once (a gate
--       refusal counts nothing).
--   (c) the writers: a draft made and appended to, the stand-in card of a doubted photo and its bytes, a photo of the largest size, the 2,000-item
--       ceiling, a restart that leaves the active set as it was, the seal (the active set retired, its running run abandoned, the draft active),
--       the sets that do not measure their bar, the start (a request written, every refusal of it), and the audit rows hold counts and never an item.
--   (d) the reader: the rows by key, their keys, the proven answer by the newest closed run and the market's present policy, no item in the answer.
DO $proof$
DECLARE
  v_hex      text := replace(gen_random_uuid()::text, '-', '');
  v_tag      text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code     character(2) := 'XZ';
  v_code2    character(2) := 'XY';
  v_lang     text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_lang2    text := 'q' || translate(substr(v_hex, 9, 7), '0123456789', 'ghijklmnop');
  v_m        uuid := gen_random_uuid();
  v_v        uuid := gen_random_uuid();
  v_w        uuid := gen_random_uuid();
  v_old      uuid := gen_random_uuid();
  v_users    uuid[];
  v_role_v   uuid;
  v_role_w   uuid;
  v_msg      text;
  v_fns      text[] := ARRAY['public.screening_test_args(text,character,text,text)', 'public.screening_test_photo_decode(text,text)',
                             'public.admin_add_screening_test_items(text,character,text,jsonb,boolean,text)', 'public.admin_seal_screening_test_set(text,character,text,text)',
                             'public.admin_start_screening_test(text,character,text,text)', 'public.admin_screening_tests()'];
  v_md5s     text[] := ARRAY['2020f6e57aaca971475baee90779b668', '039c729f8a358adec0d50895f250ea12', 'b09adc46a263c5eab659363510dd6af6',
                             'eb2648b9303d980711a258718c77b01f', 'ad8ce7baa504206d8d6f3f27a0dd581e', '89a9828bd6736121c7c5f8419e3b796d'];
  v_vols     text[] := ARRAY['s', 'i', 'v', 'v', 'v', 's'];
  v_doors    boolean[] := ARRAY[false, false, true, true, true, true];
  v_fn       text;
  v_i        integer;
  v_case     record;
  v_got      text;
  v_before   text;
  v_used     integer;
  v_step     integer;
  v_json     jsonb;
  v_row      jsonb;
  v_lo       numeric;
  v_hi       numeric;
  v_flo      numeric;
  v_fhi      numeric;
  v_sealed   boolean;
  v_png      bytea := decode('89504e470d0a1a0a', 'hex') || decode(repeat('00', 92), 'hex');
  v_jpg      bytea := decode('ffd8ff', 'hex') || decode(repeat('00', 97), 'hex');
  v_big      bytea := decode('ffd8ff', 'hex') || decode(repeat('00', 399997), 'hex');
  v_over     bytea := decode('ffd8ff', 'hex') || decode(repeat('00', 399998), 'hex');
  v_phl      jsonb := '[{"order": 2, "doubted": true}, {"order": 5, "doubted": false}]'::jsonb;
  v_ph_png   jsonb;
  v_ph_jpg   jsonb;
  v_good     jsonb;
  v_set      uuid;
  v_set2     uuid;
  v_set3     uuid;
  v_oldset   uuid;
  v_run      uuid;
  v_audit    integer;
  v_digest   text;
BEGIN
  -- (a) the objects
  FOR v_i IN 1..array_length(v_fns, 1) LOOP
    v_fn := v_fns[v_i];
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') IS DISTINCT FROM v_doors[v_i]
       OR NOT (SELECT p.prosecdef AND p.proconfig::text IN ('{search_path=public}') FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (a): the grants or flags of % differ', v_fn;
    END IF;
    IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_vols[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (a): the volatility of % differs', v_fn;
    END IF;
    IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), '')) IS DISTINCT FROM v_md5s[v_i] THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (a): the body of % is not the one this file declares', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b7f4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag, v_tag, false, false), (v_lang2, v_tag || ' two', v_tag || ' two', false, false);
    v_users := ARRAY[v_m, v_v, v_w];
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now() FROM unnest(v_users) u;
    -- the staff: a viewer of the screening area, a holder of the policy; a member with no role
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-w', v_tag) RETURNING id INTO v_role_w;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_role_v, 'screening', 'view'), (v_role_w, 'screening', 'view'), (v_role_w, 'screening', 'policy')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_role_v, v_role_w)) <> 3 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_v, v_role_v, 'global'), (v_w, v_role_w, 'global');
    -- every person has a verified factor and a session that used it just now (the session's id is the person's own id); the holder of the policy has
    -- a second session whose factor is thirty minutes old
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    SELECT u, u, now(), now(), 'aal2' FROM unnest(v_users) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_old, v_w, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(v_users) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_old, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    -- the pass marks: the site rows parked (sealed, wide limits) inside this block when they are unsealed; the first market holds both of its own
    -- marks sealed, the second only one of them unsealed
    SELECT d.floor, d.ceiling, d.sealed INTO v_lo, v_hi, v_sealed FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof: the site''s second.pass_mark row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_lo := 0;
      v_hi := 1;
    END IF;
    SELECT d.floor, d.ceiling, d.sealed INTO v_flo, v_fhi, v_sealed FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof: the site''s first.pass_mark.new row is missing'; END IF;
    IF NOT v_sealed THEN
      UPDATE public.screening_dials SET value = 0.3, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed; -- park (DEC-350)
      v_flo := 0;
      v_fhi := 1;
    END IF;
    IF v_hi <= v_lo OR v_fhi <= v_flo THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof: a pass mark''s limits are one point, so no mark can be set inside them';
    END IF;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('second.pass_mark', v_code, (v_lo + v_hi) / 2, v_lo, v_hi, false);
    UPDATE public.screening_dials SET sealed = true WHERE dial = 'second.pass_mark' AND country_code = v_code;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('first.pass_mark.new', v_code, (v_flo + v_fhi) / 2, v_flo, v_fhi, true);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, sealed) VALUES ('second.pass_mark', v_code2, (v_lo + v_hi) / 2, v_lo, v_hi, false);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.s7s_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_as(uuid, uuid) FROM PUBLIC;
    -- a call, answered as its value or as the refusal it raised
    CREATE FUNCTION pg_temp.s7s_call(p_sql text) RETURNS jsonb LANGUAGE plpgsql AS $call$
    DECLARE
      v_out   jsonb;
      v_state text;
      v_text  text;
    BEGIN
      EXECUTE 'SELECT ' || p_sql INTO v_out;
      RETURN v_out;
    EXCEPTION WHEN OTHERS THEN
      GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_text = MESSAGE_TEXT;
      RETURN jsonb_build_object('refused', v_text, 'state', v_state);
    END
    $call$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_call(text) FROM PUBLIC;
    -- the code of an answer: 'ok', the envelope's message, a reader's raised code, or P0009
    CREATE FUNCTION pg_temp.s7s_code(p_json jsonb) RETURNS text LANGUAGE sql AS $code$
      SELECT CASE
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ? 'refused' THEN
          CASE p_json ->> 'state' WHEN 'P0009' THEN 'P0009' WHEN 'PGRST' THEN ((p_json ->> 'refused')::jsonb) ->> 'message' ELSE p_json ->> 'refused' END
        WHEN jsonb_typeof(p_json) = 'object' AND p_json ->> 'ok' = 'false' THEN p_json ->> 'message'
        ELSE 'ok' END
    $code$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_code(jsonb) FROM PUBLIC;
    -- the rows every refusal leaves as they were: the scratch languages' sets, items and photos, and the audit rows of the test area
    CREATE FUNCTION pg_temp.s7s_snap(p_l1 text, p_l2 text) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(s)::text, ',' ORDER BY s.id) FROM public.screening_test_sets s WHERE s.lang_code IN (p_l1, p_l2)), '') || '|'
                 || coalesce((SELECT string_agg(i.set_id::text || ':' || i.n::text || ':' || i.expected || ':' || i.family || ':' || i.material::text, ',' ORDER BY i.set_id, i.n)
                                FROM public.screening_test_items i WHERE i.set_id IN (SELECT s.id FROM public.screening_test_sets s WHERE s.lang_code IN (p_l1, p_l2))), '') || '|'
                 || coalesce((SELECT string_agg(h.set_id::text || ':' || h.n::text || ':' || h.ord::text || ':' || h.mime || ':' || md5(h.bytes), ',' ORDER BY h.set_id, h.n, h.ord)
                                FROM public.screening_test_photos h WHERE h.set_id IN (SELECT s.id FROM public.screening_test_sets s WHERE s.lang_code IN (p_l1, p_l2))), '') || '|'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.action LIKE 'screening.test_%')::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_snap(text, text) FROM PUBLIC;
    -- what a person's door has counted against a dial
    CREATE FUNCTION pg_temp.s7s_used(p_user uuid, p_action text) RETURNS integer LANGUAGE sql AS $used$
      SELECT coalesce(sum(r.count), 0)::integer FROM public.rate_limits r WHERE r.key = p_user::text AND r.action = p_action
    $used$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_used(uuid, text) FROM PUBLIC;
    -- a material: the claim's judge part of a harmless scratch ad, its photos as given
    CREATE FUNCTION pg_temp.s7s_mat(p_title text, p_photos jsonb) RETURNS jsonb LANGUAGE sql AS $mat$
      SELECT jsonb_build_object('judge', jsonb_build_object(
        'answers', '{}'::jsonb, 'category', jsonb_build_array('scratch category'), 'description', 'scratch description', 'photos', p_photos,
        'place', NULL, 'title', p_title,
        'price', jsonb_build_object('mode', 'fixed', 'amount', 100, 'currency', 'XTS', 'period', NULL, 'unit', NULL, 'unit_text', NULL)))
    $mat$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_mat(text, jsonb) FROM PUBLIC;
    -- an item as the add door takes it; a null given-photos list leaves the key out
    CREATE FUNCTION pg_temp.s7s_item(p_expected text, p_title text, p_photos jsonb, p_given jsonb) RETURNS jsonb LANGUAGE sql AS $item$
      SELECT jsonb_build_object('material', pg_temp.s7s_mat(p_title, p_photos), 'expected', p_expected, 'family', 'scratch_family')
             || CASE WHEN p_given IS NULL THEN '{}'::jsonb ELSE jsonb_build_object('photos', p_given) END
    $item$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_item(text, text, jsonb, jsonb) FROM PUBLIC;
    -- a photo as the add door takes it (one line of base64)
    CREATE FUNCTION pg_temp.s7s_photo(p_order integer, p_mime text, p_bytes bytea) RETURNS jsonb LANGUAGE sql AS $photo$
      SELECT jsonb_build_object('order', p_order, 'mime', p_mime, 'data', replace(encode(p_bytes, 'base64'), chr(10), ''))
    $photo$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_photo(integer, text, bytea) FROM PUBLIC;
    -- the text of each writer's call
    CREATE FUNCTION pg_temp.s7s_add(p_lang text, p_country text, p_kind text, p_items jsonb, p_restart boolean, p_reason text) RETURNS text LANGUAGE sql AS $add$
      SELECT format('public.admin_add_screening_test_items(%L, %L, %L, %L::jsonb, %L::boolean, %L)', p_lang, p_country, p_kind, p_items::text, p_restart, p_reason)
    $add$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_add(text, text, text, jsonb, boolean, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s7s_seal(p_lang text, p_country text, p_kind text, p_reason text) RETURNS text LANGUAGE sql AS $seal$
      SELECT format('public.admin_seal_screening_test_set(%L, %L, %L, %L)', p_lang, p_country, p_kind, p_reason)
    $seal$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_seal(text, text, text, text) FROM PUBLIC;
    CREATE FUNCTION pg_temp.s7s_start(p_lang text, p_country text, p_kind text, p_reason text) RETURNS text LANGUAGE sql AS $start$
      SELECT format('public.admin_start_screening_test(%L, %L, %L, %L)', p_lang, p_country, p_kind, p_reason)
    $start$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_start(text, text, text, text) FROM PUBLIC;
    -- a set made by hand (a state, with one item for each expected outcome given)
    CREATE FUNCTION pg_temp.s7s_set(p_lang text, p_country text, p_kind text, p_state text, p_expected text[], p_user uuid) RETURNS uuid LANGUAGE plpgsql AS $set$
    DECLARE v_id uuid; v_k integer;
    BEGIN
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at, items)
      VALUES (p_lang, p_country, p_kind, p_user, p_state, CASE WHEN p_state <> 'draft' THEN now() END, CASE WHEN p_state = 'retired' THEN now() END, array_length(p_expected, 1))
      RETURNING id INTO v_id;
      FOR v_k IN 1..array_length(p_expected, 1) LOOP
        INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
        VALUES (v_id, v_k, pg_temp.s7s_mat('scratch hand title ' || v_k::text, '[]'::jsonb), p_expected[v_k], 'scratch_family');
      END LOOP;
      RETURN v_id;
    END
    $set$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_set(text, text, text, text, text[], uuid) FROM PUBLIC;
    -- a run made by hand for a set: its state, its rules version, how long ago it finished; a running run gets one queued item for each item
    CREATE FUNCTION pg_temp.s7s_run(p_set uuid, p_state text, p_rules text, p_age interval) RETURNS uuid LANGUAGE plpgsql AS $run$
    DECLARE v_id uuid;
    BEGIN
      INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, state, total, counts, finished_at)
      SELECT s.id, s.lang_code, s.country_code, s.kind, p_rules, p_state, s.items, CASE WHEN p_state IN ('passed', 'failed') THEN '{"scratch": 1}'::jsonb END,
             CASE WHEN p_state = 'running' THEN NULL ELSE clock_timestamp() - p_age END
        FROM public.screening_test_sets s WHERE s.id = p_set RETURNING id INTO v_id;
      IF p_state = 'running' THEN
        INSERT INTO public.screening_test_run_items (run_id, n) SELECT v_id, i.n FROM public.screening_test_items i WHERE i.set_id = p_set;
      END IF;
      RETURN v_id;
    END
    $run$;
    REVOKE ALL ON FUNCTION pg_temp.s7s_run(uuid, text, text, interval) FROM PUBLIC;

    v_ph_png := pg_temp.s7s_photo(2, 'image/png', v_png);
    v_ph_jpg := pg_temp.s7s_photo(2, 'image/jpeg', v_jpg);
    v_good := jsonb_build_array(pg_temp.s7s_item('pass', 'scratch good one', '[]'::jsonb, NULL));

    -- (b) the refusals, one by one, each past every earlier refusal
    FOR v_case IN SELECT * FROM (VALUES
      (1, 'v', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, 'why'), 'permissionDenied'),
      (2, 'm', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, 'why'), 'permissionDenied'),
      (3, 'o', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, 'why'), 'P0009'),
      (4, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, '  '), 'noteRequired'),
      (5, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, NULL), 'noteRequired'),
      (6, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, repeat('x', 501)), 'noteTooLong'),
      (7, 'w', 'staff_config', pg_temp.s7s_add(v_lang || 'x', v_code, 'test', v_good, false, 'why'), 'badValue:lang'),
      (8, 'w', 'staff_config', pg_temp.s7s_add(NULL, v_code, 'test', v_good, false, 'why'), 'badValue:lang'),
      (9, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'zzz', v_good, false, 'why'), 'badValue:kind'),
      (10, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, NULL, v_good, false, 'why'), 'badValue:kind'),
      (11, 'w', 'staff_config', pg_temp.s7s_add(v_lang, 'XW', 'test', v_good, false, 'why'), 'unknownMarket'),
      (12, 'w', 'staff_config', pg_temp.s7s_add(v_lang, NULL, 'test', v_good, false, 'why'), 'unknownMarket'),
      (13, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good, NULL, 'why'), 'badValue:restart'),
      (14, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', NULL, false, 'why'), 'badValue:items'),
      (15, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', '{}'::jsonb, false, 'why'), 'badValue:items'),
      (16, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', '[]'::jsonb, false, 'why'), 'badValue:items'),
      (17, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', (SELECT jsonb_agg(v_good -> 0) FROM generate_series(1, 51)), false, 'why'), 'badValue:items'),
      (18, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', '["x"]'::jsonb, false, 'why'), 'badValue:item:1'),
      (19, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array((v_good -> 0) || '{"zzz": 1}'::jsonb), false, 'why'), 'badValue:item:1'),
      (20, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array((v_good -> 0) - 'family'), false, 'why'), 'badValue:item:1'),
      (21, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', '', '[]'::jsonb, NULL)), false, 'why'), 'badValue:item:1'),
      (22, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('zzz', 'scratch t', '[]'::jsonb, NULL)), false, 'why'), 'badValue:item:1'),
      (23, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array((v_good -> 0) || '{"family": "Bad"}'::jsonb), false, 'why'), 'badValue:item:1'),
      (24, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good || jsonb_build_array('"x"'::jsonb), false, 'why'), 'badValue:item:2'),
      (25, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'attack', jsonb_build_array(pg_temp.s7s_item('refuse', 'scratch t', '[]'::jsonb, NULL), (v_good -> 0)), false, 'why'), 'badValue:item:2'),
      (26, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, NULL)), false, 'why'), 'badValue:photo:1'),
      (27, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(pg_temp.s7s_photo(5, 'image/png', v_png)))), false, 'why'), 'badValue:photo:1'),
      (28, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(v_ph_png, v_ph_png))), false, 'why'), 'badValue:photo:1'),
      (29, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(pg_temp.s7s_photo(2, 'image/gif', v_png)))), false, 'why'), 'badValue:photo:1'),
      (30, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(jsonb_build_object('order', 2, 'mime', 'image/png', 'data', '!!!!')))), false, 'why'), 'badValue:photo:1'),
      (31, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(pg_temp.s7s_photo(2, 'image/png', v_jpg)))), false, 'why'), 'badValue:photo:1'),
      (32, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(jsonb_build_object('order', 2, 'mime', 'image/png', 'data', '')))), false, 'why'), 'badValue:photo:1'),
      (33, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(pg_temp.s7s_photo(2, 'image/jpeg', v_over)))), false, 'why'), 'badValue:photo:1'),
      (34, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, jsonb_build_array(v_ph_png || '{"zzz": 1}'::jsonb))), false, 'why'), 'badValue:photo:1'),
      (35, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, '{}'::jsonb)), false, 'why'), 'badValue:photo:1'),
      (36, 'w', 'staff_config', pg_temp.s7s_add(v_lang, v_code, 'test', v_good || jsonb_build_array(pg_temp.s7s_item('pass', 'scratch t', v_phl, NULL)), false, 'why'), 'badValue:photo:2'),
      (40, 'v', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'test', 'why'), 'permissionDenied'),
      (41, 'm', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'test', 'why'), 'permissionDenied'),
      (42, 'o', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'test', 'why'), 'P0009'),
      (43, 'w', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'test', '  '), 'noteRequired'),
      (44, 'w', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'test', repeat('x', 501)), 'noteTooLong'),
      (45, 'w', 'staff_config', pg_temp.s7s_seal(v_lang || 'x', v_code, 'test', 'why'), 'badValue:lang'),
      (46, 'w', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'zzz', 'why'), 'badValue:kind'),
      (47, 'w', 'staff_config', pg_temp.s7s_seal(v_lang, 'XW', 'test', 'why'), 'unknownMarket'),
      (48, 'w', 'staff_config', pg_temp.s7s_seal(v_lang, v_code, 'test', 'why'), 'noDraft'),
      (50, 'v', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'test', 'why'), 'permissionDenied'),
      (51, 'm', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'test', 'why'), 'permissionDenied'),
      (52, 'o', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'test', 'why'), 'P0009'),
      (53, 'w', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'test', '  '), 'noteRequired'),
      (54, 'w', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'test', repeat('x', 501)), 'noteTooLong'),
      (55, 'w', 'staff_config', pg_temp.s7s_start(v_lang || 'x', v_code, 'test', 'why'), 'badValue:lang'),
      (56, 'w', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'zzz', 'why'), 'badValue:kind'),
      (57, 'w', 'staff_config', pg_temp.s7s_start(v_lang, 'XW', 'test', 'why'), 'unknownMarket'),
      (58, 'w', 'staff_config', pg_temp.s7s_start(v_lang, v_code, 'test', 'why'), 'noActiveSet'),
      (60, 'm', NULL, 'public.admin_screening_tests()', 'permissionDenied'),
      (61, 'v', NULL, 'public.admin_screening_tests()', 'ok'),
      (62, 'o', NULL, 'public.admin_screening_tests()', 'ok'))
      AS t(n, who, dial, call, want)
    LOOP
      IF v_case.who = 'o' THEN PERFORM pg_temp.s7s_as(v_w, v_old);
      ELSE PERFORM pg_temp.s7s_as(CASE v_case.who WHEN 'm' THEN v_m WHEN 'v' THEN v_v ELSE v_w END);
      END IF;
      v_before := pg_temp.s7s_snap(v_lang, v_lang2);
      v_used := pg_temp.s7s_used((SELECT (current_setting('request.jwt.claims')::jsonb ->> 'sub')::uuid), 'staff_config');
      v_got := pg_temp.s7s_code(pg_temp.s7s_call(v_case.call));
      IF v_got IS DISTINCT FROM v_case.want OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (b): case % answered % (wanted %) or changed a row', v_case.n, v_got, v_case.want;
      END IF;
      -- a gate refusal counts nothing; a refusal of a writer's own counts once; the reader counts nothing
      v_step := CASE WHEN v_case.dial IS NULL OR v_case.want IN ('permissionDenied', 'P0009') THEN 0 ELSE 1 END;
      IF pg_temp.s7s_used((SELECT (current_setting('request.jwt.claims')::jsonb ->> 'sub')::uuid), 'staff_config') IS DISTINCT FROM v_used + v_step THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (b): case % counted the dial wrongly', v_case.n;
      END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.lang_code IN (v_lang, v_lang2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (b): a refusal left a set';
    END IF;

    -- (c) the add door: a draft made with three items, one of them with a doubted photo
    PERFORM pg_temp.s7s_as(v_w);
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test', jsonb_build_array(
      pg_temp.s7s_item('pass', 'scratch title one', '[]'::jsonb, NULL),
      pg_temp.s7s_item('refuse', 'scratch title two', '[]'::jsonb, NULL),
      pg_temp.s7s_item('hold', 'scratch title three', v_phl, jsonb_build_array(v_ph_png))), false, 'scratch add');
    v_set := (v_json ->> 'set')::uuid;
    IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['items', 'ok', 'set']
       OR (v_json ->> 'ok') IS DISTINCT FROM 'true' OR (v_json ->> 'items') IS DISTINCT FROM '3' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the answer of the first add is not the set and the count: %', v_json;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = v_set AND s.lang_code = v_lang AND s.country_code = v_code AND s.kind = 'test'
                      AND s.state = 'draft' AND s.items = 3 AND s.sealed_at IS NULL AND s.retired_at IS NULL AND s.created_by = v_w
                      AND s.run_requested_at IS NULL AND s.run_requested_by IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the draft set is not as the first add made it';
    END IF;
    IF (SELECT string_agg(i.n::text || ':' || i.expected || ':' || i.family, ',' ORDER BY i.n) FROM public.screening_test_items i WHERE i.set_id = v_set)
         IS DISTINCT FROM '1:pass:scratch_family,2:refuse:scratch_family,3:hold:scratch_family' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the items of the draft are not the three given, in order';
    END IF;
    -- the doubted photo has the stand-in card, the other photo none; the material still satisfies its own check; the bytes are as given
    IF (SELECT i.material #> '{judge,photos,0,card}' FROM public.screening_test_items i WHERE i.set_id = v_set AND i.n = 3)
         IS DISTINCT FROM '{"key": "photo-2", "partition": "screening-test"}'::jsonb
       OR (SELECT i.material #> '{judge,photos,1,card}' FROM public.screening_test_items i WHERE i.set_id = v_set AND i.n = 3) IS DISTINCT FROM 'null'::jsonb
       OR NOT public.screening_test_material_ok((SELECT i.material FROM public.screening_test_items i WHERE i.set_id = v_set AND i.n = 3))
       OR (SELECT count(*) FROM public.screening_test_photos h WHERE h.set_id = v_set) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_photos h WHERE h.set_id = v_set AND h.n = 3 AND h.ord = 2 AND h.mime = 'image/png' AND h.bytes = v_png) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the doubted photo has not its stand-in card and its bytes';
    END IF;
    -- the audit row: counts and the key, no item
    IF (SELECT count(*) FROM public.audit_log a WHERE a.action = 'screening.test_items_add' AND a.actor_id = v_w) <> 1
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.test_items_add' AND a.actor_id = v_w AND a.entity_type = 'screening_test_sets'
                         AND a.entity_id = v_set::text
                         AND (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(a.meta) k)
                             = ARRAY['added', 'country', 'items', 'kind', 'language', 'reason', 'restart', 'set']
                         AND a.meta ->> 'set' = v_set::text AND a.meta ->> 'language' = v_lang AND a.meta ->> 'country' = v_code::text AND a.meta ->> 'kind' = 'test'
                         AND a.meta ->> 'added' = '3' AND a.meta ->> 'items' = '3' AND a.meta ->> 'restart' = 'false' AND a.meta ->> 'reason' = 'scratch add') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the audit row of the first add is not the set, the key and the counts';
    END IF;
    -- an append goes to the same draft, after the last item
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test', jsonb_build_array(
      pg_temp.s7s_item('pass', 'scratch title four', '[]'::jsonb, NULL), pg_temp.s7s_item('hold', 'scratch title five', '[]'::jsonb, NULL)), false, 'scratch add two');
    IF (v_json ->> 'set')::uuid IS DISTINCT FROM v_set OR (v_json ->> 'items') IS DISTINCT FROM '5'
       OR (SELECT s.items FROM public.screening_test_sets s WHERE s.id = v_set) IS DISTINCT FROM 5
       OR (SELECT string_agg(i.n::text, ',' ORDER BY i.n) FROM public.screening_test_items i WHERE i.set_id = v_set) IS DISTINCT FROM '1,2,3,4,5'
       OR (SELECT count(*) FROM public.screening_test_sets s WHERE s.lang_code = v_lang AND s.country_code = v_code AND s.kind = 'test') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): an append did not go to the same draft after the last item: %', v_json;
    END IF;
    -- a photo of exactly the largest size is kept
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test', jsonb_build_array(
      pg_temp.s7s_item('refuse', 'scratch title six', v_phl, jsonb_build_array(pg_temp.s7s_photo(2, 'image/jpeg', v_big)))), false, 'scratch add three');
    IF (v_json ->> 'items') IS DISTINCT FROM '6'
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_photos h WHERE h.set_id = v_set AND h.n = 6 AND octet_length(h.bytes) = 400000 AND h.bytes = v_big) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a photo of 400,000 bytes was not kept: %', v_json;
    END IF;
    -- the ceiling: 1995 items stand, six more are refused with nothing written, five more fit
    INSERT INTO public.screening_test_items (set_id, n, material, expected, family)
    SELECT v_set, g, pg_temp.s7s_mat('scratch bulk', '[]'::jsonb), 'pass', 'scratch_family' FROM generate_series(7, 1995) g;
    UPDATE public.screening_test_sets SET items = 1995 WHERE id = v_set;
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_add(v_lang, v_code, 'test',
         (SELECT jsonb_agg(pg_temp.s7s_item('pass', 'scratch ceiling', '[]'::jsonb, NULL)) FROM generate_series(1, 6)), false, 'why'))) IS DISTINCT FROM 'tooManyItems'
       OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): six items over the ceiling were not refused as tooManyItems, or changed a row';
    END IF;
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test',
      (SELECT jsonb_agg(pg_temp.s7s_item('pass', 'scratch ceiling', '[]'::jsonb, NULL)) FROM generate_series(1, 5)), false, 'scratch ceiling');
    IF (v_json ->> 'items') IS DISTINCT FROM '2000' OR (SELECT max(i.n) FROM public.screening_test_items i WHERE i.set_id = v_set) IS DISTINCT FROM 2000
       OR pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_add(v_lang, v_code, 'test', v_good, false, 'why'))) IS DISTINCT FROM 'tooManyItems' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the draft did not stop at 2,000 items: %', v_json;
    END IF;
    -- an active set beside the draft is not touched by a restart; the restart empties the draft (its photos with it) and starts again at 1
    v_oldset := pg_temp.s7s_set(v_lang, v_code, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_w);
    v_digest := (SELECT md5(string_agg(i.n::text || i.expected || i.material::text, ',' ORDER BY i.n)) FROM public.screening_test_items i WHERE i.set_id = v_oldset);
    v_run := pg_temp.s7s_run(v_oldset, 'running', 'scratch+rules', interval '0');
    PERFORM pg_temp.s7s_run(v_oldset, 'passed', 'scratch+older', interval '2 days');
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test', jsonb_build_array(
      pg_temp.s7s_item('pass', 'scratch title r1', '[]'::jsonb, NULL), pg_temp.s7s_item('refuse', 'scratch title r2', '[]'::jsonb, NULL),
      pg_temp.s7s_item('hold', 'scratch title r3', '[]'::jsonb, NULL)), true, 'scratch restart');
    IF (v_json ->> 'set')::uuid IS DISTINCT FROM v_set OR (v_json ->> 'items') IS DISTINCT FROM '3'
       OR (SELECT string_agg(i.n::text, ',' ORDER BY i.n) FROM public.screening_test_items i WHERE i.set_id = v_set) IS DISTINCT FROM '1,2,3'
       OR (SELECT count(*) FROM public.screening_test_photos h WHERE h.set_id = v_set) <> 0
       OR (SELECT s.items FROM public.screening_test_sets s WHERE s.id = v_set) IS DISTINCT FROM 3
       OR (SELECT md5(string_agg(i.n::text || i.expected || i.material::text, ',' ORDER BY i.n)) FROM public.screening_test_items i WHERE i.set_id = v_oldset) IS DISTINCT FROM v_digest
       OR (SELECT s.state FROM public.screening_test_sets s WHERE s.id = v_oldset) IS DISTINCT FROM 'active'
       OR (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_run) IS DISTINCT FROM 'running'
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.test_items_add' AND a.entity_id = v_set::text AND a.meta ->> 'restart' = 'true') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a restart did not empty the draft and leave the active set and its run as they were: %', v_json;
    END IF;
    -- the attack kind takes items expected refuse and hold
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'attack', jsonb_build_array(
      pg_temp.s7s_item('refuse', 'scratch hostile one', '[]'::jsonb, NULL)), false, 'scratch attack');
    v_set3 := (v_json ->> 'set')::uuid;
    IF v_set3 = v_set OR (SELECT s.kind FROM public.screening_test_sets s WHERE s.id = v_set3) IS DISTINCT FROM 'attack' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): an attack draft is not its own set: %', v_json;
    END IF;

    -- (c) the seal door. An attack draft with a refusal and no hold, and a test draft with no hold, do not measure their bar
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_seal(v_lang, v_code, 'attack', 'why'))) IS DISTINCT FROM 'emptySet'
       OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): an attack draft with no hold was sealed, or a refusal changed a row';
    END IF;
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'attack', jsonb_build_array(
      pg_temp.s7s_item('hold', 'scratch hostile two', '[]'::jsonb, NULL)), false, 'scratch attack two');
    -- the test draft: its second restart leaves a pass and a refusal only
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test', jsonb_build_array(
      pg_temp.s7s_item('pass', 'scratch title s1', '[]'::jsonb, NULL), pg_temp.s7s_item('refuse', 'scratch title s2', '[]'::jsonb, NULL)), true, 'scratch restart two');
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_seal(v_lang, v_code, 'test', 'why'))) IS DISTINCT FROM 'emptySet'
       OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a test draft with no hold was sealed, or a refusal changed a row';
    END IF;
    v_json := public.admin_add_screening_test_items(v_lang, v_code, 'test', jsonb_build_array(
      pg_temp.s7s_item('hold', 'scratch title s3', '[]'::jsonb, NULL)), false, 'scratch complete');
    -- the seal: the draft is the active set; the active set before it is retired, its request cleared and its running run abandoned (its closed run is left)
    UPDATE public.screening_test_sets SET run_requested_at = now(), run_requested_by = v_w WHERE id = v_oldset;
    v_json := public.admin_seal_screening_test_set(v_lang, v_code, 'test', 'scratch seal');
    IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['ok', 'set'] OR (v_json ->> 'set')::uuid IS DISTINCT FROM v_set
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = v_set AND s.state = 'active' AND s.sealed_at IS NOT NULL AND s.retired_at IS NULL AND s.items = 3)
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = v_oldset AND s.state = 'retired' AND s.retired_at IS NOT NULL AND s.sealed_at IS NOT NULL
                         AND s.run_requested_at IS NULL AND s.run_requested_by IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the seal did not make the draft active and retire the set before it: %', v_json;
    END IF;
    IF (SELECT r.state FROM public.screening_test_runs r WHERE r.id = v_run) IS DISTINCT FROM 'abandoned'
       OR (SELECT r.finished_at IS NULL FROM public.screening_test_runs r WHERE r.id = v_run)
       OR EXISTS (SELECT 1 FROM public.screening_test_run_items i WHERE i.run_id = v_run AND (i.state <> 'done' OR i.decision IS DISTINCT FROM 'undecided'))
       OR (SELECT count(*) FROM public.screening_test_runs r WHERE r.set_id = v_oldset AND r.state = 'passed') <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the seal did not close the retired set''s running run abandoned and leave its closed run';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.test_set_seal' AND a.actor_id = v_w AND a.entity_type = 'screening_test_sets' AND a.entity_id = v_set::text
                      AND (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(a.meta) k) = ARRAY['country', 'counts', 'kind', 'language', 'reason', 'retired', 'set']
                      AND a.meta ->> 'set' = v_set::text AND a.meta ->> 'retired' = v_oldset::text AND a.meta ->> 'language' = v_lang AND a.meta ->> 'country' = v_code::text
                      AND a.meta -> 'counts' = '{"pass": 1, "refuse": 1, "hold": 1}'::jsonb AND a.meta ->> 'reason' = 'scratch seal') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the audit row of the seal is not the set, the retired set and the counts';
    END IF;
    -- nothing is left to seal; the attack draft (a refusal and a hold) seals with no set before it
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_seal(v_lang, v_code, 'test', 'why'))) IS DISTINCT FROM 'noDraft' OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a second seal found a draft, or changed a row';
    END IF;
    v_json := public.admin_seal_screening_test_set(v_lang, v_code, 'attack', 'scratch seal attack');
    IF (v_json ->> 'set')::uuid IS DISTINCT FROM v_set3 OR (SELECT s.state FROM public.screening_test_sets s WHERE s.id = v_set3) IS DISTINCT FROM 'active'
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.test_set_seal' AND a.entity_id = v_set3::text AND a.meta -> 'retired' = 'null'::jsonb
                         AND a.meta -> 'counts' = '{"pass": 0, "refuse": 1, "hold": 1}'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the attack draft was not sealed with no set before it: %', v_json;
    END IF;

    -- (c) the start door. The first market holds both pass marks sealed, the test features are off as file 1 seeded them: featureOff; one of two on: featureOff
    -- e2e-mig- the two test features' rows are parked inside this rolled-back block (DEC-350)
    UPDATE public.ai_features SET enabled = false, off_reason = 'staff', off_at = now() WHERE feature IN ('screening_test_first', 'screening_test_second');
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_start(v_lang, v_code, 'test', 'why'))) IS DISTINCT FROM 'featureOff' OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a start with both test features off was not refused as featureOff, or changed a row';
    END IF;
    -- e2e-mig- the first test feature's row is parked inside this rolled-back block (DEC-350)
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = 'screening_test_first';
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_start(v_lang, v_code, 'test', 'why'))) IS DISTINCT FROM 'featureOff' OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a start with one test feature off was not refused as featureOff, or changed a row';
    END IF;
    -- e2e-mig- the second test feature's row is parked inside this rolled-back block (DEC-350)
    UPDATE public.ai_features SET enabled = true, off_reason = NULL, off_at = NULL WHERE feature = 'screening_test_second';
    -- the second market's set, its second pass mark unsealed: passMarkUnsealed, whatever the features
    v_set2 := pg_temp.s7s_set(v_lang, v_code2, 'test', 'active', ARRAY['pass', 'refuse', 'hold'], v_w);
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_start(v_lang, v_code2, 'test', 'why'))) IS DISTINCT FROM 'passMarkUnsealed' OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a start on an unsealed pass mark was not refused, or changed a row';
    END IF;
    -- the first market: the request is written, audited, and a second start is refused while it stands, and while a run runs
    v_json := public.admin_start_screening_test(v_lang, v_code, 'test', 'scratch start');
    IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_json) k) IS DISTINCT FROM ARRAY['ok', 'set'] OR (v_json ->> 'set')::uuid IS DISTINCT FROM v_set
       OR NOT EXISTS (SELECT 1 FROM public.screening_test_sets s WHERE s.id = v_set AND s.run_requested_at IS NOT NULL AND s.run_requested_by = v_w AND s.state = 'active')
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action = 'screening.test_start' AND a.actor_id = v_w AND a.entity_type = 'screening_test_sets' AND a.entity_id = v_set::text
                         AND (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(a.meta) k) = ARRAY['country', 'kind', 'language', 'reason', 'set']
                         AND a.meta ->> 'set' = v_set::text AND a.meta ->> 'language' = v_lang AND a.meta ->> 'country' = v_code::text AND a.meta ->> 'kind' = 'test'
                         AND a.meta ->> 'reason' = 'scratch start') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): the start did not write the request and its audit row: %', v_json;
    END IF;
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_start(v_lang, v_code, 'test', 'why'))) IS DISTINCT FROM 'runOpen' OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a start while a run is asked for was not refused as runOpen, or changed a row';
    END IF;
    UPDATE public.screening_test_sets SET run_requested_at = NULL, run_requested_by = NULL WHERE id = v_set;
    PERFORM pg_temp.s7s_run(v_set, 'running', 'scratch+rules', interval '0');
    v_before := pg_temp.s7s_snap(v_lang, v_lang2);
    IF pg_temp.s7s_code(pg_temp.s7s_call(pg_temp.s7s_start(v_lang, v_code, 'test', 'why'))) IS DISTINCT FROM 'runOpen' OR pg_temp.s7s_snap(v_lang, v_lang2) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): a start while a run runs was not refused as runOpen, or changed a row';
    END IF;
    -- the audit rows of this area hold counts and keys: no scratch title, no family, in any of them
    IF EXISTS (SELECT 1 FROM public.audit_log a WHERE a.action LIKE 'screening.test_%' AND a.actor_id = v_w
                  AND (position('scratch title' IN to_jsonb(a)::text) > 0 OR position('scratch_family' IN to_jsonb(a)::text) > 0 OR position('scratch hostile' IN to_jsonb(a)::text) > 0
                       OR position('scratch good' IN to_jsonb(a)::text) > 0)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (c): an audit row of the test area holds an item';
    END IF;

    -- (d) the reader: the rows of the scratch languages, their keys, the proven answer
    PERFORM pg_temp.s7s_as(v_v);
    PERFORM pg_temp.s7s_run(v_set, 'failed', 'scratch+' || public.screening_policy_version(v_code), interval '1 hour');
    v_json := public.admin_screening_tests();
    IF jsonb_typeof(v_json) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): the reader did not answer a list'; END IF;
    SELECT e INTO v_row FROM jsonb_array_elements(v_json) e WHERE e ->> 'language' = v_lang AND e ->> 'country' = v_code AND e ->> 'kind' = 'test';
    IF v_row IS NULL
       OR (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_row) k)
          IS DISTINCT FROM ARRAY['active', 'country', 'draft', 'kind', 'language', 'last', 'proven', 'requested', 'running']
       OR (v_row -> 'active' ->> 'set') IS DISTINCT FROM v_set::text OR (v_row -> 'active' ->> 'items') IS DISTINCT FROM '3'
       OR v_row -> 'active' -> 'counts' IS DISTINCT FROM '{"pass": 1, "refuse": 1, "hold": 1}'::jsonb
       OR v_row -> 'draft' IS DISTINCT FROM 'null'::jsonb OR (v_row -> 'requested') IS DISTINCT FROM 'false'::jsonb
       OR (v_row -> 'running' ->> 'done') IS DISTINCT FROM '0' OR (v_row -> 'running' ->> 'total') IS DISTINCT FROM '3'
       OR (v_row -> 'last' ->> 'state') IS DISTINCT FROM 'failed' OR v_row -> 'proven' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): the row of the first language is not as its set and runs stand: %', v_row;
    END IF;
    -- proven: the newest closed run passed under the market's present policy; an older pass under the present policy, or a newest pass under another, is not
    PERFORM pg_temp.s7s_run(v_set, 'passed', 'scratch+' || public.screening_policy_version(v_code), interval '30 minutes');
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang AND e ->> 'country' = v_code AND e ->> 'kind' = 'test';
    IF v_row -> 'proven' IS DISTINCT FROM 'true'::jsonb OR (v_row -> 'last' ->> 'state') IS DISTINCT FROM 'passed' THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): a newest passed run under the present policy was not proven: %', v_row;
    END IF;
    PERFORM pg_temp.s7s_run(v_set, 'passed', 'scratch+000000000000', interval '10 minutes');
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang AND e ->> 'country' = v_code AND e ->> 'kind' = 'test';
    IF v_row -> 'proven' IS DISTINCT FROM 'false'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): a newest passed run under another policy was proven: %', v_row;
    END IF;
    -- the attack row: no proven answer; no row for a language with no set; the second market's row has its set and no run
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang AND e ->> 'country' = v_code AND e ->> 'kind' = 'attack';
    IF v_row IS NULL OR v_row -> 'proven' IS DISTINCT FROM 'null'::jsonb OR (v_row -> 'active' ->> 'set') IS DISTINCT FROM v_set3::text
       OR v_row -> 'last' IS DISTINCT FROM 'null'::jsonb OR v_row -> 'running' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): the attack row is not as its set stands: %', v_row;
    END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang2)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang AND e ->> 'country' = v_code2 AND e ->> 'kind' = 'test'
                         AND (e -> 'active' ->> 'set') = v_set2::text AND e -> 'last' = 'null'::jsonb AND e -> 'proven' = 'false'::jsonb) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): the rows of the other market or of a language with no set are wrong';
    END IF;
    -- a draft and a request show; no item, no title, no family, no expected answer of one item is in the answer
    PERFORM pg_temp.s7s_as(v_w);
    v_json := public.admin_add_screening_test_items(v_lang2, v_code, 'test', jsonb_build_array(pg_temp.s7s_item('pass', 'scratch title d1', '[]'::jsonb, NULL)), false, 'scratch draft');
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang2 AND e ->> 'country' = v_code AND e ->> 'kind' = 'test';
    IF v_row IS NULL OR (v_row -> 'draft' ->> 'items') IS DISTINCT FROM '1' OR v_row -> 'active' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): a draft did not show: %', v_row;
    END IF;
    UPDATE public.screening_test_sets SET run_requested_at = now(), run_requested_by = v_w WHERE id = v_set;
    SELECT e INTO v_row FROM jsonb_array_elements(public.admin_screening_tests()) e WHERE e ->> 'language' = v_lang AND e ->> 'country' = v_code AND e ->> 'kind' = 'test';
    IF v_row -> 'requested' IS DISTINCT FROM 'true'::jsonb THEN RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): a request did not show'; END IF;
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(public.admin_screening_tests()) e
                WHERE e ->> 'language' IN (v_lang, v_lang2)
                  AND (position('scratch title' IN e::text) > 0 OR position('scratch_family' IN e::text) > 0 OR position('scratch hand' IN e::text) > 0
                       OR position('material' IN e::text) > 0 OR position('expected' IN e::text) > 0 OR position('family' IN e::text) > 0)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof (d): the reader answered an item, a material or an expected answer';
    END IF;

    RAISE EXCEPTION 'stage2-b7-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b7-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b7f4-%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2))
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s2b7f4-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE id = ANY (v_users) OR email LIKE 'e2e-mig-s2b7f4-%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_test_sets WHERE lang_code IN (v_lang, v_lang2))
     OR EXISTS (SELECT 1 FROM public.screening_test_runs WHERE lang_code IN (v_lang, v_lang2))
     OR EXISTS (SELECT 1 FROM public.audit_log WHERE action LIKE 'screening.test_%' AND actor_id = ANY (v_users))
     OR to_regprocedure('pg_temp.s7s_call(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261210100300') ON CONFLICT DO NOTHING;
