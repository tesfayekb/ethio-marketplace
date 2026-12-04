-- Cursor stage 2, pull request A, part 4, file 1 of 8 — THE PERMISSIONS OF SCREENING, THE NEW DIALS AND THE PRIVATE NUMBER (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part A; docs/governance/stage2-spec.md §The dials, §The admin area).
--   1. the six permission rows of the resource screening, born planned and locked (the permission lane's form), then made live with their step:
--      view (no step), decide, dials, policy, stop, switch (a step each). `screening:mark` is not born here (DEC-563).
--   2. their first holders, copied at apply from the roles that hold the source row, each copy with the role editor's own audit row:
--      screening:view from listings:view, screening:decide from listings:review, screening:stop from operations:pause. dials, policy and
--      switch have no first holder (the super admin holds every permission). A database where a source has no holder copies nothing.
--   3. the two new site dials, sealed, with the spec's public values: appeal.window_days 14 (limits 7 to 30) and refused_tries.per_day 5
--      (limits 3 to 20).
--   4. the rate dial `appeal` (10 in 86400 seconds), the form of every rate dial a door counts: one rate_dials row, no registry entry.
--   5. screening_dial_private(text) (new, immutable, service only): true for a dial whose key holds pass_mark. It is the one definition of a
--      private number: a private dial's value and limits leave the database to a holder of screening:dials alone (the doors of the next files).
-- Chained after the mark 20261203220000; its own mark is the last line. Proofs read the rows this file makes; no scratch row is needed.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203220000') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: the mark 20261203220000 (cursor-stage2-a1, file 7) must be applied first';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.resources WHERE name = 'screening') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: the resource screening (cursor-stage2-a1, file 1) is missing';
  END IF;
  IF EXISTS (SELECT 1 FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: the resource screening already holds a permission row';
  END IF;
  IF EXISTS (SELECT 1 FROM public.rate_dials WHERE action = 'appeal') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: the rate dial appeal already exists';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_dials WHERE dial IN ('appeal.window_days', 'refused_tries.per_day')) THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: one of the two new screening dials already exists';
  END IF;
  IF to_regprocedure('public.screening_dial_private(text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: screening_dial_private already exists';
  END IF;
  -- the three source rows are live (a copy is made from a live row)
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
       WHERE r.name || ':' || p.action IN ('listings:view', 'listings:review', 'operations:pause') AND p.status = 'live') <> 3 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: a source permission (listings:view, listings:review, operations:pause) is not live';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the six rows, born planned and locked (the lane's defaults)
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM public.resources r
  CROSS JOIN (VALUES ('view'), ('decide'), ('dials'), ('policy'), ('stop'), ('switch')) AS v(action)
 WHERE r.name = 'screening'
ON CONFLICT (resource_id, action) DO NOTHING;

-- ------------------------------------------------------------ 2. made live, each with its step
DO $live$
DECLARE
  v_n integer;
BEGIN
  UPDATE public.permissions p
     SET status = 'live', assignable = true, requires_step_up = v.step
    FROM public.resources r, (VALUES
    ('screening', 'view', false),
    ('screening', 'decide', true),
    ('screening', 'dials', true),
    ('screening', 'policy', true),
    ('screening', 'stop', true),
    ('screening', 'switch', true)
  ) AS v(resource, action, step)
   WHERE r.id = p.resource_id AND r.name = v.resource AND p.action = v.action;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: % of the six rows were set live', v_n;
  END IF;
END $live$;

-- ------------------------------------------------------------ 3. every role holding a source receives the row, audited
DO $copy$
DECLARE
  v_grant  record;
  v_gone   integer;
  v_added  integer := 0;
  v_audit  integer;
  v_named  text := '';
