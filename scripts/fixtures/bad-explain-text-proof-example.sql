-- Self-test fixture for the EXPLAIN-text guard (cursor-stage3-b2): a proof that reads a
-- plan and matches its text with a pattern. The guard must refuse it (line 9, its first
-- EXPLAIN).
DO $proof$
DECLARE
  v_line text;
  v_plan text := '';
BEGIN
  FOR v_line IN EXECUTE 'EXPLAIN (COSTS OFF) SELECT 1 FROM public.t WHERE id = 1' LOOP
    v_plan := v_plan || v_line || E'\n';
  END LOOP;
  IF v_plan NOT LIKE '%t_pkey%' THEN
    RAISE EXCEPTION 'e2e-mig-fixture: the plan does not read the key: %', v_plan;
  END IF;
END $proof$;
