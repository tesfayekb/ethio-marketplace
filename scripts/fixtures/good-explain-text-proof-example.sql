-- Self-test fixture for the EXPLAIN-text guard (cursor-stage3-b2): the index is judged by
-- its existence, a pattern matches a name that is no plan, and the refused form stays in
-- a comment (IF v_plan NOT LIKE '%t_pkey%' THEN after an EXPLAIN). The guard must pass it.
DO $proof$
DECLARE
  v_name text := 't_pkey';
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_index i
    JOIN pg_catalog.pg_class c ON c.oid = i.indexrelid
    WHERE c.relname = v_name
  ) THEN
    RAISE EXCEPTION 'e2e-mig-fixture: the index % is missing', v_name;
  END IF;
  IF v_name NOT LIKE 't\_%' THEN
    RAISE EXCEPTION 'e2e-mig-fixture: a name that is not an index name';
  END IF;
END $proof$;
