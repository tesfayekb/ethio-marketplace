-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 11 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 15, THE HELP PAGE'S CONTENT (DEC-735): its topics, each approved answer's place on it, the public reader help_page,
--   the staff doors under support:answers, and the first content, written here by a script from the brief's own file.
-- Chained after the mark 20261227130900; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130900') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 11: the mark 20261227130900 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131000') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 11: the mark 20261227131000 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_desk_answers()'::regprocedure)
     IS DISTINCT FROM '7c10793ac3867e2fc50a614d217c30aa' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 11: the live admin_desk_answers is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_desk_answer_delete(text)'::regprocedure)
     IS DISTINCT FROM 'cef015775d5e9ac8ea43145453fc8626' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 11: the live admin_desk_answer_delete is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the topics, and each answer's place on the page
CREATE FUNCTION public.help_step_ok(p_step text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $step$
  -- a path of our own site: one leading stroke, never two together, no scheme, no other host
  SELECT p_step IS NULL OR (char_length(p_step) <= 200 AND p_step ~ '^/[A-Za-z0-9._~/?=&#-]*$' AND position('//' IN p_step) = 0)
$step$;
COMMENT ON FUNCTION public.help_step_ok(text) IS
  'cursor-stage3-x3 (contract 15): whether an answer''s step stays on our own site.';
REVOKE ALL ON FUNCTION public.help_step_ok(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.help_step_ok(text) TO service_role;

CREATE TABLE public.help_topics (
  key           text PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  sort          integer NOT NULL CHECK (sort BETWEEN 0 AND 10000),
  -- the kind of request a letter written from it opens
  kind          text NOT NULL CHECK (kind IN ('help', 'privacy', 'place')) REFERENCES public.staff_case_kinds (kind) ON DELETE RESTRICT,
  names         jsonb NOT NULL CHECK (jsonb_typeof(names) = 'object'),
  -- empty: every market
  country_codes text[] NOT NULL DEFAULT '{}'::text[],
  is_on         boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.help_topics IS
  'cursor-stage3-x3 (contract 15, DEC-735): the topics of the Help page, their names by language and their markets; written with support:answers. Service role only.';
CREATE INDEX help_topics_kind_idx ON public.help_topics (kind);
REVOKE ALL ON public.help_topics FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.help_topics TO service_role;
ALTER TABLE public.help_topics ENABLE ROW LEVEL SECURITY;
CREATE POLICY help_topics_deny_select ON public.help_topics FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY help_topics_deny_insert ON public.help_topics FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY help_topics_deny_update ON public.help_topics FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY help_topics_deny_delete ON public.help_topics FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER help_topics_updated_at BEFORE UPDATE ON public.help_topics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.desk_answer_places (
  -- a key of desk_answers, whose rows are one for each language
  key           text PRIMARY KEY CHECK (key ~ '^[a-z][a-z0-9_]{1,63}$'),
  -- null: an answer for staff alone, never on the page
  topic         text NULL REFERENCES public.help_topics (key) ON DELETE SET NULL,
  sort          integer NOT NULL DEFAULT 0 CHECK (sort BETWEEN 0 AND 10000),
  step          text NULL CHECK (public.help_step_ok(step)),
  country_codes text[] NOT NULL DEFAULT '{}'::text[],
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.desk_answer_places IS
  'cursor-stage3-x3 (contract 15): where an approved answer stands on the Help page: its topic, its order, its step on our site and its markets; one row for each key of desk_answers. Service role only.';
CREATE INDEX desk_answer_places_topic_idx ON public.desk_answer_places (topic, sort);
REVOKE ALL ON public.desk_answer_places FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.desk_answer_places TO service_role;
ALTER TABLE public.desk_answer_places ENABLE ROW LEVEL SECURITY;
CREATE POLICY desk_answer_places_deny_select ON public.desk_answer_places FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY desk_answer_places_deny_insert ON public.desk_answer_places FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY desk_answer_places_deny_update ON public.desk_answer_places FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY desk_answer_places_deny_delete ON public.desk_answer_places FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER desk_answer_places_updated_at BEFORE UPDATE ON public.desk_answer_places
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
ALTER TABLE public.desk_answers ADD COLUMN button text NULL CHECK (char_length(button) BETWEEN 1 AND 60);

-- ------------------------------------------------------------ 2. the page
CREATE FUNCTION public.help_page(p_language text, p_country text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $page$
DECLARE
  v_base text := public.language_code('base');
BEGIN
  IF p_language IS NULL OR char_length(p_language) > 35 THEN PERFORM public.door_refuse('badValue', 'language'); END IF;
  IF p_country IS NOT NULL AND NOT public.is_country_code(p_country) THEN PERFORM public.door_refuse('badValue', 'country'); END IF;
  -- a topic with no answer is still drawn: a person can write from it. Words missing in the asked language come in the base language
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
             'key', t.key, 'kind', t.kind, 'name', coalesce(t.names ->> p_language, t.names ->> v_base, t.key),
             'answers', coalesce((
               SELECT jsonb_agg(jsonb_build_object('key', x.key, 'language', x.language, 'question', x.question, 'answer', x.answer,
                                                   'step', x.step, 'button', CASE WHEN x.step IS NOT NULL THEN coalesce(x.button, x.base_button) END) ORDER BY x.sort, x.key)
                 FROM (SELECT DISTINCT ON (a.key) a.key, a.language, a.question, a.answer, a.button, p.step, p.sort,
                              (SELECT b.button FROM public.desk_answers b WHERE b.key = a.key AND b.language = v_base) AS base_button
                         FROM public.desk_answer_places p JOIN public.desk_answers a ON a.key = p.key
                        WHERE p.topic = t.key AND a.is_on AND a.language IN (p_language, v_base)
                          AND (p.country_codes = '{}'::text[] OR p_country = ANY (p.country_codes))
                        ORDER BY a.key, (a.language = p_language) DESC) x), '[]'::jsonb)) ORDER BY t.sort, t.key)
      FROM public.help_topics t
     WHERE t.is_on AND (t.country_codes = '{}'::text[] OR p_country = ANY (t.country_codes))), '[]'::jsonb);
END
$page$;
COMMENT ON FUNCTION public.help_page(text, text) IS
  'cursor-stage3-x3 (contract 15): the Help page of a market in a language: its topics in order, each with its answers. Public; it reads nobody''s data.';
REVOKE ALL ON FUNCTION public.help_page(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.help_page(text, text) TO anon, authenticated, service_role;


-- ------------------------------------------------------------ 3. the staff doors
CREATE FUNCTION public.admin_help_topics()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
BEGIN
  PERFORM public.door_context('staff-reader', 'support', 'answers', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('key', t.key, 'names', t.names, 'kind', t.kind, 'sort', t.sort, 'countries', to_jsonb(t.country_codes), 'on', t.is_on,
                                        'answers', (SELECT count(*) FROM public.desk_answer_places p WHERE p.topic = t.key)) ORDER BY t.sort, t.key)
      FROM public.help_topics t), '[]'::jsonb);
END
$list$;
COMMENT ON FUNCTION public.admin_help_topics() IS
  'cursor-stage3-x3 (contract 15): every topic of the Help page, on or off, for its console.';
REVOKE ALL ON FUNCTION public.admin_help_topics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_help_topics() TO authenticated, service_role;

