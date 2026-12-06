-- Cursor stage 2, pull request B, part 2, file 1 of 6 — THE POLICY LISTS MEANING AND PIN: THE COLUMNS, THE CHECKS AND THE FLOOR (brief
-- docs/governance/briefs/cursor-stage2-b2.md, Part A; INC-1490, DEC-578).
--   1. screening_policy gains `refuses` and `allows` (text, not null, default empty; each at most 600 characters with no control character;
--      `allows` is empty unless `refuses` is set) and `pinned` (boolean, not null, default false), with a table CHECK that a pinned row is severe,
--      active and for every market. A code with an empty `refuses` is given to no judge.
--   2. screening_policy_floor is redeclared whole: its row rule protects every pinned row (never deleted, its code never changed, its pin never
--      cleared, its kind never moved off severe, never retired, never given a market; the CHECK above says the same for a write that skips it), and the literal provider_block leaves the function. Its statement
--      rule — one active severe code for every market always remains — is unchanged. Its raw word for a pinned row is pinnedCode; no caller reads
--      it, because the door refuses first (file 3).
--   The seed that pins the five shipped severe codes and gives every code its meaning is file 2; the two version functions are file 2s too.
-- K4: the proofs scratch codes are the proofs own, recorded here.
-- Chained after the mark 20261206040400; its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206040400') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1: the mark 20261206040400 must be applied first';
  END IF;
  IF to_regclass('public.screening_policy') IS NULL OR to_regprocedure('public.screening_policy_floor()') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1: the policy table and its floor must exist';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = 'public.screening_policy'::regclass AND a.attname IN ('refuses', 'allows', 'pinned') AND NOT a.attisdropped) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1: the policy columns already exist';
  END IF;
  -- the live body of the floor is the one this file redeclares (carriage returns stripped on both sides, law 13)
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_floor()'::regprocedure)
     IS DISTINCT FROM 'fbaa41e4b5e7b3e206e393dc404793dd' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1: the live screening_policy_floor body is not the one this file redeclares';
  END IF;
  -- the shipped severe codes stand severe, active and for every market (INC-1490s pre-check; file 2 pins them)
  IF (SELECT count(*) FROM public.screening_policy p
       WHERE p.code IN ('child_safety', 'intimate_no_consent', 'provider_block', 'trafficking', 'violence_terror') AND p.kind = 'severe' AND p.active AND p.country_code IS NULL) <> 5 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1: a shipped severe code is not severe, active and for every market';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the columns and the tables checks
ALTER TABLE public.screening_policy
  ADD COLUMN refuses text NOT NULL DEFAULT '',
  ADD COLUMN allows  text NOT NULL DEFAULT '',
  ADD COLUMN pinned  boolean NOT NULL DEFAULT false;
ALTER TABLE public.screening_policy
  ADD CONSTRAINT screening_policy_refuses_check CHECK (char_length(refuses) <= 600 AND refuses !~ '[[:cntrl:]]'),
  ADD CONSTRAINT screening_policy_allows_check CHECK (char_length(allows) <= 600 AND allows !~ '[[:cntrl:]]' AND (allows = '' OR refuses <> '')),
  ADD CONSTRAINT screening_policy_pinned_check CHECK (NOT pinned OR (kind = 'severe' AND active AND country_code IS NULL));
COMMENT ON COLUMN public.screening_policy.refuses IS
  'Cursor stage 2 B2: what the code refuses, in the judges'' words (at most 600 characters); empty = the code is given to no judge.';
COMMENT ON COLUMN public.screening_policy.allows IS
  'Cursor stage 2 B2: what stays allowed beside the code (at most 600 characters); empty unless refuses is set.';
COMMENT ON COLUMN public.screening_policy.pinned IS
  'Cursor stage 2 B2: a shipped severe code. A pinned row is severe, active and for every market, is never deleted, its code never changes and its pin is never cleared; no door sets or clears a pin.';

-- ------------------------------------------------------------ 2. the floor, whole
CREATE OR REPLACE FUNCTION public.screening_policy_floor()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $trigger$
BEGIN
  IF TG_LEVEL = 'ROW' THEN
    IF OLD.pinned
       AND (TG_OP = 'DELETE' OR NEW.code IS DISTINCT FROM OLD.code OR NOT NEW.pinned OR NEW.kind IS DISTINCT FROM 'severe'
            OR NOT NEW.active OR NEW.country_code IS NOT NULL) THEN
      RAISE EXCEPTION 'pinnedCode';
    END IF;
    IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
    RETURN NEW;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.kind = 'severe' AND p.active AND p.country_code IS NULL) THEN
    RAISE EXCEPTION 'severeCodeRequired';
  END IF;
  RETURN NULL;
END
$trigger$;
REVOKE ALL ON FUNCTION public.screening_policy_floor() FROM PUBLIC, anon, authenticated;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the columns, their defaults and the checks, on planted rows: the limits of refuses and allows (600 in, 601 out), a control character, an
--       allows with no refuses, a pinned row that is not severe, not active or has a market; a valid pinned scratch row stands.
--   (b) the floor: a pinned scratch row refuses a delete, a code change, a cleared pin and a kind, activity or market change, each with pinnedCode,
--       each leaving the row as it was; an edit of its meaning is allowed; an unpinned row is still deleted and retired.
--   (c) the floors body is the one the generator hashed (carriage returns stripped).
DO $proof$
DECLARE
  v_hex       text := replace(gen_random_uuid()::text, '-', '');
  v_tag       text;
  -- XZ: a scratch code no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code      character(2) := 'XZ';
  v_sql       text;
  v_want      text;
  v_got       text;
  v_msg       text;
