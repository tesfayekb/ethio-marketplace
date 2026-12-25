-- e2e-areas: admin-services, seller-profile
-- Cursor stage 2 scr, file 4 of 5 — THE USUAL ROLES (brief docs/governance/briefs/cursor-stage2-scr.md, contracts S1 to S5).
--   1. seller_usual_roles: a seller's usual answer to a role question (listed_by, provider_type) per top-level category. Service-only.
--   2. category_group (the top-level category), seller_role_key (the one definition of a role question's key) and seller_role_links
--      (the role questions of the active categories), none browser-callable.
--   3. At an ad's first publication its role answers are kept (never over a row that exists).
--   4. set_usual_role (the seller's own door), my_seller_profile (the seller's reader), admin_seller_profile (staff, profiles:view).
--   5. seller_kind_history: every ended "selling as" (seller_type, business_name). Service-only.
-- Chained after file 3 (the mark 20261225050200); its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050200') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 4: the mark 20261225050200 (file 3) must be applied first';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261225050300') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 4: already applied';
  END IF;
  IF to_regclass('public.seller_usual_roles') IS NOT NULL OR to_regclass('public.seller_kind_history') IS NOT NULL
     OR to_regprocedure('public.category_group(uuid)') IS NOT NULL
     OR to_regprocedure('public.seller_role_key(text)') IS NOT NULL
     OR to_regprocedure('public.seller_role_links(uuid)') IS NOT NULL
     OR to_regprocedure('public.seller_usual_role_keep()') IS NOT NULL
     OR to_regprocedure('public.seller_kind_keep()') IS NOT NULL
     OR to_regprocedure('public.set_usual_role(uuid,text,text)') IS NOT NULL
     OR to_regprocedure('public.my_seller_profile()') IS NOT NULL
     OR to_regprocedure('public.admin_seller_profile(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 4: an object of this file already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the stores
CREATE TABLE public.seller_usual_roles (
  user_id           uuid         NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  group_id          uuid         NOT NULL REFERENCES public.categories (id) ON DELETE CASCADE,
  attr_key          text         NOT NULL,
  role              text         NOT NULL CONSTRAINT seller_usual_roles_role_check CHECK (
                                   char_length(role) BETWEEN 1 AND 64 AND role <> 'other'),
  source            text         NOT NULL CONSTRAINT seller_usual_roles_source_check CHECK (source IN ('first_ad', 'seller')),
  home_country_code character(2) NULL,
  created_at        timestamptz  NOT NULL DEFAULT now(),
  updated_at        timestamptz  NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, group_id, attr_key)
);
COMMENT ON TABLE public.seller_usual_roles IS
  'Cursor stage 2 scr (contract S1): a seller''s usual answer to a role question of a top-level category. source first_ad (kept at an ad''s first publication) or seller (set_usual_role). Service-only.';
CREATE INDEX seller_usual_roles_group_idx ON public.seller_usual_roles (group_id);
CREATE TRIGGER seller_usual_roles_updated_at BEFORE UPDATE ON public.seller_usual_roles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.seller_kind_history (
  id                uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid         NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  seller_type       text         NULL,
  business_name     text         NULL,
  ended_at          timestamptz  NOT NULL DEFAULT now(),
  home_country_code character(2) NULL,
  created_at        timestamptz  NOT NULL DEFAULT now(),
  updated_at        timestamptz  NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.seller_kind_history IS
  'Cursor stage 2 scr (contract S5): the seller_type and business_name a profile held before each change of either. Service-only; read by admin_seller_profile.';
CREATE INDEX seller_kind_history_user_idx ON public.seller_kind_history (user_id, ended_at DESC);
CREATE TRIGGER seller_kind_history_updated_at BEFORE UPDATE ON public.seller_kind_history
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.seller_usual_roles FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.seller_kind_history FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.seller_usual_roles TO service_role;
GRANT ALL ON public.seller_kind_history TO service_role;
ALTER TABLE public.seller_usual_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_kind_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "seller_usual_roles_deny_select" ON public.seller_usual_roles FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "seller_usual_roles_deny_insert" ON public.seller_usual_roles FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "seller_usual_roles_deny_update" ON public.seller_usual_roles FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "seller_usual_roles_deny_delete" ON public.seller_usual_roles FOR DELETE TO anon, authenticated USING (false);
CREATE POLICY "seller_kind_history_deny_select" ON public.seller_kind_history FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY "seller_kind_history_deny_insert" ON public.seller_kind_history FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY "seller_kind_history_deny_update" ON public.seller_kind_history FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "seller_kind_history_deny_delete" ON public.seller_kind_history FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 2. the helpers
CREATE FUNCTION public.category_group(p_category uuid)
RETURNS uuid
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_at uuid := p_category;
  v_up uuid;
BEGIN
  FOR i IN 1..12 LOOP
    v_up := public.cat_primary_parent(v_at);
    EXIT WHEN v_up IS NULL;
    v_at := v_up;
  END LOOP;
  RETURN v_at;
END $$;
COMMENT ON FUNCTION public.category_group(uuid) IS
  'Cursor stage 2 scr: the top-level category of a category, by cat_primary_parent in at most twelve steps. Not browser-callable.';

CREATE FUNCTION public.seller_role_key(p_key text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT p_key ~ '^(listed_by|provider_type)(-|$)'
$$;
COMMENT ON FUNCTION public.seller_role_key(text) IS
  'Cursor stage 2 scr: the one definition of a role question''s key (listed_by or provider_type, a scratch one with a suffix). Not browser-callable.';

CREATE FUNCTION public.seller_role_links(p_group uuid)
RETURNS TABLE (group_id uuid, attribute_id uuid, attr_key text, allowed_options text[])
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT g.group_id, a.id, a.attr_key, l.allowed_options
    FROM (SELECT c.id, public.category_group(c.id) AS group_id FROM public.categories c WHERE c.is_active) g
   CROSS JOIN LATERAL public.effective_category_links(g.id) e
    JOIN public.attributes a ON a.id = e.attribute_id
    JOIN public.category_attribute_links l ON l.id = e.link_id
   WHERE public.seller_role_key(a.attr_key)
     AND (p_group IS NULL OR g.group_id = p_group)
$$;
COMMENT ON FUNCTION public.seller_role_links(uuid) IS
  'Cursor stage 2 scr: the role questions the active categories of one top-level category (or of all, for null) link, with each link''s allowed options. Not browser-callable.';

REVOKE ALL ON FUNCTION public.category_group(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.seller_role_key(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.seller_role_links(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.category_group(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.seller_role_key(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.seller_role_links(uuid) TO service_role;

-- ------------------------------------------------------------ 3. kept at the first publication; the history of "selling as"
CREATE FUNCTION public.seller_usual_role_keep()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- an ad without a role answer costs nothing more
  IF jsonb_typeof(NEW.attributes) IS DISTINCT FROM 'object'
     OR NOT EXISTS (SELECT 1 FROM jsonb_each(NEW.attributes) a
                     WHERE public.seller_role_key(a.key) AND jsonb_typeof(a.value) = 'string') THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.seller_usual_roles (user_id, group_id, attr_key, role, source, home_country_code)
  SELECT NEW.seller_id, public.category_group(NEW.category_id), a.key, a.value #>> '{}', 'first_ad',
         (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = NEW.seller_id)
    FROM jsonb_each(NEW.attributes) a
   WHERE public.seller_role_key(a.key) AND jsonb_typeof(a.value) = 'string'
     AND char_length(a.value #>> '{}') BETWEEN 1 AND 64 AND a.value #>> '{}' <> 'other'
  ON CONFLICT (user_id, group_id, attr_key) DO NOTHING;
  RETURN NULL;
END $$;
COMMENT ON FUNCTION public.seller_usual_role_keep() IS
  'Cursor stage 2 scr (contract S2): at an ad''s first publication, keeps each role answer as the seller''s usual role for the ad''s top-level category; an existing row is left as it is.';
REVOKE ALL ON FUNCTION public.seller_usual_role_keep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_usual_role_keep() TO service_role;
-- no column list: an earlier trigger of the same statement may write the mark
CREATE TRIGGER listings_usual_role AFTER UPDATE ON public.listings
  FOR EACH ROW WHEN (OLD.published_first_at IS NULL AND NEW.published_first_at IS NOT NULL)
  EXECUTE FUNCTION public.seller_usual_role_keep();

CREATE FUNCTION public.seller_kind_keep()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.seller_kind_history (user_id, seller_type, business_name, home_country_code)
  VALUES (OLD.user_id, OLD.seller_type, OLD.business_name,
          (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = OLD.user_id));
  RETURN NULL;
END $$;
COMMENT ON FUNCTION public.seller_kind_keep() IS
  'Cursor stage 2 scr (contract S5): keeps the seller_type and business_name a profile held before either changed.';
REVOKE ALL ON FUNCTION public.seller_kind_keep() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.seller_kind_keep() TO service_role;
CREATE TRIGGER profiles_seller_kind AFTER UPDATE ON public.profiles
  FOR EACH ROW WHEN (OLD.seller_type IS DISTINCT FROM NEW.seller_type OR OLD.business_name IS DISTINCT FROM NEW.business_name)
  EXECUTE FUNCTION public.seller_kind_keep();

-- ------------------------------------------------------------ 4. the doors
CREATE FUNCTION public.set_usual_role(p_group uuid, p_question text, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ctx public.door_ctx;
  v_uid uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_role IS NULL THEN
    DELETE FROM public.seller_usual_roles WHERE user_id = v_uid AND group_id = p_group AND attr_key = p_question;
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    RETURN jsonb_build_object('ok', true, 'group', p_group, 'question', p_question, 'role', NULL);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.categories c WHERE c.id = p_group AND c.is_active)
     OR public.category_group(p_group) IS DISTINCT FROM p_group THEN
    PERFORM public.door_refuse('badValue', 'group');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.seller_role_links(p_group) r WHERE r.attr_key = p_question) THEN
    PERFORM public.door_refuse('badValue', 'question');
  END IF;
  -- an active option a link of the group allows; a written-in Other is never a usual role
  IF p_role = 'other' OR char_length(p_role) NOT BETWEEN 1 AND 64
     OR NOT EXISTS (
       SELECT 1 FROM public.seller_role_links(p_group) r
         JOIN public.attributes a ON a.id = r.attribute_id
        CROSS JOIN LATERAL jsonb_array_elements(
                CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END) o(value)
        WHERE r.attr_key = p_question AND coalesce((o.value ->> 'active')::boolean, true) AND o.value ->> 'value' = p_role
          AND (r.allowed_options IS NULL OR p_role = ANY (r.allowed_options))) THEN
    PERFORM public.door_refuse('badValue', 'role');
  END IF;
  INSERT INTO public.seller_usual_roles (user_id, group_id, attr_key, role, source, home_country_code)
  VALUES (v_uid, p_group, p_question, p_role, 'seller',
          (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid))
  ON CONFLICT (user_id, group_id, attr_key) DO UPDATE SET role = excluded.role, source = 'seller';
  RETURN jsonb_build_object('ok', true, 'group', p_group, 'question', p_question, 'role', p_role);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('set_usual_role', 'seller_tools', SQLERRM);
END $$;
COMMENT ON FUNCTION public.set_usual_role(uuid, text, text) IS
  'Cursor stage 2 scr (contract S3): the caller sets, replaces or (null role) removes their usual role for a role question of a top-level category.';
REVOKE ALL ON FUNCTION public.set_usual_role(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_usual_role(uuid, text, text) TO authenticated, service_role;

CREATE FUNCTION public.my_seller_profile()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ctx    public.door_ctx;
  v_uid    uuid;
  v        public.profiles%ROWTYPE;
  v_groups jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT * INTO v FROM public.profiles WHERE user_id = v_uid;
  WITH links AS MATERIALIZED (SELECT * FROM public.seller_role_links(NULL)),
       questions AS (SELECT DISTINCT l.group_id, l.attribute_id FROM links l)
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'group', c.id, 'slug', c.slug, 'name_en', c.name_en, 'name_am', c.name_am,
           'questions', (
             SELECT jsonb_agg(jsonb_build_object(
                      'attribute_id', a.id, 'attr_key', a.attr_key, 'name_en', a.name_en, 'name_am', a.name_am,
                      -- each option in get_attribute_options' shape, in the attribute's own order, never Other
                      'options', coalesce((
                        SELECT jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
                                 'value',    o.value->>'value',
                                 'label_en', o.value->>'label_en',
                                 'label_am', o.value->>'label_am',
                                 'parent',   o.value->>'parent',
                                 'aliases',  CASE WHEN jsonb_typeof(o.value->'aliases') = 'array' THEN o.value->'aliases' END,
                                 'bounds',   CASE WHEN jsonb_typeof(o.value->'bounds')  = 'object' THEN o.value->'bounds' END,
                                 'allowed',  CASE WHEN jsonb_typeof(o.value->'allowed') = 'object' THEN o.value->'allowed' END,
                                 'facts',    CASE WHEN jsonb_typeof(o.value->'facts')   = 'object' THEN o.value->'facts' END,
                                 'swatch',   CASE WHEN jsonb_typeof(o.value->'swatch')  = 'string' THEN o.value->'swatch' END))
                                 ORDER BY o.ordinality)
                          FROM jsonb_array_elements(
                                 CASE WHEN jsonb_typeof(a.options) = 'array' THEN a.options ELSE '[]'::jsonb END)
                               WITH ORDINALITY o(value, ordinality)
                         WHERE coalesce((o.value->>'active')::boolean, true) AND o.value->>'value' <> 'other'
                           AND EXISTS (SELECT 1 FROM links l WHERE l.group_id = q.group_id AND l.attribute_id = a.id
                                         AND (l.allowed_options IS NULL OR o.value->>'value' = ANY (l.allowed_options)))),
                        '[]'::jsonb),
                      'usual', u.role, 'source', u.source)
                    ORDER BY a.attr_key)
               FROM questions q
               JOIN public.attributes a ON a.id = q.attribute_id
               LEFT JOIN public.seller_usual_roles u
                 ON u.user_id = v_uid AND u.group_id = q.group_id AND u.attr_key = a.attr_key
              WHERE q.group_id = c.id))
         ORDER BY c.display_order, c.name_en, c.id), '[]'::jsonb)
    INTO v_groups
    FROM public.categories c
   WHERE c.id IN (SELECT q.group_id FROM questions q);
  RETURN jsonb_build_object('selling_as', v.seller_type, 'business_name', v.business_name, 'groups', v_groups);
END $$;
COMMENT ON FUNCTION public.my_seller_profile() IS
  'Cursor stage 2 scr (contract S4): the caller''s selling as, business name and, per top-level category asking a role question, its questions, options and the caller''s usual role.';
REVOKE ALL ON FUNCTION public.my_seller_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_seller_profile() TO authenticated, service_role;

CREATE FUNCTION public.admin_seller_profile(p_user uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v public.profiles%ROWTYPE;
BEGIN
  PERFORM public.door_context('staff-reader', 'profiles', 'view', NULL, NULL, 'global');
  SELECT * INTO v FROM public.profiles WHERE user_id = p_user;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'user'); END IF;
  RETURN jsonb_build_object(
    'selling_as', v.seller_type,
    'business_name', v.business_name,
    'usual', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'group', u.group_id, 'name_en', c.name_en, 'attr_key', u.attr_key, 'role', u.role,
               'source', u.source, 'updated_at', u.updated_at)
             ORDER BY c.name_en, u.group_id, u.attr_key)
        FROM public.seller_usual_roles u JOIN public.categories c ON c.id = u.group_id
       WHERE u.user_id = v.user_id), '[]'::jsonb),
    'history', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'seller_type', h.seller_type, 'business_name', h.business_name, 'ended_at', h.ended_at)
             ORDER BY h.ended_at DESC, h.id DESC)
        FROM (SELECT x.id, x.seller_type, x.business_name, x.ended_at FROM public.seller_kind_history x
               WHERE x.user_id = v.user_id ORDER BY x.ended_at DESC, x.id DESC LIMIT 20) h), '[]'::jsonb));
