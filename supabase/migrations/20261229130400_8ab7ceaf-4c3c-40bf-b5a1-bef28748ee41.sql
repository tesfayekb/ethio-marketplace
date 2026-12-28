-- e2e-areas: admin-attributes, admin-categories, admin-imports
-- cursor-wider-market-core, file 5: the imports' undo names the new link columns
-- (brief docs/governance/briefs/cursor-wider-market-core.md, contract E1; the census LUN-1, INC-1912):
--   both import undo doors put back a category link's market_scope and example_use (computed insertion, both
--   bodies over 10 KB, md5-guarded before and after; header and grants kept).

-- >>> BEGIN PRE-CHECK
DO $precheck$
DECLARE
  v_pairs text[][] := ARRAY[
    ['public.admin_undo_attribute_import(uuid)', '124eacd05919570e14d89e15a8fdfba6'],
    ['public.admin_undo_category_import(uuid)', 'c1ad38c6cdf1cd49af13e83bd05cba45']];
  i integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140300') THEN
    RAISE EXCEPTION 'wider-market file 5: the mark 20261229140300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140400') THEN
    RAISE EXCEPTION 'wider-market file 5: this file is already applied (mark 20261229140400)';
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_pairs[i][1]::regprocedure)
       IS DISTINCT FROM v_pairs[i][2] THEN
      RAISE EXCEPTION 'wider-market file 5: the live % is not the body this file redeclares', v_pairs[i][1];
    END IF;
  END LOOP;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. admin_undo_attribute_import (computed insertion)
DO $wm5_attr$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_acl      text;
  v_pairs    text[][] := ARRAY[
      [$a$           fact_rank, filter_rank, is_searchable, allowed_options, default_value, visible_when)
$a$,
       $a$           fact_rank, filter_rank, is_searchable, allowed_options, default_value, visible_when,
           market_scope, example_use)
$a$],
      [$a$                     THEN NULL ELSE v_rev.prev->'visible_when' END)
$a$,
       $a$                     THEN NULL ELSE v_rev.prev->'visible_when' END,
                -- the wider-market plan (contract E1): a relinked row takes what the revision holds
                NULLIF(v_rev.prev->'market_scope', 'null'::jsonb),
                v_rev.prev->>'example_use')
$a$],
      [$a$              visible_when = EXCLUDED.visible_when,
$a$,
       $a$              visible_when = EXCLUDED.visible_when,
              market_scope = CASE WHEN v_rev.prev ? 'market_scope' THEN EXCLUDED.market_scope
                                  ELSE category_attribute_links.market_scope END,
              example_use = CASE WHEN v_rev.prev ? 'example_use' THEN EXCLUDED.example_use
                                 ELSE category_attribute_links.example_use END,
$a$]];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM '124eacd05919570e14d89e15a8fdfba6' THEN
    RAISE EXCEPTION 'wider-market file 5: admin_undo_attribute_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> 1 THEN
      RAISE EXCEPTION 'wider-market file 5: admin_undo_attribute_import: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM '1ae2eb112bf7f751907fc75b05d7c772' THEN
    RAISE EXCEPTION 'wider-market file 5: admin_undo_attribute_import: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_undo_attribute_import(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $wm5$%s$wm5$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = '1ae2eb112bf7f751907fc75b05d7c772') THEN
    RAISE EXCEPTION 'wider-market file 5: admin_undo_attribute_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $wm5_attr$;
REVOKE ALL ON FUNCTION public.admin_undo_attribute_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_attribute_import(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_undo_attribute_import(uuid) TO service_role;

-- ------------------------------------------------------------ 2. admin_undo_category_import (computed insertion)
DO $wm5_cat$
DECLARE
  v_src      text;
  v_new      text;
  v_args     text;
  v_result   text;
  v_secdef   boolean;
  v_volatile "char";
  v_config   text;
  v_acl      text;
  v_pairs    text[][] := ARRAY[
      [$a$             display_order, card_rank, fact_rank, filter_rank, allowed_options, default_value, visible_when)
$a$,
       $a$             display_order, card_rank, fact_rank, filter_rank, allowed_options, default_value, visible_when,
             market_scope, example_use)
$a$],
      [$a$                  THEN NULL ELSE v_link->'visible_when' END);
$a$,
       $a$                  THEN NULL ELSE v_link->'visible_when' END,
             -- the wider-market plan (contract E1): a snapshot's JSON null is no scope
             NULLIF(v_link->'market_scope', 'null'::jsonb),
             v_link->>'example_use');
$a$]];
  i          integer;
