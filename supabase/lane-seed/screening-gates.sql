-- Cursor stage 2 b12, Part B (DEC-627) — THE LANE SEED: the screening gates, opened on a temporary backend alone.
--
-- Read by ONE caller: .github/workflows/local-backend-proof.yml, after the migrations and the ledger check in every
-- lane (scripts/ci/local-backend-db.sh `apply_lane_seed`). It is not a migration: it sits outside supabase/migrations,
-- no migration workflow reads it, and scripts/conformance/lane-seed.test.ts (CF-LSEED-1 to CF-LSEED-5) refuses any other
-- reader. A site, a staging project or production never sees it; its rows there stay as the migrations left them.
--
-- What it opens, and why (GATE REACH, DEC-627):
--   1. the site band of `second.pass_mark`, [0, 1], sealed with its value left at 0. A market's own row may then lie
--      inside the band (the trigger lets a market row stay inside the site's limits), so a scratch market can hold a
--      mark above 0 and the second AI's clean answer can lie under it: the appeal is overturned (SJA-13). The site's
--      own value stays 0: no market that has no row of its own reads a mark, and no real market's value is set here.
--   2. the switches `screening_first` and `screening_second`: the screen route's start (an aimed claim) then reaches
--      its claim (SST-12), and the appeal's judge, the second AI's task, answers through its gate (SJA-13).
--   3. the switch `ad_translation`: the ad page's read then answers a checked translation through its door (PLT-7).
-- `first.pass_mark.new` stays unsealed: no market's switch can be opened by its door on a lane (the door refuses while
-- any dial row is unsealed), as the tests that name that refusal expect.
--
-- It sets no mark's value, writes no market row and no list word, and touches no row but the four named below.

UPDATE public.screening_dials
   SET floor = 0, ceiling = 1, sealed = true
 WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed;

UPDATE public.ai_features
   SET enabled = true, off_reason = NULL, off_at = NULL
 WHERE feature IN ('screening_first', 'screening_second', 'ad_translation');

-- The seed's own proof: the end state is exactly the one the tests read, whichever way the rows were before.
DO $proof$
DECLARE
  v_mark record;
  v_on   text;
BEGIN
  SELECT d.value, d.floor, d.ceiling, d.sealed INTO v_mark
    FROM public.screening_dials d WHERE d.dial = 'second.pass_mark' AND d.country_code IS NULL;
  IF NOT FOUND OR v_mark.sealed IS DISTINCT FROM true OR v_mark.floor IS DISTINCT FROM 0
     OR v_mark.ceiling IS DISTINCT FROM 1 OR v_mark.value IS DISTINCT FROM 0 THEN
    RAISE EXCEPTION 'lane seed screening-gates: the site''s second.pass_mark is not sealed at value 0 inside [0, 1]';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_dials d WHERE d.dial = 'first.pass_mark.new' AND d.country_code IS NULL AND NOT d.sealed) THEN
    RAISE EXCEPTION 'lane seed screening-gates: the site''s first.pass_mark.new is not the unsealed row the door tests expect';
  END IF;
  SELECT string_agg(f.feature, ',' ORDER BY f.feature) INTO v_on
    FROM public.ai_features f WHERE f.enabled AND f.feature IN ('screening_first', 'screening_second', 'ad_translation');
  IF v_on IS DISTINCT FROM 'ad_translation,screening_first,screening_second' THEN
    RAISE EXCEPTION 'lane seed screening-gates: the three switches are not all on (%)', coalesce(v_on, 'none');
  END IF;
  IF EXISTS (SELECT 1 FROM public.ai_features f WHERE f.enabled AND f.feature IN ('screening_test_first', 'screening_test_second')) THEN
    RAISE EXCEPTION 'lane seed screening-gates: a test queue switch is on; this seed opens none';
  END IF;
END $proof$;
