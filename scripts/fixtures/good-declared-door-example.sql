-- Self-test fixture for CF-SQLC-3 (cursor-s5-a): door_context as the body's first statement, and the
-- refused form in a comment (v := public.door_context('public')). The guard must pass it.
CREATE OR REPLACE FUNCTION public.e2e_fixture_door(p_key text)
RETURNS jsonb
LANGUAGE plpgsql
AS $function$
DECLARE
  v_ctx jsonb; -- door_context(
BEGIN
  PERFORM public.door_context('public');
  RETURN v_ctx;
END $function$;
