-- Cursor bundle C10, Part C (PC1b) file C of 6 — the attribute import's undo and the attribute editor (DEC-538 C1 to C4, C7 to C9; ruling
-- docs/governance/briefs/cursor-bundle-c10-ruling-3.md). Every staff door asks the permission of the resource it writes or
-- answers. The function bodies below are GENERATED from this repository's own migration text (package
-- docs/governance/briefs/cursor-bundle-c10-ruling-3/, fragment pc1b-C-body.sql and pc1b-C-closers.sql, copied byte for byte
-- and proven by sha256): each has a pre-check of the live md5 before, a post-check of the new md5 after (both sides
-- chr(13)-stripped), and its grants restated as they stand live. Chained after the mark 20261201160100; its own mark is 20261201160200.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261201160100') THEN
    RAISE EXCEPTION 'cursor-bundle-c10 part C file C: the mark 20261201160100 (the previous file) must be applied first';
  END IF;
END $pre$;

-- admin_undo_attribute_import(uuid): door_context categories:import -> attributes:import; live body md5 9cc4cd07f4d32c63daec5be141ef9f45 -> 2b2288f5d6a692ea651412de3575208f (from 20261115023000_29cf246d-c3ea-4a4f-8fa3-3a73c9171814.sql:40)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure) IS DISTINCT FROM '9cc4cd07f4d32c63daec5be141ef9f45' THEN
    RAISE EXCEPTION 'pre-check: admin_undo_attribute_import is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_undo_attribute_import(p_batch uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $m8c$
DECLARE
  v_rev        record;
  v_restored   int := 0;
  v_conflicted int := 0;
  v_slug       text;
  v_key        text;
  v_attr       uuid;
  v_cat        uuid;
  v_exists     boolean;
  v_am         jsonb;
