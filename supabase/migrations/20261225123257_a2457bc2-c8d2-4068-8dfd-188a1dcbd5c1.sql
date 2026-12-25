-- e2e-areas: admin-services, seller-profile
-- Cursor stage 2 scr, file 6 — A LATE ANSWER AND THE ROLE QUESTIONS' READ (ruling
-- docs/governance/briefs/cursor-stage2-scr-ruling-1.md, item 5; INC-1957, INC-1958). Two functions redeclared WHOLE:
--   1. ai_provider_call_keep: a good answer brings a stopped provider back only when its call began after the stop.
--   2. seller_role_links: starts from the categories a role question is linked to and those under them. The same rows.
-- Chained after file 5 (the mark 20261225050400); its own mark is the last line. Proofs on scratch rows only, under a
-- sentinel rollback.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050400') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6: the mark 20261225050400 (file 5) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225140000') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6: already applied';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.ai_provider_call_keep()'::regprocedure)
       IS DISTINCT FROM '087eed134f26fb66dcd66e59f88dbb00'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.seller_role_links(uuid)'::regprocedure)
       IS DISTINCT FROM '6472c86babf51900a8adb3dd3d4fd2ba' THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6: a live body is not the one this file redeclares';
  END IF;
  -- The body just checked IS the reading over every active category by effective_category_links. Its answer is kept for
  -- this session, before the redeclaration, and proof (c) compares the new body with it.
  PERFORM set_config('e2e_mig.role_links_before',
    (SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.group_id, x.attr_key, x.attribute_id, x.allowed_options),
                     '[]'::jsonb)::text
       FROM public.seller_role_links(NULL) x), false);
END $pre$;

-- ------------------------------------------------------------ 1. stopped and back, from the calls
CREATE OR REPLACE FUNCTION public.ai_provider_call_keep()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_provider text;
  v_stops    integer[];
  v_at       timestamptz;
BEGIN
  SELECT p.provider, p.stop_statuses INTO v_provider, v_stops
    FROM public.ai_features f JOIN public.ai_providers p ON p.provider = f.provider
   WHERE f.feature = NEW.feature;
  IF NOT FOUND THEN RETURN NULL; END IF;
  IF NEW.provider_status = ANY (v_stops) THEN
    UPDATE public.ai_providers SET state = 'stopped', stopped_at = now(), probe_open = false
     WHERE provider = v_provider AND state = 'ok'
    RETURNING stopped_at INTO v_at;
    IF FOUND THEN
      INSERT INTO public.ai_provider_events (provider, kind) VALUES (v_provider, 'stopped');
      PERFORM public.notify_emit('staff.ai_provider_stopped', NULL, NULL,
                                 v_provider || ':' || floor(extract(epoch FROM v_at))::bigint,
                                 jsonb_build_object('kind', v_provider));
    ELSE
      UPDATE public.ai_providers SET probe_open = false WHERE provider = v_provider AND probe_open;
    END IF;
  ELSIF NEW.outcome = 'ok' THEN
    -- only a call that began after the stop brings the provider back: one already under way when it stopped proves nothing
    UPDATE public.ai_providers SET state = 'ok', probe_open = false, last_ok_at = now()
     WHERE provider = v_provider AND state = 'stopped'
       AND stopped_at < now() - make_interval(secs => NEW.latency_ms / 1000.0)
    RETURNING stopped_at INTO v_at;
    IF FOUND THEN
      INSERT INTO public.ai_provider_events (provider, kind) VALUES (v_provider, 'back');
      PERFORM public.notify_emit('staff.ai_provider_back', NULL, NULL,
                                 v_provider || ':' || floor(extract(epoch FROM v_at))::bigint,
                                 jsonb_build_object('kind', v_provider));
    ELSE
      -- at most one write in five minutes for a working provider's time of last answer
      UPDATE public.ai_providers SET last_ok_at = now()
       WHERE provider = v_provider AND state = 'ok'
         AND (last_ok_at IS NULL OR last_ok_at < now() - interval '5 minutes');
    END IF;
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION public.ai_provider_call_keep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_provider_call_keep() TO service_role;

