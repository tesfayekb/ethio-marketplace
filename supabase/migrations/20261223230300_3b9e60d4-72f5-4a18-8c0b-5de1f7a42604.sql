-- e2e-areas: admin-roles
-- cursor-stage3-x2 file 4 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 6, THE PERMISSIONS (DEC-684, DEC-690): support, privacy_requests, legal_requests, standing and conversations with
--   their twelve actions, live with this set's doors; conversations:read asks the fresh second sign-in. No role is given one.
-- Chained after the mark 20261224030200; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224030200') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 4: the mark 20261224030200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224030300') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 4: a mark at or past 20261224030300 is already recorded';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

DO $names$
BEGIN
  IF EXISTS (SELECT 1 FROM public.resources r WHERE r.name IN ('support', 'privacy_requests', 'legal_requests', 'standing', 'conversations')) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 4: one of the five resources already exists';
  END IF;
END
$names$;

-- ------------------------------------------------------------ 1. the resources and the permissions, born planned and locked
INSERT INTO public.resources (name, description) VALUES
  ('support', 'The support desk''s cases and its approved answers'),
  ('privacy_requests', 'The privacy desk''s cases'),
  ('legal_requests', 'The legal desk''s cases'),
  ('standing', 'A person''s strikes, limits and pauses, and the cases about them'),
  ('conversations', 'Conversations between people, and the one logged door that reads them');
INSERT INTO public.permissions (resource_id, action)
SELECT r.id, v.action FROM (VALUES ('support', 'view', false), ('support', 'work', false), ('support', 'answers', true), ('privacy_requests', 'view', false), ('privacy_requests', 'work', false), ('legal_requests', 'view', false), ('legal_requests', 'work', false), ('standing', 'view', false), ('standing', 'decide', true), ('conversations', 'view', false), ('conversations', 'read', true), ('conversations', 'act', true)) AS v (resource, action, step)
  JOIN public.resources r ON r.name = v.resource;

-- ------------------------------------------------------------ 2. live with this set's doors; no role is given one here (a super admin holds every
-- permission; the operator gives the rest in the Roles console)
DO $live$
DECLARE
  v_n integer;
BEGIN
  UPDATE public.permissions p
     SET status = 'live', assignable = true, requires_step_up = v.step
    FROM public.resources r, (VALUES ('support', 'view', false), ('support', 'work', false), ('support', 'answers', true), ('privacy_requests', 'view', false), ('privacy_requests', 'work', false), ('legal_requests', 'view', false), ('legal_requests', 'work', false), ('standing', 'view', false), ('standing', 'decide', true), ('conversations', 'view', false), ('conversations', 'read', true), ('conversations', 'act', true)) AS v (resource, action, step)
   WHERE r.id = p.resource_id AND r.name = v.resource AND p.action = v.action;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 12 THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 4: % permissions were set live', v_n;
  END IF;
END
$live$;

-- >>> BEGIN PROOF cursor-stage3-x2-file-4
-- the 12 rows stand live, assignable and with their step-up, each once, and no role holds one
DO $proof$
DECLARE
  v_n integer;
BEGIN
  SELECT count(*) INTO v_n
    FROM (VALUES ('support', 'view', false), ('support', 'work', false), ('support', 'answers', true), ('privacy_requests', 'view', false), ('privacy_requests', 'work', false), ('legal_requests', 'view', false), ('legal_requests', 'work', false), ('standing', 'view', false), ('standing', 'decide', true), ('conversations', 'view', false), ('conversations', 'read', true), ('conversations', 'act', true)) AS v (resource, action, step)
    JOIN public.resources r ON r.name = v.resource
    JOIN public.permissions p ON p.resource_id = r.id AND p.action = v.action
   WHERE p.status = 'live' AND p.assignable AND p.requires_step_up = v.step;
  IF v_n <> 12 THEN RAISE EXCEPTION 'cursor-stage3-x2 file 4 proof: % rows stand as declared', v_n; END IF;
  SELECT count(*) INTO v_n FROM public.role_permissions rp JOIN public.permissions p ON p.id = rp.permission_id
    JOIN public.roles o ON o.id = rp.role_id AND o.name NOT LIKE 'e2e-mig-%'
    JOIN public.resources r ON r.id = p.resource_id WHERE r.name IN ('support', 'privacy_requests', 'legal_requests', 'standing', 'conversations');
  IF v_n <> 0 THEN RAISE EXCEPTION 'cursor-stage3-x2 file 4 proof: % roles were given one', v_n; END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-4
INSERT INTO public.migration_marks (version) VALUES ('20261224030300') ON CONFLICT DO NOTHING;
