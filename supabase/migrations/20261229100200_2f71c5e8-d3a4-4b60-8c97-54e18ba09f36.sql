-- e2e-areas: admin
-- Stage 5, lane C5W, file 3 of 3: THE EVERYDAY WORDS IN STAFF'S HANDS (brief docs/governance/briefs/cursor-s5-e.md, contract 3).
--   admin_category_words reads them a page at a time, by category and by word, with how many there are; admin_category_words_set judges the rows of a
--   file and, asked to, writes them: every row is judged first and nothing is written while one is refused; the same file twice
--   changes nothing; admin_category_word_clear removes one. The permission is `search`, live since cursor-s5-c. The finder
--   takes a change at its next sweep, a search at once.
-- Chained after the mark 20261229120100; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229120100') THEN
    RAISE EXCEPTION 'cursor-s5-e file 3: the mark 20261229120100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229120200') THEN
    RAISE EXCEPTION 'cursor-s5-e file 3: this file is already applied (mark 20261229120200)';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace AND proname LIKE 'admin\_category\_word%') THEN
    RAISE EXCEPTION 'cursor-s5-e file 3: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

CREATE FUNCTION public.admin_category_words(p_category uuid[] DEFAULT NULL, p_word text DEFAULT NULL, p_after jsonb DEFAULT NULL, p_size integer DEFAULT 50)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_word text := public.search_norm(p_word);
  v_cats uuid[];
  v_w    text;
  v_i    uuid;
  v_rows jsonb;
BEGIN
  PERFORM public.door_context('staff-reader', 'search', 'view', NULL, NULL, 'global');
  IF p_size IS NULL OR p_size NOT BETWEEN 1 AND 100 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  v_cats := public.door_filter_categories(p_category, 'category');
  IF p_after IS NOT NULL THEN
    v_w := p_after ->> 'w';
    v_i := public.json_uuid(p_after, 'i');
    IF v_w IS NULL OR v_i IS NULL THEN PERFORM public.door_refuse('badCursor'); END IF;
  END IF;
  SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.n), '[]'::jsonb) INTO v_rows
    FROM (SELECT row_number() OVER (ORDER BY w.word_norm, w.id) AS n, w.id, w.category_id AS "categoryId", w.lang, w.word, w.fit,
                 w.market, w.source, w.note, w.word_norm AS key
            FROM public.category_words w
           WHERE (v_cats IS NULL OR w.category_id = ANY (v_cats))
             AND (coalesce(v_word, '') = '' OR w.word_norm LIKE v_word || '%')
             AND (p_after IS NULL OR (w.word_norm, w.id) > (v_w, v_i))
           ORDER BY w.word_norm, w.id LIMIT p_size + 1) x;
  RETURN jsonb_build_object(
    'total', (SELECT count(*) FROM public.category_words w WHERE (v_cats IS NULL OR w.category_id = ANY (v_cats))
                AND (coalesce(v_word, '') = '' OR w.word_norm LIKE v_word || '%')),
    'rows', (SELECT coalesce(jsonb_agg(e.value - 'n' - 'key' ORDER BY e.n), '[]'::jsonb) FROM jsonb_array_elements(v_rows) WITH ORDINALITY e(value, n) WHERE e.n <= p_size),
    'next', CASE WHEN jsonb_array_length(v_rows) > p_size THEN jsonb_build_object('w', v_rows -> (p_size - 1) -> 'key', 'i', v_rows -> (p_size - 1) -> 'id') END);
END
$door$;

