-- Self-test fixture for CF-SQLC-1 (cursor-s5-c2): a function body that casts a value of its
-- caller's JSON itself. The guard must refuse the seven casts below (lines 10 to 16).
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
  PERFORM (p_changes->>'category_id')::uuid;
  PERFORM array_agg(DISTINCT x::uuid) FROM jsonb_array_elements_text(p_changes->'remove_photos') x;
  RETURN jsonb_build_object('ok', true);
END
$function$;