BEGIN
  FOR v_grant IN
    SELECT rp.role_id, ro.name AS role_name, t.slug, t.source, tp.id AS permission_id
      FROM (VALUES
    ('screening:view', 'listings:view'),
    ('screening:decide', 'listings:review'),
    ('screening:stop', 'operations:pause')
      ) AS t(slug, source)
      JOIN public.resources sr ON sr.name = split_part(t.source, ':', 1)
      JOIN public.permissions sp ON sp.resource_id = sr.id AND sp.action = split_part(t.source, ':', 2)
      JOIN public.role_permissions rp ON rp.permission_id = sp.id
      JOIN public.roles ro ON ro.id = rp.role_id
      JOIN public.resources tr ON tr.name = split_part(t.slug, ':', 1)
      JOIN public.permissions tp ON tp.resource_id = tr.id AND tp.action = split_part(t.slug, ':', 2)
     ORDER BY ro.name, t.slug
  LOOP
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_grant.role_id, v_grant.permission_id
     WHERE NOT EXISTS (SELECT 1 FROM public.role_permissions x
                        WHERE x.role_id = v_grant.role_id AND x.permission_id = v_grant.permission_id);
    GET DIAGNOSTICS v_gone = ROW_COUNT;
    IF v_gone = 1 THEN
      PERFORM public.log_audit('role.permission_change', 'roles', v_grant.role_id::text,
        jsonb_build_object('role', v_grant.role_name, 'permission', v_grant.slug, 'granted', true,
                           'copied_from', v_grant.source));
      v_added := v_added + 1;
      v_named := v_named || CASE WHEN v_named = '' THEN '' ELSE ', ' END || v_grant.role_name || ' ' || v_grant.slug;
    END IF;
  END LOOP;
  -- read back, in its own statement: one audit row per copy made here
  SELECT count(*) INTO v_audit FROM public.audit_log a
   WHERE a.action = 'role.permission_change' AND a.entity_type = 'roles' AND a.created_at >= now()
     AND (a.meta ->> 'granted')::boolean IS TRUE AND a.meta ? 'copied_from'
     AND a.meta ->> 'permission' LIKE 'screening:%';
  IF v_audit <> v_added THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1: % copy(ies) made but % audit row(s) written', v_added, v_audit;
  END IF;
  RAISE NOTICE 'cursor-stage2-a4 file 1: % copy(ies) with their audit rows read back: %', v_added, v_named;
END $copy$;

-- ------------------------------------------------------------ 4. the dials: the rate dial and the two site rows
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('appeal', 10, 86400);
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('appeal.window_days', NULL, 14, 7, 30, false, true),
  ('refused_tries.per_day', NULL, 5, 3, 20, false, true);