CREATE FUNCTION public.admin_category_words_set(p_rows jsonb, p_apply boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  c_rows   constant integer := 500;
  v_sum    jsonb;
  v_bad    jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  IF p_apply IS NULL OR jsonb_typeof(p_rows) IS DISTINCT FROM 'array' OR jsonb_array_length(p_rows) NOT BETWEEN 1 AND c_rows THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('category_words'));
  DROP TABLE IF EXISTS pg_temp.words_in;
  CREATE TEMP TABLE words_in ON COMMIT DROP AS
  WITH given AS (
    SELECT e.n, e.value AS r, btrim(regexp_replace(coalesce(e.value ->> 'word', ''), '\s+', ' ', 'g')) AS word,
           lower(btrim(coalesce(e.value ->> 'language', ''))) AS lang, lower(btrim(coalesce(e.value ->> 'fit', ''))) AS fit,
           nullif(upper(btrim(coalesce(e.value ->> 'market', ''))), '') AS market, nullif(btrim(coalesce(e.value ->> 'note', '')), '') AS note,
           btrim(coalesce(e.value ->> 'category_slug', '')) AS slug
      FROM jsonb_array_elements(p_rows) WITH ORDINALITY e(value, n)),
  read AS (SELECT g.*, public.search_norm(g.word) AS norm, c.id AS category_id FROM given g LEFT JOIN public.categories c ON c.slug = g.slug)
  SELECT r.n, r.category_id, r.lang, r.word, r.norm, r.fit, r.market, r.note,
         CASE WHEN jsonb_typeof(r.r) <> 'object' THEN 'badValue'
              WHEN r.category_id IS NULL THEN 'unknownCategory'
              WHEN NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = r.lang) THEN 'unknownLanguage'
              WHEN char_length(r.word) NOT BETWEEN 2 AND 40 OR r.norm = '' OR cardinality(string_to_array(r.norm, ' ')) > 4 THEN 'badWord'
              WHEN r.fit NOT IN ('main', 'also') THEN 'badFit'
              WHEN r.market IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code::text = r.market) THEN 'unknownMarket'
              WHEN char_length(r.note) > 200 THEN 'badValue'
              WHEN row_number() OVER (PARTITION BY r.category_id, r.lang, r.norm, r.market ORDER BY r.n) > 1 THEN 'twice' END AS reason,
         -- the category's own names or answers hold the word already: said, and written all the same (an ad of the category may not
         -- say the word)
         EXISTS (SELECT 1 FROM public.catalog_find_index x WHERE x.category_id = r.category_id AND x.term_norm = r.norm AND x.lang = r.lang AND x.kind <> 'synonym') AS known,
         w.id AS old_id, (w.word, w.fit, w.note, w.source) IS NOT DISTINCT FROM (r.word, r.fit, r.note, 'curator') AS same
    FROM read r
    LEFT JOIN public.category_words w ON w.category_id = r.category_id AND w.lang = r.lang AND w.word_norm = r.norm AND w.market IS NOT DISTINCT FROM r.market::character(2);
  SELECT coalesce(jsonb_agg(jsonb_build_object('row', i.n, 'reason', i.reason) ORDER BY i.n), '[]'::jsonb) INTO v_bad FROM words_in i WHERE i.reason IS NOT NULL;
  SELECT jsonb_build_object('add', count(*) FILTER (WHERE i.old_id IS NULL), 'change', count(*) FILTER (WHERE i.old_id IS NOT NULL AND NOT i.same),
                            'same', count(*) FILTER (WHERE i.old_id IS NOT NULL AND i.same), 'known', count(*) FILTER (WHERE i.old_id IS NULL AND i.known))
    INTO v_sum FROM words_in i WHERE i.reason IS NULL;
  IF p_apply AND v_bad = '[]'::jsonb AND (v_sum -> 'add')::integer + (v_sum -> 'change')::integer > 0 THEN
    UPDATE public.category_words w SET word = i.word, fit = i.fit, note = i.note, source = 'curator' FROM words_in i WHERE w.id = i.old_id AND NOT i.same;
    INSERT INTO public.category_words (category_id, lang, word, fit, market, note, source)
    SELECT i.category_id, i.lang, i.word, i.fit, i.market, i.note, 'curator' FROM words_in i WHERE i.old_id IS NULL;
    PERFORM public.log_audit('search.words.set', 'search_rule', 'category_words', v_sum);
  END IF;
  RETURN v_sum || jsonb_build_object('ok', true, 'refused', v_bad, 'applied', p_apply AND v_bad = '[]'::jsonb);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_category_words_set', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_category_word_clear(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_old jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  DELETE FROM public.category_words w WHERE w.id = p_id RETURNING to_jsonb(w) INTO v_old;
  IF v_old IS NULL THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('search.word.clear', 'search_rule', p_id::text, jsonb_build_object('old', v_old, 'new', NULL));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_category_word_clear', 'staff_config', SQLERRM);
END
$door$;