CREATE FUNCTION public.admin_help_topic_set(p_key text, p_names jsonb, p_kind text, p_sort integer, p_countries text[], p_on boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_old    public.help_topics%ROWTYPE;
  v_new    public.help_topics%ROWTYPE;
  v_names  jsonb;
  v_places text[];
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF p_key IS NULL OR p_key !~ '^[a-z][a-z0-9_]{1,63}$' THEN PERFORM public.door_refuse('badValue', 'key'); END IF;
  IF p_kind IS NULL OR p_kind NOT IN ('help', 'privacy', 'place') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  IF p_sort IS NULL OR p_sort NOT BETWEEN 0 AND 10000 THEN PERFORM public.door_refuse('badValue', 'sort'); END IF;
  IF p_on IS NULL THEN PERFORM public.door_refuse('badValue', 'on'); END IF;
  -- each market once, in its order; an empty list is every market
  IF p_countries IS NULL OR EXISTS (SELECT 1 FROM unnest(p_countries) u(code) WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = u.code)) THEN
    PERFORM public.door_refuse('badValue', 'countries');
  END IF;
  v_places := ARRAY(SELECT DISTINCT u.code FROM unnest(p_countries) u(code) ORDER BY 1);
  -- a name for each language of the site it is given in, the base language always
  IF p_names IS NULL OR jsonb_typeof(p_names) <> 'object' THEN PERFORM public.door_refuse('badValue', 'names'); END IF;
  SELECT jsonb_object_agg(e.key, public.case_text(e.value #>> '{}', 60, false)) INTO v_names FROM jsonb_each(p_names) e;
  IF v_names IS NULL OR NOT v_names ? public.language_code('base')
     OR EXISTS (SELECT 1 FROM jsonb_each(p_names) e WHERE jsonb_typeof(e.value) <> 'string' OR v_names ->> e.key IS NULL
                   OR NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = e.key)) THEN
    PERFORM public.door_refuse('badValue', 'names');
  END IF;
  SELECT t.* INTO v_old FROM public.help_topics t WHERE t.key = p_key FOR UPDATE;
  IF FOUND AND (v_old.names, v_old.kind, v_old.sort, v_old.country_codes, v_old.is_on) = (v_names, p_kind, p_sort, v_places, p_on) THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  INSERT INTO public.help_topics (key, names, kind, sort, country_codes, is_on) VALUES (p_key, v_names, p_kind, p_sort, v_places, p_on)
  ON CONFLICT (key) DO UPDATE SET names = EXCLUDED.names, kind = EXCLUDED.kind, sort = EXCLUDED.sort, country_codes = EXCLUDED.country_codes, is_on = EXCLUDED.is_on
  RETURNING * INTO v_new;
  PERFORM public.log_audit('desk.topic_set', 'help_topics', p_key, jsonb_strip_nulls(jsonb_build_object(
    'old', CASE WHEN v_old.key IS NOT NULL THEN to_jsonb(v_old) END, 'new', to_jsonb(v_new))));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_help_topic_set', 'staff_config', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_help_topic_set(text, jsonb, text, integer, text[], boolean) IS
  'cursor-stage3-x3 (contract 15): a topic of the Help page: its names, the kind of request it opens, its order, its markets, on or off.';
REVOKE ALL ON FUNCTION public.admin_help_topic_set(text, jsonb, text, integer, text[], boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_help_topic_set(text, jsonb, text, integer, text[], boolean) TO authenticated, service_role;

CREATE FUNCTION public.admin_desk_answer_place(p_key text, p_topic text, p_sort integer, p_step text, p_buttons jsonb, p_countries text[])
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_old     jsonb;
  v_new     jsonb;
  v_buttons jsonb;
  v_places  text[];
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  IF p_topic IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.help_topics t WHERE t.key = p_topic) THEN PERFORM public.door_refuse('badValue', 'topic'); END IF;
  IF p_sort IS NULL OR p_sort NOT BETWEEN 0 AND 10000 THEN PERFORM public.door_refuse('badValue', 'sort'); END IF;
  IF NOT public.help_step_ok(p_step) THEN PERFORM public.door_refuse('badValue', 'step'); END IF;
  -- each market once, in its order; an empty list is every market
  IF p_countries IS NULL OR EXISTS (SELECT 1 FROM unnest(p_countries) u(code) WHERE NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = u.code)) THEN
    PERFORM public.door_refuse('badValue', 'countries');
  END IF;
  v_places := ARRAY(SELECT DISTINCT u.code FROM unnest(p_countries) u(code) ORDER BY 1);
  PERFORM 1 FROM public.desk_answers a WHERE a.key = p_key ORDER BY a.language FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('unknownKey'); END IF;
  -- the step's button: words in each language the answer is written in, and none without a step
  IF p_buttons IS NULL OR jsonb_typeof(p_buttons) <> 'object' THEN PERFORM public.door_refuse('badValue', 'buttons'); END IF;
  SELECT coalesce(jsonb_object_agg(e.key, public.case_text(e.value #>> '{}', 60, false)), '{}'::jsonb) INTO v_buttons FROM jsonb_each(p_buttons) e;
  IF EXISTS (SELECT 1 FROM jsonb_each(p_buttons) e WHERE jsonb_typeof(e.value) <> 'string' OR v_buttons ->> e.key IS NULL)
     OR EXISTS (SELECT 1 FROM jsonb_object_keys(v_buttons) k(language) WHERE NOT EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = p_key AND a.language = k.language))
     OR (p_step IS NULL AND v_buttons <> '{}'::jsonb)
     OR (p_step IS NOT NULL AND EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = p_key AND NOT v_buttons ? a.language)) THEN
    PERFORM public.door_refuse('badValue', 'buttons');
  END IF;
  SELECT jsonb_build_object('topic', p.topic, 'sort', p.sort, 'step', p.step, 'countries', to_jsonb(p.country_codes),
                            'buttons', (SELECT coalesce(jsonb_object_agg(a.language, a.button), '{}'::jsonb) FROM public.desk_answers a WHERE a.key = p.key AND a.button IS NOT NULL))
    INTO v_old FROM public.desk_answer_places p WHERE p.key = p_key FOR UPDATE;
  -- an answer with no place yet stands as admin_desk_answers shows it: no topic, first, no step, every market
  v_old := coalesce(v_old, jsonb_build_object('topic', NULL, 'sort', 0, 'step', NULL, 'countries', '[]'::jsonb, 'buttons', '{}'::jsonb));
  v_new := jsonb_build_object('topic', p_topic, 'sort', p_sort, 'step', p_step, 'countries', to_jsonb(v_places), 'buttons', v_buttons);
  IF v_old = v_new THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  INSERT INTO public.desk_answer_places (key, topic, sort, step, country_codes) VALUES (p_key, p_topic, p_sort, p_step, v_places)
  ON CONFLICT (key) DO UPDATE SET topic = EXCLUDED.topic, sort = EXCLUDED.sort, step = EXCLUDED.step, country_codes = EXCLUDED.country_codes;
  UPDATE public.desk_answers a SET button = v_buttons ->> a.language WHERE a.key = p_key AND a.button IS DISTINCT FROM v_buttons ->> a.language;
  PERFORM public.log_audit('desk.answer_place', 'desk_answers', p_key, jsonb_strip_nulls(jsonb_build_object('old', v_old, 'new', v_new)));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_answer_place', 'staff_config', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_desk_answer_place(text, text, integer, text, jsonb, text[]) IS
  'cursor-stage3-x3 (contract 15): where an approved answer stands on the Help page: its topic or none, its order, its step on our site with the button''s words, its markets.';
REVOKE ALL ON FUNCTION public.admin_desk_answer_place(text, text, integer, text, jsonb, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_answer_place(text, text, integer, text, jsonb, text[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_desk_answers()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $answers$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('staff-reader', 'support', 'answers', NULL, NULL, 'global');
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object('key', a.key, 'language', a.language, 'question', a.question, 'answer', a.answer, 'on', a.is_on,
                                        'approved_by_name', pr.display_name, 'approved_at', a.approved_at,
                                        -- cursor-stage3-x3 (contract 15): its place on the Help page
                                        'topic', p.topic, 'sort', coalesce(p.sort, 0), 'step', p.step, 'button', a.button,
                                        'countries', to_jsonb(coalesce(p.country_codes, '{}'::text[]))) ORDER BY a.key, a.language)
      FROM public.desk_answers a LEFT JOIN public.desk_answer_places p ON p.key = a.key LEFT JOIN public.profiles pr ON pr.user_id = a.approved_by), '[]'::jsonb);
END
$answers$;
CREATE OR REPLACE FUNCTION public.admin_desk_answer_delete(p_key text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $delete$
DECLARE
  v_ctx public.door_ctx;
  v_old jsonb;
BEGIN
  v_ctx := public.door_context('staff', 'support', 'answers', 'staff_config', NULL, 'global');
  WITH gone AS (DELETE FROM public.desk_answers a WHERE a.key = p_key RETURNING a.language, a.question, a.answer)
  SELECT jsonb_agg(to_jsonb(gone)) INTO v_old FROM gone;
  IF v_old IS NULL THEN PERFORM public.door_refuse('unknownKey'); END IF;
  -- cursor-stage3-x3 (contract 15): its place on the Help page goes with it
  DELETE FROM public.desk_answer_places p WHERE p.key = p_key;
  PERFORM public.log_audit('desk.answer_delete', 'desk_answers', p_key, jsonb_build_object('old', v_old));
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_desk_answer_delete', 'staff_config', SQLERRM);
END
$delete$;

-- ------------------------------------------------------------ 4. the first content: help-content.json of the brief's package, written here by a script
-- (K4: the languages its words are written in, a recorded exception); an existing key stands untouched
INSERT INTO public.help_topics (key, sort, kind, names, is_on)
SELECT w.key, w.sort, w.kind, w.names, true FROM (VALUES
  ('selling', 10, 'help', '{"en":"Posting and managing an ad","am":"ማስታወቂያ መለጠፍና ማስተዳደር"}'::jsonb),
  ('buying', 20, 'help', '{"en":"Buying","am":"መግዛት"}'::jsonb),
  ('account', 30, 'help', '{"en":"Account and sign-in","am":"መለያና መግቢያ"}'::jsonb),
  ('messages', 40, 'help', '{"en":"Messages and contact","am":"መልእክትና ግንኙነት"}'::jsonb),
  ('safety', 50, 'help', '{"en":"Safety and scams","am":"ደህንነትና ማጭበርበር"}'::jsonb),
  ('shops', 60, 'help', '{"en":"Shops","am":"ሱቆች"}'::jsonb),
  ('privacy', 70, 'privacy', '{"en":"My data and privacy","am":"የእኔ መረጃና ግላዊነት"}'::jsonb),
  ('other', 80, 'help', '{"en":"Something else","am":"ሌላ ጉዳይ"}'::jsonb)
) w(key, sort, kind, names) ON CONFLICT (key) DO NOTHING;
WITH fresh AS (
  INSERT INTO public.desk_answer_places (key, topic, sort, step)
  SELECT w.key, w.topic, w.sort, w.step FROM (VALUES
  ('post_how', 'selling', 10, '/post'),
  ('post_cost', 'selling', 20, '/my-listings'),
  ('ad_waiting', 'selling', 30, '/my-listings'),
  ('ad_refused', 'selling', 40, '/my-listings'),
  ('ad_rules', 'selling', 50, '/why-refused'),
  ('ad_edit', 'selling', 60, '/my-listings'),
  ('ad_sold', 'selling', 70, '/my-listings'),
  ('ad_delete', 'selling', 80, '/my-listings'),
  ('ad_ended', 'selling', 90, '/my-listings'),
  ('ad_find', 'selling', 100, '/my-listings'),
  ('ad_photos', 'selling', 110, '/my-listings'),
  ('ad_phone', 'selling', 120, '/post'),
  ('ad_tips', 'selling', 130, '/my-listings'),
  ('ad_category', 'selling', 140, '/contact'),
  ('buy_find', 'buying', 10, '/'),
  ('buy_place', 'buying', 20, '/'),
  ('buy_contact', 'buying', 30, '/'),
  ('buy_pay', 'buying', 40, '/contact?topic=safety'),
  ('buy_delivery', 'buying', 50, '/contact?topic=safety'),
  ('buy_abroad', 'buying', 60, '/contact?topic=safety'),
  ('buy_save', 'buying', 70, '/account/saved'),
  ('buy_gone', 'buying', 80, '/account/saved'),
  ('buy_problem', 'buying', 90, '/contact?topic=safety'),
  ('acc_create', 'account', 10, '/auth'),
  ('acc_cant', 'account', 20, '/auth'),
  ('acc_mail', 'account', 30, '/auth'),
  ('acc_password', 'account', 40, '/settings'),
  ('acc_2fa', 'account', 50, '/settings'),
  ('acc_lost', 'account', 60, '/settings'),
  ('acc_name', 'account', 70, '/account'),
  ('acc_language', 'account', 80, NULL),
  ('acc_notices', 'account', 90, '/settings'),
  ('acc_limit', 'account', 100, '/account'),
  ('msg_where', 'messages', 10, '/account/messages'),
  ('msg_none', 'messages', 20, '/account/messages'),
  ('msg_refused', 'messages', 30, '/account/messages'),
  ('msg_block', 'messages', 40, '/account/messages'),
  ('msg_report', 'messages', 50, '/account/messages'),
  ('msg_replies', 'messages', 60, '/my-listings/settings'),
  ('msg_away', 'messages', 70, '/my-listings/settings'),
  ('safe_rules', 'safety', 10, NULL),
  ('safe_signs', 'safety', 20, NULL),
  ('safe_seller', 'safety', 30, NULL),
  ('safe_car', 'safety', 40, NULL),
  ('safe_home', 'safety', 50, NULL),
  ('safe_fake', 'safety', 60, '/contact'),
  ('safe_report_ad', 'safety', 70, '/'),
  ('safe_lost', 'safety', 80, '/contact'),
  ('shop_open', 'shops', 10, '/my-listings/settings'),
  ('shop_people', 'shops', 20, '/my-listings/shop'),
  ('shop_activity', 'shops', 30, '/my-listings/shop'),
  ('data_what', 'privacy', 10, '/privacy'),
  ('data_sell', 'privacy', 20, '/privacy'),
  ('data_copy', 'privacy', 30, '/contact?about=privacy'),
  ('data_terms', 'privacy', 40, '/account/legal'),
  ('else_place', 'other', 10, '/contact?about=place'),
  ('else_broken', 'other', 20, '/contact'),
  ('else_idea', 'other', 30, '/contact')
  ) w(key, topic, sort, step)
   WHERE NOT EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = w.key)
  ON CONFLICT (key) DO NOTHING RETURNING key)
INSERT INTO public.desk_answers (key, language, question, answer, button, is_on, approved_by)
SELECT w.key, w.language, w.question, w.answer, w.button, true, NULL FROM (VALUES
  ('post_how', 'en', 'How do I post an ad?', 'Press Post listing and follow the eight steps: category, photos, facts, title and description, price, place, contact, review. Your draft saves itself, so you can stop and come back.', 'Post an ad'),
  ('post_how', 'am', 'ማስታወቂያ እንዴት እለጥፋለሁ?', 'ማስታወቂያ ለመለጠፍ የሚለውን ይጫኑና ስምንቱን ደረጃዎች ይከተሉ፦ ምድብ፣ ፎቶ፣ ዝርዝር መረጃ፣ ርዕስና መግለጫ፣ ዋጋ፣ ቦታ፣ መገናኛ፣ ማረጋገጫ። ረቂቁ በራሱ ይቀመጣል፤ አቁመው በኋላ መቀጠል ይችላሉ።', 'ማስታወቂያ ይለጥፉ'),
  ('post_cost', 'en', 'Does it cost anything to post?', 'Regular ads are free. Each market lets you keep a number of them live at the same time. My listings shows how many you have left.', 'Open My listings'),
  ('post_cost', 'am', 'ማስታወቂያ መለጠፍ ያስከፍላል?', 'መደበኛ ማስታወቂያ ነጻ ነው። በእያንዳንዱ ገበያ በአንድ ጊዜ የተወሰነ ቁጥር ያላቸው ማስታወቂያዎች እንዲታዩ ማድረግ ይችላሉ። ምን ያህል እንደቀረዎት በእኔ ማስታወቂያዎች ላይ ይታያል።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_waiting', 'en', 'Why is my ad not live yet?', 'Every ad is checked before it goes live. This is usually quick; some ads need a person and take longer. We tell you as soon as it is done.', 'See my ad'),
  ('ad_waiting', 'am', 'ማስታወቂያዬ ለምን ገና አልታየም?', 'እያንዳንዱ ማስታወቂያ ከመታየቱ በፊት ይመረመራል። ብዙውን ጊዜ ፈጣን ነው፤ አንዳንዱ ግን ሰው ማየት ስላለበት ይዘገያል። እንዳለቀ እናሳውቅዎታለን።', 'ማስታወቂያዬን አሳይ'),
  ('ad_refused', 'en', 'My ad was refused. What now?', 'Open the ad: the reason and what to change are written there. Edit it and send it again. If you think we are wrong, you can appeal once.', 'Open My listings'),
  ('ad_refused', 'am', 'ማስታወቂያዬ ውድቅ ሆነ። ምን ላድርግ?', 'ማስታወቂያውን ይክፈቱ፤ ምክንያቱና መስተካከል ያለበት ተጽፏል። አስተካክለው እንደገና ይላኩ። ተሳስተናል ብለው ካሰቡ አንድ ጊዜ ይግባኝ ማለት ይችላሉ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_rules', 'en', 'What can''t I sell here?', 'Weapons, drugs, copies of brands, stolen goods and some other things are not allowed. The list gives each reason and what to do.', 'Why ads are refused'),
  ('ad_rules', 'am', 'እዚህ ምን መሸጥ አይፈቀድም?', 'የጦር መሣሪያ፣ አደንዛዥ ዕፅ፣ የታወቁ ምርቶች ቅጂ፣ የተሰረቀ ዕቃና ሌሎች አንዳንድ ነገሮች አይፈቀዱም። ዝርዝሩ እያንዳንዱን ምክንያትና ምን ማድረግ እንዳለብዎት ይገልጻል።', 'ማስታወቂያ ለምን ውድቅ ይሆናል'),
  ('ad_edit', 'en', 'How do I change an ad that is live?', 'Open it in My listings and press Edit. Buyers keep seeing the old version until your change is checked.', 'Open My listings'),
  ('ad_edit', 'am', 'እየታየ ያለን ማስታወቂያ እንዴት እቀይራለሁ?', 'በእኔ ማስታወቂያዎች ውስጥ ይክፈቱትና አርትዕ የሚለውን ይጫኑ። ለውጡ እስኪመረመር ድረስ ገዢዎች የቀድሞውን ያያሉ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_sold', 'en', 'I sold it. What do I do?', 'Open the ad in My listings and press Mark as sold. Buyers then stop writing about it.', 'Open My listings'),
  ('ad_sold', 'am', 'ተሽጧል። ምን ላድርግ?', 'ማስታወቂያውን በእኔ ማስታወቂያዎች ውስጥ ይክፈቱና እንደተሸጠ ምልክት አድርግ የሚለውን ይጫኑ። ከዚያ ገዢዎች ስለሱ መጻፍ ያቆማሉ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_delete', 'en', 'How do I delete an ad?', 'Open the ad in My listings and choose Delete.', 'Open My listings'),
  ('ad_delete', 'am', 'ማስታወቂያ እንዴት እሰርዛለሁ?', 'ማስታወቂያውን በእኔ ማስታወቂያዎች ውስጥ ይክፈቱና ሰርዝ የሚለውን ይምረጡ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_ended', 'en', 'My ad ended. Can I bring it back?', 'Yes. The ad''s page in My listings shows its end date. Press Renew to put it up again.', 'Open My listings'),
  ('ad_ended', 'am', 'የማስታወቂያዬ ጊዜ አበቃ። መመለስ እችላለሁ?', 'አዎ። የሚያበቃበት ቀን በእኔ ማስታወቂያዎች ውስጥ በማስታወቂያው ገጽ ላይ ይታያል። እንደገና እንዲታይ አድስ የሚለውን ይጫኑ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_find', 'en', 'I can''t find my ad on the site', 'Look at its state in My listings: only a live ad is shown to buyers. If it is live, check the place and the category you are browsing.', 'Open My listings'),
  ('ad_find', 'am', 'ማስታወቂያዬን በጣቢያው ላይ አላገኘሁትም', 'በእኔ ማስታወቂያዎች ውስጥ ሁኔታውን ይመልከቱ፤ ለገዢዎች የሚታየው የጸደቀ ማስታወቂያ ብቻ ነው። እየታየ ከሆነ የመረጡትን ቦታና ምድብ ያረጋግጡ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_photos', 'en', 'My photos won''t upload or were refused', 'Use clear photos of the item itself, without phone numbers or web addresses on them. If one fails, try it again on a better connection.', 'Open My listings'),
  ('ad_photos', 'am', 'ፎቶዎቼ አልጫን አሉ ወይም ውድቅ ሆኑ', 'የዕቃውን ግልጽ ፎቶ ይጠቀሙ፤ ስልክ ቁጥር ወይም የድር አድራሻ አይኑርበት። አንዱ ካልተጫነ በተሻለ ግንኙነት እንደገና ይሞክሩ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_phone', 'en', 'Why can''t I write my phone number in the ad?', 'Numbers in the text attract scammers. Choose how buyers reach you in the Contact step; signed-in buyers then press Show contact.', 'Post an ad'),
  ('ad_phone', 'am', 'ስልክ ቁጥሬን በማስታወቂያው ውስጥ ለምን መጻፍ አልችልም?', 'በጽሑፉ ውስጥ ያለ ቁጥር አጭበርባሪዎችን ይስባል። ገዢዎች እንዴት እንደሚያገኙዎት በመገናኛ ደረጃው ላይ ይምረጡ፤ የገቡ ገዢዎች ግንኙነት አሳይ የሚለውን ይጫናሉ።', 'ማስታወቂያ ይለጥፉ'),
  ('ad_tips', 'en', 'How do I sell faster?', 'Use bright photos from several sides, a clear title, an honest description and a fair price. Answer messages quickly: buyers see your usual reply time.', 'Open My listings'),
  ('ad_tips', 'am', 'በፍጥነት ለመሸጥ ምን ላድርግ?', 'ከተለያየ አቅጣጫ የተነሱ ብሩህ ፎቶዎች፣ ግልጽ ርዕስ፣ እውነተኛ መግለጫና ተገቢ ዋጋ ይጠቀሙ። ለመልእክት ቶሎ ይመልሱ፤ ብዙውን ጊዜ በምን ያህል ጊዜ እንደሚመልሱ ገዢዎች ያያሉ።', 'የእኔን ማስታወቂያዎች ይክፈቱ'),
  ('ad_category', 'en', 'No category fits my item', 'Choose the closest one. If something is really missing, write to us and say which.', 'Write to us'),
  ('ad_category', 'am', 'ለዕቃዬ የሚስማማ ምድብ የለም', 'በጣም የሚቀርበውን ይምረጡ። በእርግጥ የጎደለ ነገር ካለ ይጻፉልንና የትኛው እንደሆነ ይንገሩን።', 'ይጻፉልን'),
  ('buy_find', 'en', 'How do I find what I want?', 'Type it in the search box, or open a category. Then narrow the list with Filters and Sort.', 'Browse all listings'),
  ('buy_find', 'am', 'የምፈልገውን እንዴት አገኛለሁ?', 'በመፈለጊያው ሳጥን ውስጥ ይጻፉ ወይም ምድብ ይክፈቱ። ከዚያ በማጣሪያና በቅደም ተከተል ዝርዝሩን ያጥብቡ።', 'ሁሉንም ማስታወቂያዎች ይመልከቱ'),
  ('buy_place', 'en', 'How do I see ads from another place?', 'Press the place above the list and choose a country, a region or a city.', 'Browse all listings'),
  ('buy_place', 'am', 'የሌላ ቦታ ማስታወቂያዎችን እንዴት አያለሁ?', 'ከዝርዝሩ በላይ ያለውን ቦታ ይጫኑና አገር፣ ክልል ወይም ከተማ ይምረጡ።', 'ሁሉንም ማስታወቂያዎች ይመልከቱ'),
  ('buy_contact', 'en', 'How do I reach a seller?', 'Open the ad and send a message, ask a question, or press Show contact. You need to be signed in.', 'Browse all listings'),
  ('buy_contact', 'am', 'ሻጩን እንዴት አገኛለሁ?', 'ማስታወቂያውን ይክፈቱና መልእክት ይላኩ፣ ጥያቄ ይጠይቁ ወይም ግንኙነት አሳይ የሚለውን ይጫኑ። መግባት ያስፈልግዎታል።', 'ሁሉንም ማስታወቂያዎች ይመልከቱ'),
  ('buy_pay', 'en', 'Can I pay through ethio.com?', 'No. You pay the seller yourself, after you have seen the item. ethio.com never asks you for a payment to a seller.', 'How to stay safe'),
  ('buy_pay', 'am', 'በ ethio.com በኩል መክፈል እችላለሁ?', 'አይቻልም። ዕቃውን ካዩ በኋላ ለሻጩ በቀጥታ ይከፍላሉ። ethio.com ለሻጭ የሚሆን ክፍያ ፈጽሞ አይጠይቅዎትም።', 'ደህንነትዎን እንዴት ይጠብቃሉ'),
  ('buy_delivery', 'en', 'Does ethio.com deliver?', 'No. You and the seller agree on how you get the item. See it before you pay.', 'How to stay safe'),
  ('buy_delivery', 'am', 'ethio.com ዕቃ ያደርሳል?', 'አያደርስም። ዕቃውን እንዴት እንደሚቀበሉ ከሻጩ ጋር ይስማማሉ። ከመክፈልዎ በፊት ይመልከቱት።', 'ደህንነትዎን እንዴት ይጠብቃሉ'),
  ('buy_abroad', 'en', 'Can I buy for family while I live abroad?', 'Yes. Ask someone you trust to see the item and receive it. Pay only after that person has checked it.', 'How to stay safe'),
  ('buy_abroad', 'am', 'ውጭ አገር ሆኜ ለቤተሰቤ መግዛት እችላለሁ?', 'አዎ። ዕቃውን አይቶ እንዲቀበል የሚያምኑትን ሰው ይጠይቁ። ያ ሰው ካረጋገጠ በኋላ ብቻ ይክፈሉ።', 'ደህንነትዎን እንዴት ይጠብቃሉ'),
  ('buy_save', 'en', 'How do I keep an ad for later?', 'Press the heart on the ad. You find it again under Saved.', 'Open Saved'),
  ('buy_save', 'am', 'ማስታወቂያን ለኋላ እንዴት አስቀምጣለሁ?', 'በማስታወቂያው ላይ ያለውን ልብ ይጫኑ። በተቀመጡት ውስጥ እንደገና ያገኙታል።', 'የተቀመጡትን ይክፈቱ'),
  ('buy_gone', 'en', 'A saved ad is grey. Why?', 'It was sold or taken down. You can remove it from the list.', 'Open Saved'),
  ('buy_gone', 'am', 'ያስቀመጥኩት ማስታወቂያ ለምን ደበዘዘ?', 'ተሽጧል ወይም ተነስቷል። ከዝርዝሩ ማውጣት ይችላሉ።', 'የተቀመጡትን ይክፈቱ'),
  ('buy_problem', 'en', 'Something is wrong with what I bought', 'Talk to the seller first; the sale is between you two. If you think it was a scam, report the ad and the conversation to us, and tell the police.', 'Report a scam'),
  ('buy_problem', 'am', 'የገዛሁት ዕቃ ችግር አለበት', 'መጀመሪያ ከሻጩ ጋር ይነጋገሩ፤ ሽያጩ በሁለታችሁ መካከል ነው። ማጭበርበር ነው ብለው ካሰቡ ማስታወቂያውንና ውይይቱን ለእኛ ሪፖርት ያድርጉ፤ ለፖሊስም ይንገሩ።', 'ማጭበርበር ያሳውቁ'),
  ('acc_create', 'en', 'How do I open an account?', 'Press Sign in, then Create an account. Use your e-mail or continue with Google. Then open the link we send you.', 'Sign in'),
  ('acc_create', 'am', 'መለያ እንዴት እከፍታለሁ?', 'ይግቡ የሚለውን ከዚያም መለያ ፍጠር የሚለውን ይጫኑ። ኢሜይልዎን ይጠቀሙ ወይም በ Google ይቀጥሉ። ከዚያ የምንልክልዎትን አገናኝ ይክፈቱ።', 'ይግቡ'),
  ('acc_cant', 'en', 'I can''t sign in', 'Check the e-mail address, then choose Forgot password to set a new one. If you joined with Google, use Continue with Google.', 'Set a new password'),
  ('acc_cant', 'am', 'መግባት አልቻልኩም', 'የኢሜይል አድራሻውን ያረጋግጡ፤ ከዚያ አዲስ የይለፍ ቃል ለማስገባት የይለፍ ቃልዎን ረሱት? የሚለውን ይምረጡ። በ Google ከተመዘገቡ በ Google ይቀጥሉ።', 'አዲስ የይለፍ ቃል ያስገቡ'),
  ('acc_mail', 'en', 'The e-mail from ethio.com did not arrive', 'Wait a few minutes and look in your spam folder. Then ask for it again.', 'Sign in'),
  ('acc_mail', 'am', 'ከ ethio.com የተላከው ኢሜይል አልደረሰኝም', 'ጥቂት ደቂቃ ይጠብቁና የአይፈለጌ መልእክት ሳጥንዎን ይመልከቱ። ከዚያ እንደገና እንዲላክ ይጠይቁ።', 'ይግቡ'),
  ('acc_password', 'en', 'How do I change my password or e-mail?', 'Open My settings, Sign-in and security. We ask for your password or a code first.', 'Open My settings'),
  ('acc_password', 'am', 'የይለፍ ቃሌን ወይም ኢሜይሌን እንዴት እቀይራለሁ?', 'በእኔ ቅንብሮች ውስጥ መግቢያ እና ደህንነት የሚለውን ይክፈቱ። መጀመሪያ የይለፍ ቃልዎን ወይም ኮድ እንጠይቃለን።', 'የእኔን ቅንብሮች ይክፈቱ'),
  ('acc_2fa', 'en', 'How do I protect my account better?', 'Turn on the code from your phone in My settings. Use a long password that you use nowhere else.', 'Open My settings'),
  ('acc_2fa', 'am', 'መለያዬን ይበልጥ እንዴት እጠብቃለሁ?', 'በእኔ ቅንብሮች ውስጥ ከስልክዎ የሚገኘውን ኮድ ያብሩ። ሌላ ቦታ የማይጠቀሙበት ረጅም የይለፍ ቃል ይምረጡ።', 'የእኔን ቅንብሮች ይክፈቱ'),
  ('acc_lost', 'en', 'I lost my phone, or someone got into my account', 'Set a new password at once. Then open Sign-in and security and sign out the other devices.', 'Open My settings'),
  ('acc_lost', 'am', 'ስልኬ ጠፋ ወይም ሌላ ሰው ወደ መለያዬ ገባ', 'ወዲያውኑ አዲስ የይለፍ ቃል ያስገቡ። ከዚያ መግቢያ እና ደህንነት የሚለውን ይክፈቱና ሌሎቹን መሣሪያዎች ያስወጡ።', 'የእኔን ቅንብሮች ይክፈቱ'),
  ('acc_name', 'en', 'How do I change my name or how buyers reach me?', 'Open Account and press Edit profile. Your ads follow the change.', 'Open Account'),
  ('acc_name', 'am', 'ስሜን ወይም ገዢዎች የሚያገኙኝን መንገድ እንዴት እቀይራለሁ?', 'መለያውን ይክፈቱና መገለጫ አርትዕ የሚለውን ይጫኑ። ለውጡ በማስታወቂያዎችዎ ላይም ይታያል።', 'መለያውን ይክፈቱ'),
  ('acc_language', 'en', 'How do I change the language?', 'Press the language name at the top of any page.', NULL),
  ('acc_language', 'am', 'ቋንቋውን እንዴት እቀይራለሁ?', 'በማንኛውም ገጽ ላይ ከላይ ያለውን የቋንቋ ስም ይጫኑ።', NULL),
  ('acc_notices', 'en', 'I get too many notifications, or none', 'Choose what reaches you, and how, in My settings. Seller Centre has its own list.', 'Open My settings'),
  ('acc_notices', 'am', 'ማሳወቂያ በዝቶብኛል ወይም አይደርሰኝም', 'ምን እንደሚደርስዎትና እንዴት እንደሆነ በእኔ ቅንብሮች ውስጥ ይምረጡ። የሻጭ ማዕከል የራሱ ዝርዝር አለው።', 'የእኔን ቅንብሮች ይክፈቱ'),
  ('acc_limit', 'en', 'Why can''t I post or send messages?', 'Your account may have a limit. Your account standing gives the reason, the end date, and how to appeal.', 'See my standing'),
  ('acc_limit', 'am', 'ለምን መለጠፍ ወይም መልእክት መላክ አልችልም?', 'በመለያዎ ላይ ገደብ ሊኖር ይችላል። የመለያዎ ሁኔታ ምክንያቱን፣ የሚያበቃበትን ቀንና ይግባኝ እንዴት እንደሚሉ ይገልጻል።', 'የመለያዬን ሁኔታ አሳይ'),
  ('msg_where', 'en', 'Where are my messages?', 'Messages to sellers are in Account, Messages. Messages from buyers are in Seller Centre, Messages.', 'Open Messages'),
  ('msg_where', 'am', 'መልእክቶቼ የት ናቸው?', 'ለሻጮች የላኳቸው በመለያው ውስጥ በመልእክቶች ናቸው። ከገዢዎች የመጡት በሻጭ ማዕከል ውስጥ በመልእክቶች ናቸው።', 'መልእክቶችን ይክፈቱ'),
  ('msg_none', 'en', 'The seller does not answer', 'Give the seller a day. The ad shows how fast this seller usually answers. You can also press Show contact, or look at a similar ad.', 'Open Messages'),
  ('msg_none', 'am', 'ሻጩ አይመልስልኝም', 'አንድ ቀን ይጠብቁ። ሻጩ ብዙውን ጊዜ በምን ያህል ጊዜ እንደሚመልስ በማስታወቂያው ላይ ይታያል። ግንኙነት አሳይ የሚለውን መጫን ወይም ተመሳሳይ ማስታወቂያ ማየትም ይችላሉ።', 'መልእክቶችን ይክፈቱ'),
  ('msg_refused', 'en', 'My message was not sent', 'The line under the box says why. The usual reasons: the conversation has ended, one of you blocked the other, or there is a limit on your account.', 'Open Messages'),
  ('msg_refused', 'am', 'መልእክቴ አልተላከም', 'ከሳጥኑ በታች ያለው መስመር ምክንያቱን ይናገራል። የተለመዱት ምክንያቶች፦ ውይይቱ አብቅቷል፣ ከሁለታችሁ አንዱ ሌላውን አግዷል ወይም በመለያዎ ላይ ገደብ አለ።', 'መልእክቶችን ይክፈቱ'),
  ('msg_block', 'en', 'How do I stop someone from writing to me?', 'Open the conversation, press its options and choose Block. That person can''t write to you any more.', 'Open Messages'),
  ('msg_block', 'am', 'አንድ ሰው እንዳይጽፍልኝ እንዴት አደርጋለሁ?', 'ውይይቱን ይክፈቱ፣ አማራጮቹን ይጫኑና አግድ የሚለውን ይምረጡ። ከዚያ በኋላ ሰውዬው ሊጽፍልዎት አይችልም።', 'መልእክቶችን ይክፈቱ'),
  ('msg_report', 'en', 'How do I report a message?', 'Open the conversation, press its options and choose Report. Pick the message and the reason. We look at every report.', 'Open Messages'),
  ('msg_report', 'am', 'መልእክትን እንዴት ሪፖርት አደርጋለሁ?', 'ውይይቱን ይክፈቱ፣ አማራጮቹን ይጫኑና ሪፖርት አድርግ የሚለውን ይምረጡ። መልእክቱንና ምክንያቱን ይምረጡ። እያንዳንዱን እንመለከታለን።', 'መልእክቶችን ይክፈቱ'),
  ('msg_replies', 'en', 'I answer the same questions again and again', 'Save your usual answers as saved replies in Seller settings, and use them with one tap.', 'Open Seller settings'),
  ('msg_replies', 'am', 'ለአንድ ዓይነት ጥያቄ ደጋግሜ እመልሳለሁ', 'የተለመዱ መልሶችዎን በሻጭ ቅንብሮች ውስጥ ያስቀምጡና በአንድ ንክኪ ይጠቀሙባቸው።', 'የሻጭ ቅንብሮችን ይክፈቱ'),
  ('msg_away', 'en', 'I am travelling. What about my buyers?', 'Set Away mode in Seller settings. You can hide your ads, or keep them up with an answer for buyers.', 'Open Seller settings'),
  ('msg_away', 'am', 'ጉዞ ላይ ነኝ። ገዢዎቼስ?', 'በሻጭ ቅንብሮች ውስጥ የእረፍት ጊዜ የሚለውን ያስገቡ። ማስታወቂያዎችዎን መደበቅ ወይም ለገዢዎች መልስ ትተው እንዲታዩ ማድረግ ይችላሉ።', 'የሻጭ ቅንብሮችን ይክፈቱ'),
  ('safe_rules', 'en', 'How do I stay safe?', 'Meet in a public place and bring someone. See and test the item first. Pay only then. Never send money ahead, not even a deposit to hold it.', NULL),
  ('safe_rules', 'am', 'ደህንነቴን እንዴት እጠብቃለሁ?', 'ሰው በሚበዛበት ቦታ ይገናኙ፤ የሚያምኑትን ሰው ይዘው ይሂዱ። መጀመሪያ ዕቃውን አይተው ይሞክሩት። ከዚያ በኋላ ብቻ ይክፈሉ። ለማስያዝ እንኳ ቢሆን አስቀድመው ገንዘብ ፈጽሞ አይላኩ።', NULL),
  ('safe_signs', 'en', 'How do I recognise a scam?', 'A price far too low. Someone in a hurry. A request to pay first. A changing meeting place. A sad story just before you meet. If one of these happens, stop.', NULL),
  ('safe_signs', 'am', 'ማጭበርበርን እንዴት አውቃለሁ?', 'እጅግ ዝቅ ያለ ዋጋ። የሚቸኩል ሰው። አስቀድመው እንዲከፍሉ መጠየቅ። የመገናኛ ቦታ መቀያየር። ሊገናኙ ሲሉ የሚነገር አሳዛኝ ታሪክ። ከእነዚህ አንዱ ከታየ ያቁሙ።', NULL),
  ('safe_seller', 'en', 'I am selling. How do I avoid being cheated?', 'Meet in public. Check the money, or see it in your own account, before you hand over the item. A message or a picture of a payment is no proof.', NULL),
  ('safe_seller', 'am', 'ሻጭ ነኝ። እንዳልታለል ምን ላድርግ?', 'ሰው በሚበዛበት ቦታ ይገናኙ። ዕቃውን ከማስረከብዎ በፊት ገንዘቡን ይቁጠሩ ወይም በራስዎ ሒሳብ ውስጥ መግባቱን ያረጋግጡ። የክፍያ መልእክት ወይም ፎቶ ማረጋገጫ አይደለም።', NULL),
  ('safe_car', 'en', 'Buying or selling a car', 'Meet by day, with someone you trust. Check the papers and the owner''s name. Have a mechanic look at it. Pay when the papers are signed.', NULL),
  ('safe_car', 'am', 'መኪና መግዛት ወይም መሸጥ', 'በቀን ከሚያምኑት ሰው ጋር ሆነው ይገናኙ። ሰነዶቹንና የባለቤቱን ስም ያረጋግጡ። መካኒክ እንዲያየው ያድርጉ። ሰነዶቹ ሲፈረሙ ይክፈሉ።', NULL),
  ('safe_home', 'en', 'Renting or buying a home', 'Visit it before you pay anything. Ask to see proof that the person may rent or sell it. Never pay a deposit for a place you have not seen.', NULL),
  ('safe_home', 'am', 'ቤት መከራየት ወይም መግዛት', 'ማንኛውንም ክፍያ ከመፈጸምዎ በፊት ቤቱን ይጎብኙ። ሰውዬው ማከራየት ወይም መሸጥ እንደሚችል ማስረጃ ይጠይቁ። ላላዩት ቤት ቀብድ ፈጽሞ አይክፈሉ።', NULL),
  ('safe_fake', 'en', 'Someone says they are from ethio.com', 'We never ask for your password, a sign-in code or a payment in a message. Do not answer. Report it.', 'Write to us'),
  ('safe_fake', 'am', 'አንድ ሰው ከ ethio.com ነኝ ይላል', 'የይለፍ ቃልዎን፣ የመግቢያ ኮድ ወይም ክፍያ በመልእክት ፈጽሞ አንጠይቅም። አይመልሱ። ያሳውቁን።', 'ይጻፉልን'),
  ('safe_report_ad', 'en', 'How do I report an ad?', 'Open the ad and press Report this ad. Choose the reason. We look at every report.', 'Browse all listings'),
  ('safe_report_ad', 'am', 'ማስታወቂያን እንዴት ሪፖርት አደርጋለሁ?', 'ማስታወቂያውን ይክፈቱና ማስታወቂያውን ሪፖርት አድርግ የሚለውን ይጫኑ። ምክንያቱን ይምረጡ። እያንዳንዱን እንመለከታለን።', 'ሁሉንም ማስታወቂያዎች ይመልከቱ'),
  ('safe_lost', 'en', 'I lost money to a scam', 'Tell your bank or payment service at once, then the police. Report the ad and the conversation to us, and keep the messages.', 'Write to us'),
  ('safe_lost', 'am', 'በማጭበርበር ገንዘብ አጣሁ', 'ወዲያውኑ ለባንክዎ ወይም ለክፍያ አገልግሎቱ፣ ከዚያም ለፖሊስ ይንገሩ። ማስታወቂያውንና ውይይቱን ለእኛ ሪፖርት ያድርጉ፤ መልእክቶቹን አይሰርዙ።', 'ይጻፉልን'),
  ('shop_open', 'en', 'How do I open a shop?', 'When shops are open in your market, Seller Centre offers to open one under your seller name.', 'Open Seller settings'),
  ('shop_open', 'am', 'ሱቅ እንዴት እከፍታለሁ?', 'በገበያዎ ሱቅ ሲጀመር፣ የሻጭ ማዕከል በሻጭ ስምዎ ሱቅ እንዲከፍቱ ያቀርብልዎታል።', 'የሻጭ ቅንብሮችን ይክፈቱ'),
  ('shop_people', 'en', 'Can others answer buyers for my shop?', 'Yes. Ask each person for their one-use code and add them. You choose what each may do, and you can remove them.', 'Open my shop'),
  ('shop_people', 'am', 'ሌሎች ሰዎች ለሱቄ ገዢዎች መመለስ ይችላሉ?', 'አዎ። ከእያንዳንዱ ሰው የአንድ ጊዜ ኮዱን ተቀብለው ይጨምሩት። እያንዳንዱ ምን ማድረግ እንደሚችል ይመርጣሉ፤ ማስወጣትም ይችላሉ።', 'ሱቄን ይክፈቱ'),
  ('shop_activity', 'en', 'How do I see who did what?', 'The owner sees the shop''s activity on the shop page.', 'Open my shop'),
  ('shop_activity', 'am', 'ማን ምን እንዳደረገ እንዴት አያለሁ?', 'ባለቤቱ የሱቁን እንቅስቃሴ በሱቁ ገጽ ላይ ያያል።', 'ሱቄን ይክፈቱ'),
  ('data_what', 'en', 'What do you know about me, and who sees it?', 'The Privacy Policy lists what we keep and why. Buyers see your seller name and the contact ways you choose.', 'Read the Privacy Policy'),
  ('data_what', 'am', 'ስለ እኔ ምን ታውቃላችሁ? ማንስ ያየዋል?', 'ምን እንደምናስቀምጥና ለምን እንደሆነ የግላዊነት ፖሊሲው ይገልጻል። ገዢዎች የሻጭ ስምዎንና የመረጧቸውን የመገናኛ መንገዶች ያያሉ።', 'የግላዊነት ፖሊሲውን ያንብቡ'),
  ('data_sell', 'en', 'Do you sell my data?', 'The Privacy Policy says exactly who receives data and for what.', 'Read the Privacy Policy'),
  ('data_sell', 'am', 'መረጃዬን ትሸጣላችሁ?', 'መረጃ ማን እንደሚደርሰውና ለምን እንደሆነ የግላዊነት ፖሊሲው በትክክል ይገልጻል።', 'የግላዊነት ፖሊሲውን ያንብቡ'),
  ('data_copy', 'en', 'I want a copy of my data, or my account deleted', 'Write to us under My personal data. We answer in My requests.', 'Write to us'),
  ('data_copy', 'am', 'የመረጃዬን ቅጂ ወይም የመለያዬን መሰረዝ እፈልጋለሁ', 'የግል መረጃዬ በሚለው ሥር ይጻፉልን። በጥያቄዎቼ ውስጥ እንመልሳለን።', 'ይጻፉልን'),
  ('data_terms', 'en', 'Where are the rules I agreed to?', 'Account, Legal shows each document and the day you agreed.', 'Open Legal'),
  ('data_terms', 'am', 'የተስማማሁባቸው ደንቦች የት ናቸው?', 'በመለያው ውስጥ ሕጋዊ የሚለው እያንዳንዱን ሰነድና የተስማሙበትን ቀን ያሳያል።', 'ሕጋዊ ሰነዶችን ይክፈቱ'),
  ('else_place', 'en', 'My town or area is missing', 'Write to us with the country and the name of the place.', 'Write to us'),
  ('else_place', 'am', 'ከተማዬ ወይም አካባቢዬ የለም', 'የአገሩንና የቦታውን ስም ይጻፉልን።', 'ይጻፉልን'),
  ('else_broken', 'en', 'A page does not work', 'Load it again. If it still fails, write to us: which page, and what you pressed.', 'Write to us'),
  ('else_broken', 'am', 'አንድ ገጽ አይሠራም', 'ገጹን እንደገና ይክፈቱ። አሁንም ካልሠራ የትኛው ገጽ እንደሆነና ምን እንደተጫኑ ይጻፉልን።', 'ይጻፉልን'),
  ('else_idea', 'en', 'I have an idea or a complaint', 'We read every one. Write to us.', 'Write to us'),
  ('else_idea', 'am', 'ሐሳብ ወይም ቅሬታ አለኝ', 'እያንዳንዱን እናነባለን። ይጻፉልን።', 'ይጻፉልን')
) w(key, language, question, answer, button) JOIN fresh f ON f.key = w.key JOIN public.languages l ON l.code = w.language
ON CONFLICT (key, language) DO NOTHING;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.admin_desk_answers() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_answers() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.admin_desk_answer_delete(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_desk_answer_delete(text) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-11
-- (a) the content's counts; (b) the page's order, a market's own answer seen there alone, a text missing in a language, a topic off; (c) a step
-- that leaves the site; (d) the doors' own refusals and who may call them
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_o      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_topic  text;
  v_key    text;
  v_base   text := public.language_code('base');
BEGIN
  -- (a) what this file wrote or found standing: every key of the content, each with its place
  v_got := (SELECT count(*) FROM public.help_topics t WHERE t.key IN ('selling', 'buying', 'account', 'messages', 'safety', 'shops', 'privacy', 'other'));
  v_got := v_got || ' ' || (SELECT count(DISTINCT a.key) FROM public.desk_answers a WHERE a.key IN ('post_how', 'post_cost', 'ad_waiting', 'ad_refused', 'ad_rules', 'ad_edit', 'ad_sold', 'ad_delete', 'ad_ended', 'ad_find', 'ad_photos', 'ad_phone', 'ad_tips', 'ad_category', 'buy_find', 'buy_place', 'buy_contact', 'buy_pay', 'buy_delivery', 'buy_abroad', 'buy_save', 'buy_gone', 'buy_problem', 'acc_create', 'acc_cant', 'acc_mail', 'acc_password', 'acc_2fa', 'acc_lost', 'acc_name', 'acc_language', 'acc_notices', 'acc_limit', 'msg_where', 'msg_none', 'msg_refused', 'msg_block', 'msg_report', 'msg_replies', 'msg_away', 'safe_rules', 'safe_signs', 'safe_seller', 'safe_car', 'safe_home', 'safe_fake', 'safe_report_ad', 'safe_lost', 'shop_open', 'shop_people', 'shop_activity', 'data_what', 'data_sell', 'data_copy', 'data_terms', 'else_place', 'else_broken', 'else_idea'));
  v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_answers a WHERE a.key IN ('post_how', 'post_cost', 'ad_waiting', 'ad_refused', 'ad_rules', 'ad_edit', 'ad_sold', 'ad_delete', 'ad_ended', 'ad_find', 'ad_photos', 'ad_phone', 'ad_tips', 'ad_category', 'buy_find', 'buy_place', 'buy_contact', 'buy_pay', 'buy_delivery', 'buy_abroad', 'buy_save', 'buy_gone', 'buy_problem', 'acc_create', 'acc_cant', 'acc_mail', 'acc_password', 'acc_2fa', 'acc_lost', 'acc_name', 'acc_language', 'acc_notices', 'acc_limit', 'msg_where', 'msg_none', 'msg_refused', 'msg_block', 'msg_report', 'msg_replies', 'msg_away', 'safe_rules', 'safe_signs', 'safe_seller', 'safe_car', 'safe_home', 'safe_fake', 'safe_report_ad', 'safe_lost', 'shop_open', 'shop_people', 'shop_activity', 'data_what', 'data_sell', 'data_copy', 'data_terms', 'else_place', 'else_broken', 'else_idea') AND NOT EXISTS (SELECT 1 FROM public.languages l WHERE l.code = a.language));
  v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_answer_places p JOIN public.help_topics t ON t.key = p.topic WHERE p.key IN ('post_how', 'post_cost', 'ad_waiting', 'ad_refused', 'ad_rules', 'ad_edit', 'ad_sold', 'ad_delete', 'ad_ended', 'ad_find', 'ad_photos', 'ad_phone', 'ad_tips', 'ad_category', 'buy_find', 'buy_place', 'buy_contact', 'buy_pay', 'buy_delivery', 'buy_abroad', 'buy_save', 'buy_gone', 'buy_problem', 'acc_create', 'acc_cant', 'acc_mail', 'acc_password', 'acc_2fa', 'acc_lost', 'acc_name', 'acc_language', 'acc_notices', 'acc_limit', 'msg_where', 'msg_none', 'msg_refused', 'msg_block', 'msg_report', 'msg_replies', 'msg_away', 'safe_rules', 'safe_signs', 'safe_seller', 'safe_car', 'safe_home', 'safe_fake', 'safe_report_ad', 'safe_lost', 'shop_open', 'shop_people', 'shop_activity', 'data_what', 'data_sell', 'data_copy', 'data_terms', 'else_place', 'else_broken', 'else_idea'));
  -- each answer in each language of the content
  SELECT v_got || ' ' || count(*) INTO v_got FROM public.desk_answers a WHERE (a.key, a.language) IN (('post_how', 'en'), ('post_how', 'am'), ('post_cost', 'en'), ('post_cost', 'am'), ('ad_waiting', 'en'), ('ad_waiting', 'am'), ('ad_refused', 'en'), ('ad_refused', 'am'), ('ad_rules', 'en'), ('ad_rules', 'am'), ('ad_edit', 'en'), ('ad_edit', 'am'), ('ad_sold', 'en'), ('ad_sold', 'am'), ('ad_delete', 'en'), ('ad_delete', 'am'), ('ad_ended', 'en'), ('ad_ended', 'am'), ('ad_find', 'en'), ('ad_find', 'am'), ('ad_photos', 'en'), ('ad_photos', 'am'), ('ad_phone', 'en'), ('ad_phone', 'am'), ('ad_tips', 'en'), ('ad_tips', 'am'), ('ad_category', 'en'), ('ad_category', 'am'), ('buy_find', 'en'), ('buy_find', 'am'), ('buy_place', 'en'), ('buy_place', 'am'), ('buy_contact', 'en'), ('buy_contact', 'am'), ('buy_pay', 'en'), ('buy_pay', 'am'), ('buy_delivery', 'en'), ('buy_delivery', 'am'), ('buy_abroad', 'en'), ('buy_abroad', 'am'), ('buy_save', 'en'), ('buy_save', 'am'), ('buy_gone', 'en'), ('buy_gone', 'am'), ('buy_problem', 'en'), ('buy_problem', 'am'), ('acc_create', 'en'), ('acc_create', 'am'), ('acc_cant', 'en'), ('acc_cant', 'am'), ('acc_mail', 'en'), ('acc_mail', 'am'), ('acc_password', 'en'), ('acc_password', 'am'), ('acc_2fa', 'en'), ('acc_2fa', 'am'), ('acc_lost', 'en'), ('acc_lost', 'am'), ('acc_name', 'en'), ('acc_name', 'am'), ('acc_language', 'en'), ('acc_language', 'am'), ('acc_notices', 'en'), ('acc_notices', 'am'), ('acc_limit', 'en'), ('acc_limit', 'am'), ('msg_where', 'en'), ('msg_where', 'am'), ('msg_none', 'en'), ('msg_none', 'am'), ('msg_refused', 'en'), ('msg_refused', 'am'), ('msg_block', 'en'), ('msg_block', 'am'), ('msg_report', 'en'), ('msg_report', 'am'), ('msg_replies', 'en'), ('msg_replies', 'am'), ('msg_away', 'en'), ('msg_away', 'am'), ('safe_rules', 'en'), ('safe_rules', 'am'), ('safe_signs', 'en'), ('safe_signs', 'am'), ('safe_seller', 'en'), ('safe_seller', 'am'), ('safe_car', 'en'), ('safe_car', 'am'), ('safe_home', 'en'), ('safe_home', 'am'), ('safe_fake', 'en'), ('safe_fake', 'am'), ('safe_report_ad', 'en'), ('safe_report_ad', 'am'), ('safe_lost', 'en'), ('safe_lost', 'am'), ('shop_open', 'en'), ('shop_open', 'am'), ('shop_people', 'en'), ('shop_people', 'am'), ('shop_activity', 'en'), ('shop_activity', 'am'), ('data_what', 'en'), ('data_what', 'am'), ('data_sell', 'en'), ('data_sell', 'am'), ('data_copy', 'en'), ('data_copy', 'am'), ('data_terms', 'en'), ('data_terms', 'am'), ('else_place', 'en'), ('else_place', 'am'), ('else_broken', 'en'), ('else_broken', 'am'), ('else_idea', 'en'), ('else_idea', 'am'));
  IF v_got IS DISTINCT FROM '8 58 0 58 116' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof (a): the content answered %', v_got; END IF;
  BEGIN
    v_tag := 'e2e-mig-s3x3f11-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_o, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_o, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_o, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_o, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_o, v_b]) u, unnest(ARRAY['staff_config']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_o, v_o, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_o, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-ans', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-ans' AND (r.name, p.action) IN (('support', 'answers'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_o, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-ans';
    v_topic := 'e2e_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr');
    v_key := v_topic || '_a';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := (public.admin_help_topic_set(v_topic, jsonb_build_object(v_base, 'e2e topic'), 'help', 10000, ARRAY[]::text[], true) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_help_topic_set(v_topic, jsonb_build_object(v_base, 'e2e topic'), 'help', 10000, ARRAY[]::text[], true) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_set(v_key, v_base, 'e2e first?', 'e2e one', true) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_answer_set(v_topic || '_b', v_base, 'e2e second?', 'e2e two', true) ->> 'ok');
    v_got := v_got || ' ' || jsonb_array_length((SELECT e -> 'answers' FROM jsonb_array_elements(public.help_page(v_base, v_code)) e WHERE e ->> 'key' = v_topic));
    v_got := v_got || ' ' || (public.admin_desk_answer_place(v_key, v_topic, 20, '/settings', jsonb_build_object(v_base, 'Open'), ARRAY[]::text[]) ->> 'ok');
    v_got := v_got || ' ' || (public.admin_desk_answer_place(v_topic || '_b', v_topic, 10, NULL, '{}'::jsonb, ARRAY[v_code::text]) ->> 'ok');
    IF v_got IS DISTINCT FROM 'true nothingChanged true true 0 true true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof (b): the doors answered %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (SELECT string_agg(right(a ->> 'key', 1) || ':' || coalesce(a ->> 'step', '-') || ':' || coalesce(a ->> 'button', '-'), ',' ORDER BY n)
                FROM jsonb_array_elements(public.help_page('xx', v_code)) e, jsonb_array_elements(e -> 'answers') WITH ORDINALITY x(a, n) WHERE e ->> 'key' = v_topic AND a ->> 'language' = v_base);
    v_got := v_got || ' ' || (SELECT string_agg(right(a ->> 'key', 1), ',') FROM jsonb_array_elements(public.help_page('xx', NULL)) e, jsonb_array_elements(e -> 'answers') a WHERE e ->> 'key' = v_topic);
    v_got := v_got || ' ' || (public.help_page(v_base, v_code) #>> ARRAY['-1', 'key'] = v_topic)::text;
    UPDATE public.help_topics SET is_on = false WHERE key = v_topic;
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.help_page(v_base, v_code)) e WHERE e ->> 'key' = v_topic);
    IF v_got IS DISTINCT FROM 'b:-:-,a:/settings:Open a true 0' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof (b): the page answered %', v_got; END IF;
    -- (c)
    v_got := (SELECT string_agg(public.help_step_ok(s)::text, ',' ORDER BY n) FROM unnest(ARRAY['/a', '/', '/contact?about=place', '//a.example', '/a//b', 'https://a.example', 'a', '/\a.example', '/a b', 'javascript:1', '']) WITH ORDINALITY u(s, n));
    IF v_got IS DISTINCT FROM 'true,true,true,false,false,false,false,false,false,false,false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof (c): the steps answered %', v_got; END IF;
    -- (d)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_o::text)::text, true);
    v_got := (public.admin_desk_answer_place(v_key, v_topic, 20, '//a.example', jsonb_build_object(v_base, 'Open'), ARRAY[]::text[]) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_place(v_key, v_topic, 20, '/settings', '{}'::jsonb, ARRAY[]::text[]) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_place(v_key, v_topic, 20, NULL, '{}'::jsonb, ARRAY['QQ']) ->> 'message');
    v_got := v_got || ' ' || (public.admin_desk_answer_place(v_key || 'x', v_topic, 20, NULL, '{}'::jsonb, ARRAY[]::text[]) ->> 'message');
    v_got := v_got || ' ' || (public.admin_help_topic_set(v_topic, '{"qq": "e2e"}'::jsonb, 'help', 1, ARRAY[]::text[], true) ->> 'message');
    v_got := v_got || ' ' || (SELECT (r ->> 'topic' = v_topic AND r ->> 'button' = 'Open')::text FROM jsonb_array_elements(public.admin_desk_answers()) r WHERE r ->> 'key' = v_key);
    v_got := v_got || ' ' || (public.admin_desk_answer_delete(v_key) ->> 'ok');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.desk_answer_places p WHERE p.key = v_key);
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (public.admin_help_topic_set(v_topic, jsonb_build_object(v_base, 'e2e'), 'help', 1, ARRAY[]::text[], true) ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF v_got IS DISTINCT FROM 'badValue:step badValue:buttons badValue:countries unknownKey badValue:names true true 0 permissionDenied' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof (d): the doors answered %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-11-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-11-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f11-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.help_topics t WHERE t.key LIKE 'e2e_%') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 11 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-11
INSERT INTO public.migration_marks (version) VALUES ('20261227131000') ON CONFLICT DO NOTHING;