BEGIN
  SELECT p.prosrc, pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosecdef, p.provolatile,
         coalesce(p.proconfig::text, ''), coalesce(p.proacl::text, '')
    INTO v_src, v_args, v_result, v_secdef, v_volatile, v_config, v_acl
    FROM pg_proc p WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure;
  v_new := replace(v_src, chr(13), '');
  IF md5(v_new) IS DISTINCT FROM 'c1ad38c6cdf1cd49af13e83bd05cba45' THEN
    RAISE EXCEPTION 'wider-market file 5: admin_undo_category_import is not the body this file was built from (%)', md5(v_new);
  END IF;
  FOR i IN 1..array_length(v_pairs, 1) LOOP
    IF (length(v_new) - length(replace(v_new, v_pairs[i][1], ''))) / length(v_pairs[i][1]) <> 1 THEN
      RAISE EXCEPTION 'wider-market file 5: admin_undo_category_import: change % does not find its anchor', i;
    END IF;
    v_new := replace(v_new, v_pairs[i][1], v_pairs[i][2]);
  END LOOP;
  IF md5(v_new) IS DISTINCT FROM 'a62216f73537d230763dbf46dcc09f98' THEN
    RAISE EXCEPTION 'wider-market file 5: admin_undo_category_import: the new body is not the body this file names (%)', md5(v_new);
  END IF;
  EXECUTE format('CREATE OR REPLACE FUNCTION public.admin_undo_category_import(%s) RETURNS %s LANGUAGE plpgsql %s SECURITY %s SET search_path = public AS $wm5$%s$wm5$',
    v_args, v_result,
    CASE v_volatile WHEN 's' THEN 'STABLE' WHEN 'i' THEN 'IMMUTABLE' ELSE 'VOLATILE' END,
    CASE WHEN v_secdef THEN 'DEFINER' ELSE 'INVOKER' END,
    v_new);
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p WHERE p.oid = 'public.admin_undo_category_import(uuid)'::regprocedure
       AND p.prosecdef = v_secdef AND p.provolatile = v_volatile
       AND coalesce(p.proconfig::text, '') = v_config
       AND coalesce(p.proacl::text, '') = v_acl
       AND pg_get_function_result(p.oid) = v_result
       AND md5(replace(p.prosrc, chr(13), '')) = 'a62216f73537d230763dbf46dcc09f98') THEN
    RAISE EXCEPTION 'wider-market file 5: admin_undo_category_import drifted in its header, grants or body after the redeclaration';
  END IF;
