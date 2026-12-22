-- Self-test fixture for CF-SQLC-3 (cursor-s5-a): door_context called while a variable is set up, in
-- the body's DECLARE section and in an inner block's. The guard must refuse both.
CREATE OR REPLACE FUNCTION public.e2e_fixture_door(p_key text)
RETURNS jsonb
LANGUAGE plpgsql
AS $function$
DECLARE
  v_ctx jsonb := public.door_context('public');
BEGIN
  DECLARE
    v_again jsonb := public.door_context('public');
  BEGIN
    RETURN v_again;
  END;
END $function$;
