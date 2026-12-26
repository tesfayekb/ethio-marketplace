-- e2e-areas: feed
-- Stage 5, lane C5C part 1, file 1: THE SEARCH'S RULES IN STAFF'S HANDS (brief docs/governance/briefs/cursor-s5-c.md, contract 1).
--   1. The permission `search` (view, manage), live with these doors; no role is given it here.
--   2. search_settings: each number's bounds stand beside it.
--   3. search_rules_changed (redeclared whole, md5 checked before and after): the other names are read again when a fold changes.
--   4. Two readers (admin_search_rules, admin_search_languages) and six doors: a letter read as another, two names of one
--      thing, a number, and the shown ads queued for one language. Each writes one audit line; each refuses in a code.
-- Chained after the mark 20261226130000; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261226130000') THEN
    RAISE EXCEPTION 'cursor-s5-c file 1: the mark 20261226130000 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227120000') THEN
    RAISE EXCEPTION 'cursor-s5-c file 1: this file is already applied (mark 20261227120000)';
  END IF;
  IF EXISTS (SELECT 1 FROM public.resources WHERE name = 'search')
     OR EXISTS (SELECT 1 FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname LIKE 'admin\_search\_%') THEN
    RAISE EXCEPTION 'cursor-s5-c file 1: an object of this file already exists';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.search_rules_changed()'::regprocedure) IS DISTINCT FROM '87c0dea8661a53abb0f94b6fd382c180' THEN
    RAISE EXCEPTION 'cursor-s5-c file 1: the live search_rules_changed is not its last declaration''s body';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the permission, live with this file's doors; no role is given it here
-- (a super admin holds every permission; the operator gives the rest in the Roles console)
INSERT INTO public.resources (name, display_name, description) VALUES
  ('search', 'Search', 'The search''s rules: letters read as one, other names, its numbers, and the languages ads are prepared in');
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM (VALUES ('view'), ('manage')) v(action) JOIN public.resources r ON r.name = 'search';
DO $live$
DECLARE
  v_n integer;
BEGIN
  UPDATE public.permissions p SET status = 'live', assignable = true, requires_step_up = false
    FROM public.resources r WHERE r.id = p.resource_id AND r.name = 'search';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 2 THEN RAISE EXCEPTION 'cursor-s5-c file 1: % permissions were set live', v_n; END IF;
END
$live$;

-- ------------------------------------------------------------ 2. a number's bounds stand beside it, so the door and the page read one rule
ALTER TABLE public.search_settings
  ADD COLUMN least numeric NOT NULL DEFAULT 0,
  ADD COLUMN most  numeric NOT NULL DEFAULT 1,
  ADD COLUMN whole boolean NOT NULL DEFAULT false;
UPDATE public.search_settings SET least = 0.3 WHERE key IN ('fuzzy_min', 'fuzzy_sure');
UPDATE public.search_settings SET least = 1, most = 10, whole = true WHERE key = 'fuzzy_candidates';
UPDATE public.search_settings SET least = 100, most = 100000, whole = true WHERE key = 'many_matches';
ALTER TABLE public.search_settings
  ADD CONSTRAINT search_settings_bounds_check CHECK (value BETWEEN least AND most AND (NOT whole OR value = trunc(value)));

-- ------------------------------------------------------------ 3. a changed fold reads the other names again
CREATE OR REPLACE FUNCTION public.search_rules_changed() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $fn$
BEGIN
  -- the folds as one pair of strings, and a new version: the catalogue's finder sees another version at its next sweep, is
  -- rebuilt, and queues every ad whose category's words changed with it
  INSERT INTO public.search_fold_map AS m (id, from_chars, to_chars, version)
  SELECT true, coalesce(string_agg(f.from_char, '' ORDER BY f.from_char COLLATE "C"), ''), coalesce(string_agg(f.to_char, '' ORDER BY f.from_char COLLATE "C"), ''), 1
    FROM public.search_folds f
  ON CONFLICT (id) DO UPDATE SET from_chars = excluded.from_chars, to_chars = excluded.to_chars, version = m.version + 1;
  -- the other names are kept as the normaliser reads them, so they follow it; a pair that now reads as an older one goes
  DELETE FROM public.search_aliases a USING public.search_aliases b
   WHERE a.id <> b.id AND (a.created_at, a.id) > (b.created_at, b.id)
     AND public.search_norm(a.term) = public.search_norm(b.term) AND public.search_norm(a.alias) = public.search_norm(b.alias);
  UPDATE public.search_aliases a SET term_norm = public.search_norm(a.term), alias_norm = public.search_norm(a.alias)
   WHERE (a.term_norm, a.alias_norm) IS DISTINCT FROM (public.search_norm(a.term), public.search_norm(a.alias));
  RETURN NULL;