END $wm5_cat$;
REVOKE ALL ON FUNCTION public.admin_undo_category_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_category_import(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_undo_category_import(uuid) TO service_role;

-- >>> BEGIN PROOF cursor-wider-market-core-file-5
-- (a) catalog and grants; (b) the undone imports: a link put back holds the market_scope and example_use its
-- revision or snapshot holds, and a link that stands keeps both when the revision holds neither key
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_tail   text;
  v_cases  text[][];
  v_free   text[];
  v_m1     text;
  v_scope  jsonb;
  v_other  jsonb;
  v_staff  uuid := gen_random_uuid();
  v_sess   uuid := gen_random_uuid();
  v_role   uuid;
  v_root   uuid;
  v_cat    uuid;
  v_keys   text[];
  v_attrs  uuid[] := '{}';
  v_id     uuid;
  v_batch  uuid;
  v_ans    jsonb;
  v_got    text;
  v_want   text;
  v_n      integer;
  v_state  text;
  v_msg    text;
  i        integer;
BEGIN
  -- (a)
  v_cases := ARRAY[
    ['public.admin_undo_attribute_import(uuid)', '1ae2eb112bf7f751907fc75b05d7c772'],
    ['public.admin_undo_category_import(uuid)', 'a62216f73537d230763dbf46dcc09f98']];
  FOR i IN 1..array_length(v_cases, 1) LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_cases[i][1]::regprocedure)
         IS DISTINCT FROM v_cases[i][2]
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_cases[i][1]::regprocedure)) a
                   WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_cases[i][1]::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_cases[i][1]::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'wider-market file 5 proof (a): the body or grants of % differ', v_cases[i][1];
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-wm5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_tail := translate(substr(v_hex, 11, 8), '0123456789', 'ghijkmnopr');
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    IF v_m1 IS NULL THEN
      RAISE EXCEPTION 'wider-market file 5 proof: no free scratch code';
    END IF;
    v_scope := jsonb_build_object('only', jsonb_build_array(v_m1));
    v_other := jsonb_build_object('except', jsonb_build_array(v_m1));
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '-staff@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name = 'attributes' AND p.action IN ('view', 'import'))
        OR (r.name = 'categories' AND p.action IN ('view', 'update', 'create', 'restructure', 'assets', 'import', 'delete'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag, v_tag, true, true, 9999) RETURNING id INTO v_root;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (NULL, v_root, 9999);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' d', v_tag || '-d', false, true, 1) RETURNING id INTO v_cat;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order) VALUES (v_root, v_cat, 1);

    -- four links of the root: kept (stands, no key), taken (stands, the revision's keys), back (relinked, the
    -- revision's keys) and bare (relinked, the revision's JSON nulls)
    v_keys := ARRAY['e2e_mig_wm5_kept_' || v_tail, 'e2e_mig_wm5_taken_' || v_tail,
                    'e2e_mig_wm5_back_' || v_tail, 'e2e_mig_wm5_bare_' || v_tail];
    FOR i IN 1..4 LOOP
      INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
      VALUES (v_keys[i], v_tag || ' ' || i::text, 'single_select', '[{"value":"a","label_en":"A"}]'::jsonb)
      RETURNING id INTO v_id;
      v_attrs := v_attrs || v_id;
      INSERT INTO public.category_attribute_links (category_id, attribute_id, is_filterable, filter_rank,
                                                   display_order)
      VALUES (v_root, v_id, true, i, i);
    END LOOP;
    -- the two links of the deleted category: one holds both cells, one holds neither
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, market_scope, example_use)
    VALUES (v_cat, v_attrs[1], 1, v_scope, 'never');
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order)
    VALUES (v_cat, v_attrs[2], 2);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2',
                       'session_id', v_sess::text)::text, true);

    -- (b) an import that moves two filter orders and unlinks two links, undone
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_attribute_import('[]'::jsonb, jsonb_build_array(
               jsonb_build_object('category_slug', v_tag, 'attribute_key', v_keys[1], 'is_required', 'false',
                                  'is_filterable', 'true', 'card_rank', '', 'filter_rank', '7'),
               jsonb_build_object('category_slug', v_tag, 'attribute_key', v_keys[2], 'is_required', 'false',
                                  'is_filterable', 'true', 'card_rank', '', 'filter_rank', '8'),
               jsonb_build_object('category_slug', v_tag, 'attribute_key', v_keys[3], 'action', 'unlink'),
               jsonb_build_object('category_slug', v_tag, 'attribute_key', v_keys[4], 'action', 'unlink')),
             v_tag, v_tag);
    v_batch := (v_ans ->> 'batch_id')::uuid;
    IF v_batch IS NULL OR (SELECT count(*) FROM public.category_attribute_links l
                            WHERE l.category_id = v_root AND l.attribute_id = ANY (v_attrs)) <> 2 THEN
      RAISE EXCEPTION 'wider-market file 5 proof (b): the attribute import did not apply (%)', v_ans;
    END IF;
    -- the links that stand are given cells after the import; then the proof's own revisions take the keys
    UPDATE public.category_attribute_links SET market_scope = v_scope, example_use = 'lead'
     WHERE category_id = v_root AND attribute_id IN (v_attrs[1], v_attrs[2]);
    UPDATE public.attribute_import_revisions r
       SET prev = r.prev || jsonb_build_object('market_scope', v_other, 'example_use', 'never')
     WHERE r.batch_id = v_batch AND r.kind = 'link'
       AND r.entity_key IN (v_tag || '|' || v_keys[2], v_tag || '|' || v_keys[3]);
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 2 THEN
      RAISE EXCEPTION 'wider-market file 5 proof (b): % revisions took the keys', v_n;
    END IF;
    UPDATE public.attribute_import_revisions r
       SET prev = r.prev || '{"market_scope":null,"example_use":null}'::jsonb
     WHERE r.batch_id = v_batch AND r.kind = 'link' AND r.entity_key = v_tag || '|' || v_keys[4];
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_attribute_import(v_batch);
    SELECT string_agg(coalesce(l.market_scope::text, '-') || '/' || coalesce(l.example_use, '-')
                      || '/' || coalesce(l.filter_rank::text, '-'), ';' ORDER BY l.display_order)
      INTO v_got
      FROM public.category_attribute_links l
     WHERE l.category_id = v_root AND l.attribute_id = ANY (v_attrs);
    v_want := v_scope::text || '/lead/1;' || v_other::text || '/never/2;' || v_other::text || '/never/3;-/-/4';
    IF v_got IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'wider-market file 5 proof (b): the undone attribute import left % (%)', v_got, v_ans;
    END IF;

    -- an import that deletes a category, undone: the snapshot's cells come back, a JSON null as no scope
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(p_rows => jsonb_build_array(jsonb_build_object('row', 1,
               'category_slug', v_tag || '-d', 'name_en', v_tag || ' d', 'parent_slug', v_tag, 'action', 'delete')),
             p_scope => NULL, p_digest => v_tag || '-d');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    IF v_batch IS NULL OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-%' AND slug = v_tag || '-d') THEN
      RAISE EXCEPTION 'wider-market file 5 proof (b): the category was not deleted (%)', v_ans;
    END IF;
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_undo_category_import(v_batch);
    SELECT string_agg(coalesce(l.market_scope::text, '-') || '/' || coalesce(l.example_use, '-'), ';'
                      ORDER BY l.display_order)
      INTO v_got
      FROM public.category_attribute_links l
      JOIN public.categories c ON c.id = l.category_id
     WHERE c.slug LIKE 'e2e-mig-%' AND c.slug = v_tag || '-d';
    IF v_got IS DISTINCT FROM v_scope::text || '/never;-/-' THEN
      RAISE EXCEPTION 'wider-market file 5 proof (b): the undone category import left % (%)', v_got, v_ans;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);

    RAISE EXCEPTION 'wider-market-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-market-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wm5-%')
     OR EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wm5-%')
     OR EXISTS (SELECT 1 FROM public.countries WHERE name_en LIKE 'e2e-mig-wm5-%') THEN
    RAISE EXCEPTION 'wider-market file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-core-file-5

INSERT INTO public.migration_marks (version) VALUES ('20261229140400') ON CONFLICT DO NOTHING;