BEGIN
  PERFORM public.door_context('staff', 'attributes', 'import', 'import_undo', NULL, 'global');

  IF p_batch IS NULL THEN
    PERFORM public.door_refuse('required', 'batch');
  END IF;

  PERFORM 1 FROM public.attribute_import_revisions WHERE batch_id = p_batch LIMIT 1;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('unknownBatch');
  END IF;

  -- DEC-045b — a parent and its dependent can both be CREATIONS of this batch.
  UPDATE public.attributes a
     SET depends_on = NULL
   WHERE a.depends_on IS NOT NULL
     AND a.attr_key IN (SELECT r.entity_key FROM public.attribute_import_revisions r
                         WHERE r.batch_id = p_batch AND r.kind = 'definition'
                           AND r.prev IS NULL AND r.undone_at IS NULL);

  -- LINK PASS A (INC-197) — every rank this undo is about to change is cleared
  -- FIRST, so no restore ever meets a rank still held by another link of the
  -- same category. A changed link whose prev rank differs from its current one
  -- is cleared; an added link about to be deleted is cleared too (its rank can
  -- be the very rank a changed link is going back to).
  FOR v_rev IN
    SELECT * FROM public.attribute_import_revisions
     WHERE batch_id = p_batch AND undone_at IS NULL AND kind = 'link'
     ORDER BY created_at DESC
  LOOP
    v_slug := split_part(v_rev.entity_key, '|', 1);
    v_key := split_part(v_rev.entity_key, '|', 2);
    SELECT id INTO v_cat FROM public.categories WHERE slug = v_slug;
    SELECT id INTO v_attr FROM public.attributes WHERE attr_key = v_key;
    CONTINUE WHEN v_cat IS NULL OR v_attr IS NULL;

    IF v_rev.prev IS NULL THEN
      UPDATE public.category_attribute_links
         SET card_rank = NULL, fact_rank = NULL, updated_at = now()
       WHERE category_id = v_cat AND attribute_id = v_attr
         AND (card_rank IS NOT NULL OR fact_rank IS NOT NULL);
    ELSE
      UPDATE public.category_attribute_links
         SET card_rank = NULL, updated_at = now()
       WHERE category_id = v_cat AND attribute_id = v_attr
         AND card_rank IS NOT NULL
         AND card_rank IS DISTINCT FROM NULLIF(v_rev.prev->>'card_rank', '')::int;
      -- B19 M2 — the fact rank vacates the same way before the restore.
      UPDATE public.category_attribute_links
         SET fact_rank = NULL, updated_at = now()
       WHERE category_id = v_cat AND attribute_id = v_attr
         AND fact_rank IS NOT NULL
         AND fact_rank IS DISTINCT FROM NULLIF(v_rev.prev->>'fact_rank', '')::smallint;
    END IF;
  END LOOP;

  -- LINK DELETES (INC-197) — the links this batch ADDED go before anything is
  -- restored, exactly as the commit's unlinks sit between its two passes.
  FOR v_rev IN
    SELECT * FROM public.attribute_import_revisions
     WHERE batch_id = p_batch AND undone_at IS NULL AND kind = 'link'
       AND prev IS NULL
     ORDER BY created_at DESC
  LOOP
    v_slug := split_part(v_rev.entity_key, '|', 1);
    v_key := split_part(v_rev.entity_key, '|', 2);
    SELECT id INTO v_cat FROM public.categories WHERE slug = v_slug;
    SELECT id INTO v_attr FROM public.attributes WHERE attr_key = v_key;
    IF v_cat IS NULL OR v_attr IS NULL THEN
      v_conflicted := v_conflicted + 1;
      CONTINUE;
    END IF;

    DELETE FROM public.category_attribute_links
     WHERE category_id = v_cat AND attribute_id = v_attr;

    UPDATE public.attribute_import_revisions SET undone_at = now() WHERE id = v_rev.id;
    v_restored := v_restored + 1;
  END LOOP;

  FOR v_rev IN
    SELECT * FROM public.attribute_import_revisions
     WHERE batch_id = p_batch AND undone_at IS NULL
     ORDER BY CASE
                WHEN kind = 'definition' AND prev IS NOT NULL AND post IS NULL THEN 0
                WHEN kind = 'link' THEN 1
                ELSE 2
              END ASC,
              created_at DESC
  LOOP
    IF v_rev.kind = 'definition' THEN
      IF v_rev.prev IS NULL THEN
        IF EXISTS (SELECT 1 FROM public.category_attribute_links l
                     JOIN public.attributes a ON a.id = l.attribute_id
                    WHERE a.attr_key = v_rev.entity_key) THEN
          v_conflicted := v_conflicted + 1;
          CONTINUE;
        END IF;
        SELECT id INTO v_attr FROM public.attributes WHERE attr_key = v_rev.entity_key;
        IF v_attr IS NOT NULL AND EXISTS (
          SELECT 1 FROM public.attributes d WHERE d.depends_on = v_attr
        ) THEN
          v_conflicted := v_conflicted + 1;
          CONTINUE;
        END IF;
        IF v_attr IS NOT NULL THEN
          DELETE FROM public.entity_translations
           WHERE entity_type = 'attribute' AND entity_id = v_attr AND field = 'label';
          PERFORM public.log_audit('entity_translation.undo_remove', 'attributes', v_attr::text,
            jsonb_build_object('batch_id', p_batch, 'lang', public.language_code('pair'), 'field', 'label'));
        END IF;
        DELETE FROM public.attributes WHERE attr_key = v_rev.entity_key;
      ELSE
        SELECT EXISTS (SELECT 1 FROM public.attributes WHERE attr_key = v_rev.entity_key) INTO v_exists;
        IF v_exists THEN
          UPDATE public.attributes
             SET name_en = v_rev.prev->>'name_en',
                 attr_type = v_rev.prev->>'attr_type',
                 options = CASE WHEN v_rev.prev->'options' = 'null'::jsonb THEN NULL ELSE v_rev.prev->'options' END,
                 depends_on = (SELECT p.id FROM public.attributes p
                                WHERE p.attr_key = NULLIF(btrim(COALESCE(v_rev.prev->>'depends_on','')), '')),
                 -- DEC-050 — the v2 cells come back exactly as they were.
                 unit         = CASE WHEN v_rev.prev ? 'unit'         THEN v_rev.prev->>'unit'         ELSE unit END,
                 unit_am      = CASE WHEN v_rev.prev ? 'unit_am'      THEN v_rev.prev->>'unit_am'      ELSE unit_am END,
                 min_bound    = CASE WHEN v_rev.prev ? 'min_bound'    THEN v_rev.prev->>'min_bound'    ELSE min_bound END,
                 max_bound    = CASE WHEN v_rev.prev ? 'max_bound'    THEN v_rev.prev->>'max_bound'    ELSE max_bound END,
                 decimals     = CASE WHEN v_rev.prev ? 'decimals'     THEN (v_rev.prev->>'decimals')::smallint  ELSE decimals END,
                 format       = CASE WHEN v_rev.prev ? 'format'       THEN v_rev.prev->>'format'       ELSE format END,
                 preset       = CASE WHEN v_rev.prev ? 'preset'       THEN v_rev.prev->>'preset'       ELSE preset END,
                 max_length   = CASE WHEN v_rev.prev ? 'max_length'   THEN (v_rev.prev->>'max_length')::integer ELSE max_length END,
                 help_text_en = CASE WHEN v_rev.prev ? 'help_text_en' THEN v_rev.prev->>'help_text_en' ELSE help_text_en END,
                 help_text_am = CASE WHEN v_rev.prev ? 'help_text_am' THEN v_rev.prev->>'help_text_am' ELSE help_text_am END,
                 updated_at = now()
           WHERE attr_key = v_rev.entity_key;
        ELSE
          INSERT INTO public.attributes (attr_key, name_en, attr_type, options, help_text_en, depends_on,
                                         unit, min_bound, max_bound, decimals, format, preset,
                                         max_length, help_text_am, unit_am)
          VALUES (v_rev.prev->>'attr_key', v_rev.prev->>'name_en', v_rev.prev->>'attr_type',
                  CASE WHEN v_rev.prev->'options' = 'null'::jsonb THEN NULL ELSE v_rev.prev->'options' END,
                  v_rev.prev->>'help_text_en',
                  (SELECT p.id FROM public.attributes p
                     WHERE p.attr_key = NULLIF(btrim(COALESCE(v_rev.prev->>'depends_on','')), '')),
                  v_rev.prev->>'unit', v_rev.prev->>'min_bound', v_rev.prev->>'max_bound',
                  (v_rev.prev->>'decimals')::smallint, v_rev.prev->>'format', v_rev.prev->>'preset',
                  (v_rev.prev->>'max_length')::integer, v_rev.prev->>'help_text_am',
                  v_rev.prev->>'unit_am');
        END IF;

        SELECT id INTO v_attr FROM public.attributes WHERE attr_key = v_rev.entity_key;
        v_am := v_rev.prev->'am_state';
        IF v_attr IS NOT NULL AND v_am IS NOT NULL AND jsonb_typeof(v_am) = 'object' THEN
          INSERT INTO public.entity_translations
            (entity_type, entity_id, field, lang_code, value, status, machine, updated_by)
          VALUES ('attribute', v_attr, 'label', public.language_code('pair'), v_am->>'value',
                  COALESCE(v_am->>'status', 'edited'),
                  COALESCE((v_am->>'machine')::boolean, false), auth.uid())
          ON CONFLICT (entity_type, entity_id, field, lang_code) DO UPDATE
            SET value = EXCLUDED.value, status = EXCLUDED.status,
                machine = EXCLUDED.machine, updated_by = EXCLUDED.updated_by,
                updated_at = now();
          PERFORM public.log_audit('entity_translation.undo_restore', 'attributes', v_attr::text,
            jsonb_build_object('batch_id', p_batch, 'lang', public.language_code('pair'), 'field', 'label',
                               'restored', v_am));
        ELSIF v_attr IS NOT NULL AND v_am IS NOT NULL AND jsonb_typeof(v_am) = 'null' THEN
          DELETE FROM public.entity_translations
           WHERE entity_type = 'attribute' AND entity_id = v_attr
             AND field = 'label' AND lang_code = public.language_code('pair');
          PERFORM public.log_audit('entity_translation.undo_remove', 'attributes', v_attr::text,
            jsonb_build_object('batch_id', p_batch, 'lang', public.language_code('pair'), 'field', 'label'));
        END IF;
      END IF;
    ELSE
      -- LINK PASS B (INC-197) — the unlinked links come back and the changed
      -- links go to their full prev state (flags, display_order, card_rank,
      -- allowed_options + default_value since M-MAINT-2 Part B, and the D24
      -- condition since M-MAINT-3b).
      -- Every rank in the way was cleared in Pass A; the added links are gone.
      v_slug := split_part(v_rev.entity_key, '|', 1);
      v_key := split_part(v_rev.entity_key, '|', 2);
      SELECT id INTO v_cat FROM public.categories WHERE slug = v_slug;
      SELECT id INTO v_attr FROM public.attributes WHERE attr_key = v_key;
      IF v_cat IS NULL OR v_attr IS NULL THEN
        v_conflicted := v_conflicted + 1;
        CONTINUE;
      END IF;

      IF v_rev.prev IS NULL THEN
        DELETE FROM public.category_attribute_links
         WHERE category_id = v_cat AND attribute_id = v_attr;
      ELSE
        INSERT INTO public.category_attribute_links
          (category_id, attribute_id, is_required, is_filterable, display_order, card_rank,
           fact_rank, allowed_options, default_value, visible_when)
        VALUES (v_cat, v_attr,
                (v_rev.prev->>'is_required')::boolean,
                (v_rev.prev->>'is_filterable')::boolean,
                COALESCE((v_rev.prev->>'display_order')::int, 0),
                NULLIF(v_rev.prev->>'card_rank','')::int,
                -- B19 M2 — a revision written before the column restores NULL.
                NULLIF(v_rev.prev->>'fact_rank','')::smallint,
                CASE WHEN v_rev.prev->'allowed_options' IS NULL
                       OR v_rev.prev->'allowed_options' = 'null'::jsonb
                     THEN NULL
                     ELSE ARRAY(SELECT jsonb_array_elements_text(v_rev.prev->'allowed_options')) END,
                CASE WHEN v_rev.prev->'default_value' IS NULL
                       OR v_rev.prev->'default_value' = 'null'::jsonb
                     THEN NULL ELSE v_rev.prev->'default_value' END,
                CASE WHEN v_rev.prev->'visible_when' IS NULL
                       OR v_rev.prev->'visible_when' = 'null'::jsonb
                     THEN NULL ELSE v_rev.prev->'visible_when' END)
        ON CONFLICT (category_id, attribute_id) DO UPDATE
          SET is_required = EXCLUDED.is_required,
              is_filterable = EXCLUDED.is_filterable,
              display_order = EXCLUDED.display_order,
              card_rank = EXCLUDED.card_rank,
              fact_rank = EXCLUDED.fact_rank,
              allowed_options = EXCLUDED.allowed_options,
              default_value = EXCLUDED.default_value,
              visible_when = EXCLUDED.visible_when,
              updated_at = now();
      END IF;
    END IF;

    UPDATE public.attribute_import_revisions SET undone_at = now() WHERE id = v_rev.id;
    v_restored := v_restored + 1;
  END LOOP;

  PERFORM public.log_audit('attribute.import_undo', 'attributes', p_batch::text,
    jsonb_build_object('batch_id', p_batch, 'restored', v_restored, 'conflicted', v_conflicted));

  RETURN jsonb_build_object('batch_id', p_batch, 'restored', v_restored,
                            'conflicted', v_conflicted);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_undo_attribute_import', 'import_undo', SQLERRM);