END $fn$;

-- ------------------------------------------------------------ 4. the reader
CREATE FUNCTION public.admin_search_rules()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'search', 'view', NULL, NULL, 'global');
  RETURN jsonb_build_object(
    'version', (SELECT m.version FROM public.search_fold_map m),
    -- the ads whose words wait to be written again after a changed rule
    'waiting', (SELECT count(*) FROM public.find_refresh_queue),
    'folds', (SELECT coalesce(jsonb_agg(jsonb_build_object('from', f.from_char, 'to', f.to_char, 'script', f.script, 'note', f.note)
                                        ORDER BY f.script, f.from_char COLLATE "C"), '[]'::jsonb) FROM public.search_folds f),
    'names', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'term', a.term, 'other', a.alias)
                                        ORDER BY a.term_norm, a.alias_norm, a.id), '[]'::jsonb) FROM public.search_aliases a),
    'numbers', (SELECT coalesce(jsonb_agg(jsonb_build_object('key', s.key, 'value', s.value, 'note', s.note,
                                                             'least', s.least, 'most', s.most, 'whole', s.whole)
                                          ORDER BY s.key), '[]'::jsonb) FROM public.search_settings s));
END
$door$;

CREATE FUNCTION public.admin_search_languages()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $door$
BEGIN
  PERFORM public.door_context('staff-reader', 'search', 'view', NULL, NULL, 'global');
  RETURN (WITH held AS (SELECT x.code, count(*) AS n FROM public.listing_search s, unnest(s.langs) x(code) GROUP BY x.code),
               ready AS (SELECT t.language, count(*) AS n FROM public.listing_translations t
                          WHERE t.checked AND EXISTS (SELECT 1 FROM public.listing_search s WHERE s.listing_id = t.listing_id) GROUP BY t.language),
               wait AS (SELECT j.language, count(*) AS n FROM public.ad_translation_jobs j
                         WHERE j.state IN ('queued', 'claimed') GROUP BY j.language)
          SELECT jsonb_build_object(
                   'ads', (SELECT count(*) FROM public.listing_search),
                   'languages', coalesce(jsonb_agg(jsonb_build_object(
                     'code', g.code, 'nameEn', g.name_en, 'nameNative', g.name_native, 'public', g.enabled_public,
                     -- whether an ad may be translated into it at all: public, and approved for automatic translation
                     'mayPrepare', g.enabled_public AND g.ai_approval,
                     'held', coalesce(h.n, 0), 'ready', coalesce(r.n, 0), 'waiting', coalesce(w.n, 0))
                     ORDER BY g.sort, g.code), '[]'::jsonb))
            FROM public.languages g
            LEFT JOIN held h ON h.code = g.code LEFT JOIN ready r ON r.language = g.code LEFT JOIN wait w ON w.language = g.code
           WHERE g.enabled_admin OR g.enabled_public OR h.n IS NOT NULL OR r.n IS NOT NULL OR w.n IS NOT NULL);
END
$door$;

