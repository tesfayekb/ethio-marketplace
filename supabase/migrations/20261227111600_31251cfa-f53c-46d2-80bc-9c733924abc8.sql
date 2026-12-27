-- e2e-areas: admin-services, admin-roles, messages
-- cursor-stage3-x4 file 2 (docs/governance/briefs/cursor-stage3-x4.md):
--   contract 5, THE WRITER'S LEVEL AND ITS BAR (DEC-497 (6), DEC-738): one level for every market with a market's own
--   row over it (off, draft, alone; off shipped), the frozen bar in one function, the staff's doors over the level and a
--   person's mark on a draft. A harmful mark, or a share under the bar over the last reviews, sets every alone back.
-- Chained after the mark 20261227150100; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150100') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 2: the mark 20261227150100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227150200') THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 2: this file is already applied (mark 20261227150200)';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the level: the row with no country is every market's
CREATE TABLE public.desk_writer_levels (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code character(2) NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  -- NULL on a market's row: the market has no level of its own, and the row keeps when it last left off
  level        text NULL CHECK (level IN ('off', 'draft', 'alone')),
  -- when the level of this scope last left off: a letter older than that is not taken
  on_since     timestamptz NULL,
  -- the stamp of the tasks now in use, on the row of every market alone, written by the writer's claim
  stamp        text NULL CHECK (stamp IS NULL OR char_length(stamp) BETWEEN 1 AND 200),
  set_by       uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT desk_writer_levels_scope_unique UNIQUE NULLS NOT DISTINCT (country_code),
  CONSTRAINT desk_writer_levels_site_check CHECK (country_code IS NOT NULL OR level IS NOT NULL),
  CONSTRAINT desk_writer_levels_stamp_site_check CHECK (stamp IS NULL OR country_code IS NULL)
);
COMMENT ON TABLE public.desk_writer_levels IS
  'cursor-stage3-x4 (contract 5): the desk writer''s level, for every market (no country) with a market''s own row over it. Service role only.';
CREATE INDEX desk_writer_levels_set_by_idx ON public.desk_writer_levels (set_by);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.desk_writer_levels
  FOR EACH ROW EXECUTE FUNCTION public.market_row_check('country_code');
REVOKE ALL ON public.desk_writer_levels FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.desk_writer_levels TO service_role;
ALTER TABLE public.desk_writer_levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY desk_writer_levels_deny_select ON public.desk_writer_levels FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY desk_writer_levels_deny_insert ON public.desk_writer_levels FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY desk_writer_levels_deny_update ON public.desk_writer_levels FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY desk_writer_levels_deny_delete ON public.desk_writer_levels FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER desk_writer_levels_updated_at BEFORE UPDATE ON public.desk_writer_levels
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
-- shipped off
INSERT INTO public.desk_writer_levels (country_code, level) VALUES (NULL, 'off');

-- ------------------------------------------------------------ 2. what holds for a market
CREATE FUNCTION public.desk_writer_level(p_country character)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $level$
  SELECT coalesce((SELECT m.level FROM public.desk_writer_levels m WHERE m.country_code = p_country),
                  (SELECT s.level FROM public.desk_writer_levels s WHERE s.country_code IS NULL), 'off')
$level$;
COMMENT ON FUNCTION public.desk_writer_level(character) IS
  'cursor-stage3-x4 (contract 5): the desk writer''s stored level for a market: its own row, else every market''s.';
