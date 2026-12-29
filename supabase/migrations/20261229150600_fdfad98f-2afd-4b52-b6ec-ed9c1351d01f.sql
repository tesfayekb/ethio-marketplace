-- e2e-areas: admin-categories, admin-imports
-- cursor-wider-market-files, file 7: the category commit writes the scope
-- (brief docs/governance/briefs/cursor-wider-market-files.md, contract S4 F2):
--   admin_commit_category_import writes a created or changed category's markets through
--   admin_set_category_scope_core.
-- Chained after file 6 (mark 20261229160500).

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160500') THEN
    RAISE EXCEPTION 'wider-files file 7: the mark 20261229160500 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229160600') THEN
    RAISE EXCEPTION 'wider-files file 7: this file is already applied (mark 20261229160600)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.admin_commit_category_import(jsonb,text,text)'::regprocedure)
     IS DISTINCT FROM '6be256f133d6a18f320679af7911d8ed' THEN
    RAISE EXCEPTION 'wider-files file 7: the live admin_commit_category_import is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the commit
CREATE OR REPLACE FUNCTION public.admin_commit_category_import(
  p_rows jsonb, p_scope text, p_digest text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_plan jsonb;
  v_batch uuid := gen_random_uuid();
  v_item jsonb;
  v_fields jsonb;
  v_slug text;
  v_id uuid;
  v_parent uuid;
  v_prev jsonb;
  v_pending jsonb := '[]'::jsonb;
  v_progress boolean;
  v_next jsonb;
  v_order int;
  v_ids uuid[];
  v_pp record;
  v_am jsonb;
  v_ord jsonb := '[]'::jsonb;
  v_par record;
  v_op text;
  v_sp text;
  v_spid uuid;
BEGIN
  -- GATES
  PERFORM public.door_context('staff', 'categories', 'import', 'import_commit', NULL, 'global');

  IF NOT pg_try_advisory_xact_lock(hashtext('category-import'), hashtext(auth.uid()::text)) THEN
    PERFORM public.door_refuse('importRunning');
  END IF;

  v_plan := public.cat_import_plan(p_rows, p_scope);

  -- CREATES first, parents before children (repeat passes until settled).
  SELECT COALESCE(jsonb_agg(i), '[]'::jsonb) INTO v_pending
    FROM jsonb_array_elements(v_plan->'items') i WHERE i->>'op' = 'create';

  LOOP
    EXIT WHEN jsonb_array_length(v_pending) = 0;
    v_progress := false;
    v_next := '[]'::jsonb;
    FOR v_item IN SELECT * FROM jsonb_array_elements(v_pending)
    LOOP
      v_slug := v_item->>'slug';
      v_fields := v_item->'fields';
      v_parent := NULL;
      IF v_item->>'parent_slug' IS NOT NULL THEN
        SELECT c.id INTO v_parent FROM public.categories c WHERE c.slug = v_item->>'parent_slug';
        IF v_parent IS NULL THEN
          v_next := v_next || v_item;
          CONTINUE;
        END IF;
      END IF;
      -- M8a A3 — a guest parent created by this same file waits for its pass.
      IF EXISTS (SELECT 1 FROM jsonb_array_elements_text(
                   CASE WHEN jsonb_typeof(v_fields->'secondary_parents') = 'array'
                        THEN v_fields->'secondary_parents' ELSE '[]'::jsonb END) x
                  WHERE NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.slug = x)
                    AND EXISTS (SELECT 1 FROM jsonb_array_elements(v_pending) q
                                 WHERE q->>'slug' = x)) THEN
        v_next := v_next || v_item;
        CONTINUE;
      END IF;

      v_id := public.admin_create_category_core(
        v_fields->>'name_en', v_slug, v_fields->>'icon', v_parent,
        (v_fields->>'allow_listings')::boolean, (v_fields->>'price_enabled')::boolean,
        public.cat_int(v_fields->>'expiry_days'),
        public.cat_ts(v_fields->>'visible_from'),
        public.cat_ts(v_fields->>'visible_until'));

      -- DEC-052 / DEC-067 — the three cells the create stated, in ONE statement.
      IF v_fields ? 'capabilities' OR v_fields ? 'default_price_period'
         OR v_fields ? 'price_period_locked' THEN
        UPDATE public.categories SET
          capabilities = CASE WHEN v_fields ? 'capabilities'
            THEN COALESCE(ARRAY(SELECT jsonb_array_elements_text(v_fields->'capabilities')),
                          '{}'::text[])
            ELSE capabilities END,
          default_price_period = COALESCE(NULLIF(v_fields->>'default_price_period',''),
                                          default_price_period),
          price_period_locked = COALESCE((v_fields->>'price_period_locked')::boolean,
                                         price_period_locked),
          updated_at = now()
         WHERE id = v_id;
      END IF;

      -- IE-4a — a non-empty am name is written as a HUMAN, pending-review row
      -- ('edited', machine=false) through the translation door. The batch owns
      -- the row it creates: Undo removes it again.
      IF public.cat_text(v_fields->>'name_am') IS NOT NULL THEN
        PERFORM public.admin_save_entity_translation_core('category', v_id, 'name', public.language_code('pair'),
                                                     v_fields->>'name_am');
      END IF;

      IF v_fields ? 'markets' THEN
        PERFORM public.admin_set_category_scope_core(v_id, public.catalog_scope_read(v_fields->>'markets'));
      END IF;

      -- INC-187 — a created row STATES its place; the order pass below applies it.
      IF public.cat_int(v_fields->>'display_order') IS NOT NULL THEN
        SELECT * INTO v_pp FROM public.cat_primary_pointer(v_id);
        v_ord := v_ord || jsonb_build_object('id', v_id, 'parent', v_pp.parent_id,
                                             'ord', public.cat_int(v_fields->>'display_order'));
      END IF;

      -- M8a A3 (INC-314) — the create row's guest parents become pointers.
      FOR v_sp IN SELECT x FROM jsonb_array_elements_text(
                    CASE WHEN jsonb_typeof(v_fields->'secondary_parents') = 'array'
                        THEN v_fields->'secondary_parents' ELSE '[]'::jsonb END) x
      LOOP
        SELECT c.id INTO v_spid FROM public.categories c WHERE c.slug = v_sp;
        IF v_spid IS NULL THEN
          PERFORM public.door_refuse('unknownParent', v_sp);
        END IF;
        IF NOT EXISTS (SELECT 1 FROM public.category_tree_pointers p
                        WHERE p.child_id = v_id AND p.parent_id = v_spid) THEN
          PERFORM public.admin_add_category_pointer_core(v_spid, v_id);
        END IF;
      END LOOP;

      FOR v_next IN SELECT v_next LOOP EXIT; END LOOP; -- no-op guard

      INSERT INTO public.category_import_revisions
        (batch_id, action, entity_key, prev, post, created_by)
      VALUES (v_batch, 'create', v_slug, NULL, public.cat_export_row(v_id), auth.uid());

      v_progress := true;
    END LOOP;

    IF NOT v_progress THEN
      EXIT;
    END IF;
    v_pending := v_next;
  END LOOP;

  -- UPDATES, RETIRES, REACTIVATIONS, DELETES
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_plan->'items')
                 WHERE value->>'op' <> 'create'
  LOOP
    v_op := v_item->>'op';
    -- INC-198/199 (d) — a noop item is a PREVIEW note ("alreadyRetired",
    -- "alreadyActive", "alreadyDeleted"). It writes nothing, not even a
    -- revision row, so Undo has nothing to restore for it.
    CONTINUE WHEN v_op = 'noop';

    v_slug := v_item->>'slug';
    SELECT c.id INTO v_id FROM public.categories c WHERE c.slug = v_slug;
    CONTINUE WHEN v_id IS NULL;

    -- IE-4a — CAPTURE the prior am state (none, or value + status + machine)
    -- alongside the row, so Undo restores exactly what stood here before.
    SELECT jsonb_build_object('value', t.value, 'status', t.status, 'machine', t.machine)
      INTO v_am
      FROM public.entity_translations t
     WHERE t.entity_type = 'category' AND t.entity_id = v_id
       AND t.field = 'name' AND t.lang_code = public.language_code('pair');
    v_prev := public.cat_export_row(v_id)
              || jsonb_build_object('am_state', COALESCE(v_am, 'null'::jsonb));

    IF v_op = 'delete' THEN
      -- M8a A4 (INC-307) — the delete captures the category's attribute links
      -- (each row minus id and category_id, plus its attr_key) so Undo can
      -- restore them; the links leave by cascade with the category.
      v_prev := v_prev || jsonb_build_object('links', COALESCE((
        SELECT jsonb_agg((to_jsonb(l) - 'id' - 'category_id')
                         || jsonb_build_object('attr_key', a.attr_key)
                         ORDER BY l.display_order, l.attribute_id)
          FROM public.category_attribute_links l
          JOIN public.attributes a ON a.id = l.attribute_id
         WHERE l.category_id = v_id), '[]'::jsonb));
      -- The am row leaves with the category (a deleted id can never be read
      -- again); the captured am_state above restores it on Undo. A ROOT leaves
      -- the same way — the delete door removes its parent-NULL pointer.
      DELETE FROM public.entity_translations
       WHERE entity_type = 'category' AND entity_id = v_id AND field = 'name';
      PERFORM public.admin_delete_category_core(v_id, v_slug);
      INSERT INTO public.category_import_revisions
        (batch_id, action, entity_key, prev, post, created_by)
      VALUES (v_batch, 'delete', v_slug, v_prev, NULL, auth.uid());
      CONTINUE;
    END IF;

    -- INC-199 — STATUS THEN CELLS, one write per row. A retire/reactivate item
    -- carries the row's other cell changes in `fields`; the status door runs
    -- first and the SAME field application as a plain change row follows, so a
    -- rename or a secondary parent on an action row is never dropped. One
    -- revision row records both halves (prev before, post after).
    IF v_op = 'retire' THEN
      PERFORM public.admin_retire_category_core(v_id, NULL);
    ELSIF v_op = 'reactivate' THEN
      PERFORM public.admin_reactivate_category_core(v_id);
    END IF;

    v_fields := COALESCE(v_item->'fields', '{}'::jsonb);

    IF v_fields ? 'name_en' OR v_fields ? 'icon' OR v_fields ? 'allow_listings'
       OR v_fields ? 'price_enabled' OR v_fields ? 'expiry_days' THEN
      PERFORM public.admin_update_category_core(
        v_id,
        COALESCE(v_fields->>'name_en', (SELECT c.name_en FROM public.categories c WHERE c.id = v_id)),
        COALESCE(v_fields->>'icon', (SELECT c.icon FROM public.categories c WHERE c.id = v_id)),
        NULL,
        COALESCE((v_fields->>'allow_listings')::boolean,
                 (SELECT c.allow_listings FROM public.categories c WHERE c.id = v_id)),
        COALESCE((v_fields->>'price_enabled')::boolean,
                 (SELECT c.price_enabled FROM public.categories c WHERE c.id = v_id)),
        CASE WHEN v_fields ? 'expiry_days' THEN public.cat_int(v_fields->>'expiry_days')
             ELSE (SELECT c.expiry_days FROM public.categories c WHERE c.id = v_id) END);
    END IF;

    -- DEC-052 / DEC-067 — the three cells, in ONE statement, touching only the
    -- cells the row carries.
    IF v_fields ? 'capabilities' OR v_fields ? 'default_price_period'
       OR v_fields ? 'price_period_locked' THEN
      UPDATE public.categories SET
        capabilities = CASE WHEN v_fields ? 'capabilities'
          THEN COALESCE(ARRAY(SELECT jsonb_array_elements_text(v_fields->'capabilities')),
                        '{}'::text[])
          ELSE capabilities END,
        default_price_period = COALESCE(NULLIF(v_fields->>'default_price_period',''),
                                        default_price_period),
        price_period_locked = COALESCE((v_fields->>'price_period_locked')::boolean,
                                       price_period_locked),
        updated_at = now()
       WHERE id = v_id;
    END IF;

    -- IE-4a — the planner only ever emits a NON-EMPTY name_am, and only when
    -- it differs from the live value: an identical cell writes nothing, and an
    -- empty cell never reaches here at all (silence, not a deletion).
    IF v_fields ? 'name_am' AND btrim(COALESCE(v_fields->>'name_am','')) <> '' THEN
      PERFORM public.admin_save_entity_translation_core('category', v_id, 'name', public.language_code('pair'),
                                                   btrim(v_fields->>'name_am'));
    END IF;

    IF v_fields ? 'visible_from' OR v_fields ? 'visible_until' THEN
      PERFORM public.admin_set_category_window_core(v_id,
        public.cat_ts(v_fields->>'visible_from'), public.cat_ts(v_fields->>'visible_until'));
    END IF;

    IF v_fields ? 'markets' THEN
      PERFORM public.admin_set_category_scope_core(v_id, public.catalog_scope_read(v_fields->>'markets'));
    END IF;

    IF v_fields ? 'parent_slug' THEN
      SELECT * INTO v_pp FROM public.cat_primary_pointer(v_id);
      SELECT c.id INTO v_parent FROM public.categories c
       WHERE c.slug = NULLIF(v_fields->>'parent_slug', '');
      PERFORM public.admin_move_category_pointer_core(v_pp.pointer_id, v_parent);
    END IF;

    IF v_fields ? 'secondary_parents' THEN
      SELECT * INTO v_pp FROM public.cat_primary_pointer(v_id);
      -- remove the secondary pointers that left the file
      PERFORM public.admin_remove_category_pointer_core(p.id)
         FROM public.category_tree_pointers p
         JOIN public.categories pc ON pc.id = p.parent_id
        WHERE p.child_id = v_id
          AND p.id <> v_pp.pointer_id
          AND NOT (pc.slug = ANY (ARRAY(SELECT x::text FROM jsonb_array_elements_text(
                                          v_fields->'secondary_parents') x)));
      -- add the ones that arrived
      PERFORM public.admin_add_category_pointer_core(c.id, v_id)
         FROM public.categories c
        WHERE c.slug = ANY (ARRAY(SELECT x::text FROM jsonb_array_elements_text(
                                    v_fields->'secondary_parents') x))
          AND NOT EXISTS (SELECT 1 FROM public.category_tree_pointers p
                           WHERE p.child_id = v_id AND p.parent_id = c.id);
    END IF;

    -- INC-187 — the row's stated place is COLLECTED here and applied once per
    -- parent after every row of the batch has landed. Ranking one row at a time
    -- against a scale the previous row just renumbered could not reproduce a
    -- file's own sequence.
    IF v_fields ? 'display_order' THEN
      v_order := public.cat_int(v_fields->>'display_order');
      SELECT * INTO v_pp FROM public.cat_primary_pointer(v_id);
      v_ord := v_ord || jsonb_build_object('id', v_id, 'parent', v_pp.parent_id, 'ord', v_order);
    END IF;

    INSERT INTO public.category_import_revisions
      (batch_id, action, entity_key, prev, post, created_by)
    VALUES (v_batch,
            CASE WHEN v_op IN ('retire','reactivate') THEN v_op ELSE 'update' END,
            v_slug, v_prev, public.cat_export_row(v_id), auth.uid());
  END LOOP;

  -- INC-187 — ONE ordering pass per primary parent, after all rows. Siblings are
  -- sorted by the file's value for the rows in this batch and by their current
  -- position for everyone else; the reorder door renumbers 0..N-1 and keeps a
  -- catch-all excluded and pinned last.
  FOR v_par IN SELECT DISTINCT (o->>'parent')::uuid AS parent_id
                 FROM jsonb_array_elements(v_ord) o
  LOOP
    SELECT array_agg(sib.child_id ORDER BY (NOT sib.is_primary), sib.rank, sib.display_order, sib.child_id)
      INTO v_ids
      FROM (SELECT p.child_id, p.display_order, p.is_primary,
                   COALESCE((SELECT (o->>'ord')::int
                               FROM jsonb_array_elements(v_ord) o
                              WHERE (o->>'id')::uuid = p.child_id
                                AND (o->>'parent')::uuid IS NOT DISTINCT FROM p.parent_id
                              LIMIT 1), p.display_order) AS rank
              FROM public.category_tree_pointers p
             WHERE p.parent_id IS NOT DISTINCT FROM v_par.parent_id) sib;
    IF v_ids IS NOT NULL THEN
      PERFORM public.admin_reorder_categories_core(v_par.parent_id, v_ids);
    END IF;
  END LOOP;

  PERFORM public.log_audit('category_import.commit', 'categories', v_batch::text,
    jsonb_build_object('counts', v_plan->'counts', 'scope', p_scope, 'digest', p_digest));

  RETURN jsonb_build_object('batch_id', v_batch,
                            'counts', v_plan->'counts',
                            'refusals', v_plan->'refusals');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_commit_category_import', 'import_commit', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.admin_commit_category_import(jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_commit_category_import(jsonb, text, text) TO authenticated;