END $$;
COMMENT ON FUNCTION public.admin_seller_profile(uuid) IS
  'Cursor stage 2 scr (contract S4): a person''s selling as, business name, usual roles and the newest twenty ended values. profiles:view.';
REVOKE ALL ON FUNCTION public.admin_seller_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_seller_profile(uuid) TO authenticated, service_role;

-- ------------------------------------------------------------ 5. PROOFS
-- (a) both tables closed, row security on; headers and grants; the key's definition.
-- (b) a scratch three-level chain: category_group; a role kept at first publication, not from a second ad, not without an answer.
-- (c) set_usual_role stores, replaces, removes and refuses; another person's reader holds none; staff read; one history row for each
--     change of seller_type or business_name, none for another edit.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_s      uuid := gen_random_uuid();
  v_o      uuid := gen_random_uuid();
  v_staff  uuid := gen_random_uuid();
  v_role   uuid;
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_root   uuid;
  v_mid    uuid;
  v_leaf   uuid;
  v_qa     text;
  v_qb     text;
  v_a      uuid;
  v_b      uuid;
  v_r0     text;
  v_ad1    uuid := gen_random_uuid();
  v_ad2    uuid := gen_random_uuid();
  v_ad3    uuid := gen_random_uuid();
  v_fn     text;
  v_tab    text;
  v_msg    text;
  v_ans    jsonb;
  v_group  jsonb;
  v_bad    text[];
  v_n      integer;