-- ------------------------------------------------------------ 5. the one definition of a private number
CREATE FUNCTION public.screening_dial_private(p_dial text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $function$
  SELECT p_dial IS NOT NULL AND position('pass_mark' IN p_dial) > 0
$function$;
COMMENT ON FUNCTION public.screening_dial_private(text) IS
  'Cursor stage 2 A4: the one definition of a private screening number: a dial whose key holds pass_mark. Its value, floor and ceiling are returned only to a holder of screening:dials. Service role only.';
REVOKE ALL ON FUNCTION public.screening_dial_private(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_dial_private(text) TO service_role;

-- ------------------------------------------------------------ PROOFS (read the rows this file made; scratch rows only for the reader)
--   (a) the six rows: live, assignable, their step as declared, exactly once; no `mark` row.
--   (b) every role holding a source holds the row; no row asks a weaker step than its source; every copy has its audit row (own statement).
--   (c) the dials as declared; the rate dial.
--   (d) screening_dial_private: true for the pass-mark keys, false for the others and for NULL; every dial row born unsealed is private;
--       immutable, definer-free, the service role's alone.
DO $proof$
DECLARE
  v_r     record;
  v_n     integer;
BEGIN
  -- (a)
  FOR v_r IN SELECT * FROM (VALUES
    ('screening:view', false), ('screening:decide', true), ('screening:dials', true),
    ('screening:policy', true), ('screening:stop', true), ('screening:switch', true)) AS t(slug, step)
  LOOP
    SELECT count(*) INTO v_n FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE r.name || ':' || p.action = v_r.slug AND p.status = 'live' AND p.assignable AND p.requires_step_up = v_r.step;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (a): % is not live, assignable and step % exactly once', v_r.slug, v_r.step;
    END IF;
  END LOOP;
  SELECT count(*) INTO v_n FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name = 'screening';
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (a): the resource screening holds % rows (wanted six)', v_n;
  END IF;
  -- (b)
  FOR v_r IN SELECT * FROM (VALUES
    ('screening:view', 'listings:view'), ('screening:decide', 'listings:review'), ('screening:stop', 'operations:pause')) AS t(slug, source)
  LOOP
    IF EXISTS (SELECT 1
                 FROM public.role_permissions rp
                 JOIN public.permissions sp ON sp.id = rp.permission_id
                 JOIN public.resources sr ON sr.id = sp.resource_id AND sr.name || ':' || sp.action = v_r.source
                WHERE NOT EXISTS (SELECT 1 FROM public.role_permissions x
                                    JOIN public.permissions tp ON tp.id = x.permission_id
                                    JOIN public.resources tr ON tr.id = tp.resource_id
                                   WHERE x.role_id = rp.role_id AND tr.name || ':' || tp.action = v_r.slug)) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (b): a role holds % but not %', v_r.source, v_r.slug;
    END IF;
    IF (SELECT p.requires_step_up FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name || ':' || p.action = v_r.source)
       AND NOT (SELECT p.requires_step_up FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id WHERE r.name || ':' || p.action = v_r.slug) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (b): % asks a weaker step than its source %', v_r.slug, v_r.source;
    END IF;
  END LOOP;
  -- (b) each copy's audit row, in its own statement
  FOR v_r IN
    SELECT rp.role_id, t.slug, t.source
      FROM (VALUES ('screening:view', 'listings:view'), ('screening:decide', 'listings:review'), ('screening:stop', 'operations:pause')) AS t(slug, source)
      JOIN public.permissions tp ON true
      JOIN public.resources tr ON tr.id = tp.resource_id AND tr.name || ':' || tp.action = t.slug
      JOIN public.role_permissions rp ON rp.permission_id = tp.id
  LOOP
    SELECT count(*) INTO v_n FROM public.audit_log a
     WHERE a.action = 'role.permission_change' AND a.entity_type = 'roles' AND a.entity_id = v_r.role_id::text
       AND a.meta ->> 'permission' = v_r.slug AND (a.meta ->> 'granted')::boolean IS TRUE AND a.meta ->> 'copied_from' = v_r.source;
    IF v_n < 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (b): the copy of % to role % has no audit row', v_r.slug, v_r.role_id;
    END IF;
  END LOOP;
  -- (c)
  IF (SELECT string_agg(dial || ':' || value || ':' || floor || ':' || ceiling || ':' || is_switch || ':' || sealed, ',' ORDER BY dial)
        FROM public.screening_dials WHERE country_code IS NULL AND dial IN ('appeal.window_days', 'refused_tries.per_day'))
       IS DISTINCT FROM 'appeal.window_days:14:7:30:false:true,refused_tries.per_day:5:3:20:false:true'
     OR (SELECT count(*) FROM public.rate_dials WHERE action = 'appeal' AND max_count = 10 AND window_seconds = 86400) <> 1
     OR (SELECT count(*) FROM public.screening_dials WHERE country_code IS NULL) <> 6 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (c): a dial or the rate dial is not as this file declares it';
  END IF;
  IF public.screening_dial('appeal.window_days') <> 14 OR public.screening_dial('refused_tries.per_day') <> 5 THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (c): the reader does not answer the new dials';
  END IF;
  -- (d)
  IF NOT (public.screening_dial_private('first.pass_mark.new') AND public.screening_dial_private('second.pass_mark')
          AND public.screening_dial_private('e2e.x.pass_mark.y'))
     OR public.screening_dial_private('tries.max') OR public.screening_dial_private('auto_decide.listing')
     OR public.screening_dial_private('appeal.window_days') OR public.screening_dial_private('refused_tries.per_day')
     OR public.screening_dial_private(NULL) THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (d): screening_dial_private does not tell the pass marks from the rest';
  END IF;
  IF EXISTS (SELECT 1 FROM public.screening_dials d WHERE NOT d.sealed AND NOT public.screening_dial_private(d.dial)) THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (d): a dial row born unsealed is not private';
  END IF;
  IF (SELECT p.provolatile::text || p.prosecdef::text FROM pg_proc p WHERE p.oid = 'public.screening_dial_private(text)'::regprocedure) IS DISTINCT FROM 'ifalse'
     OR has_function_privilege('anon', 'public.screening_dial_private(text)'::regprocedure, 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.screening_dial_private(text)'::regprocedure, 'EXECUTE')
     OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = 'public.screening_dial_private(text)'::regprocedure)) a WHERE a.grantee = 0)
     OR NOT has_function_privilege('service_role', 'public.screening_dial_private(text)'::regprocedure, 'EXECUTE') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 1 proof (d): screening_dial_private is not an immutable, invoker, service-only function';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070000') ON CONFLICT DO NOTHING;