REVOKE ALL ON FUNCTION public.desk_writer_level(character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_level(character) TO service_role;

CREATE FUNCTION public.desk_writer_since(p_country character)
RETURNS timestamptz
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $since$
  SELECT CASE WHEN m.level IS NOT NULL THEN m.on_since ELSE greatest(s.on_since, m.on_since) END
    FROM public.desk_writer_levels s
    LEFT JOIN public.desk_writer_levels m ON m.country_code = p_country
   WHERE s.country_code IS NULL
$since$;
COMMENT ON FUNCTION public.desk_writer_since(character) IS
  'cursor-stage3-x4 (contract 4): when a market''s level last left off.';
REVOKE ALL ON FUNCTION public.desk_writer_since(character) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_since(character) TO service_role;

-- ------------------------------------------------------------ 3. THE BAR (DEC-497 (6)): its numbers stand here alone, and no dial moves them
CREATE FUNCTION public.desk_writer_bar(p_stamp text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $bar$
DECLARE
  -- DEC-497 (6): answers read by a person, the share of them right in 100, the days from the first review to the last,
  -- and the harmful ones allowed
  c_reviews      constant integer := 200;
  c_right        constant integer := 97;
  c_days         constant integer := 14;
  c_harmful      constant integer := 0;
  v_reviewed     integer;
  v_right        integer;
  v_harmful      integer;
  v_since        timestamptz;
  v_last         timestamptz;
  v_recent       integer;
  v_recent_right integer;
  v_slipping     boolean;
BEGIN
  SELECT count(*), count(*) FILTER (WHERE d.mark = 'right'), count(*) FILTER (WHERE d.mark = 'harmful'), min(d.marked_at), max(d.marked_at)
    INTO v_reviewed, v_right, v_harmful, v_since, v_last
    FROM public.desk_drafts d WHERE d.mark IS NOT NULL AND d.stamp = p_stamp;
  -- the last reviews of any stamp: under the share they set every alone back
  SELECT count(*), count(*) FILTER (WHERE r.mark = 'right') INTO v_recent, v_recent_right
    FROM (SELECT d.mark FROM public.desk_drafts d WHERE d.mark IS NOT NULL ORDER BY d.marked_at DESC, d.id DESC LIMIT c_reviews) r;
  v_slipping := v_recent_right * 100 < v_recent * c_right;
  RETURN jsonb_build_object(
    'reviewed', v_reviewed, 'right', v_right, 'harmful', v_harmful, 'since', v_since,
    'needs', jsonb_build_object('reviews', c_reviews, 'right_percent', c_right, 'days', c_days),
    'met', v_reviewed >= c_reviews AND v_right * 100 >= v_reviewed * c_right AND v_harmful <= c_harmful
           AND v_last - v_since >= make_interval(days => c_days) AND NOT v_slipping,
    'slipping', v_slipping);
END
$bar$;
COMMENT ON FUNCTION public.desk_writer_bar(text) IS
  'cursor-stage3-x4 (contract 5, DEC-497 (6)): the frozen bar over the reviews of one stamp: what was reviewed, what it needs, whether it is met, and whether the last reviews slip under the share.';
REVOKE ALL ON FUNCTION public.desk_writer_bar(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_bar(text) TO service_role;

CREATE FUNCTION public.desk_writer_runs(p_country character, p_stamp text)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $runs$
  -- a level of alone runs as draft until the bar is met by the reviews of the stamp
  SELECT CASE WHEN l.level = 'alone' AND NOT (public.desk_writer_bar(p_stamp) ->> 'met')::boolean THEN 'draft' ELSE l.level END
    FROM (SELECT public.desk_writer_level(p_country) AS level) l
$runs$;
COMMENT ON FUNCTION public.desk_writer_runs(character, text) IS
  'cursor-stage3-x4 (contract 5): the level that holds now for a market under a stamp.';
REVOKE ALL ON FUNCTION public.desk_writer_runs(character, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_runs(character, text) TO service_role;

CREATE FUNCTION public.desk_writer_fall_back(p_cause text)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $back$
DECLARE
  v_scopes jsonb;
  v_n      integer;
BEGIN
  WITH turned AS (
    UPDATE public.desk_writer_levels l SET level = 'draft' WHERE l.level = 'alone' RETURNING l.country_code)
  SELECT jsonb_agg(t.country_code), count(*) INTO v_scopes, v_n FROM turned t;
  IF v_n > 0 THEN
    PERFORM public.log_audit('desk.writer_back', 'desk_writer_levels', 'alone', jsonb_build_object('cause', p_cause, 'countries', v_scopes));
  END IF;
  RETURN v_n;
END
$back$;
COMMENT ON FUNCTION public.desk_writer_fall_back(text) IS
  'cursor-stage3-x4 (contract 5): every alone goes back to draft at once, audited.';
REVOKE ALL ON FUNCTION public.desk_writer_fall_back(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_writer_fall_back(text) TO service_role;

-- ------------------------------------------------------------ 4. the staff's doors
CREATE FUNCTION public.admin_desk_writer()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $read$
DECLARE
  v_ctx   public.door_ctx;
  v_stamp text;
BEGIN
  v_ctx := public.door_context('staff-reader', 'support', 'answers', NULL, NULL, 'global');
  SELECT s.stamp INTO v_stamp FROM public.desk_writer_levels s WHERE s.country_code IS NULL;
  RETURN jsonb_build_object('levels', (
           SELECT jsonb_agg(jsonb_build_object('country', l.country_code, 'level', l.level, 'runs', public.desk_writer_runs(l.country_code, v_stamp))
                            ORDER BY l.country_code NULLS FIRST)
             FROM public.desk_writer_levels l WHERE l.level IS NOT NULL))
         || (public.desk_writer_bar(v_stamp) - 'slipping');
END
$read$;
COMMENT ON FUNCTION public.admin_desk_writer() IS
  'cursor-stage3-x4 (contract 5): the desk writer''s levels, what holds now, and the bar over the reviews of the stamp in use.';
REVOKE ALL ON FUNCTION public.admin_desk_writer() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_writer() TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_writer_set(p_country text, p_level text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $set$
DECLARE
  v_ctx    public.door_ctx;
  v_site   public.desk_writer_levels%ROWTYPE;
  v_old    text;
  v_before text;
  v_since  timestamptz;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF p_level IS NOT NULL AND p_level NOT IN ('off', 'draft', 'alone') THEN PERFORM public.door_refuse('badValue', 'level'); END IF;
  IF p_country IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = p_country) THEN
    PERFORM public.door_refuse('badValue', 'country');
  END IF;
  IF p_country IS NULL AND p_level IS NULL THEN PERFORM public.door_refuse('badValue', 'level'); END IF;
  SELECT s.* INTO v_site FROM public.desk_writer_levels s WHERE s.country_code IS NULL FOR UPDATE;
  IF p_country IS NULL THEN
    v_old := v_site.level;
  ELSE
    SELECT m.level INTO v_old FROM public.desk_writer_levels m WHERE m.country_code = p_country FOR UPDATE;
  END IF;
  IF v_old IS NOT DISTINCT FROM p_level THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_level = 'alone' AND NOT (public.desk_writer_bar(v_site.stamp) ->> 'met')::boolean THEN PERFORM public.door_refuse('barNotMet'); END IF;
  -- the time the scope last left off stays while it stays on
  v_before := public.desk_writer_level(p_country);
  v_since := public.desk_writer_since(p_country);
  IF coalesce(p_level, v_site.level) = 'off' THEN
    v_since := NULL;
  ELSIF v_before = 'off' THEN
    v_since := now();
  END IF;
  IF p_country IS NULL THEN
    UPDATE public.desk_writer_levels SET level = p_level, on_since = v_since, set_by = v_ctx.uid WHERE country_code IS NULL;
  ELSE
    INSERT INTO public.desk_writer_levels (country_code, level, on_since, set_by) VALUES (p_country, p_level, v_since, v_ctx.uid)
    ON CONFLICT (country_code) DO UPDATE SET level = EXCLUDED.level, on_since = EXCLUDED.on_since, set_by = EXCLUDED.set_by;
  END IF;
  PERFORM public.log_audit('desk.writer_set', 'desk_writer_levels', coalesce(p_country, 'every'),
    jsonb_build_object('old', v_old, 'new', p_level));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_writer_set', 'staff_config', SQLERRM);
END
$set$;
COMMENT ON FUNCTION public.admin_desk_writer_set(text, text) IS
  'cursor-stage3-x4 (contract 5): the desk writer''s level for every market or one, or a market''s own level taken away; alone only past the bar.';
REVOKE ALL ON FUNCTION public.admin_desk_writer_set(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_writer_set(text, text) TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_draft_mark(p_draft uuid, p_mark text, p_note text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $mark$
DECLARE
  v_ctx   public.door_ctx;
  v_draft public.desk_drafts%ROWTYPE;
  v_note  text := public.case_text(p_note, 280, true);
BEGIN
  SELECT d.* INTO v_draft FROM public.desk_drafts d WHERE d.id = p_draft;
  v_ctx := public.door_context('staff', 'support', 'work', 'staff_moderation', v_draft.home_country_code, 'match');
  -- read again under the lock: the first mark stands
  SELECT d.* INTO v_draft FROM public.desk_drafts d WHERE d.id = p_draft FOR UPDATE;
  IF v_draft.id IS NULL THEN PERFORM public.door_refuse('unknownKey'); END IF;
  IF v_draft.state <> 'ready' THEN PERFORM public.door_refuse('notReady'); END IF;
  -- one mark for each, by the first person
  IF v_draft.mark IS NOT NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = v_draft.case_id AND c.person_id = v_ctx.uid) THEN
    PERFORM public.door_refuse('permissionDenied', 'own');
  END IF;
  IF p_mark IS NULL OR p_mark NOT IN ('right', 'wrong', 'harmful') THEN PERFORM public.door_refuse('badValue', 'mark'); END IF;
  IF (p_mark = 'right' AND p_note IS NOT NULL) OR (p_mark <> 'right' AND coalesce(char_length(v_note), 0) < 10) THEN
    PERFORM public.door_refuse('badValue', 'note');
  END IF;
  UPDATE public.desk_drafts SET mark = p_mark, note = CASE WHEN p_mark <> 'right' THEN v_note END, marked_by = v_ctx.uid, marked_at = now()
   WHERE id = v_draft.id;
  PERFORM public.log_audit('desk.draft_mark', 'desk_drafts', v_draft.id::text, jsonb_build_object('mark', p_mark));
  IF p_mark = 'harmful' THEN
    PERFORM public.desk_writer_fall_back('harmful');
  ELSIF (public.desk_writer_bar(v_draft.stamp) ->> 'slipping')::boolean THEN
    PERFORM public.desk_writer_fall_back('share');
  END IF;
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_draft_mark', 'staff_moderation', SQLERRM);
END
$mark$;
COMMENT ON FUNCTION public.admin_desk_draft_mark(uuid, text, text) IS
  'cursor-stage3-x4 (contract 5): a person''s reading of a drafted answer or a trial: right, wrong or harmful; never on one''s own letter.';
REVOKE ALL ON FUNCTION public.admin_desk_draft_mark(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_draft_mark(uuid, text, text) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x4-file-2
-- (a) the level closed and shipped off; (b) the bar one review short, one day short, at 96 in 100, with one harmful, met,
-- and met by another stamp; (c) alone refused, taken, a market's own row taken away; (d) the marks' refusals, and a
-- harmful mark sets alone back
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_tag   text;
  -- 'XZ', 'XY': scratch codes no market holds (K4: a recorded proof exception)
  v_code  character(2) := 'XZ';
  v_else  character(2) := 'XY';
  v_a     uuid := gen_random_uuid();
  v_o     uuid := gen_random_uuid();
  v_r     uuid := gen_random_uuid();
  v_s1    text;
  v_s2    text;
  v_ans   jsonb;
  v_got   text := '';
  v_state text;
  v_msg   text;
  v_case  uuid;
  v_draft uuid;
  v_wait  uuid;
  v_own   uuid;
  v_row   record;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x4f2-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    v_s1 := v_tag || '-s1';
    v_s2 := v_tag || '-s2';
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- (a)
    IF has_table_privilege('authenticated', 'public.desk_writer_levels', 'SELECT') OR has_function_privilege('authenticated', 'public.desk_writer_bar(text)', 'EXECUTE')
       OR (SELECT s.level FROM public.desk_writer_levels s WHERE s.country_code IS NULL) IS DISTINCT FROM 'off' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 2 proof (a): the level is open or not shipped off';
    END IF;
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_else)) THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_o, v_r]) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_else, v_tag || ' else', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_else, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_o, v_r]) u, unnest(ARRAY['staff_config', 'staff_moderation']) act ON CONFLICT DO NOTHING;
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_o, v_r]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-desk', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-desk' AND (r.name, p.action) IN (('support', 'answers'), ('support', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-desk';
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_r, o.id, 'country', v_else FROM public.roles o WHERE o.name = v_tag || '-desk';
    -- (b): n marked trials of one stamp over d days, the newest wrong or harmful first
    FOR v_row IN SELECT * FROM (VALUES (199, 15, 0, 0), (200, 13, 0, 0), (200, 14, 8, 0), (200, 14, 0, 1), (200, 14, 6, 0)) t(n, days, wrong, harm) LOOP
      INSERT INTO public.desk_drafts (question, home_country_code, state, body, stamp, mark, note, marked_at)
      SELECT v_tag, v_code, 'ready', 'e2e answer', v_s1,
             CASE WHEN g <= v_row.wrong THEN 'wrong' WHEN g <= v_row.wrong + v_row.harm THEN 'harmful' ELSE 'right' END,
             CASE WHEN g <= v_row.wrong + v_row.harm THEN 'e2e mig note' END,
             now() - make_interval(days => v_row.days) * ((g - 1)::double precision / (v_row.n - 1))
        FROM generate_series(1, v_row.n) g;
      v_ans := public.desk_writer_bar(v_s1);
      v_got := v_got || (v_ans ->> 'met') || ':' || (v_ans ->> 'reviewed') || ':' || (v_ans ->> 'right') || ' ';
      DELETE FROM public.desk_drafts d WHERE d.stamp = v_s1 AND d.question = v_tag;
    END LOOP;
    INSERT INTO public.desk_drafts (question, home_country_code, state, body, stamp, mark, marked_at)
    SELECT v_tag, v_code, 'ready', 'e2e answer', v_s1, 'right', now() - interval '14 days' * ((g - 1)::double precision / 199)
      FROM generate_series(1, 200) g;
    v_got := v_got || (public.desk_writer_bar(v_s1) ->> 'met') || ' ' || (public.desk_writer_bar(v_s2) ->> 'met');
    IF v_got IS DISTINCT FROM 'false:199:199 false:200:200 false:200:192 false:200:199 true:200:194 true false' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 2 proof (b): the bar answered %', v_got;
    END IF;
    -- (c): the stamp in use is the claim's to write; written here on the row this file seeded, inside the rolled-back block
    UPDATE public.desk_writer_levels SET stamp = v_s2
     WHERE country_code IS NULL AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := public.admin_desk_writer_set(v_code, 'alone') ->> 'message';
    -- a holder of one country alone is refused the level, which is every market's to set
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_r::text)::text, true);
    v_got := v_got || ' ' || split_part(public.admin_desk_writer_set(v_code, 'draft') ->> 'message', ':', 1);
    BEGIN
      PERFORM public.admin_desk_writer();
      v_got := v_got || ' read';
    EXCEPTION WHEN SQLSTATE 'PGRST' OR SQLSTATE 'P0D01' THEN
      v_got := v_got || ' refused';
    END;
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.desk_writer_levels SET stamp = v_s1
     WHERE country_code IS NULL AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_writer_set(v_code, 'alone') ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_writer_set(v_code, 'alone') ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_writer_set('X1', 'draft') ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_writer_set(v_code, 'loud') ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_writer_set(NULL, NULL) ->> 'message');
    v_ans := public.admin_desk_writer();
    v_got := v_got || ' ' || (SELECT string_agg(k, ',' ORDER BY k) FROM jsonb_object_keys(v_ans) k);
    v_got := v_got || ' ' || (SELECT (e ->> 'level') || '/' || (e ->> 'runs') FROM jsonb_array_elements(v_ans -> 'levels') e WHERE e ->> 'country' = v_code);
    v_got := v_got || ' ' || (public.desk_writer_since(v_code) IS NOT NULL)::text;
    v_got := v_got || ' ' || (public.admin_desk_writer_set(v_code, NULL) ->> 'ok');
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.admin_desk_writer() -> 'levels') e WHERE e ->> 'country' = v_code);
    v_got := v_got || ' ' || public.desk_writer_level(v_code) || ' ' || (public.admin_desk_writer_set(v_code, 'alone') ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.desk_writer_runs(v_code, v_s1) || ' ' || public.desk_writer_runs(v_code, v_s2);
    IF v_got IS DISTINCT FROM 'barNotMet permissionDenied refused true nothingChanged badValue:country badValue:level badValue:level harmful,levels,met,needs,reviewed,right,since alone/alone true true 0 off true alone draft' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 2 proof (c): the level answered %', v_got;
    END IF;
    -- (d)
    INSERT INTO public.staff_cases (kind, subject, person_id, state, home_country_code) VALUES ('help', 'e2e scratch', v_o, 'new', v_code) RETURNING id INTO v_case;
    INSERT INTO public.desk_drafts (case_id, letter_seq, case_seq, home_country_code, state, body, stamp)
    VALUES (v_case, 1, 1, v_code, 'ready', 'e2e answer', v_s1) RETURNING id INTO v_own;
    INSERT INTO public.desk_drafts (question, home_country_code, state, body, stamp) VALUES (v_tag, v_code, 'ready', 'e2e answer', v_s1) RETURNING id INTO v_draft;
    INSERT INTO public.desk_drafts (question, home_country_code) VALUES (v_tag, v_code) RETURNING id INTO v_wait;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := split_part(public.admin_desk_draft_mark(v_draft, 'right', NULL) ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_r::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_r::text)::text, true);
    v_got := v_got || ' ' || split_part(public.admin_desk_draft_mark(v_draft, 'right', NULL) ->> 'message', ':', 1);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.admin_desk_draft_mark(v_own, 'right', NULL) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_draft_mark(v_wait, 'right', NULL) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_draft_mark(v_draft, 'good', NULL) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_draft_mark(v_draft, 'harmful', 'short') ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_draft_mark(v_draft, 'harmful', 'an e2e harmful note') ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_draft_mark(v_draft, 'right', NULL) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.desk_writer_level(v_code);
    v_got := v_got || ' ' || (SELECT count(*) FROM public.audit_log a WHERE a.action = 'desk.writer_back' AND a.meta -> 'countries' @> to_jsonb(ARRAY[v_code::text]));
    IF v_got IS DISTINCT FROM 'permissionDenied permissionDenied permissionDenied:own notReady badValue:mark badValue:note true nothingChanged draft 1' THEN
      RAISE EXCEPTION 'cursor-stage3-x4 file 2 proof (d): the marks answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x4-file-2-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x4-file-2-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x4f2-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_else)) THEN
    RAISE EXCEPTION 'cursor-stage3-x4 file 2 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x4-file-2
INSERT INTO public.migration_marks (version) VALUES ('20261227150200') ON CONFLICT DO NOTHING;