-- ------------------------------------------------------------ 5. the doors
CREATE FUNCTION public.admin_search_fold_set(p_from text, p_to text, p_script text, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_from text := lower(normalize(btrim(coalesce(p_from, '')), NFKC));
  v_to   text := lower(normalize(btrim(coalesce(p_to, '')), NFKC));
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_old  jsonb;
  v_new  jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  IF v_from !~ '^[[:alpha:]]$' OR v_to !~ '^[[:alpha:]]$' OR v_from = v_to
     OR coalesce(p_script, '') !~ '^[a-z]{3,20}$' OR char_length(v_note) > 200 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- one pass turns a letter once: a letter that others are read as is read as nothing else, and the other way round
  PERFORM pg_advisory_xact_lock(hashtext('search_folds'));
  IF EXISTS (SELECT 1 FROM public.search_folds f WHERE f.to_char = v_from)
     OR EXISTS (SELECT 1 FROM public.search_folds f WHERE f.from_char = v_to) THEN
    PERFORM public.door_refuse('foldChain');
  END IF;
  SELECT to_jsonb(f) INTO v_old FROM public.search_folds f WHERE f.from_char = v_from FOR UPDATE;
  IF v_old ->> 'to_char' = v_to AND v_old ->> 'script' = p_script AND (v_old ->> 'note') IS NOT DISTINCT FROM v_note THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  -- two statements, never an upsert: an upsert fires the rules' trigger twice
  IF v_old IS NULL THEN
    INSERT INTO public.search_folds AS f (from_char, to_char, script, note) VALUES (v_from, v_to, p_script, v_note) RETURNING to_jsonb(f) INTO v_new;
  ELSE
    UPDATE public.search_folds f SET to_char = v_to, script = p_script, note = v_note WHERE f.from_char = v_from RETURNING to_jsonb(f) INTO v_new;
  END IF;
  PERFORM public.log_audit('search.fold.set', 'search_rule', v_from, jsonb_build_object('old', v_old, 'new', v_new));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_fold_set', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_search_fold_clear(p_from text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_old jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  PERFORM pg_advisory_xact_lock(hashtext('search_folds'));
  DELETE FROM public.search_folds f WHERE f.from_char = p_from RETURNING to_jsonb(f) INTO v_old;
  IF v_old IS NULL THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('search.fold.clear', 'search_rule', p_from, jsonb_build_object('old', v_old, 'new', NULL));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_fold_clear', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_search_name_set(p_term text, p_other text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_term  text := btrim(coalesce(p_term, ''));
  v_other text := btrim(coalesce(p_other, ''));
  v_a     text;
  v_b     text;
  v_new   jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  IF char_length(v_term) NOT BETWEEN 1 AND 60 OR char_length(v_other) NOT BETWEEN 1 AND 60 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  v_a := public.search_norm(v_term);
  v_b := public.search_norm(v_other);
  -- a search reads its words one by one: a name of two words would never be met
  IF v_a = '' OR v_b = '' OR strpos(v_a, ' ') > 0 OR strpos(v_b, ' ') > 0 THEN
    PERFORM public.door_refuse('oneWord');
  END IF;
  IF v_a = v_b THEN
    PERFORM public.door_refuse('sameWord');
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('search_aliases'));
  IF EXISTS (SELECT 1 FROM public.search_aliases a WHERE (a.term_norm, a.alias_norm) IN ((v_a, v_b), (v_b, v_a))) THEN
    PERFORM public.door_refuse('pairExists');
  END IF;
  INSERT INTO public.search_aliases AS a (term, alias, term_norm, alias_norm) VALUES (v_term, v_other, v_a, v_b) RETURNING to_jsonb(a) INTO v_new;
  PERFORM public.log_audit('search.name.set', 'search_rule', v_new ->> 'id', jsonb_build_object('old', NULL, 'new', v_new));
  RETURN jsonb_build_object('ok', true, 'id', v_new -> 'id');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_name_set', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_search_name_clear(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_old jsonb;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  DELETE FROM public.search_aliases a WHERE a.id = p_id RETURNING to_jsonb(a) INTO v_old;
  IF v_old IS NULL THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('search.name.clear', 'search_rule', p_id::text, jsonb_build_object('old', v_old, 'new', NULL));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_name_clear', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_search_number_set(p_key text, p_value numeric)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_row public.search_settings%ROWTYPE;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  -- the rows are read together: two of them hold each other
  PERFORM 1 FROM public.search_settings s FOR UPDATE;
  SELECT * INTO v_row FROM public.search_settings s WHERE s.key = p_key;
  IF v_row.key IS NULL OR p_value IS NULL OR p_value = 'NaN'::numeric OR p_value NOT BETWEEN v_row.least AND v_row.most
     OR (v_row.whole AND p_value <> trunc(p_value)) OR scale(p_value) > 4 THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- a search is corrected only from a likeness at least as great as a candidate's least
  IF (p_key = 'fuzzy_min' AND p_value > (SELECT s.value FROM public.search_settings s WHERE s.key = 'fuzzy_sure'))
     OR (p_key = 'fuzzy_sure' AND p_value < (SELECT s.value FROM public.search_settings s WHERE s.key = 'fuzzy_min')) THEN
    PERFORM public.door_refuse('numbersCross');
  END IF;
  IF v_row.value = p_value THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  UPDATE public.search_settings s SET value = p_value WHERE s.key = p_key;
  PERFORM public.log_audit('search.number.set', 'search_rule', p_key, jsonb_build_object('old', v_row.value, 'new', p_value));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_number_set', 'staff_config', SQLERRM);
