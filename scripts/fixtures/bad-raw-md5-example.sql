-- Self-test fixture for the raw-md5 guard (INC-1089, rule 30's carrier law): a
-- body's md5 compared with a literal without removing the carriage return.
-- The guard must refuse the three comparisons (lines 8, 11 and 14).
DO $proof$
DECLARE
  v_src text := 'x';
BEGIN
  IF (SELECT md5(p.prosrc) FROM pg_catalog.pg_proc p WHERE p.oid = 'public.f()'::regprocedure) <> 'f0e94187c34303e7a846775f129a42ab' THEN
    RAISE EXCEPTION 'e2e-mig-fixture: the body changed';
  END IF;
  IF md5(v_src) <> '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
    RAISE EXCEPTION 'e2e-mig-fixture: not the body (md5 %)', md5(v_src);
  END IF;
  IF '4786ac7af0fdd20ebfc5c2f864b3f5c3' = md5(v_src) THEN
    RAISE EXCEPTION 'e2e-mig-fixture: the reversed form';
  END IF;
END $proof$;