-- >>> BEGIN PROOF cursor-wider-market-files-file-7
-- (a) grants; (b) the commit writes the plan and every revision holds the scope
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_free   text[];
  v_m1     text;
  v_m2     text;
  v_m3     text;
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_r1     uuid;
  v_r2     uuid;
  v_rows   jsonb;
  v_one    jsonb;
  v_two    jsonb;
  v_plan   jsonb;
  v_case   jsonb;
  v_ans    jsonb;
  v_batch  uuid;
  v_got    text;
  v_state  text;
  v_msg    text;
BEGIN
  IF has_function_privilege('anon', 'public.admin_commit_category_import(jsonb,text,text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.admin_commit_category_import(jsonb,text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-files file 7 proof (a): a grant differs';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-wf7-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    SELECT array_agg(c.code ORDER BY c.code) INTO v_free
      FROM (SELECT 'Q' || chr(g) AS code FROM generate_series(ascii('M'), ascii('Z')) g
            UNION ALL
            SELECT 'X' || chr(g) FROM generate_series(ascii('A'), ascii('Z')) g) c
     WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = c.code)
       AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c.code);
    v_m1 := v_free[1];
    v_m2 := v_free[2];
    v_m3 := v_free[3];
    IF v_m3 IS NULL THEN
      RAISE EXCEPTION 'wider-files file 7 proof: no free scratch codes';
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_m1, v_tag || ' one', true), (v_m2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_m1, 'open'), (v_m2, 'open') ON CONFLICT DO NOTHING;

    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_staff, v_tag || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag, v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'categories';
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT v_staff, d.action, 1000 FROM public.rate_dials d
     WHERE d.action IN ('staff_config', 'import_commit', 'import_undo');
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order, market_scope)
    VALUES (v_tag || ' one', v_tag || '-one', true, true, 9998, jsonb_build_object('except', jsonb_build_array(v_m1)))
    RETURNING id INTO v_r1;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' two', v_tag || '-two', true, true, 9999) RETURNING id INTO v_r2;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_r1, 9998), (NULL, v_r2, 9999);
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);

    v_one := public.cat_export_row(v_r1) || jsonb_build_object('row', '2');
    v_two := public.cat_export_row(v_r2) || jsonb_build_object('row', '3');

    -- (d) a cleared, a set and a created category
    v_rows := jsonb_build_array(
      v_one || jsonb_build_object('markets', ''),
      v_two || jsonb_build_object('markets', 'only=' || v_m2),
      jsonb_build_object('row', '4', 'category_slug', v_tag || '-new', 'name_en', v_tag || ' new', 'action', 'create-root',
                         'markets', 'only=' || v_m1 || '&also=' || v_m2));
    PERFORM set_config('door.outer', '', true);
    v_ans := public.admin_commit_category_import(v_rows, NULL, 'proof');
    v_batch := (v_ans ->> 'batch_id')::uuid;
    SELECT string_agg(c.slug || ':' || public.catalog_scope_text(c.market_scope), ',' ORDER BY c.slug) INTO v_got
      FROM public.categories c WHERE c.slug LIKE 'e2e-mig-wf7-%';
    IF v_got IS DISTINCT FROM v_tag || '-new:only=' || v_m1 || '&also=' || v_m2 || ',' || v_tag || '-one:,'
         || v_tag || '-two:only=' || v_m2 THEN
      RAISE EXCEPTION 'wider-files file 7 proof (d): the commit wrote % from %', v_got, v_ans;
    END IF;
    SELECT string_agg(replace(r.entity_key, v_tag || '-', '') || ':' || coalesce(r.prev ->> 'markets', '-') || '>'
                      || coalesce(r.post ->> 'markets', '-'), ',' ORDER BY r.entity_key) INTO v_got
      FROM public.category_import_revisions r WHERE r.batch_id = v_batch;
    IF v_got IS DISTINCT FROM 'new:->only=' || v_m1 || '&also=' || v_m2 || ',one:except=' || v_m1 || '>,two:>only=' || v_m2 THEN
      RAISE EXCEPTION 'wider-files file 7 proof (d): the revisions hold %', v_got;
    END IF;

    RAISE EXCEPTION 'wider-files-file-7-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'wider-files-file-7-proof-ok' THEN
    RAISE;
  END IF;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-wf7-%')
     OR EXISTS (SELECT 1 FROM public.categories WHERE slug LIKE 'e2e-mig-wf7-%') THEN
    RAISE EXCEPTION 'wider-files file 7 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-files-file-7

INSERT INTO public.migration_marks (version) VALUES ('20261229160600') ON CONFLICT DO NOTHING;
