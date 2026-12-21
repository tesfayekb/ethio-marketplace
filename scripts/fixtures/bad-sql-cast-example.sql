-- Self-test fixture for CF-SQLC-1 (cursor-s5-c2): a function body that casts a value of its
-- caller's JSON itself. The guard must refuse the five casts below (lines 10 to 14).
CREATE OR REPLACE FUNCTION public.e2e_fixture_cast(p_changes jsonb)
RETURNS jsonb
LANGUAGE plpgsql
AS $function$
DECLARE
  v_a numeric;
BEGIN
  v_a := (p_changes->>'price_amount')::numeric;
  v_a := (p_changes ->> 'price_bp')::integer;
  v_a := coalesce((p_changes->>'price_negotiable')::boolean, false);
  v_a := (p_changes->>'price_currency')::char(3);
  v_a := CAST(p_changes->'prices'->>'amount' AS numeric);
  RETURN jsonb_build_object('ok', true);
END
$function$;