BEGIN
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.screening_policy_floor()'::regprocedure)
     IS DISTINCT FROM '5b29dc4b82d2507889c1c5f1f7bd5540' THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (c): the floor''s body is not the one this file declares';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b21-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;

    -- (a) the columns and the checks
    SELECT string_agg(c.column_name || ':' || c.data_type || ':' || c.is_nullable || ':' || coalesce(c.column_default, ''), ' | ' ORDER BY c.column_name)
      INTO v_got
      FROM information_schema.columns c
     WHERE c.table_schema = 'public' AND c.table_name = 'screening_policy' AND c.column_name IN ('refuses', 'allows', 'pinned');
    v_want := 'allows:text:NO:''''::text | pinned:boolean:NO:false | refuses:text:NO:''''::text';
    IF v_got IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (a): the new columns are %', v_got;
    END IF;
    FOR v_sql, v_want IN VALUES
      (format('INSERT INTO public.screening_policy (code, kind, refuses) VALUES (%L, %L, %L)', 'e2e_mig_r601', 'rule', repeat('x', 601)), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES (%L, %L, %L, %L)', 'e2e_mig_a601', 'rule', 'x', repeat('x', 601)), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, refuses) VALUES (%L, %L, %L)', 'e2e_mig_tab', 'rule', 'a' || chr(9) || 'b'), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, refuses) VALUES (%L, %L, %L)', 'e2e_mig_lf', 'rule', 'a' || chr(10) || 'b'), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, allows) VALUES (%L, %L, %L)', 'e2e_mig_noref', 'rule', 'something stays allowed'), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES (%L, %L, %L, %L)', 'e2e_mig_ctl', 'rule', 'x', 'a' || chr(13)), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, pinned) VALUES (%L, %L, true)', 'e2e_mig_pinrule', 'rule'), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, pinned) VALUES (%L, %L, true)', 'e2e_mig_pinfixable', 'fixable'), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, pinned, active) VALUES (%L, %L, true, false)', 'e2e_mig_pinoff', 'severe'), '23514:%'),
      (format('INSERT INTO public.screening_policy (code, kind, pinned, country_code) VALUES (%L, %L, true, %L)', 'e2e_mig_pinmkt', 'severe', v_code), '23514:%')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (a): % answered % (wanted %)', left(v_sql, 90), v_got, v_want;
      END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (a): a refused row was written';
    END IF;
    -- the limits inner edge stands: 600 characters in refuses and in allows, and a valid pinned scratch row
    INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES ('e2e_mig_edge', 'rule', repeat('x', 600), repeat('y', 600));
    INSERT INTO public.screening_policy (code, kind, refuses, allows, pinned) VALUES ('e2e_mig_pin', 'severe', 'scratch refusal', 'scratch allowance', true);
    IF (SELECT count(*) FROM public.screening_policy WHERE code IN ('e2e_mig_edge', 'e2e_mig_pin')) <> 2
       OR NOT (SELECT p.pinned FROM public.screening_policy p WHERE p.code = 'e2e_mig_pin') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (a): the edge rows or the pinned scratch row are not on the table';
    END IF;

    -- (b) the floor, on the pinned scratch row
    FOR v_sql, v_want IN VALUES
      ('DELETE FROM public.screening_policy WHERE code = ''e2e_mig_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET code = ''e2e_mig_pin2'' WHERE code = ''e2e_mig_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET pinned = false WHERE code = ''e2e_mig_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET kind = ''rule'' WHERE code = ''e2e_mig_pin''', 'P0001:pinnedCode'),
      ('UPDATE public.screening_policy SET active = false WHERE code = ''e2e_mig_pin''', 'P0001:pinnedCode'),
      (format('UPDATE public.screening_policy SET country_code = %L WHERE code = %L', v_code, 'e2e_mig_pin'), 'P0001:pinnedCode')
    LOOP
      BEGIN
        EXECUTE v_sql;
        v_got := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_got := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_got NOT LIKE v_want THEN
        RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (b): % answered % (wanted %)', left(v_sql, 90), v_got, v_want;
      END IF;
    END LOOP;
    IF NOT EXISTS (SELECT 1 FROM public.screening_policy p
                    WHERE p.code = 'e2e_mig_pin' AND p.pinned AND p.kind = 'severe' AND p.active AND p.country_code IS NULL
                      AND p.refuses = 'scratch refusal' AND p.allows = 'scratch allowance') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (b): a refused change left the pinned row changed';
    END IF;
    UPDATE public.screening_policy SET refuses = 'a new meaning', allows = '' WHERE code = 'e2e_mig_pin';
    IF NOT EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = 'e2e_mig_pin' AND p.pinned AND p.refuses = 'a new meaning') THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (b): the meaning of a pinned row was not editable';
    END IF;
    -- an unpinned row goes as before: retired, then deleted; an unpinned severe row is retired and deleted while the other severe codes stand
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_edge';
    DELETE FROM public.screening_policy WHERE code = 'e2e_mig_edge';
    INSERT INTO public.screening_policy (code, kind) VALUES ('e2e_mig_sev', 'severe');
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_sev';
    DELETE FROM public.screening_policy WHERE code = 'e2e_mig_sev';
    IF EXISTS (SELECT 1 FROM public.screening_policy WHERE code IN ('e2e_mig_edge', 'e2e_mig_sev')) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof (b): an unpinned row was not retired and deleted';
    END IF;

    RAISE EXCEPTION 'stage2-b2-file-1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b2-file-1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE pinned) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 1 proof: the rollback left a scratch row, or a row is pinned before the seed';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206170000') ON CONFLICT DO NOTHING;