END $m8c$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_undo_attribute_import(uuid)'::regprocedure) IS DISTINCT FROM '2b2288f5d6a692ea651412de3575208f' THEN
    RAISE EXCEPTION 'post-check: admin_undo_attribute_import did not land as written';
  END IF;
END $post$;

-- admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text): gate block; live body md5 f68771ae0d571d00d16da295af68877a -> abf1e417ea61bc03294a094e43c94421 (from 20261115022300_ab599ee3-4c8a-43e0-8668-26295356b429.sql:39)
DO $pre$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)'::regprocedure) IS DISTINCT FROM 'f68771ae0d571d00d16da295af68877a' THEN
    RAISE EXCEPTION 'pre-check: admin_upsert_attribute is not the body this file redeclares';
  END IF;
END $pre$;
CREATE OR REPLACE FUNCTION public.admin_upsert_attribute(p_id uuid, p_attr_key text, p_name_en text, p_attr_type text, p_options jsonb, p_help_text_en text, p_depends_on text DEFAULT NULL::text, p_unit text DEFAULT NULL::text, p_unit_am text DEFAULT NULL::text, p_min_bound text DEFAULT NULL::text, p_max_bound text DEFAULT NULL::text, p_decimals smallint DEFAULT NULL::smallint, p_format text DEFAULT NULL::text, p_preset text DEFAULT NULL::text, p_max_length integer DEFAULT NULL::integer, p_help_text_am text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_id uuid; v_old jsonb; v_dep uuid; v_dep_key text; v_dep_type text;
  v_vals text[]; v_parent text; v_entry jsonb;
  v_cellmsg text; v_optmsg text; v_tkey text; v_ttype text;
  v_ocats uuid[]; v_tcats uuid[]; v_allowed jsonb;
  -- INC-200 — the EFFECTIVE cells: what the row will actually carry once a
  -- type change has cleared what no longer applies.
  v_stored_type text; v_newtype text;
  v_e_unit text; v_e_min text; v_e_max text; v_e_dec smallint; v_e_fmt text;
  v_e_pset text; v_e_maxlen integer; v_e_opts jsonb;
  -- M8c / C5 — unit_am: NULL keeps the stored value (a caller that does not
  -- send it never drops it, INC-188); '' clears; a type change off number clears.
  v_e_unit_am text;
BEGIN
  -- one door, two acts: adding an attribute asks create; changing one asks update
  IF p_id IS NULL THEN
    PERFORM public.door_context('staff', 'attributes', 'create', 'staff_config', NULL, 'global');
  ELSE
    PERFORM public.door_context('staff', 'attributes', 'update', 'staff_config', NULL, 'global');
  END IF;

  IF p_attr_key IS NULL OR btrim(p_attr_key) = '' THEN
    PERFORM public.door_refuse('required', 'attr_key');
  END IF;

  IF EXISTS (SELECT 1 FROM public.attributes a
              WHERE a.attr_key = p_attr_key AND (p_id IS NULL OR a.id <> p_id)) THEN
    PERFORM public.door_refuse('duplicateKey');
  END IF;

  -- INC-200 — A TYPE CHANGE CLEARS THE CELLS THAT NO LONGER APPLY, whatever
  -- the caller passed: text cells (preset, max_length) off anything but text,
  -- number cells (unit, min, max, decimals, format) off anything but number,
  -- options off text/number/boolean. When the type is UNCHANGED, a NULL
  -- parameter keeps its old meaning exactly as before.
  v_e_unit   := p_unit;
  v_e_unit_am := NULLIF(btrim(p_unit_am), '');
  IF p_unit_am IS NULL AND p_id IS NOT NULL THEN
    SELECT a.unit_am INTO v_e_unit_am FROM public.attributes a WHERE a.id = p_id;
  END IF;
  v_e_min    := p_min_bound;
  v_e_max    := p_max_bound;
  v_e_dec    := p_decimals;
  v_e_fmt    := p_format;
  v_e_pset   := p_preset;
  v_e_maxlen := p_max_length;
  v_e_opts   := p_options;
  IF p_id IS NOT NULL THEN
    SELECT a.attr_type INTO v_stored_type FROM public.attributes a WHERE a.id = p_id;
    v_newtype := COALESCE(p_attr_type, v_stored_type);
    IF v_stored_type IS NOT NULL AND v_newtype IS DISTINCT FROM v_stored_type THEN
      IF v_newtype <> 'text' THEN
        v_e_pset := NULL;
        v_e_maxlen := NULL;
      END IF;
      IF v_newtype <> 'number' THEN
        v_e_unit := NULL;
        v_e_unit_am := NULL;
        v_e_min := NULL;
        v_e_max := NULL;
        v_e_dec := NULL;
        v_e_fmt := NULL;
      END IF;
      IF v_newtype IN ('text','number','boolean') THEN
        v_e_opts := NULL;
      END IF;
    END IF;
  END IF;

  -- DEC-045 — exactly one parent, single_select, no self, no cycle.
  v_dep_key := NULLIF(btrim(COALESCE(p_depends_on, '')), '');
  IF v_dep_key IS NOT NULL THEN
    SELECT a.id, a.attr_type INTO v_dep, v_dep_type
      FROM public.attributes a WHERE a.attr_key = v_dep_key;
    IF v_dep IS NULL THEN
      PERFORM public.door_refuse('dependsUnknown', v_dep_key);
    END IF;
    IF v_dep_type IS DISTINCT FROM 'single_select' THEN
      PERFORM public.door_refuse('dependsNotSelect', v_dep_key);
    END IF;
    IF p_id IS NOT NULL AND v_dep = p_id THEN
      PERFORM public.door_refuse('dependsSelf');
    END IF;
    IF public.attr_dep_cycle(p_id, v_dep) THEN
      PERFORM public.door_refuse('dependsCycle', v_dep_key);
    END IF;
    v_vals := public.attr_option_values(v_dep);
  END IF;

  -- Every `parent` names a value of the depended-on definition; a `parent`
  -- without a dependency is refused outright (never silently dropped).
  FOR v_entry IN
    SELECT value FROM jsonb_array_elements(public.attr_option_norm(v_e_opts))
  LOOP
    v_parent := NULLIF(btrim(COALESCE(v_entry->>'parent','')), '');
    CONTINUE WHEN v_parent IS NULL;
    IF v_dep IS NULL THEN
      PERFORM public.door_refuse('parentWithoutDepends', v_parent);
    END IF;
    IF NOT (v_parent = ANY (COALESCE(v_vals, ARRAY[]::text[]))) THEN
      PERFORM public.door_refuse('parentNotInParent', v_parent);
    END IF;
  END LOOP;

  -- DEC-050 — the definition v2 cells, judged by the shared judge.
  v_cellmsg := public.attr_cell_check(p_attr_type, v_e_unit, v_e_min, v_e_max,
                                      v_e_dec::int, v_e_fmt, v_e_pset, v_e_maxlen,
                                      p_help_text_en, p_help_text_am, v_e_unit_am);
  IF v_cellmsg IS NOT NULL THEN
    PERFORM public.door_refuse('badCell', v_cellmsg);
  END IF;

  -- DEC-050 — the strict option shape. An unknown key is a refusal, never a
  -- silent drop; the refusal names the definition, the option and the reason.
  v_optmsg := public.attr_option_shape(p_attr_key, v_e_opts);
  IF v_optmsg IS NOT NULL THEN
    PERFORM public.door_refuse('badOption', v_optmsg);
  END IF;

  -- DEC-050 — a bounds target is a NUMBER definition linked, directly or by
  -- inheritance, in AT LEAST ONE category where this definition is linked (LIVE links) — DEC-057b.
  v_ocats := public.attr_postplan_cats(p_attr_key, '[]'::jsonb);
  FOREACH v_tkey IN ARRAY public.attr_bounds_targets(v_e_opts)
  LOOP
    SELECT a.attr_type INTO v_ttype FROM public.attributes a WHERE a.attr_key = v_tkey;
    IF v_ttype IS DISTINCT FROM 'number' THEN
      PERFORM public.door_refuse('boundsTargetNotNumber', p_attr_key || '|' || v_tkey);
    END IF;
    v_tcats := public.attr_cats_expand(public.attr_postplan_cats(v_tkey, '[]'::jsonb));
    IF COALESCE(array_length(v_ocats, 1), 0) > 0 AND NOT EXISTS (SELECT 1 FROM unnest(v_ocats) c WHERE c = ANY (v_tcats)) THEN
      PERFORM public.door_refuse('boundsTargetNotColinked', p_attr_key || '|' || v_tkey);
    END IF;
  END LOOP;

  -- DEC-057 — option-conditioned allowed values, judged against LIVE links by
  -- the single rule. Refusals are named exactly as the bounds path names its own.
  v_allowed := public.attr_allowed_check(p_attr_key, v_e_opts, '[]'::jsonb);
  IF v_allowed IS NOT NULL THEN
    CASE v_allowed->>'reason'
      WHEN 'allowedTargetCircular' THEN PERFORM public.door_refuse('allowedTargetCircular', v_allowed->>'detail');
      WHEN 'allowedTargetNotSelect' THEN PERFORM public.door_refuse('allowedTargetNotSelect', v_allowed->>'detail');
      WHEN 'allowedTargetNotColinked' THEN PERFORM public.door_refuse('allowedTargetNotColinked', v_allowed->>'detail');
      WHEN 'allowedUnknownValue' THEN PERFORM public.door_refuse('allowedUnknownValue', v_allowed->>'detail');
      ELSE RAISE EXCEPTION 'attr_allowed_check: unmapped reason %', v_allowed->>'reason';
    END CASE;
  END IF;

  IF p_id IS NULL THEN
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options, help_text_en, depends_on,
                                   unit, min_bound, max_bound, decimals, format, preset,
                                   max_length, help_text_am, unit_am)
    VALUES (p_attr_key, p_name_en, p_attr_type, v_e_opts, p_help_text_en, v_dep,
            v_e_unit, v_e_min, v_e_max, v_e_dec, v_e_fmt, v_e_pset,
            v_e_maxlen, p_help_text_am, v_e_unit_am)
    RETURNING id INTO v_id;

    PERFORM public.log_audit('attribute.create', 'attributes', v_id::text,
      jsonb_build_object('attr_key', p_attr_key, 'attr_type', p_attr_type,
                         'depends_on', COALESCE(v_dep_key, ''),
                         'unit', v_e_unit, 'unit_am', v_e_unit_am, 'min_bound', v_e_min, 'max_bound', v_e_max,
                         'decimals', v_e_dec, 'format', v_e_fmt, 'preset', v_e_pset,
                         'max_length', v_e_maxlen, 'help_text_am', p_help_text_am));
  ELSE
    SELECT to_jsonb(a) INTO v_old FROM public.attributes a WHERE a.id = p_id;
    IF v_old IS NULL THEN
      PERFORM public.door_refuse('unknownAttribute');
    END IF;

    -- INC-200 — the type and every cell travel in ONE statement, so no
    -- inapplicable cell is ever briefly held against the new type.
    UPDATE public.attributes a
       SET attr_key     = p_attr_key,
           name_en      = COALESCE(p_name_en, a.name_en),
           attr_type    = COALESCE(p_attr_type, a.attr_type),
           options      = v_e_opts,
           help_text_en = p_help_text_en,
           depends_on   = v_dep,
           unit         = v_e_unit,
           unit_am      = v_e_unit_am,
           min_bound    = v_e_min,
           max_bound    = v_e_max,
           decimals     = v_e_dec,
           format       = v_e_fmt,
           preset       = v_e_pset,
           max_length   = v_e_maxlen,
           help_text_am = p_help_text_am,
           updated_at   = now()
     WHERE a.id = p_id;
    v_id := p_id;

    PERFORM public.log_audit('attribute.update', 'attributes', p_id::text,
      jsonb_build_object(
        'old', jsonb_build_object('attr_key', v_old->>'attr_key', 'name_en', v_old->>'name_en',
                                  'attr_type', v_old->>'attr_type', 'options', v_old->'options',
                                  'depends_on', v_old->>'depends_on',
                                  'unit', v_old->>'unit', 'unit_am', v_old->>'unit_am', 'min_bound', v_old->>'min_bound',
                                  'max_bound', v_old->>'max_bound', 'decimals', v_old->>'decimals',
                                  'format', v_old->>'format', 'preset', v_old->>'preset',
                                  'max_length', v_old->>'max_length',
                                  'help_text_en', v_old->>'help_text_en',
                                  'help_text_am', v_old->>'help_text_am'),
        'new', (SELECT jsonb_build_object('attr_key', a.attr_key, 'name_en', a.name_en,
                                          'attr_type', a.attr_type, 'options', a.options,
                                          'depends_on', a.depends_on,
                                          'unit', a.unit, 'unit_am', a.unit_am, 'min_bound', a.min_bound,
                                          'max_bound', a.max_bound, 'decimals', a.decimals,
                                          'format', a.format, 'preset', a.preset,
                                          'max_length', a.max_length,
                                          'help_text_en', a.help_text_en,
                                          'help_text_am', a.help_text_am)
                  FROM public.attributes a WHERE a.id = p_id)));
  END IF;

  RETURN jsonb_build_object('ok', true, 'id', v_id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_upsert_attribute', 'staff_config', SQLERRM);
END $function$;
DO $post$ BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_upsert_attribute(uuid,text,text,text,jsonb,text,text,text,text,text,text,smallint,text,text,integer,text)'::regprocedure) IS DISTINCT FROM 'abf1e417ea61bc03294a094e43c94421' THEN
    RAISE EXCEPTION 'post-check: admin_upsert_attribute did not land as written';
  END IF;
END $post$;
COMMENT ON FUNCTION public.admin_upsert_attribute(uuid, text, text, text, jsonb, text, text, text, text, text, text, smallint, text, text, integer, text) IS
  'F1-4a on the door shell (DEC-333): creates or edits one attribute definition behind door_context(staff, attributes:create|update, staff_config, global); refuses with the codes of its body; audits attribute.create / attribute.update; answers {ok:true, id}.';

-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_undo_attribute_import(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_undo_attribute_import(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.admin_undo_attribute_import(uuid) TO service_role;
REVOKE ALL ON FUNCTION public.admin_upsert_attribute(uuid, text, text, text, jsonb, text, text, text, text, text, text, smallint, text, text, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_attribute(uuid, text, text, text, jsonb, text, text, text, text, text, text, smallint, text, text, integer, text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_upsert_attribute(uuid, text, text, text, jsonb, text, text, text, text, text, text, smallint, text, text, integer, text) TO service_role;

INSERT INTO public.migration_marks (version) VALUES ('20261201160200') ON CONFLICT DO NOTHING;
