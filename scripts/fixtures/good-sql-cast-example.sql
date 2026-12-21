-- Self-test fixture for CF-SQLC-1 (cursor-s5-c2): the same reads through the helpers (a uuid and an
-- array of uuids included), a cast of a type no helper reads (text), a cast of a value that is no
-- caller's JSON key, the elements of an array that is no argument's, the refused form in a comment
-- ((p_changes->>'price_amount')::numeric), in a proof block, and inside the helper itself.
-- The guard must pass it.
CREATE OR REPLACE FUNCTION public.e2e_fixture_cast(p_changes jsonb, p_key text)
RETURNS jsonb
LANGUAGE plpgsql
AS $function$
DECLARE
  v_a numeric;
BEGIN
  v_a := public.json_numeric(p_changes, 'price_amount');
  v_a := public.json_integer(p_changes, 'price_bp');
  v_a := coalesce(public.json_boolean(p_changes, 'price_negotiable'), false)::int;
  PERFORM public.json_uuid(p_changes, 'category_id');
  PERFORM public.json_uuid_array(p_changes, 'remove_photos');
  PERFORM (p_changes->>'title')::text;
  PERFORM array_agg(x::text) FROM jsonb_array_elements_text(p_changes->'tags') x;
  PERFORM array_agg(DISTINCT x::uuid) FROM jsonb_array_elements_text(v_list) x;
  v_a := (p_changes->>p_key)::numeric;
  v_a := (v_val->>'price_amount')::numeric;
  RETURN jsonb_build_object('ok', true);
END
$function$;

CREATE OR REPLACE FUNCTION public.json_numeric(p_json jsonb, p_key text)
RETURNS numeric
LANGUAGE plpgsql
AS $function$
BEGIN
  RETURN (p_json->>'price_amount')::numeric;
END
$function$;

DO $proof$
BEGIN
  PERFORM (to_jsonb(1)->>'x')::numeric;
  IF 'x' = '(p_changes->>''price_amount'')::numeric' THEN NULL; END IF;
END $proof$;
