-- e2e-areas: posting
-- cursor-wider-market-core, file 6: the examples reader is closed to the browser roles until its answer is held
-- (ruling docs/governance/briefs/cursor-wider-market-core-ruling-1.md, item 4; INC-1962). The body, the owner and
-- service_role's grant of category_examples_view stay.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140400') THEN
    RAISE EXCEPTION 'wider-market file 6: the mark 20261229140400 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261229140500') THEN
    RAISE EXCEPTION 'wider-market file 6: this file is already applied (mark 20261229140500)';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_examples_view(text)'::regprocedure)
     IS DISTINCT FROM '60bca40b62b57a35b65618a7c8c1c391' THEN
    RAISE EXCEPTION 'wider-market file 6: the live category_examples_view is not the body this file was built from';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

REVOKE EXECUTE ON FUNCTION public.category_examples_view(text) FROM anon, authenticated;

-- >>> BEGIN PROOF cursor-wider-market-core-file-6
-- (a) the examples reader is service_role's alone; (b) its body is unchanged; (c) the market view keeps its grants
DO $proof$
BEGIN
  -- (a)
  IF has_function_privilege('anon', 'public.category_examples_view(text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.category_examples_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.category_examples_view(text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-market file 6 proof (a): category_examples_view''s grants differ';
  END IF;
  -- (b)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p
       WHERE p.oid = 'public.category_examples_view(text)'::regprocedure)
     IS DISTINCT FROM '60bca40b62b57a35b65618a7c8c1c391' THEN
    RAISE EXCEPTION 'wider-market file 6 proof (b): the body of category_examples_view moved';
  END IF;
  -- (c)
  IF NOT has_function_privilege('anon', 'public.category_market_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('authenticated', 'public.category_market_view(text)', 'EXECUTE')
     OR NOT has_function_privilege('service_role', 'public.category_market_view(text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'wider-market file 6 proof (c): category_market_view''s grants differ';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-wider-market-core-file-6

INSERT INTO public.migration_marks (version) VALUES ('20261229140500') ON CONFLICT DO NOTHING;
