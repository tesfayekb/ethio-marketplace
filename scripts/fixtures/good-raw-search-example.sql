-- Self-test fixture for CF-SQLC-2 (cursor-s5-c2): the same searches through the one escaped pattern,
-- a search of a fixed word, the refused form in a comment (ILIKE '%' || p_search || '%'), in a proof
-- block, and inside the pattern's own helper. The guard must pass it.
CREATE OR REPLACE FUNCTION public.e2e_fixture_search(p_search text)
RETURNS SETOF text
LANGUAGE sql
AS $function$
  SELECT t.name FROM public.things t
   WHERE t.name ILIKE public.like_contains(p_search)
      OR t.slug LIKE '%' || 'fixed' || '%'
      OR t.note LIKE p_search || '%'
$function$;

CREATE OR REPLACE FUNCTION public.like_contains(p text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $function$
  SELECT '%' || replace(p, '%', chr(92) || '%') || '%'
$function$;

DO $proof$
DECLARE
  v_p text := 'x';
BEGIN
  PERFORM 1 WHERE 'ab' ILIKE '%' || v_p || '%';
END $proof$;