-- ------------------------------------------------------------ 2. the role questions' links
CREATE OR REPLACE FUNCTION public.seller_role_links(p_group uuid)
RETURNS TABLE (group_id uuid, attribute_id uuid, attr_key text, allowed_options text[])
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  -- the categories that can hold a role question: those a role question is linked to, and every category under them
  WITH RECURSIVE below AS (
    SELECT l.category_id AS id
      FROM public.attributes a JOIN public.category_attribute_links l ON l.attribute_id = a.id
     WHERE public.seller_role_key(a.attr_key)
    UNION
    SELECT p.child_id FROM below b JOIN public.category_tree_pointers p ON p.parent_id = b.id
  )
  SELECT g.group_id, a.id, a.attr_key, l.allowed_options
    FROM (SELECT c.id, public.category_group(c.id) AS group_id FROM public.categories c
           WHERE c.is_active AND c.id IN (SELECT below.id FROM below)) g
   CROSS JOIN LATERAL public.effective_category_links(g.id) e
    JOIN public.attributes a ON a.id = e.attribute_id
    JOIN public.category_attribute_links l ON l.id = e.link_id
   WHERE public.seller_role_key(a.attr_key)
     AND (p_group IS NULL OR g.group_id = p_group)
$$;
REVOKE ALL ON FUNCTION public.seller_role_links(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_role_links(uuid) TO service_role;

-- ------------------------------------------------------------ 3. PROOFS
-- (a) both new bodies, their headers and grants, and the trigger still calls the function.
-- (b) a scratch provider stopped one second ago stays stopped after a good answer of 18 seconds (no event, no notice) and comes
--     back once after a good answer of 1 millisecond.
-- (c) for every group the new body's rows equal the old body's, read before the redeclaration (the reading over every active
--     category); on a scratch chain of three categories with a role question linked to the middle one, the middle and the
--     leaf answer and the root does not.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  v_prov   text;
  v_feat   text;
  v_cause  text;
  v_at     timestamptz;
  v_root   uuid;
  v_mid    uuid;
  v_leaf   uuid;
  v_attr   uuid;
  v_key    text;
  v_group  uuid;
  v_ref    jsonb;
  v_got    jsonb;
  v_n      integer;
BEGIN
  v_tag := 'e2e-mig-scrf6-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_prov := 'e2e-mig-aic6-' || substr(v_hex, 11, 10);
  v_feat := 'e2e-mig-aif6-' || substr(v_hex, 11, 10);
  v_key := 'listed_by-' || v_tag;

  -- (a)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.ai_provider_call_keep()'::regprocedure)
       IS DISTINCT FROM 'a4f9588aa4943c441a0c4025e118b127'
     OR (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.seller_role_links(uuid)'::regprocedure)
       IS DISTINCT FROM '8fec0d8eaf4097e0cd50fc0f86c94894' THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (a): a new body differs';
  END IF;
  IF (SELECT NOT p.prosecdef OR p.provolatile <> 'v' OR p.proconfig::text <> '{search_path=public}'
        FROM pg_proc p WHERE p.oid = 'public.ai_provider_call_keep()'::regprocedure)
     OR (SELECT p.prosecdef OR p.provolatile <> 's' OR p.proconfig::text <> '{search_path=public}'
           FROM pg_proc p WHERE p.oid = 'public.seller_role_links(uuid)'::regprocedure)
     OR has_function_privilege('anon', 'public.ai_provider_call_keep()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.ai_provider_call_keep()'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.ai_provider_call_keep()'::regprocedure, 'EXECUTE')
     OR has_function_privilege('anon', 'public.seller_role_links(uuid)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.seller_role_links(uuid)'::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.seller_role_links(uuid)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (a): a header or grant differs';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger t
                  WHERE t.tgrelid = 'public.ai_calls'::regclass AND t.tgname = 'ai_calls_provider_keep'
                    AND t.tgfoid = 'public.ai_provider_call_keep()'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (a): the trigger does not call the function';
  END IF;

  -- (c) the same rows as before the redeclaration, for all groups together and for each one (no scratch row stands yet)
  v_ref := nullif(current_setting('e2e_mig.role_links_before', true), '')::jsonb;
  SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.group_id, x.attr_key, x.attribute_id, x.allowed_options), '[]'::jsonb)
    INTO v_got FROM public.seller_role_links(NULL) x;
  IF v_ref IS NULL OR v_got IS DISTINCT FROM v_ref THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (c): the rows over all groups differ';
  END IF;
  FOR v_group IN SELECT DISTINCT (r.value ->> 'group_id')::uuid FROM jsonb_array_elements(v_ref) r LOOP
    SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.group_id, x.attr_key, x.attribute_id, x.allowed_options), '[]'::jsonb)
      INTO v_got FROM public.seller_role_links(v_group) x;
    IF v_got IS DISTINCT FROM
       (SELECT coalesce(jsonb_agg(r.value ORDER BY r.ordinality), '[]'::jsonb)
          FROM jsonb_array_elements(v_ref) WITH ORDINALITY r(value, ordinality)
         WHERE (r.value ->> 'group_id')::uuid = v_group) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (c): a group''s rows differ';
    END IF;
  END LOOP;

  BEGIN
    -- (b) the stop is one second old, written here: inside one transaction now() does not move
    INSERT INTO public.ai_providers (provider) VALUES (v_prov);
    INSERT INTO public.ai_features (feature, unit_cost_microusd, provider) VALUES (v_feat, 100, v_prov);
    UPDATE public.ai_providers SET state = 'stopped', stopped_at = now() - interval '1 second' WHERE provider = v_prov;
    SELECT stopped_at INTO v_at FROM public.ai_providers WHERE provider = v_prov;
    v_cause := v_prov || ':' || floor(extract(epoch FROM v_at))::bigint;
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_feat, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 18000);
    IF (SELECT state <> 'stopped' OR stopped_at IS DISTINCT FROM v_at OR last_ok_at IS NOT NULL
          FROM public.ai_providers WHERE provider = v_prov)
       OR EXISTS (SELECT 1 FROM public.ai_provider_events WHERE provider = v_prov AND kind = 'back')
       OR EXISTS (SELECT 1 FROM public.notices WHERE event = 'staff.ai_provider_back' AND cause = v_cause) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (b): an answer already under way at the stop brought the provider back';
    END IF;
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_feat, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 1);
    INSERT INTO public.ai_calls (feature, task, task_version, model, input_hash, outcome, latency_ms)
    VALUES (v_feat, 'e2e_mig', 1, 'e2e', repeat('0', 64), 'ok', 1);
    IF (SELECT state <> 'ok' OR last_ok_at IS DISTINCT FROM now() FROM public.ai_providers WHERE provider = v_prov)
       OR (SELECT count(*) FROM public.ai_provider_events WHERE provider = v_prov AND kind = 'back') <> 1
       OR (SELECT count(*) FROM public.notices WHERE event = 'staff.ai_provider_back' AND cause = v_cause) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (b): a later answer did not bring the provider back once';
    END IF;

    -- (c) root, middle, leaf; the question is linked to the middle one
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' root', v_tag || '-root', true, false, 9999) RETURNING id INTO v_root;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' mid', v_tag || '-mid', true, false, 9999) RETURNING id INTO v_mid;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag || '-leaf', true, true, 9999) RETURNING id INTO v_leaf;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_root, 9999), (v_root, v_mid, 1), (v_mid, v_leaf, 1);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_key, v_tag || ' listed by', 'single_select', '[{"value":"owner","label_en":"Owner"}]'::jsonb)
    RETURNING id INTO v_attr;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, allowed_options)
    VALUES (v_mid, v_attr, 1, ARRAY['owner']);
    -- the middle and the leaf are two rows; without the leaf one; without both none, though the root stays active
    SELECT count(*) INTO v_n FROM public.seller_role_links(v_root) r
     WHERE r.group_id = v_root AND r.attribute_id = v_attr AND r.attr_key = v_key AND r.allowed_options = ARRAY['owner'];
    IF v_n <> 2 OR (SELECT count(*) FROM public.seller_role_links(v_root)) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (c): the middle and the leaf did not answer alone (%)', v_n;
    END IF;
    UPDATE public.categories SET is_active = false WHERE id = v_leaf AND name_en LIKE 'e2e-mig-%';
    IF (SELECT count(*) FROM public.seller_role_links(v_root)) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (c): the middle did not answer by itself';
    END IF;
    UPDATE public.categories SET is_active = false WHERE id = v_mid AND name_en LIKE 'e2e-mig-%';
    IF EXISTS (SELECT 1 FROM public.seller_role_links(v_root)) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 6 proof (c): the root answered';
    END IF;

    RAISE EXCEPTION 'cursor-stage2-scr-f6-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage2-scr-f6-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('e2e_mig.role_links_before', '', false);
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261225140000') ON CONFLICT DO NOTHING;