END
$door$;

CREATE FUNCTION public.admin_search_prepare(p_language text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  c_step   constant integer := 2000;
  v_n      integer;
  v_queued integer;
BEGIN
  PERFORM public.door_context('staff', 'search', 'manage', 'staff_config', NULL, 'global');
  IF NOT EXISTS (SELECT 1 FROM public.languages g WHERE g.code = p_language AND g.enabled_public AND g.ai_approval) THEN
    PERFORM public.door_refuse('languageNotReady');
  END IF;
  -- the shown ads with no work for this language yet, newest first, a bounded step at a time; an ad written in the language is
  -- noted as such, so no later step reads it again. The queue's own worker asks the feature's switch and budget before it spends
  WITH step AS MATERIALIZED (
    SELECT s.listing_id FROM public.listing_search s JOIN public.listings l ON l.id = s.listing_id
     WHERE NOT EXISTS (SELECT 1 FROM public.ad_translation_jobs j WHERE j.listing_id = s.listing_id AND j.language = p_language)
     ORDER BY l.published_at DESC, s.listing_id LIMIT c_step),
  put AS (
    INSERT INTO public.ad_translation_jobs (listing_id, language, state)
    SELECT t.listing_id, p_language, CASE WHEN public.ad_translation_language(t.listing_id) = p_language THEN 'same' ELSE 'queued' END FROM step t
    ON CONFLICT (listing_id, language) DO NOTHING
    RETURNING state)
  SELECT count(*), count(*) FILTER (WHERE p.state = 'queued') INTO v_n, v_queued FROM put p;
  IF v_n = 0 THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  PERFORM public.log_audit('search.prepare', 'language', p_language, jsonb_build_object('queued', v_queued));
  RETURN jsonb_build_object('ok', true, 'queued', v_queued, 'more', v_n = c_step);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_search_prepare', 'staff_config', SQLERRM);
END
$door$;

-- ------------------------------------------------------------ 6. the closers
REVOKE ALL ON FUNCTION public.search_rules_changed() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.search_rules_changed() TO service_role;
REVOKE ALL ON FUNCTION public.admin_search_rules() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_rules() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_languages() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_languages() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_fold_set(text,text,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_fold_set(text,text,text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_fold_clear(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_fold_clear(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_name_set(text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_name_set(text,text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_name_clear(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_name_clear(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_number_set(text,numeric) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_number_set(text,numeric) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_search_prepare(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_search_prepare(text) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-s5-c-file-1
-- (a) the catalog; (b) a letter read as another: set, met by the normaliser and by a stored name, refused in a chain, removed;
-- (c) the names; (d) the numbers and their bounds; (e) the ads queued for a language; (f) a viewer reads and changes nothing,
-- nor does a member; staff read with their second factor; (g) one audit line a change
DO $proof$
DECLARE
  v_fns    text[] := ARRAY['public.admin_search_rules()', 'public.admin_search_languages()', 'public.admin_search_fold_set(text,text,text,text)', 'public.admin_search_fold_clear(text)', 'public.admin_search_name_set(text,text)', 'public.admin_search_name_clear(uuid)', 'public.admin_search_number_set(text,numeric)', 'public.admin_search_prepare(text)'];
  v_fn     text;
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_w      text;
  -- 'XZ', 'XTS', 'qz' and two letters of a script no language here is written in: scratch codes (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_lg     text := 'qz';
  v_l1     text := chr(11568);
  v_l2     text := chr(11569);
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_r0     text;
  v_u      uuid := gen_random_uuid();
  v_staff  uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_draft  uuid := gen_random_uuid();
  v_role   uuid;
  v_perm   uuid;
  v_id     uuid;
  v_ver    integer;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  c        record;
BEGIN
  -- (a)
  FOREACH v_fn IN ARRAY v_fns LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (a): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.search_rules_changed()'::regprocedure) IS DISTINCT FROM 'a4a383363e54eba3538d1c8a3930c797'
     OR has_function_privilege('authenticated', 'public.search_rules_changed()'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-s5-c file 1 proof (a): the body or grants of search_rules_changed differ';
  END IF;
  SELECT count(*)::text || ' ' || (SELECT count(*)::text FROM public.role_permissions rp JOIN public.permissions p ON p.id = rp.permission_id
                                     JOIN public.roles o ON o.id = rp.role_id AND o.name NOT LIKE 'e2e-mig-%'
                                     JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'search')
    INTO v_got FROM (VALUES ('view'), ('manage')) AS v(action)
    JOIN public.resources r ON r.name = 'search'
    JOIN public.permissions p ON p.resource_id = r.id AND p.action = v.action
   WHERE p.status = 'live' AND p.assignable AND NOT p.requires_step_up;
  IF v_got IS DISTINCT FROM '2 0' THEN
    RAISE EXCEPTION 'cursor-s5-c file 1 proof (a): the permission''s rows and its roles are %', v_got;
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s5r1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_w := translate(substr(v_hex, 11, 10), '0123456789', 'ghijkmnopr');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
       OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_lg) OR EXISTS (SELECT 1 FROM public.search_folds WHERE from_char IN (v_l1, v_l2)) THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof: a scratch code already exists';
    END IF;
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);

    -- (b), (c) a name holding the letter, and its twin written with the other one: one pair once the letters read as one
    v_ans := public.admin_search_name_set(v_w || 'a', v_w || v_l1);
    v_id := (v_ans ->> 'id')::uuid;
    UPDATE public.search_aliases SET created_at = created_at - interval '1 minute' WHERE id = v_id AND term = v_w || 'a';
    PERFORM public.admin_search_name_set(v_w || 'a', v_w || v_l2);
    v_ver := (SELECT m.version FROM public.search_fold_map m);
    v_got := '';
    FOR c IN SELECT * FROM (VALUES
        (1, v_l1, v_l2, 'scratch'), (2, v_l1, v_l2, 'scratch'), (3, v_l2, 'a', 'scratch'), (4, chr(11570), v_l1, 'scratch'),
        (5, v_l1, v_l1, 'scratch'), (6, '1', v_l1, 'scratch'), (7, v_l1 || v_l2, 'a', 'scratch'), (8, v_l1, 'a', 'Bad script')) x(n, f, t, s) ORDER BY n LOOP
      v_ans := public.admin_search_fold_set(c.f, c.t, c.s, NULL);
      v_got := v_got || coalesce(v_ans #>> '{refusals,0,reason}', 'ok') || ',';
    END LOOP;
    v_got := v_got || public.search_norm(v_w || upper(v_l1)) || ',' || ((SELECT m.version FROM public.search_fold_map m) - v_ver)::text || ','
             || (SELECT count(*)::text || ':' || min(a.alias_norm) || ':' || bool_and(a.id = v_id)::text FROM public.search_aliases a WHERE a.term = v_w || 'a');
    IF v_got IS DISTINCT FROM 'ok,nothingChanged,foldChain,foldChain,badValue,badValue,badValue,badValue,' || v_w || v_l2 || ',1,1:' || v_w || v_l2 || ':true' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (b): the letters answer %', v_got;
    END IF;
    v_ans := public.admin_search_fold_clear(v_l1);
    v_got := (v_ans ->> 'ok') || ',' || (public.admin_search_fold_clear(v_l1) #>> '{refusals,0,reason}');
    v_got := v_got || ',' || (public.search_norm(v_l1) = v_l1)::text || ',' || (SELECT (a.alias_norm = v_w || v_l1)::text FROM public.search_aliases a WHERE a.id = v_id);
    IF v_got IS DISTINCT FROM 'true,nothingChanged,true,true' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (b): the removed letter answers %', v_got;
    END IF;
    v_got := '';
    FOR c IN SELECT * FROM (VALUES (1, v_w || 'b', v_w || 'c'), (2, v_w || 'C', v_w || 'B'), (3, v_w || ' two', v_w || 'c'), (4, v_w || 'b', '--'),
                                   (5, v_w || 'b', upper(v_w) || 'B!'), (6, '', v_w), (7, repeat('x', 61), v_w)) x(n, a, b) ORDER BY n LOOP
      v_ans := public.admin_search_name_set(c.a, c.b);
      v_got := v_got || coalesce(v_ans #>> '{refusals,0,reason}', 'ok') || ',';
    END LOOP;
    v_got := v_got || (public.admin_search_name_clear(v_id) ->> 'ok') || ',' || (public.admin_search_name_clear(v_id) #>> '{refusals,0,reason}');
    IF v_got IS DISTINCT FROM 'ok,pairExists,oneWord,oneWord,sameWord,badValue,badValue,true,nothingChanged' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (c): the names answer %', v_got;
    END IF;

    -- (d) a scratch number of whole steps; the two likenesses are parked at 0.5 and hold each other
    INSERT INTO public.search_settings (key, value, note, least, most, whole) VALUES (v_tag, 5, v_tag, 1, 10, true);
    UPDATE public.search_settings SET value = 0.5 WHERE key IN ('fuzzy_min', 'fuzzy_sure');
    v_got := '';
    FOR c IN SELECT * FROM (VALUES (1, v_tag, 6), (2, v_tag, 6), (3, v_tag, 6.5), (4, v_tag, 11), (5, v_tag, 0), (6, v_tag, 'NaN'), (7, v_tag, NULL),
                                   (8, v_tag || 'x', 5), (9, 'fuzzy_min', 0.6), (10, 'fuzzy_sure', 0.4), (11, 'fuzzy_sure', 0.6), (12, 'fuzzy_min', 0.6)) x(n, k, v) ORDER BY n LOOP
      v_ans := public.admin_search_number_set(c.k, c.v::numeric);
      v_got := v_got || coalesce(v_ans #>> '{refusals,0,reason}', 'ok') || ',';
    END LOOP;
    v_got := v_got || (SELECT s.value::text FROM public.search_settings s WHERE s.key = v_tag);
    IF v_got IS DISTINCT FROM 'ok,nothingChanged,badValue,badValue,badValue,badValue,badValue,badValue,numbersCross,numbersCross,ok,ok,6' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (d): the numbers answer %', v_got;
    END IF;

    -- (e) a shown ad and a draft in a scratch market, and a language ads may be translated into
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-s5-c file 1 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_u, v_staff]) u;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_cat, 9999);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 21, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_r0);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_u, v_cat, v_city, v_tag || ' shown', 'scratch description', v_code, 'active', now() + interval '1 minute', now(), now() + interval '10 days', 'fixed', 1000, v_cur),
           (v_draft, v_u, v_cat, v_city, v_tag || ' draft', 'scratch description', v_code, 'draft', NULL, NULL, NULL, 'fixed', 5, v_cur);
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public) VALUES (v_lg, v_tag, v_tag, true, true);
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    v_got := public.admin_search_prepare(v_lg) #>> '{refusals,0,reason}';
    UPDATE public.languages SET ai_approval = true, ai_approval_tasks = '["ad_translation"]'::jsonb WHERE code = v_lg AND name_en = v_tag;
    v_ans := public.admin_search_prepare(v_lg);
    v_got := v_got || ',' || (v_ans ->> 'ok') || ',' || ((v_ans ->> 'queued')::integer >= 1)::text || ','
             || (SELECT string_agg(CASE j.listing_id WHEN v_ad THEN 'ad' ELSE 'draft' END || ':' || j.state, '+') FROM public.ad_translation_jobs j
                  WHERE j.language = v_lg AND j.listing_id IN (v_ad, v_draft));
    v_ans := (SELECT x.value FROM jsonb_array_elements(public.admin_search_languages() -> 'languages') x WHERE x.value ->> 'code' = v_lg);
    v_got := v_got || ',' || (v_ans ->> 'public') || ',' || (v_ans ->> 'mayPrepare') || ',' || ((v_ans ->> 'waiting')::integer >= 1)::text || ',' || (v_ans ->> 'held') || (v_ans ->> 'ready');
    IF v_got IS DISTINCT FROM 'languageNotReady,true,true,ad:queued,true,true,true,00' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (e): the language answers %', v_got;
    END IF;

    -- (f) a scratch staff role that holds search:view alone, then a member
    SELECT p.id INTO STRICT v_perm FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'search' AND p.action = 'view';
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-viewer', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id) VALUES (v_role, v_perm);
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    v_got := '';
    FOR i IN 1..6 LOOP
      PERFORM set_config('door.outer', '', true);
      v_ans := CASE i WHEN 1 THEN public.admin_search_fold_set(v_l1, v_l2, 'scratch', NULL) WHEN 2 THEN public.admin_search_fold_clear(v_l1)
                      WHEN 3 THEN public.admin_search_name_set(v_w || 'd', v_w || 'e') WHEN 4 THEN public.admin_search_name_clear(v_id)
                      WHEN 5 THEN public.admin_search_number_set(v_tag, 7) ELSE public.admin_search_prepare(v_lg) END;
      v_got := v_got || coalesce(v_ans #>> '{refusals,0,reason}', 'ok') || ',';
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || (SELECT count(*)::text FROM public.search_folds f WHERE f.from_char = v_l1) || (SELECT count(*)::text FROM public.search_aliases a WHERE a.term = v_w || 'd')
             || (SELECT s.value::text FROM public.search_settings s WHERE s.key = v_tag);
    IF v_got IS DISTINCT FROM repeat('permissionDenied,', 6) || '006' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (f): a viewer''s changes answered %', v_got;
    END IF;
    v_got := '';
    FOR i IN 1..4 LOOP
      PERFORM set_config('request.jwt.claims', json_build_object('sub', (CASE WHEN i <= 2 THEN v_u ELSE v_staff END)::text, 'role', 'authenticated', 'aal', 'aal2',
                         'session_id', (CASE WHEN i <= 2 THEN v_u ELSE v_staff END)::text)::text, true);
      PERFORM set_config('door.outer', '', true);
      BEGIN
        v_ans := CASE WHEN i % 2 = 1 THEN public.admin_search_rules() ELSE public.admin_search_languages() END;
        v_got := v_got || (SELECT string_agg(k, '+' ORDER BY k) FROM jsonb_object_keys(v_ans) k) || ',';
      EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
        v_got := v_got || v_state || CASE WHEN position('permissionDenied' IN v_msg) > 0 THEN ':permissionDenied,' ELSE ',' END;
      END;
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{"role":"service_role"}', true);
    PERFORM set_config('door.outer', '', true);
    v_got := v_got || (SELECT string_agg(k, '+' ORDER BY k) FROM jsonb_object_keys(public.admin_search_rules() || public.admin_search_languages()) k);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'PGRST:permissionDenied,PGRST:permissionDenied,P0009,P0009,ads+folds+languages+names+numbers+version+waiting' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (f): the readers answered %', v_got;
    END IF;

    -- (g) three names, the letter and the numbers set, one of each removed, one language prepared
    v_got := (SELECT string_agg(x.action || ':' || x.n::text, ',' ORDER BY x.action) FROM (
                SELECT a.action, count(*) AS n FROM public.audit_log a
                 WHERE (a.entity_type = 'search_rule' OR (a.entity_type = 'language' AND a.entity_id = v_lg)) AND a.action LIKE 'search.%' AND a.created_at >= now()
                 GROUP BY a.action) x);
    IF v_got IS DISTINCT FROM 'search.fold.clear:1,search.fold.set:1,search.name.clear:1,search.name.set:3,search.number.set:3,search.prepare:1' THEN
      RAISE EXCEPTION 'cursor-s5-c file 1 proof (g): the audit holds %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s5-c-file-1-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-s5-c-file-1-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s5r1-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.languages WHERE code = v_lg) OR EXISTS (SELECT 1 FROM public.search_folds WHERE from_char IN (v_l1, v_l2))
     OR EXISTS (SELECT 1 FROM public.search_settings WHERE key LIKE 'e2e-mig-s5r1-%') THEN
    RAISE EXCEPTION 'cursor-s5-c file 1 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-s5-c-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261227120000') ON CONFLICT DO NOTHING;