BEGIN
  v_tag := 'e2e-mig-scrf4-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_qa := 'listed_by-' || v_tag;
  v_qb := 'provider_type-' || v_tag;
  -- (a)
  FOREACH v_tab IN ARRAY ARRAY['public.seller_usual_roles', 'public.seller_kind_history'] LOOP
    IF NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = v_tab::regclass)
       OR has_table_privilege('anon', v_tab, 'SELECT') OR has_table_privilege('authenticated', v_tab, 'SELECT')
       OR has_table_privilege('authenticated', v_tab, 'INSERT') OR has_table_privilege('authenticated', v_tab, 'UPDATE')
       OR has_table_privilege('authenticated', v_tab, 'DELETE') OR NOT has_table_privilege('service_role', v_tab, 'SELECT') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (a): %''s row security or grants differ', v_tab;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.category_group(uuid)', 'public.seller_role_key(text)', 'public.seller_role_links(uuid)',
                              'public.seller_usual_role_keep()', 'public.seller_kind_keep()'] LOOP
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (a): % is browser-callable', v_fn;
    END IF;
  END LOOP;
  FOREACH v_fn IN ARRAY ARRAY['public.set_usual_role(uuid,text,text)', 'public.my_seller_profile()', 'public.admin_seller_profile(uuid)'] LOOP
    IF (SELECT NOT p.prosecdef OR p.proconfig::text <> '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (a): %''s header or grants differ', v_fn;
    END IF;
  END LOOP;
  IF NOT (public.seller_role_key('listed_by') AND public.seller_role_key('provider_type') AND public.seller_role_key(v_qa))
     OR public.seller_role_key('listed_byx') OR public.seller_role_key('x-listed_by') THEN
    RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (a): the role key differs';
  END IF;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_s, v_o, v_staff]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a
     WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-scr file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach) VALUES (v_code, 50, v_r0);
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' root', v_tag || '-root', true, false, 9999) RETURNING id INTO v_root;
    INSERT INTO public.categories (name_en, slug, is_active, allow_listings, display_order)
    VALUES (v_tag || ' mid', v_tag || '-mid', true, false, 9999) RETURNING id INTO v_mid;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag || '-leaf', true, true, true, 9999) RETURNING id INTO v_leaf;
    INSERT INTO public.category_tree_pointers (parent_id, child_id, display_order)
    VALUES (NULL, v_root, 9999), (v_root, v_mid, 1), (v_mid, v_leaf, 1);
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_qa, v_tag || ' listed by', 'single_select',
            '[{"value":"owner","label_en":"Owner"},{"value":"broker","label_en":"Broker"},'
            '{"value":"agent","label_en":"Agent","active":false},{"value":"other","label_en":"Other"}]'::jsonb)
    RETURNING id INTO v_a;
    INSERT INTO public.attributes (attr_key, name_en, attr_type, options)
    VALUES (v_qb, v_tag || ' provider', 'single_select',
            '[{"value":"company","label_en":"Company"},{"value":"person","label_en":"Person"}]'::jsonb)
    RETURNING id INTO v_b;
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order, allowed_options)
    VALUES (v_mid, v_a, 1, ARRAY['owner', 'agent', 'other']);
    INSERT INTO public.category_attribute_links (category_id, attribute_id, display_order) VALUES (v_leaf, v_b, 2);
    IF public.category_group(v_leaf) IS DISTINCT FROM v_root OR public.category_group(v_mid) IS DISTINCT FROM v_root
       OR public.category_group(v_root) IS DISTINCT FROM v_root THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (b): category_group does not reach the root';
    END IF;

    -- (b) kept at the first publication; a written-in Other is never kept; a second ad and an ad without an answer change nothing
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 price_mode, price_amount, price_currency, attributes)
    SELECT x.id, v_s, v_leaf, v_city, v_tag || ' ad', 'scratch description', v_code, 'draft', 'fixed', 100, v_cur, x.attrs
      FROM (VALUES (v_ad1, jsonb_build_object(v_qa, 'owner', v_qb, jsonb_build_object('value', 'other', 'text', 'scratch'))),
                   (v_ad2, jsonb_build_object(v_qa, 'broker')),
                   (v_ad3, '{}'::jsonb)) AS x(id, attrs);
    UPDATE public.listings SET published_first_at = now() WHERE id = v_ad1;
    IF (SELECT array_agg(attr_key || '=' || role || '/' || source || '/' || (group_id = v_root)::text)
          FROM public.seller_usual_roles WHERE user_id = v_s) IS DISTINCT FROM ARRAY[v_qa || '=owner/first_ad/true'] THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (b): the first publication did not keep the role';
    END IF;
    UPDATE public.listings SET published_first_at = now() WHERE id IN (v_ad2, v_ad3);
    IF (SELECT array_agg(attr_key || '=' || role) FROM public.seller_usual_roles WHERE user_id = v_s)
         IS DISTINCT FROM ARRAY[v_qa || '=owner'] THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (b): a later publication changed the usual role';
    END IF;

    -- (c) the seller's door
    INSERT INTO public.rate_overrides (user_id, action, max_count) VALUES (v_s, 'seller_tools', 1000), (v_o, 'seller_tools', 1000);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF public.set_usual_role(v_root, v_qa, 'owner') ->> 'message' IS DISTINCT FROM 'notSignedIn' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): no caller was not refused';
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated')::text, true);
    v_ans := public.set_usual_role(v_root, v_qb, 'company');
    IF v_ans IS DISTINCT FROM jsonb_build_object('ok', true, 'group', v_root, 'question', v_qb, 'role', 'company')
       OR NOT EXISTS (SELECT 1 FROM public.seller_usual_roles
                       WHERE user_id = v_s AND group_id = v_root AND attr_key = v_qb AND role = 'company' AND source = 'seller') THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): a role was not stored (%)', v_ans;
    END IF;
    v_ans := public.set_usual_role(v_root, v_qa, 'owner');
    IF (SELECT source FROM public.seller_usual_roles WHERE user_id = v_s AND attr_key = v_qa) <> 'seller' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): a role was not replaced (%)', v_ans;
    END IF;
    v_bad := ARRAY[
      public.set_usual_role(v_mid, v_qa, 'owner') ->> 'message',
      public.set_usual_role(gen_random_uuid(), v_qa, 'owner') ->> 'message',
      public.set_usual_role(v_root, 'listed_by-' || v_tag || '-x', 'owner') ->> 'message',
      public.set_usual_role(v_root, v_qa, 'broker') ->> 'message',
      public.set_usual_role(v_root, v_qa, 'agent') ->> 'message',
      public.set_usual_role(v_root, v_qa, 'other') ->> 'message'];
    IF v_bad IS DISTINCT FROM ARRAY['badValue:group', 'badValue:group', 'badValue:question', 'badValue:role', 'badValue:role',
                                    'badValue:role'] THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): the refusals differ: %', v_bad;
    END IF;
    v_ans := public.my_seller_profile();
    SELECT g INTO v_group FROM jsonb_array_elements(v_ans -> 'groups') g WHERE g ->> 'group' = v_root::text;
    IF v_group IS NULL
       OR (SELECT array_agg(q ->> 'attr_key' ORDER BY ord) FROM jsonb_array_elements(v_group -> 'questions') WITH ORDINALITY x(q, ord))
            IS DISTINCT FROM ARRAY[v_qa, v_qb]
       OR v_group -> 'questions' -> 0 -> 'options' <> jsonb_build_array(jsonb_build_object('value', 'owner', 'label_en', 'Owner'))
       OR v_group -> 'questions' -> 0 ->> 'usual' IS DISTINCT FROM 'owner'
       OR v_group -> 'questions' -> 1 ->> 'usual' IS DISTINCT FROM 'company'
       OR v_group -> 'questions' -> 1 ->> 'source' IS DISTINCT FROM 'seller' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): the seller''s reader differs: %', v_group;
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated')::text, true);
    v_ans := public.my_seller_profile();
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_ans -> 'groups') g, jsonb_array_elements(g -> 'questions') q
                WHERE q ->> 'usual' IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): another person''s reader holds a role';
    END IF;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated')::text, true);
    v_ans := public.set_usual_role(v_root, v_qb, NULL);
    IF v_ans ->> 'ok' <> 'true' OR EXISTS (SELECT 1 FROM public.seller_usual_roles WHERE user_id = v_s AND attr_key = v_qb) THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): a role was not removed (%)', v_ans;
    END IF;
    IF public.set_usual_role(v_root, v_qb, NULL) ->> 'message' IS DISTINCT FROM 'nothingChanged' THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): removing nothing was not refused';
    END IF;

    -- (c) the history: one row for the seller type, one for the business name, none for another edit
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.profiles SET seller_type = 'business'
     WHERE user_id = v_s AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_s AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles SET business_name = v_tag
     WHERE user_id = v_s AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_s AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles SET first_name = 'Scratch'
     WHERE user_id = v_s AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_s AND u.email LIKE 'e2e-mig-%');
    IF (SELECT array_agg(seller_type || '/' || coalesce(business_name, '-') ORDER BY seller_type)
          FROM public.seller_kind_history WHERE user_id = v_s) IS DISTINCT FROM ARRAY['business/-', 'person/-'] THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): the history differs';
    END IF;

    -- (c) staff read it; a member is refused; an unknown person is badValue user
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name = 'profiles' AND p.action = 'view';
    SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.roles o ON o.id = rp.role_id
     WHERE o.id = v_role AND o.name LIKE 'e2e-mig-%';
    IF v_n <> 1 THEN RAISE EXCEPTION 'cursor-stage2-scr file 4 proof: profiles:view is not declared'; END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_staff, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_staff, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_staff, v_staff, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_staff, now(), now(), 'totp');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated')::text, true);
    v_msg := NULL;
    BEGIN
      PERFORM public.admin_seller_profile(v_s);
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF strpos(coalesce(v_msg, ''), 'permissionDenied') = 0 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): a member read the staff reader (%)', v_msg;
    END IF;
    PERFORM set_config('request.jwt.claims',
      json_build_object('sub', v_staff::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_staff::text)::text, true);
    v_ans := public.admin_seller_profile(v_s);
    IF v_ans ->> 'selling_as' <> 'business' OR v_ans ->> 'business_name' <> v_tag
       OR jsonb_array_length(v_ans -> 'usual') <> 1 OR v_ans -> 'usual' -> 0 ->> 'role' <> 'owner'
       OR v_ans -> 'usual' -> 0 ->> 'name_en' <> v_tag || ' root' OR jsonb_array_length(v_ans -> 'history') <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): the staff reader differs: %', v_ans;
    END IF;
    v_msg := NULL;
    BEGIN
      PERFORM public.admin_seller_profile(gen_random_uuid());
    EXCEPTION WHEN OTHERS THEN GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    END;
    IF strpos(coalesce(v_msg, ''), 'badValue:user') = 0 THEN
      RAISE EXCEPTION 'cursor-stage2-scr file 4 proof (c): an unknown person answered (%)', v_msg;
    END IF;

    RAISE EXCEPTION 'cursor-stage2-scr-f4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-stage2-scr-f4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
END $proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261225050300') ON CONFLICT DO NOTHING;