REVOKE ALL ON FUNCTION public.admin_category_words(uuid[],text,jsonb,integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_category_words(uuid[],text,jsonb,integer) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_category_words_set(jsonb,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_category_words_set(jsonb,boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_category_word_clear(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_category_word_clear(uuid) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-e-file-3
-- (a) the grants; (b) a file judged, refused whole for one bad row, written, and given again; (c) the pages; (d) one removed;
-- (e) a viewer reads and changes nothing, nor does a member
DO $proof$
DECLARE
  v_fns   text[] := ARRAY['public.admin_category_words(uuid[],text,jsonb,integer)', 'public.admin_category_words_set(jsonb,boolean)', 'public.admin_category_word_clear(uuid)'];
  v_fn    text;
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  v_w     text;
  v_code  character(2) := 'XZ';
  v_cat   uuid;
  v_u     uuid := gen_random_uuid();
  v_staff uuid := gen_random_uuid();
  v_role  uuid;
  v_perm  uuid;
  v_id    uuid;
  v_rows  jsonb;
  v_ans   jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  -- (a)
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-e file 3 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s5w3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_w := 'qx' || translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-s5-e file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order) VALUES (v_w || 'name', v_tag, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    PERFORM public.catalog_find_refresh(true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_u, v_staff]) u;
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);

    -- (b)
    v_rows := jsonb_build_array(
      jsonb_build_object('category_slug', v_tag, 'language', 'en', 'word', v_w || 'a', 'fit', 'main', 'market', '', 'note', ''),
      jsonb_build_object('category_slug', v_tag, 'language', 'EN', 'word', '  ' || v_w || 'b   two ', 'fit', 'also', 'market', 'xz', 'note', 'n'),
      jsonb_build_object('category_slug', v_tag, 'language', 'en', 'word', upper(v_w) || 'NAME', 'fit', 'main'));
    v_ans := public.admin_category_words_set(v_rows || jsonb_build_array(
      jsonb_build_object('category_slug', v_tag || 'x', 'language', 'en', 'word', 'aa', 'fit', 'main'),
      jsonb_build_object('category_slug', v_tag, 'language', 'q9', 'word', 'aa', 'fit', 'main'),
      jsonb_build_object('category_slug', v_tag, 'language', 'en', 'word', 'one two three four five', 'fit', 'main'),
      jsonb_build_object('category_slug', v_tag, 'language', 'en', 'word', 'aa', 'fit', 'best'),
      jsonb_build_object('category_slug', v_tag, 'language', 'en', 'word', 'aa', 'fit', 'main', 'market', 'XY'),
      jsonb_build_object('category_slug', v_tag, 'language', 'en', 'word', v_w || 'A', 'fit', 'main')), true);
    v_got := (SELECT string_agg((e.value ->> 'row') || (e.value ->> 'reason'), ',') FROM jsonb_array_elements(v_ans -> 'refused') e)
             || ';' || (v_ans ->> 'applied') || (SELECT count(*) FROM public.category_words w WHERE w.category_id = v_cat);
    FOR i IN 1..3 LOOP
      v_ans := public.admin_category_words_set(v_rows, i > 1);
      v_got := v_got || ';' || concat_ws('/', v_ans ->> 'add', v_ans ->> 'change', v_ans ->> 'same', v_ans ->> 'known', v_ans ->> 'applied');
    END LOOP;
    v_rows := jsonb_set(v_rows, '{0,fit}', '"also"');
    v_got := v_got || ';' || (public.admin_category_words_set(v_rows, true) ->> 'change') || ';' || (public.admin_category_words_set('[]', true) #>> '{refusals,0,reason}');
    IF v_got IS DISTINCT FROM '4unknownCategory,5unknownLanguage,6badWord,7badFit,8unknownMarket,9twice;false0;3/0/0/1/false;3/0/0/1/true;0/0/3/0/true;1;badValue' THEN
      RAISE EXCEPTION 'cursor-s5-e file 3 proof (b): %', v_got;
    END IF;

    -- (c), (d)
    v_ans := public.admin_category_words(ARRAY[v_cat], NULL, NULL, 1);
    v_id := (v_ans #>> '{rows,0,id}')::uuid;
    v_got := (v_ans #>> '{rows,0,word}') || ',' || (v_ans #>> '{rows,0,fit}');
    v_ans := public.admin_category_words(ARRAY[v_cat], NULL, v_ans -> 'next', 1);
    v_got := v_got || ',' || (v_ans #>> '{rows,0,word}') || ',' || (v_ans #>> '{rows,0,market}') || ',' || (v_ans -> 'next' <> 'null'::jsonb)::text
             || ',' || jsonb_array_length(public.admin_category_words(NULL, upper(v_w) || 'B', NULL, 50) -> 'rows')
             || ',' || (public.admin_category_word_clear(v_id) ->> 'ok') || ',' || (public.admin_category_word_clear(v_id) #>> '{refusals,0,reason}');
    v_got := v_got || ',' || (SELECT string_agg(x.action || ':' || x.n, '+' ORDER BY x.action) FROM (SELECT a.action, count(*) AS n FROM public.audit_log a
                          WHERE a.action IN ('search.words.set', 'search.word.clear') AND a.created_at >= now() GROUP BY a.action) x);
    IF v_got IS DISTINCT FROM v_w || 'a,also,' || v_w || 'b two,XZ,true,1,true,nothingChanged,search.word.clear:1+search.words.set:2' THEN
      RAISE EXCEPTION 'cursor-s5-e file 3 proof (c), (d): %', v_got;
    END IF;

    -- (e)
    SELECT p.id INTO STRICT v_perm FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'search' AND p.action = 'view';
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-viewer', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role, v_perm);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    PERFORM set_config('door.outer', '', true);
    v_got := public.admin_category_words_set(v_rows, true) #>> '{refusals,0,reason}';
    PERFORM set_config('door.outer', '', true);
    v_got := v_got || ',' || (public.admin_category_word_clear(v_id) #>> '{refusals,0,reason}');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_u::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_u::text)::text, true);
    PERFORM set_config('door.outer', '', true);
    BEGIN
      v_ans := public.admin_category_words();
      v_got := v_got || ',read';
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
      v_got := v_got || ',' || v_state || (position('permissionDenied' IN v_msg) > 0)::text;
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'permissionDenied,permissionDenied,PGRSTtrue' THEN
      RAISE EXCEPTION 'cursor-s5-e file 3 proof (e): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-e-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-e-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5w3-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-s5w3-%') OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-s5w3-%') THEN
    RAISE EXCEPTION 'cursor-s5-e file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-e-file-3

INSERT INTO public.migration_marks (version) VALUES ('20261229120200') ON CONFLICT DO NOTHING;
