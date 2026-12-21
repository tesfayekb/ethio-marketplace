-- Self-test fixture for CF-SQLC-2 (cursor-s5-c2): a search that puts a typed argument between two
-- percent signs unescaped. The guard must refuse the three searches below (lines 8 to 10).
CREATE OR REPLACE FUNCTION public.e2e_fixture_search(p_search text)
RETURNS SETOF text
LANGUAGE sql
AS $function$
  SELECT t.name FROM public.things t
   WHERE t.name ILIKE '%' || p_search || '%'
      OR t.slug LIKE '%'||p_search||'%'
      OR t.note ILIKE '%' || lower(p_search) || '%'
$function$;
