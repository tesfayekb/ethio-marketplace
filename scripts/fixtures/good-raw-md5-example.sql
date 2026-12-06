-- Self-test fixture for the raw-md5 guard (INC-1089, rule 30's carrier law): the
-- same comparisons with the carriage return removed, an md5 compared with a
-- variable, an md5 that is no comparison with a literal, and the refused form
-- inside a comment (IF md5(v_src) <> 'f0e94187c34303e7a846775f129a42ab' THEN).
-- The guard must pass it.
DO $proof$
DECLARE
  v_src text := 'x';
  v_expect text := 'f0e94187c34303e7a846775f129a42ab';
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_catalog.pg_proc p WHERE p.oid = 'public.f()'::regprocedure) <> 'f0e94187c34303e7a846775f129a42ab' THEN
    RAISE EXCEPTION 'e2e-mig-fixture: the body changed';
  END IF;
  IF md5(replace(v_src, chr(13), '')) <> '4786ac7af0fdd20ebfc5c2f864b3f5c3' THEN
    RAISE EXCEPTION 'e2e-mig-fixture: not the body (md5 %)', md5(replace(v_src, chr(13), ''));
  END IF;
  IF md5(v_src) <> v_expect THEN
    RAISE EXCEPTION 'e2e-mig-fixture: a variable, not a literal';
  END IF;
  PERFORM md5(v_src || 'name');
END $proof$;
