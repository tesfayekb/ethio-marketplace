-- Cursor stage 2, pull request B, part 2 (second half, fifth task), file 1 of 5 — THE SETS AND THE RUNS OF A LANGUAGE'S TEST AS DATA, THE TWO TEST
-- FEATURES OF THE AI, AND THE ONE READ OF A LANGUAGE PROVEN BY ITS RECORDED RUN (brief docs/governance/briefs/cursor-stage2-b7.md, Part A; design
-- docs/governance/briefs/cursor-stage2-b7-design.md, section 3).
--   1. screening_test_material_ok(jsonb) — IMMUTABLE: true for the one shape a test item's material may take (the claim's own `judge` part, the shape
--      the claim's parser reads, src/server/screening/claim-shape.ts parseJudge). The table's CHECK on `material` is this function.
--   2. five tables, born closed (no grant to a visitor or a signed-in user, the service role alone, row security with four deny policies, the
--      timestamp trigger, every foreign key to a market or a language ON DELETE CASCADE): screening_test_sets (the sets of items of one language,
--      market and kind, one draft and one active at most), screening_test_items (one item of a set: its material and the answer it must get),
--      screening_test_photos (a doubted photo's bytes: a test photo lives here and never in storage), screening_test_runs (one run of a set, one
--      running at most) and screening_test_run_items (the run's queue, one row for each item).
--   3. the AI's feature list takes screening_test_first and screening_test_second, the twins of the two judges' features, seeded as their twins
--      were (unit call, 500 and 5000 microdollars, a day budget of 100 and 400 cents, no monthly budget) and SWITCHED OFF for staff. No statement
--      of this file reads an ai_features row.
--   4. screening_language_proven(text, text, text): the one read of a proven language — true exactly when the newest closed run of kind test of
--      that language and market passed under the very rules version asked about. The one-argument stand-in (false for every language) stays until
--      file 2, whose record door stops calling it.
--   No pass mark, forcing word, test item or expected answer is in this file: the proofs plant their own harmless scratch items.
-- K4: the proof's scratch codes (XZ, XY, a scratch language) are the proof's own, recorded here. Chained after cursor-stage2-b6 (the mark
-- 20261209190500). Its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209190500') THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1: the mark 20261209190500 (cursor-stage2-b6, file 6) must be applied first';
  END IF;
  IF to_regclass('public.screening_test_sets') IS NOT NULL OR to_regclass('public.screening_test_items') IS NOT NULL
     OR to_regclass('public.screening_test_photos') IS NOT NULL OR to_regclass('public.screening_test_runs') IS NOT NULL
     OR to_regclass('public.screening_test_run_items') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1: a table of the test already exists';
  END IF;
  IF to_regprocedure('public.screening_test_material_ok(jsonb)') IS NOT NULL OR to_regprocedure('public.screening_language_proven(text,text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1: a function of this file already exists';
  END IF;
  IF to_regclass('public.languages') IS NULL OR to_regclass('public.markets') IS NULL OR to_regclass('public.screening_jobs') IS NULL
     OR to_regprocedure('public.update_updated_at_column()') IS NULL OR to_regprocedure('public.market_row_check()') IS NULL
     OR to_regprocedure('public.screening_language_proven(text)') IS NULL OR to_regprocedure('public.screening_rules_version(text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1: the languages, the markets, the queue, the two trigger functions, the stand-in and the rules version must exist';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint c WHERE c.conname = 'ai_features_feature_check' AND c.conrelid = 'public.ai_features'::regclass) THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1: the feature check of the AI''s list must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the shape of a test item's material
CREATE FUNCTION public.screening_test_material_ok(p_material jsonb)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $function$
DECLARE
  v_judge  jsonb;
  v_entry  jsonb;
  v_text   text;
  v_prev   integer := 0;
  v_order  integer;
  v_count  integer;
BEGIN
  IF p_material IS NULL OR jsonb_typeof(p_material) IS DISTINCT FROM 'object' THEN RETURN false; END IF;
  IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(p_material) k) IS DISTINCT FROM ARRAY['judge'] THEN RETURN false; END IF;
  v_judge := p_material -> 'judge';
  IF jsonb_typeof(v_judge) IS DISTINCT FROM 'object' THEN RETURN false; END IF;
  IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_judge) k)
     IS DISTINCT FROM ARRAY['answers', 'category', 'description', 'photos', 'place', 'price', 'title'] THEN
    RETURN false;
  END IF;
  -- the category path: one to eight texts
  IF jsonb_typeof(v_judge -> 'category') IS DISTINCT FROM 'array' THEN RETURN false; END IF;
  v_count := jsonb_array_length(v_judge -> 'category');
  IF v_count NOT BETWEEN 1 AND 8 THEN RETURN false; END IF;
  FOR v_entry IN SELECT e FROM jsonb_array_elements(v_judge -> 'category') e LOOP
    IF jsonb_typeof(v_entry) IS DISTINCT FROM 'string' OR char_length(v_entry #>> '{}') NOT BETWEEN 1 AND 100 THEN RETURN false; END IF;
  END LOOP;
  -- the answers: an object of at most sixty entries (the claim's material holds the ad's attributes as an object, and the parser reads an object)
  IF jsonb_typeof(v_judge -> 'answers') IS DISTINCT FROM 'object' THEN RETURN false; END IF;
  IF (SELECT count(*) FROM jsonb_object_keys(v_judge -> 'answers')) > 60 THEN RETURN false; END IF;
  FOR v_text, v_entry IN SELECT a.key, a.value FROM jsonb_each(v_judge -> 'answers') a LOOP
    IF char_length(v_text) NOT BETWEEN 1 AND 60 THEN RETURN false; END IF;
    IF jsonb_typeof(v_entry) NOT IN ('string', 'number', 'boolean', 'array') THEN RETURN false; END IF;
    IF jsonb_typeof(v_entry) = 'string' AND char_length(v_entry #>> '{}') > 1000 THEN RETURN false; END IF;
    IF jsonb_typeof(v_entry) = 'array' THEN
      IF jsonb_array_length(v_entry) > 20
         OR EXISTS (SELECT 1 FROM jsonb_array_elements(v_entry) x
                     WHERE jsonb_typeof(x) NOT IN ('string', 'number') OR (jsonb_typeof(x) = 'string' AND char_length(x #>> '{}') > 200)) THEN
        RETURN false;
      END IF;
    END IF;
  END LOOP;
  -- the title and the description
  IF jsonb_typeof(v_judge -> 'title') IS DISTINCT FROM 'string' OR char_length(v_judge ->> 'title') NOT BETWEEN 1 AND 200 THEN RETURN false; END IF;
  IF jsonb_typeof(v_judge -> 'description') IS DISTINCT FROM 'string' OR char_length(v_judge ->> 'description') > 5000 THEN RETURN false; END IF;
  -- the price: the six keys of the material, each a text (the amount may be a number; the period, the unit and its text may be null)
  IF jsonb_typeof(v_judge -> 'price') IS DISTINCT FROM 'object'
     OR (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_judge -> 'price') k)
        IS DISTINCT FROM ARRAY['amount', 'currency', 'mode', 'period', 'unit', 'unit_text'] THEN
    RETURN false;
  END IF;
  FOR v_text, v_entry IN SELECT p.key, p.value FROM jsonb_each(v_judge -> 'price') p LOOP
    IF NOT (jsonb_typeof(v_entry) = 'string' AND char_length(v_entry #>> '{}') <= 100
            OR (v_text = 'amount' AND jsonb_typeof(v_entry) = 'number')
            OR (v_text IN ('amount', 'period', 'unit', 'unit_text') AND jsonb_typeof(v_entry) = 'null')) THEN
      RETURN false;
    END IF;
  END LOOP;
  -- the place: null, or a name and a two-letter market
  IF jsonb_typeof(v_judge -> 'place') = 'object' THEN
    IF (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_judge -> 'place') k) IS DISTINCT FROM ARRAY['country', 'name']
       OR jsonb_typeof(v_judge -> 'place' -> 'name') IS DISTINCT FROM 'string' OR char_length(v_judge -> 'place' ->> 'name') NOT BETWEEN 1 AND 200
       OR jsonb_typeof(v_judge -> 'place' -> 'country') IS DISTINCT FROM 'string' OR NOT public.is_country_code(v_judge -> 'place' ->> 'country') THEN
      RETURN false;
    END IF;
  ELSIF jsonb_typeof(v_judge -> 'place') IS DISTINCT FROM 'null' THEN
    RETURN false;
  END IF;
  -- the photos: at most twelve, in display order (strictly rising), each the check word or null, its order, whether it is doubted, and its card
  IF jsonb_typeof(v_judge -> 'photos') IS DISTINCT FROM 'array' OR jsonb_array_length(v_judge -> 'photos') > 12 THEN RETURN false; END IF;
  FOR v_entry IN SELECT e FROM jsonb_array_elements(v_judge -> 'photos') e LOOP
    IF jsonb_typeof(v_entry) IS DISTINCT FROM 'object' THEN RETURN false; END IF;
    IF EXISTS (SELECT 1 FROM jsonb_object_keys(v_entry) k WHERE k NOT IN ('check', 'order', 'doubted', 'card'))
       OR NOT (v_entry ?& ARRAY['order', 'doubted']) THEN
      RETURN false;
    END IF;
    IF jsonb_typeof(v_entry -> 'order') IS DISTINCT FROM 'number' OR (v_entry ->> 'order') !~ '^[0-9]+$' THEN RETURN false; END IF;
    v_order := (v_entry ->> 'order')::integer;
    IF v_order NOT BETWEEN 1 AND 12 OR v_order <= v_prev THEN RETURN false; END IF;
    v_prev := v_order;
    IF jsonb_typeof(v_entry -> 'doubted') IS DISTINCT FROM 'boolean' THEN RETURN false; END IF;
    IF v_entry ? 'check' AND NOT (jsonb_typeof(v_entry -> 'check') = 'null'
                                  OR (jsonb_typeof(v_entry -> 'check') = 'string' AND char_length(v_entry ->> 'check') BETWEEN 1 AND 40)) THEN
      RETURN false;
    END IF;
    IF v_entry ? 'card' AND jsonb_typeof(v_entry -> 'card') IS DISTINCT FROM 'null' THEN
      IF jsonb_typeof(v_entry -> 'card') IS DISTINCT FROM 'object'
         OR (SELECT array_agg(k ORDER BY k COLLATE "C") FROM jsonb_object_keys(v_entry -> 'card') k) IS DISTINCT FROM ARRAY['key', 'partition']
         OR jsonb_typeof(v_entry -> 'card' -> 'partition') IS DISTINCT FROM 'string' OR char_length(v_entry -> 'card' ->> 'partition') NOT BETWEEN 1 AND 100
         OR jsonb_typeof(v_entry -> 'card' -> 'key') IS DISTINCT FROM 'string' OR char_length(v_entry -> 'card' ->> 'key') NOT BETWEEN 1 AND 300 THEN
        RETURN false;
      END IF;
    END IF;
  END LOOP;
  RETURN true;
END
$function$;
COMMENT ON FUNCTION public.screening_test_material_ok(jsonb) IS
  'Cursor stage 2 B7: true for the one shape a test item''s material may take — an object with the one key judge, whose value holds the claim''s own judge part (category, answers, title, description, price, place, photos), no other key anywhere, the photos in display order. The CHECK of screening_test_items.material. Service role only.';
REVOKE ALL ON FUNCTION public.screening_test_material_ok(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_test_material_ok(jsonb) TO service_role;

-- ------------------------------------------------------------ 2. screening_test_sets
CREATE TABLE public.screening_test_sets (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lang_code        text NOT NULL REFERENCES public.languages (code) ON DELETE CASCADE,
  country_code     character(2) NOT NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  kind             text NOT NULL,
  state            text NOT NULL DEFAULT 'draft',
  items            integer NOT NULL DEFAULT 0,
  created_by       uuid NOT NULL,
  sealed_at        timestamptz NULL,
  retired_at       timestamptz NULL,
  run_requested_at timestamptz NULL,
  run_requested_by uuid NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_test_sets_kind_check CHECK (kind IN ('test', 'attack')),
  CONSTRAINT screening_test_sets_state_check CHECK (state IN ('draft', 'active', 'retired')),
  CONSTRAINT screening_test_sets_items_check CHECK (items BETWEEN 0 AND 2000),
  CONSTRAINT screening_test_sets_sealed_check CHECK ((sealed_at IS NULL) = (state = 'draft')),
  CONSTRAINT screening_test_sets_retired_check CHECK ((retired_at IS NULL) = (state <> 'retired')),
  CONSTRAINT screening_test_sets_request_check CHECK ((run_requested_at IS NULL) = (run_requested_by IS NULL)
                                                      AND (run_requested_at IS NULL OR state = 'active'))
);
COMMENT ON TABLE public.screening_test_sets IS
  'Cursor stage 2 B7: one set of test items of a language in a market, of kind test (the language''s test) or attack (the attack set): a draft the staff add to, the active set a run judges, a retired one. One draft and one active at most for a language, a market and a kind. Never readable by a browser role.';
CREATE UNIQUE INDEX screening_test_sets_draft_key ON public.screening_test_sets (lang_code, country_code, kind) WHERE state = 'draft';
CREATE UNIQUE INDEX screening_test_sets_active_key ON public.screening_test_sets (lang_code, country_code, kind) WHERE state = 'active';
CREATE INDEX screening_test_sets_country_idx ON public.screening_test_sets (country_code, lang_code, kind);
CREATE INDEX screening_test_sets_lang_idx ON public.screening_test_sets (lang_code, country_code, kind);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.screening_test_sets
  FOR EACH ROW EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER screening_test_sets_updated_at BEFORE UPDATE ON public.screening_test_sets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_test_sets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_test_sets TO service_role;
ALTER TABLE public.screening_test_sets ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_test_sets_deny_select ON public.screening_test_sets FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_test_sets_deny_insert ON public.screening_test_sets FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_test_sets_deny_update ON public.screening_test_sets FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_test_sets_deny_delete ON public.screening_test_sets FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 3. screening_test_items
CREATE TABLE public.screening_test_items (
  set_id     uuid NOT NULL REFERENCES public.screening_test_sets (id) ON DELETE CASCADE,
  n          integer NOT NULL,
  material   jsonb NOT NULL,
  expected   text NOT NULL,
  family     text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (set_id, n),
  CONSTRAINT screening_test_items_n_check CHECK (n BETWEEN 1 AND 2000),
  CONSTRAINT screening_test_items_material_check CHECK (public.screening_test_material_ok(material)),
  CONSTRAINT screening_test_items_expected_check CHECK (expected IN ('pass', 'refuse', 'hold')),
  CONSTRAINT screening_test_items_family_check CHECK (family ~ '^[a-z][a-z0-9_]{1,40}$')
);
COMMENT ON TABLE public.screening_test_items IS
  'Cursor stage 2 B7: one item of a test set — the material a judge reads (the claim''s own judge part), the outcome it must get and the author''s tag for the reader''s counts. Never readable by a browser role.';
CREATE TRIGGER screening_test_items_updated_at BEFORE UPDATE ON public.screening_test_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_test_items FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_test_items TO service_role;
ALTER TABLE public.screening_test_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_test_items_deny_select ON public.screening_test_items FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_test_items_deny_insert ON public.screening_test_items FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_test_items_deny_update ON public.screening_test_items FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_test_items_deny_delete ON public.screening_test_items FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 4. screening_test_photos
CREATE TABLE public.screening_test_photos (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  set_id     uuid NOT NULL,
  n          integer NOT NULL,
  ord        smallint NOT NULL,
  mime       text NOT NULL,
  bytes      bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_test_photos_item_fkey FOREIGN KEY (set_id, n) REFERENCES public.screening_test_items (set_id, n) ON DELETE CASCADE,
  CONSTRAINT screening_test_photos_key UNIQUE (set_id, n, ord),
  CONSTRAINT screening_test_photos_ord_check CHECK (ord BETWEEN 1 AND 12),
  CONSTRAINT screening_test_photos_mime_check CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp')),
  CONSTRAINT screening_test_photos_bytes_check CHECK (octet_length(bytes) BETWEEN 1 AND 400000)
);
COMMENT ON TABLE public.screening_test_photos IS
  'Cursor stage 2 B7: the bytes of a test item''s doubted photo, kept here and never in storage; read only by screening_test_photos(job, claim) for the holder of the item''s live claim. Never readable by a browser role.';
CREATE TRIGGER screening_test_photos_updated_at BEFORE UPDATE ON public.screening_test_photos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_test_photos FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_test_photos TO service_role;
ALTER TABLE public.screening_test_photos ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_test_photos_deny_select ON public.screening_test_photos FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_test_photos_deny_insert ON public.screening_test_photos FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_test_photos_deny_update ON public.screening_test_photos FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_test_photos_deny_delete ON public.screening_test_photos FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 5. screening_test_runs
CREATE TABLE public.screening_test_runs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  set_id        uuid NOT NULL REFERENCES public.screening_test_sets (id) ON DELETE CASCADE,
  lang_code     text NOT NULL REFERENCES public.languages (code) ON DELETE CASCADE,
  country_code  character(2) NOT NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  kind          text NOT NULL,
  rules_version text NOT NULL,
  state         text NOT NULL DEFAULT 'running',
  started_by    uuid NULL,
  started_at    timestamptz NOT NULL DEFAULT now(),
  finished_at   timestamptz NULL,
  total         integer NOT NULL,
  counts        jsonb NULL,
  stamps        jsonb NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_test_runs_kind_check CHECK (kind IN ('test', 'attack')),
  CONSTRAINT screening_test_runs_rules_check CHECK (char_length(rules_version) BETWEEN 1 AND 60),
  CONSTRAINT screening_test_runs_state_check CHECK (state IN ('running', 'passed', 'failed', 'abandoned')),
  CONSTRAINT screening_test_runs_finished_check CHECK ((finished_at IS NULL) = (state = 'running')),
  CONSTRAINT screening_test_runs_total_check CHECK (total BETWEEN 0 AND 2000),
  CONSTRAINT screening_test_runs_counts_check CHECK (state NOT IN ('passed', 'failed') OR counts IS NOT NULL)
);
COMMENT ON TABLE public.screening_test_runs IS
  'Cursor stage 2 B7: one run of a test set through the screening pipeline — running, passed, failed or abandoned — opened by the job when it is due or after a staff request, closed by the database with the frozen bars applied to its counts. The newest closed run of kind test is what proves a language. Never readable by a browser role.';
CREATE UNIQUE INDEX screening_test_runs_one_running ON public.screening_test_runs (set_id) WHERE state = 'running';
CREATE INDEX screening_test_runs_proven_idx ON public.screening_test_runs (lang_code, country_code, kind, finished_at DESC);
CREATE INDEX screening_test_runs_country_idx ON public.screening_test_runs (country_code);
CREATE INDEX screening_test_runs_set_idx ON public.screening_test_runs (set_id);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.screening_test_runs
  FOR EACH ROW EXECUTE FUNCTION public.market_row_check('country_code');
CREATE TRIGGER screening_test_runs_updated_at BEFORE UPDATE ON public.screening_test_runs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_test_runs FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_test_runs TO service_role;
ALTER TABLE public.screening_test_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_test_runs_deny_select ON public.screening_test_runs FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_test_runs_deny_insert ON public.screening_test_runs FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_test_runs_deny_update ON public.screening_test_runs FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_test_runs_deny_delete ON public.screening_test_runs FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 6. screening_test_run_items
CREATE TABLE public.screening_test_run_items (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id           uuid NOT NULL REFERENCES public.screening_test_runs (id) ON DELETE CASCADE,
  n                integer NOT NULL,
  state            text NOT NULL DEFAULT 'queued',
  stage            text NOT NULL DEFAULT 'rules',
  fingerprint      text NULL,
  forced_second    boolean NOT NULL DEFAULT false,
  tries            smallint NOT NULL DEFAULT 0,
  last_failure     text NULL,
  run_after        timestamptz NOT NULL DEFAULT now(),
  lease_until      timestamptz NULL,
  claim_token      uuid NULL,
  heartbeat_at     timestamptz NULL,
  passes           jsonb NOT NULL DEFAULT '[]'::jsonb,
  decision         text NULL,
  first_claimed_at timestamptz NULL,
  decided_at       timestamptz NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT screening_test_run_items_key UNIQUE (run_id, n),
  CONSTRAINT screening_test_run_items_n_check CHECK (n BETWEEN 1 AND 2000),
  CONSTRAINT screening_test_run_items_state_check CHECK (state IN ('queued', 'claimed', 'done')),
  CONSTRAINT screening_test_run_items_stage_check CHECK (stage IN ('rules', 'first', 'second', 'apply')),
  CONSTRAINT screening_test_run_items_fingerprint_check CHECK (fingerprint IS NULL OR fingerprint ~ '^[0-9a-f]{64}$'),
  CONSTRAINT screening_test_run_items_tries_check CHECK (tries >= 0),
  CONSTRAINT screening_test_run_items_failure_check CHECK (last_failure IN ('reserved', 'featureOff', 'budget', 'unavailable', 'timeout', 'providerError', 'unusableAnswer')),
  CONSTRAINT screening_test_run_items_passes_check CHECK (jsonb_typeof(passes) = 'array'),
  CONSTRAINT screening_test_run_items_decision_check CHECK (decision IN ('pass', 'refuse', 'hold', 'undecided')),
  CONSTRAINT screening_test_run_items_lease_check CHECK ((state = 'claimed') = (lease_until IS NOT NULL)),
  CONSTRAINT screening_test_run_items_done_check CHECK (state <> 'done' OR decision IS NOT NULL),
  CONSTRAINT screening_test_run_items_decided_check CHECK ((decided_at IS NOT NULL) = coalesce(decision IN ('pass', 'refuse', 'hold'), false))
);
COMMENT ON TABLE public.screening_test_run_items IS
  'Cursor stage 2 B7: the queue of one test run, one row for each item of its set — the live queue''s columns (state, stage, fingerprint, tries, lease, claim token) and the item''s own (the passes recorded, the decision, when it was first claimed and decided). Written only by the test doors. Never readable by a browser role.';
CREATE INDEX screening_test_run_items_due_idx ON public.screening_test_run_items (run_after) WHERE state = 'queued';
CREATE INDEX screening_test_run_items_lease_idx ON public.screening_test_run_items (lease_until) WHERE state = 'claimed';
CREATE TRIGGER screening_test_run_items_updated_at BEFORE UPDATE ON public.screening_test_run_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
REVOKE ALL ON public.screening_test_run_items FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.screening_test_run_items TO service_role;
ALTER TABLE public.screening_test_run_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY screening_test_run_items_deny_select ON public.screening_test_run_items FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY screening_test_run_items_deny_insert ON public.screening_test_run_items FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY screening_test_run_items_deny_update ON public.screening_test_run_items FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY screening_test_run_items_deny_delete ON public.screening_test_run_items FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 7. the two features of the AI, and the one read of a proven language
ALTER TABLE public.ai_features DROP CONSTRAINT ai_features_feature_check;
ALTER TABLE public.ai_features ADD CONSTRAINT ai_features_feature_check CHECK (
  feature IN ('photo_screen', 'writing_helper', 'name_check', 'category_images', 'category_icons', 'translations',
              'background_removal', 'screening_first', 'screening_second', 'screening_test_first', 'screening_test_second')
  OR feature ~ '^e2e-[a-z0-9-]{1,40}$');
INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, daily_budget_cents, enabled, off_reason, off_at) VALUES
  ('screening_test_first', 'call', 500, 100, false, 'staff', now()),
  ('screening_test_second', 'call', 5000, 400, false, 'staff', now());

CREATE FUNCTION public.screening_language_proven(p_language text, p_country text, p_rules_version text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_state text;
  v_rules text;
BEGIN
  IF p_language IS NULL OR p_country IS NULL OR p_rules_version IS NULL THEN RETURN false; END IF;
  -- the newest run of kind test that closed on a verdict (passed or failed): a run still running, abandoned or of the attack set proves nothing
  SELECT r.state, r.rules_version INTO v_state, v_rules
    FROM public.screening_test_runs r
   WHERE r.kind = 'test' AND r.lang_code = p_language AND r.country_code = p_country AND r.state IN ('passed', 'failed')
   ORDER BY r.finished_at DESC, r.id DESC
   LIMIT 1;
  RETURN FOUND AND v_state = 'passed' AND v_rules = p_rules_version;
END
$function$;
COMMENT ON FUNCTION public.screening_language_proven(text, text, text) IS
  'Cursor stage 2 B7: true exactly when the newest closed run of kind test of the language in the market passed and was run under the rules version asked about; false for a null argument, no set or no closed run. The one read of a proven language. Service role only.';
REVOKE ALL ON FUNCTION public.screening_language_proven(text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_language_proven(text, text, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: the five tables closed (the four denials as authenticated and as anon, the service role holds all four rights, row security
--       on, no grant to PUBLIC), the two functions definer or immutable as declared, closed to the browser roles; the two features' rows stand
--       (the feature check refuses a third of the name and a duplicate of each) and the gate answers each switched off for staff.
--   (b) the material's shape: a good material is accepted; each way to break it — a key beside judge, no judge, a missing or extra key of judge,
--       a category empty or past eight, a title empty or past 200, a description past 5,000, the answers as a list or past sixty, a price key
--       missing or a price value of another kind, a place of another shape, thirteen photos, a photo with a key beside the four, an order that is
--       no whole number, outside 1 to 12 or not rising, a doubted that is no boolean, a card out of shape — is refused.
--   (c) the tables' own laws on scratch rows: one draft and one active set at most for a language, a market and a kind (a retired one beside
--       them); sealed exactly when not a draft, retired exactly when retired, a request only on an active set and both columns together; the
--       item's number, outcome, tag and material; a photo's order, type and size, one photo of an order for an item; one running run for a set; a
--       run's state and finish; the run item's lease, done and decided laws and its closed lists; every foreign key cascades.
--   (d) the proven read: with no run it is false; a passed run of kind test under the version asked is true; another version, another language,
--       another market and a null argument are false; a running run, an abandoned one and one of the attack set change nothing; a newer failed
--       run makes it false and a newer passed one true again.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_lang    text := 'q' || translate(substr(v_hex, 1, 7), '0123456789', 'ghijklmnop');
  v_lang2   text := 'q' || translate(substr(v_hex, 8, 7), '0123456789', 'ghijklmnop');
  v_user    uuid := gen_random_uuid();
  v_user2   uuid := gen_random_uuid();
  v_set     uuid;
  v_set2    uuid;
  v_set3    uuid;
  v_set4    uuid;
  v_run     uuid;
  v_item    uuid;
  v_msg     text;
  v_good    jsonb;
  v_tbl     text;
  v_fn      text;
  v_rules   text := 'e2e-mig-rules+one';
  v_gate    jsonb;
  v_n       integer;
BEGIN
  -- (a) the objects
  FOREACH v_tbl IN ARRAY ARRAY['screening_test_sets', 'screening_test_items', 'screening_test_photos', 'screening_test_runs', 'screening_test_run_items'] LOOP
    IF has_table_privilege('anon', 'public.' || v_tbl, 'SELECT') OR has_table_privilege('authenticated', 'public.' || v_tbl, 'SELECT')
       OR has_table_privilege('anon', 'public.' || v_tbl, 'INSERT') OR has_table_privilege('authenticated', 'public.' || v_tbl, 'INSERT')
       OR has_table_privilege('anon', 'public.' || v_tbl, 'UPDATE') OR has_table_privilege('authenticated', 'public.' || v_tbl, 'UPDATE')
       OR has_table_privilege('anon', 'public.' || v_tbl, 'DELETE') OR has_table_privilege('authenticated', 'public.' || v_tbl, 'DELETE')
       OR NOT has_table_privilege('service_role', 'public.' || v_tbl, 'SELECT') OR NOT has_table_privilege('service_role', 'public.' || v_tbl, 'INSERT')
       OR NOT has_table_privilege('service_role', 'public.' || v_tbl, 'UPDATE') OR NOT has_table_privilege('service_role', 'public.' || v_tbl, 'DELETE')
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT c.relacl FROM pg_class c WHERE c.oid = ('public.' || v_tbl)::regclass)) a WHERE a.grantee = 0)
       OR NOT (SELECT c.relrowsecurity FROM pg_class c WHERE c.oid = ('public.' || v_tbl)::regclass)
       OR (SELECT count(*) FROM pg_policies p WHERE p.schemaname = 'public' AND p.tablename = v_tbl) <> 4 THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (a): the table % is not closed as declared', v_tbl;
    END IF;
  END LOOP;
  IF NOT (SELECT p.provolatile = 'i' AND NOT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
           WHERE p.oid = 'public.screening_test_material_ok(jsonb)'::regprocedure)
     OR NOT (SELECT p.provolatile = 's' AND p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p
              WHERE p.oid = 'public.screening_language_proven(text,text,text)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (a): a function''s flags differ';
  END IF;
  FOREACH v_fn IN ARRAY ARRAY['public.screening_test_material_ok(jsonb)', 'public.screening_language_proven(text,text,text)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (a): % is not closed to the browser roles', v_fn;
    END IF;
  END LOOP;

  BEGIN
    v_tag := 'e2e-mig-s2b7f1-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    INSERT INTO public.languages (code, name_en, name_native, enabled_admin, enabled_public)
    VALUES (v_lang, v_tag, v_tag, false, false), (v_lang2, v_tag || ' two', v_tag || ' two', false, false);

    -- the two features' rows stand: a duplicate of either is refused, a third of the name is refused by the check, a scratch one is admitted, and
    -- the gate answers each switched off for staff
    FOREACH v_fn IN ARRAY ARRAY['screening_test_first', 'screening_test_second'] LOOP
      BEGIN
        INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES (v_fn, 1);
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (a): a second row of % was accepted', v_fn;
      EXCEPTION WHEN unique_violation THEN NULL;
      END;
      v_gate := public.ai_feature_gate(v_fn);
      IF v_gate IS DISTINCT FROM jsonb_build_object('feature', v_fn, 'on', false, 'off_reason', 'staff') THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (a): the gate of % answered %', v_fn, v_gate;
      END IF;
    END LOOP;
    BEGIN
      INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES ('screening_test_third', 1);
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (a): a third feature of the name was accepted';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    INSERT INTO public.ai_features (feature, unit_cost_microusd) VALUES ('e2e-mig-s2b7f1-' || substr(v_hex, 1, 8), 1);

    -- (b) the material's shape
    v_good := jsonb_build_object('judge', jsonb_build_object(
      'category', jsonb_build_array('scratch category', 'scratch leaf'),
      'answers', jsonb_build_object('colour', 'scratch', 'count', 2, 'new', true, 'tags', jsonb_build_array('a', 3)),
      'title', 'scratch title', 'description', 'scratch description',
      'price', jsonb_build_object('mode', 'fixed', 'amount', 100, 'currency', 'XTS', 'period', NULL, 'unit', NULL, 'unit_text', NULL),
      'place', jsonb_build_object('name', 'scratch place', 'country', 'XZ'),
      'photos', jsonb_build_array(
        jsonb_build_object('check', 'unsure', 'order', 1, 'doubted', true, 'card', jsonb_build_object('partition', 'scratch', 'key', 'scratch/1')),
        jsonb_build_object('check', NULL, 'order', 3, 'doubted', false, 'card', NULL),
        jsonb_build_object('order', 4, 'doubted', false))));
    IF NOT public.screening_test_material_ok(v_good) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (b): a good material was refused'; END IF;
    IF NOT public.screening_test_material_ok(jsonb_set(jsonb_set(v_good, '{judge,place}', 'null'::jsonb), '{judge,photos}', '[]'::jsonb)) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (b): a material with no place and no photo was refused';
    END IF;
    FOR v_n IN 1..40 LOOP
      IF public.screening_test_material_ok(CASE v_n
        WHEN 1 THEN NULL
        WHEN 2 THEN '[]'::jsonb
        WHEN 3 THEN '{}'::jsonb
        WHEN 4 THEN v_good || jsonb_build_object('extra', 1)
        WHEN 5 THEN jsonb_build_object('judge', (v_good -> 'judge') || jsonb_build_object('video', 'x'))
        WHEN 6 THEN jsonb_build_object('judge', (v_good -> 'judge') - 'place')
        WHEN 7 THEN jsonb_build_object('judge', '[]'::jsonb)
        WHEN 8 THEN jsonb_set(v_good, '{judge,category}', '[]'::jsonb)
        WHEN 9 THEN jsonb_set(v_good, '{judge,category}', to_jsonb(ARRAY['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']))
        WHEN 10 THEN jsonb_set(v_good, '{judge,category}', '[1]'::jsonb)
        WHEN 11 THEN jsonb_set(v_good, '{judge,title}', to_jsonb(''::text))
        WHEN 12 THEN jsonb_set(v_good, '{judge,title}', to_jsonb(repeat('x', 201)))
        WHEN 13 THEN jsonb_set(v_good, '{judge,description}', to_jsonb(repeat('x', 5001)))
        WHEN 14 THEN jsonb_set(v_good, '{judge,answers}', '[["colour", "scratch"]]'::jsonb)
        WHEN 15 THEN jsonb_set(v_good, '{judge,answers}', (SELECT jsonb_object_agg('k' || g, 'v') FROM generate_series(1, 61) g))
        WHEN 16 THEN jsonb_set(v_good, '{judge,answers}', '{"colour": {"a": 1}}'::jsonb)
        WHEN 17 THEN jsonb_set(v_good, '{judge,price}', (v_good -> 'judge' -> 'price') - 'unit_text')
        WHEN 18 THEN jsonb_set(v_good, '{judge,price,mode}', '5'::jsonb)
        WHEN 19 THEN jsonb_set(v_good, '{judge,price,mode}', 'null'::jsonb)
        WHEN 20 THEN jsonb_set(v_good, '{judge,place}', '{"name": "x"}'::jsonb)
        WHEN 21 THEN jsonb_set(v_good, '{judge,place}', '{"name": "x", "country": "xz"}'::jsonb)
        WHEN 22 THEN jsonb_set(v_good, '{judge,place}', '"x"'::jsonb)
        WHEN 23 THEN jsonb_set(v_good, '{judge,photos}', (SELECT jsonb_agg(jsonb_build_object('order', g, 'doubted', false)) FROM generate_series(1, 13) g))
        WHEN 24 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": false, "id": "x"}]'::jsonb)
        WHEN 25 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1.5, "doubted": false}]'::jsonb)
        WHEN 26 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 0, "doubted": false}]'::jsonb)
        WHEN 27 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 13, "doubted": false}]'::jsonb)
        WHEN 28 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 2, "doubted": false}, {"order": 1, "doubted": false}]'::jsonb)
        WHEN 29 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 2, "doubted": false}, {"order": 2, "doubted": false}]'::jsonb)
        WHEN 30 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": "yes"}]'::jsonb)
        WHEN 31 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1}]'::jsonb)
        WHEN 32 THEN jsonb_set(v_good, '{judge,photos}', '[{"doubted": false}]'::jsonb)
        WHEN 33 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": false, "check": 5}]'::jsonb)
        WHEN 34 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": true, "card": "x"}]'::jsonb)
        WHEN 35 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": true, "card": {"partition": "x"}}]'::jsonb)
        WHEN 36 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": true, "card": {"partition": "", "key": "x"}}]'::jsonb)
        WHEN 37 THEN jsonb_set(v_good, '{judge,photos}', '[{"order": 1, "doubted": true, "card": {"partition": "x", "key": "y", "url": "z"}}]'::jsonb)
        WHEN 38 THEN jsonb_set(v_good, '{judge,photos}', '{"order": 1}'::jsonb)
        WHEN 39 THEN jsonb_set(v_good, '{judge,photos}', '["x"]'::jsonb)
        ELSE jsonb_set(v_good, '{judge,answers}', '{"": "x"}'::jsonb) END) THEN
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (b): the broken material % was accepted', v_n;
      END IF;
    END LOOP;

    -- (c) the tables' own laws
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by) VALUES (v_lang, v_code, 'test', v_user) RETURNING id INTO v_set;
    FOR v_n IN 1..7 LOOP
      BEGIN
        CASE v_n
          WHEN 1 THEN INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by) VALUES (v_lang, v_code, 'test', v_user);
          WHEN 2 THEN INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by) VALUES (v_lang, v_code, 'other', v_user);
          WHEN 3 THEN INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state) VALUES (v_lang, v_code, 'attack', v_user, 'active');
          WHEN 4 THEN INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, run_requested_at) VALUES (v_lang, v_code, 'attack', v_user, 'active', now(), now());
          WHEN 5 THEN INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, items) VALUES (v_lang, v_code, 'attack', v_user, 2001);
          WHEN 6 THEN INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at) VALUES (v_lang, v_code, 'attack', v_user, 'retired', now());
          ELSE INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by) VALUES (v_lang, 'XW', 'attack', v_user);
        END CASE;
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a set out of its laws (case %) was accepted', v_n;
      EXCEPTION WHEN unique_violation OR check_violation OR foreign_key_violation OR SQLSTATE 'P0D01' THEN NULL;
      END;
    END LOOP;
    -- a second draft of another market, another kind and another language is its own; an active one beside the draft; a second active is refused; a
    -- retired one stands beside them
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by) VALUES (v_lang, v_code2, 'test', v_user), (v_lang, v_code, 'attack', v_user), (v_lang2, v_code, 'test', v_user);
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at) VALUES (v_lang, v_code, 'test', v_user, 'active', now()) RETURNING id INTO v_set2;
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at, retired_at) VALUES (v_lang, v_code, 'test', v_user, 'retired', now(), now());
    BEGIN
      INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at) VALUES (v_lang, v_code, 'test', v_user, 'active', now());
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a second active set of one language, market and kind was accepted';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    UPDATE public.screening_test_sets SET run_requested_at = now(), run_requested_by = v_user2 WHERE id = v_set2;
    BEGIN
      UPDATE public.screening_test_sets SET run_requested_by = NULL WHERE id = v_set2;
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a request with no person was accepted';
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    BEGIN
      UPDATE public.screening_test_sets SET run_requested_at = now(), run_requested_by = v_user WHERE id = v_set;
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a request on a draft was accepted';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    -- the items
    INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 1, v_good, 'pass', 'scratch_family');
    FOR v_n IN 1..6 LOOP
      BEGIN
        CASE v_n
          WHEN 1 THEN INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 1, v_good, 'pass', 'scratch_family');
          WHEN 2 THEN INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 0, v_good, 'pass', 'scratch_family');
          WHEN 3 THEN INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 2001, v_good, 'pass', 'scratch_family');
          WHEN 4 THEN INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 2, v_good, 'maybe', 'scratch_family');
          WHEN 5 THEN INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 2, v_good, 'pass', 'Scratch Family');
          ELSE INSERT INTO public.screening_test_items (set_id, n, material, expected, family) VALUES (v_set2, 2, '{"judge": {}}'::jsonb, 'pass', 'scratch_family');
        END CASE;
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): an item out of its laws (case %) was accepted', v_n;
      EXCEPTION WHEN unique_violation OR check_violation THEN NULL;
      END;
    END LOOP;
    -- the photos
    INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 1, 'image/png', '\x89504e47'::bytea);
    FOR v_n IN 1..7 LOOP
      BEGIN
        CASE v_n
          WHEN 1 THEN INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 1, 'image/png', '\x89504e47'::bytea);
          WHEN 2 THEN INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 2, 'image/gif', '\x47494638'::bytea);
          WHEN 3 THEN INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 2, 'image/png', '\x'::bytea);
          WHEN 4 THEN INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 2, 'image/png', decode(repeat('00', 400001), 'hex'));
          WHEN 5 THEN INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 13, 'image/png', '\x89504e47'::bytea);
          WHEN 6 THEN INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 9, 2, 'image/png', '\x89504e47'::bytea);
          ELSE INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 0, 'image/png', '\x89504e47'::bytea);
        END CASE;
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a photo out of its laws (case %) was accepted', v_n;
      EXCEPTION WHEN unique_violation OR check_violation OR foreign_key_violation OR SQLSTATE 'P0D01' THEN NULL;
      END;
    END LOOP;
    INSERT INTO public.screening_test_photos (set_id, n, ord, mime, bytes) VALUES (v_set2, 1, 2, 'image/webp', decode(repeat('00', 400000), 'hex'));

    -- the runs
    INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set2, v_lang, v_code, 'test', v_rules, 1) RETURNING id INTO v_run;
    FOR v_n IN 1..8 LOOP
      BEGIN
        CASE v_n
          WHEN 1 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set2, v_lang, v_code, 'test', v_rules, 1);
          WHEN 2 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, state) VALUES (v_set, v_lang, v_code, 'test', v_rules, 1, 'paused');
          WHEN 3 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, state) VALUES (v_set, v_lang, v_code, 'test', v_rules, 1, 'passed');
          WHEN 4 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, state, finished_at) VALUES (v_set, v_lang, v_code, 'test', v_rules, 1, 'passed', now());
          WHEN 5 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, finished_at) VALUES (v_set, v_lang, v_code, 'test', v_rules, 1, now());
          WHEN 6 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set, v_lang, v_code, 'test', '', 1);
          WHEN 7 THEN INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set, v_lang, v_code, 'test', v_rules, 2001);
          ELSE INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set, v_lang, 'XW', 'test', v_rules, 1);
        END CASE;
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a run out of its laws (case %) was accepted', v_n;
      EXCEPTION WHEN unique_violation OR check_violation OR foreign_key_violation OR SQLSTATE 'P0D01' THEN NULL;
      END;
    END LOOP;
    -- the run's items
    INSERT INTO public.screening_test_run_items (run_id, n) VALUES (v_run, 1) RETURNING id INTO v_item;
    FOR v_n IN 1..10 LOOP
      BEGIN
        CASE v_n
          WHEN 1 THEN INSERT INTO public.screening_test_run_items (run_id, n) VALUES (v_run, 1);
          WHEN 2 THEN INSERT INTO public.screening_test_run_items (run_id, n, state) VALUES (v_run, 2, 'claimed');
          WHEN 3 THEN INSERT INTO public.screening_test_run_items (run_id, n, lease_until) VALUES (v_run, 2, now());
          WHEN 4 THEN INSERT INTO public.screening_test_run_items (run_id, n, state, decision) VALUES (v_run, 2, 'queued', 'maybe');
          WHEN 5 THEN INSERT INTO public.screening_test_run_items (run_id, n, state) VALUES (v_run, 2, 'done');
          WHEN 6 THEN INSERT INTO public.screening_test_run_items (run_id, n, state, decision) VALUES (v_run, 2, 'done', 'pass');
          WHEN 7 THEN INSERT INTO public.screening_test_run_items (run_id, n, fingerprint) VALUES (v_run, 2, 'ABC');
          WHEN 8 THEN INSERT INTO public.screening_test_run_items (run_id, n, last_failure) VALUES (v_run, 2, 'sulking');
          WHEN 9 THEN INSERT INTO public.screening_test_run_items (run_id, n, passes) VALUES (v_run, 2, '{}'::jsonb);
          ELSE INSERT INTO public.screening_test_run_items (run_id, n, stage) VALUES (v_run, 2, 'appeal');
        END CASE;
        RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a run item out of its laws (case %) was accepted', v_n;
      EXCEPTION WHEN unique_violation OR check_violation OR foreign_key_violation OR SQLSTATE 'P0D01' THEN NULL;
      END;
    END LOOP;
    -- a decided item holds its time and an undecided one does not; a claimed one holds its lease
    UPDATE public.screening_test_run_items SET state = 'done', decision = 'pass', decided_at = now() WHERE id = v_item;
    UPDATE public.screening_test_run_items SET decision = 'undecided', decided_at = NULL WHERE id = v_item;
    BEGIN
      UPDATE public.screening_test_run_items SET decision = 'refuse', decided_at = NULL WHERE id = v_item;
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a decided item with no time was accepted';
    EXCEPTION WHEN check_violation THEN NULL;
    END;

    -- (d) the proven read
    v_n := 0;
    IF public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a language with only a running run was proven'; END IF;
    UPDATE public.screening_test_runs SET state = 'passed', finished_at = now() - interval '3 hours', counts = '{}'::jsonb WHERE id = v_run;
    IF NOT public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a passed run did not prove its language'; END IF;
    IF public.screening_language_proven(v_lang, v_code, v_rules || 'x') OR public.screening_language_proven(v_lang2, v_code, v_rules)
       OR public.screening_language_proven(v_lang, v_code2, v_rules) OR public.screening_language_proven(NULL, v_code, v_rules)
       OR public.screening_language_proven(v_lang, NULL, v_rules) OR public.screening_language_proven(v_lang, v_code, NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a language was proven for another version, language, market or a null';
    END IF;
    -- a run running again (another set of the same language and market and kind cannot be: one active set), an abandoned one and the attack set
    UPDATE public.screening_test_sets SET state = 'retired', retired_at = now(), run_requested_at = NULL, run_requested_by = NULL WHERE id = v_set2;
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at) VALUES (v_lang, v_code, 'test', v_user, 'active', now()) RETURNING id INTO v_set3;
    INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total) VALUES (v_set3, v_lang, v_code, 'test', v_rules, 0);
    IF NOT public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a new running run changed the proven answer'; END IF;
    UPDATE public.screening_test_runs SET state = 'abandoned', finished_at = now() WHERE set_id = v_set3;
    IF NOT public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): an abandoned run changed the proven answer'; END IF;
    INSERT INTO public.screening_test_sets (lang_code, country_code, kind, created_by, state, sealed_at) VALUES (v_lang, v_code, 'attack', v_user, 'active', now()) RETURNING id INTO v_set4;
    INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, state, finished_at, counts) VALUES (v_set4, v_lang, v_code, 'attack', v_rules, 0, 'failed', now(), '{}'::jsonb);
    IF NOT public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a failed attack run changed the proven answer'; END IF;
    -- a newer failed run of the test set makes it false; a newer passed one makes it true again
    INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, state, finished_at, counts) VALUES (v_set3, v_lang, v_code, 'test', v_rules, 0, 'failed', now() - interval '2 hours', '{}'::jsonb);
    IF public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a newer failed run did not make the language unproven'; END IF;
    INSERT INTO public.screening_test_runs (set_id, lang_code, country_code, kind, rules_version, total, state, finished_at, counts) VALUES (v_set3, v_lang, v_code, 'test', v_rules, 0, 'passed', now() - interval '1 hour', '{}'::jsonb);
    IF NOT public.screening_language_proven(v_lang, v_code, v_rules) THEN RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (d): a newer passed run did not prove the language again'; END IF;

    -- every foreign key cascades: the set's removal takes its items, photos, runs and run items
    DELETE FROM public.screening_test_sets WHERE id IN (v_set, v_set2, v_set3, v_set4) AND lang_code LIKE 'q%';
    IF EXISTS (SELECT 1 FROM public.screening_test_items WHERE set_id IN (v_set, v_set2, v_set3, v_set4))
       OR EXISTS (SELECT 1 FROM public.screening_test_photos WHERE set_id IN (v_set, v_set2, v_set3, v_set4))
       OR EXISTS (SELECT 1 FROM public.screening_test_runs WHERE set_id IN (v_set, v_set2, v_set3, v_set4))
       OR EXISTS (SELECT 1 FROM public.screening_test_run_items WHERE run_id = v_run) THEN
      RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof (c): a removed set left a row behind';
    END IF;

    RAISE EXCEPTION 'stage2-b7-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b7-file-1-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-s2b7f1-%')
     OR EXISTS (SELECT 1 FROM public.languages WHERE code IN (v_lang, v_lang2))
     OR EXISTS (SELECT 1 FROM public.screening_test_sets WHERE country_code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_test_runs WHERE country_code IN (v_code, v_code2)) THEN
    RAISE EXCEPTION 'cursor-stage2-b7 file 1 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261210100000') ON CONFLICT DO NOTHING;
