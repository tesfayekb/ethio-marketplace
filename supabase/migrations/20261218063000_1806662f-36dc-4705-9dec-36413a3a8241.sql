-- cursor-stage3-b1 file 1: the messaging switches — a market's messaging_open and the incident pause `messages`.
-- e2e-areas: messages

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF to_regclass('public.markets') IS NULL
     OR to_regclass('public.pause_switches') IS NULL
     OR to_regclass('public.migration_marks') IS NULL
     OR to_regprocedure('public.pause_state()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: the markets, the pause switches, their reader or the mark table is missing';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261217160400') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: the ledger floor 20261217160400 is not marked';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261218080000') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: a mark at or past 20261218080000 is already recorded';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'markets' AND column_name = 'messaging_open'
  ) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: markets.messaging_open already exists';
  END IF;
  IF EXISTS (SELECT 1 FROM public.pause_switches WHERE switch NOT IN ('signups', 'posting', 'reveals')) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: a pause switch beyond the three is already there';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conrelid = 'public.pause_switches'::regclass AND conname = 'pause_switches_switch_check' AND contype = 'c'
  ) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: the switch name check of pause_switches is missing';
  END IF;
  -- the live body this file redeclares whole (rule 30): read as stored, carriage returns stripped
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = 'public.pause_state()'::regprocedure), chr(13), ''))
       IS DISTINCT FROM '49321c65d67437e420e410be4ee489e7' THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1: the live body of pause_state() is not the one this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- Every market ships with messaging off; turning one on is the closing phase's step, never this file's.
ALTER TABLE public.markets ADD COLUMN messaging_open boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.markets.messaging_open IS
  'Cursor stage 3 b1: whether people of this market may write to each other about an ad. Off by default; read by message_gate.';

-- The incident pause for messages: one more switch beside signups, posting and reveals.
ALTER TABLE public.pause_switches
  DROP CONSTRAINT pause_switches_switch_check,
  ADD CONSTRAINT pause_switches_switch_check CHECK (switch IN ('signups', 'posting', 'reveals', 'messages'));
INSERT INTO public.pause_switches (switch) VALUES ('messages');

-- pause_state(): the live body whole, with its fourth key.
CREATE OR REPLACE FUNCTION public.pause_state()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $reader$
  SELECT jsonb_build_object(
    'signups', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'signups'), false),
    'posting', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'posting'), false),
    'reveals', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'reveals'), false),
    'messages', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'messages'), false))
    FROM public.pause_switches s
$reader$;
COMMENT ON FUNCTION public.pause_state() IS
  'Cursor bundle C2a, Part C; stage 3 b1: which incident pauses are on — {signups, posting, reveals, messages}, four booleans, no actor and no time. Public: a screen says "closed for now" without a refusal first.';

REVOKE ALL ON FUNCTION public.pause_state() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pause_state() TO anon, authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-b1-file-1
DO $proof$
DECLARE
  v_before jsonb;
  v_after  jsonb;
  v_json   jsonb;
  v_sw     text;
  v_other  text;
  v_fn     text := 'public.pause_state()';
  v_state  text;
  v_msg    text;
BEGIN
  -- (a) the column: boolean, not null, off, and every market off after the file
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'markets' AND column_name = 'messaging_open'
       AND data_type = 'boolean' AND is_nullable = 'NO' AND column_default = 'false'
  ) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (a): markets.messaging_open differs';
  END IF;
  IF EXISTS (SELECT 1 FROM public.markets WHERE messaging_open) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (a): a market was left open';
  END IF;

  -- (b) the switches: the four rows, the new one not paused and never set
  IF (SELECT string_agg(s.switch, ',' ORDER BY s.switch) FROM public.pause_switches s)
       IS DISTINCT FROM 'messages,posting,reveals,signups'
     OR NOT EXISTS (
       SELECT 1 FROM public.pause_switches s
        WHERE s.switch = 'messages' AND NOT s.paused AND s.since IS NULL AND s.changed_by IS NULL
     ) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (b): the switch rows differ';
  END IF;

  -- (c) the reader: its grants, its flags and its body
  IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
     OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (c): the grants of pause_state() differ';
  END IF;
  IF NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}'
            FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (c): the flags of pause_state() differ';
  END IF;
  IF md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''))
       IS DISTINCT FROM '29ef3b3301d15bd834799e15c8b3db5a' THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (c): body of pause_state() is %',
      md5(replace((SELECT p.prosrc FROM pg_proc p WHERE p.oid = v_fn::regprocedure), chr(13), ''));
  END IF;

  -- (d) the answer: four keys, each switch alone moves its own key. The real rows are set inside a block
  -- that rolls back, so no expectation here depends on a real row's value.
  SELECT jsonb_object_agg(s.switch, s.paused) INTO v_before FROM public.pause_switches s;
  BEGIN
    UPDATE public.pause_switches SET paused = false WHERE switch IS NOT NULL;
    v_json := public.pause_state();
    IF (SELECT array_agg(k ORDER BY k) FROM jsonb_object_keys(v_json) k)
         IS DISTINCT FROM ARRAY['messages', 'posting', 'reveals', 'signups']
       OR v_json IS DISTINCT FROM jsonb_build_object('signups', false, 'posting', false, 'reveals', false, 'messages', false) THEN
      RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (d): the answer with every switch off differs';
    END IF;
    FOREACH v_sw IN ARRAY ARRAY['signups', 'posting', 'reveals', 'messages'] LOOP
      UPDATE public.pause_switches SET paused = true WHERE switch = v_sw;
      v_json := public.pause_state();
      IF (v_json ->> v_sw)::boolean IS DISTINCT FROM true THEN
        RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (d): the key of % did not move', v_sw;
      END IF;
      FOREACH v_other IN ARRAY ARRAY['signups', 'posting', 'reveals', 'messages'] LOOP
        IF v_other <> v_sw AND (v_json ->> v_other)::boolean IS DISTINCT FROM false THEN
          RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (d): the key of % moved with %', v_other, v_sw;
        END IF;
      END LOOP;
      UPDATE public.pause_switches SET paused = false WHERE switch = v_sw;
    END LOOP;
    -- a fifth name is refused by the table's own check
    BEGIN
      INSERT INTO public.pause_switches (switch) VALUES ('e2e-mig-nope');
      RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (d): a fifth switch name was taken';
    EXCEPTION WHEN check_violation THEN
      NULL;
    END;
    RAISE EXCEPTION 'cursor-stage3-b1-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
    IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-b1-file-1-proof-ok' THEN
      RAISE;
    END IF;
  END;

  -- (e) nothing the block set survived it
  SELECT jsonb_object_agg(s.switch, s.paused) INTO v_after FROM public.pause_switches s;
  IF v_after IS DISTINCT FROM v_before THEN
    RAISE EXCEPTION 'cursor-stage3-b1 file 1 proof (e): a switch set by the proof survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-b1-file-1

INSERT INTO public.migration_marks (version) VALUES ('20261218080000') ON CONFLICT DO NOTHING;
