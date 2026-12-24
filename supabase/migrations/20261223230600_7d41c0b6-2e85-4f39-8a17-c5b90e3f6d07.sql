-- e2e-areas: messages, my-listings
-- cursor-stage3-x2 file 7 (docs/governance/briefs/cursor-stage3-x2.md):
--   contract 8, SHOPS AND THEIR MEMBERS (DEC-660, DEC-497): the shop, its people, each role's rights as rows and the one
--   function that answers a right, the join codes kept as hashes, a conversation's assignee, the activity log, and the doors.
--   The feature shops stays off in every market.
-- Chained after the mark 20261224030500; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261224030500') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 7: the mark 20261224030500 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version >= '20261224030600') THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 7: a mark at or past 20261224030600 is already recorded';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the dials and the event
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('shop_members_max', NULL, 10, 1, 100, false, true),
  ('join_code_minutes', NULL, 15, 5, 60, false, true);
INSERT INTO public.rate_dials (action, max_count, window_seconds) VALUES ('shop_member_try', 10, 3600), ('shop_change', 60, 3600);
INSERT INTO public.notice_events (event, audience, resource, action, hourly_cap, grp, priority, panel, locked) VALUES
  ('shop.member_changed', 'member', NULL, NULL, 20, 'account', 'important', 'selling', true);
INSERT INTO public.notice_event_channels (event, channel, may_mute, enabled) VALUES ('shop.member_changed', 'email', false, true);

-- ------------------------------------------------------------ 2. the shop, its people, the roles' rights, the join codes, the activity
CREATE TABLE public.shops (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id          uuid NOT NULL UNIQUE REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  -- closed by its owner; suspended by a person of the staff, who alone ends it
  state             text NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'closed', 'suspended')),
  home_country_code character(2) NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.shops IS
  'cursor-stage3-x2 (DEC-660): a seller''s selling identity as a record: its owner, its country, its state. Its name is the seller''s own, read where it is shown, never copied here. Service role only.';
CREATE INDEX shops_country_idx ON public.shops (home_country_code);
REVOKE ALL ON public.shops FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.shops TO service_role;
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
CREATE POLICY shops_deny_select ON public.shops FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY shops_deny_insert ON public.shops FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY shops_deny_update ON public.shops FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY shops_deny_delete ON public.shops FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER shops_updated_at BEFORE UPDATE ON public.shops
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.shop_role_rights (
  role       text NOT NULL CHECK (role IN ('owner', 'manager', 'agent')),
  right_name text NOT NULL CHECK (right_name IN ('messages', 'settings', 'members')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (role, right_name)
);
COMMENT ON TABLE public.shop_role_rights IS
  'cursor-stage3-x2 (DEC-660): what each role of a shop may do, one row per role and right; shop_right alone reads it. Service role only.';
REVOKE ALL ON public.shop_role_rights FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.shop_role_rights TO service_role;
ALTER TABLE public.shop_role_rights ENABLE ROW LEVEL SECURITY;
CREATE POLICY shop_role_rights_deny_select ON public.shop_role_rights FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY shop_role_rights_deny_insert ON public.shop_role_rights FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY shop_role_rights_deny_update ON public.shop_role_rights FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY shop_role_rights_deny_delete ON public.shop_role_rights FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER shop_role_rights_updated_at BEFORE UPDATE ON public.shop_role_rights
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.shop_role_rights (role, right_name) VALUES
  ('owner', 'messages'), ('manager', 'messages'), ('agent', 'messages'),
  ('owner', 'settings'), ('manager', 'settings'),
  ('owner', 'members');

CREATE TABLE public.shop_people (
  shop_id           uuid NOT NULL REFERENCES public.shops (id) ON DELETE CASCADE,
  user_id           uuid NOT NULL REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  role              text NOT NULL CHECK (role IN ('owner', 'manager', 'agent')),
  home_country_code character(2) NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (shop_id, user_id)
);
COMMENT ON TABLE public.shop_people IS
  'cursor-stage3-x2 (DEC-660): a shop''s members and each one''s role, its owner among them. Service role only.';
CREATE INDEX shop_people_user_idx ON public.shop_people (user_id);
CREATE UNIQUE INDEX shop_people_one_owner_idx ON public.shop_people (shop_id) WHERE role = 'owner';
REVOKE ALL ON public.shop_people FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.shop_people TO service_role;
ALTER TABLE public.shop_people ENABLE ROW LEVEL SECURITY;
CREATE POLICY shop_people_deny_select ON public.shop_people FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY shop_people_deny_insert ON public.shop_people FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY shop_people_deny_update ON public.shop_people FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY shop_people_deny_delete ON public.shop_people FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER shop_people_updated_at BEFORE UPDATE ON public.shop_people
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.join_codes (
  user_id           uuid PRIMARY KEY REFERENCES public.profiles (user_id) ON DELETE CASCADE,
  code_hash         text NOT NULL UNIQUE CHECK (code_hash ~ '^[0-9a-f]{64}$'),
  ends_at           timestamptz NOT NULL,
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.join_codes IS
  'cursor-stage3-x2 (DEC-660): the one short-lived code a person shows to a shop to be added to it, kept as its hash alone; a new one replaces it and its use removes it. Service role only.';
REVOKE ALL ON public.join_codes FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.join_codes TO service_role;
ALTER TABLE public.join_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY join_codes_deny_select ON public.join_codes FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY join_codes_deny_insert ON public.join_codes FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY join_codes_deny_update ON public.join_codes FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY join_codes_deny_delete ON public.join_codes FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER join_codes_updated_at BEFORE UPDATE ON public.join_codes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER TABLE public.conversations ADD COLUMN assignee_id uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL;
COMMENT ON COLUMN public.conversations.assignee_id IS
  'cursor-stage3-x2 (DEC-660): the shop''s member who has this conversation, null while nobody does or the seller has no shop. Written by shop_assign alone.';
CREATE INDEX conversations_assignee_idx ON public.conversations (assignee_id) WHERE assignee_id IS NOT NULL;
ALTER TABLE public.conversation_parties ADD COLUMN marks_from bigint NOT NULL DEFAULT 0 CHECK (marks_from >= 0);
COMMENT ON COLUMN public.conversation_parties.marks_from IS
  'cursor-stage3-x2 (contract 8): the number this person''s seen mark began at: above 0 for a shop''s member who joined after the conversation began, who has read nothing until the mark passes it.';

CREATE TABLE public.shop_activity_rows (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_id           uuid NOT NULL REFERENCES public.shops (id) ON DELETE CASCADE,
  -- who did it: null once the account is gone, and for the staff
  actor_id          uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  kind              text NOT NULL CHECK (kind IN ('opened', 'closed', 'reopened', 'suspended', 'member_added', 'role_set', 'member_removed',
                                                  'member_left', 'assigned', 'unassigned')),
  member_id         uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  role              text NULL CHECK (role IN ('owner', 'manager', 'agent')),
  role_before       text NULL CHECK (role_before IN ('owner', 'manager', 'agent')),
  conversation_id   uuid NULL REFERENCES public.conversations (id) ON DELETE SET NULL,
  home_country_code character(2) NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.shop_activity_rows IS
  'cursor-stage3-x2 (DEC-660): every change of a shop''s state, members, roles and assignments, written in the change''s own transaction by shop_log. Service role only.';
CREATE INDEX shop_activity_rows_shop_idx ON public.shop_activity_rows (shop_id, created_at DESC, id DESC);
CREATE INDEX shop_activity_rows_actor_idx ON public.shop_activity_rows (actor_id);
CREATE INDEX shop_activity_rows_member_idx ON public.shop_activity_rows (member_id);
CREATE INDEX shop_activity_rows_conversation_idx ON public.shop_activity_rows (conversation_id);
REVOKE ALL ON public.shop_activity_rows FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.shop_activity_rows TO service_role;
ALTER TABLE public.shop_activity_rows ENABLE ROW LEVEL SECURITY;
CREATE POLICY shop_activity_rows_deny_select ON public.shop_activity_rows FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY shop_activity_rows_deny_insert ON public.shop_activity_rows FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY shop_activity_rows_deny_update ON public.shop_activity_rows FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY shop_activity_rows_deny_delete ON public.shop_activity_rows FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER shop_activity_rows_updated_at BEFORE UPDATE ON public.shop_activity_rows
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 3. the one answer to "may this person do this in this shop now", and the gate every shop door asks
CREATE FUNCTION public.second_factor_ready(p_person uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $ready$
  -- the shell's own test (door_context): a verified authenticator app
  SELECT EXISTS (SELECT 1 FROM auth.mfa_factors f
                  WHERE f.user_id = p_person AND f.status::text = 'verified' AND f.factor_type::text = 'totp')
$ready$;
COMMENT ON FUNCTION public.second_factor_ready(uuid) IS
  'cursor-stage3-x2 (contract 8): whether a person has a verified authenticator app.';
REVOKE ALL ON FUNCTION public.second_factor_ready(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.second_factor_ready(uuid) TO service_role;

CREATE FUNCTION public.shop_right(p_person uuid, p_shop uuid, p_right text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $right$
  SELECT EXISTS (
    SELECT 1 FROM public.shop_people m
      JOIN public.shops s ON s.id = m.shop_id
      JOIN public.shop_role_rights r ON r.role = m.role AND r.right_name = p_right
     WHERE m.shop_id = p_shop AND m.user_id = p_person
       AND NOT public.account_is_deactivated(p_person)
       -- a member speaks for a shop that is open and whose owner may speak: the shop is never a way round the owner's own stop
       AND (p_right <> 'messages' OR m.role = 'owner'
            OR (s.state = 'open' AND NOT public.account_is_deactivated(s.owner_id) AND NOT public.message_frozen(s.owner_id)
                AND NOT EXISTS (SELECT 1 FROM public.standing_limits lm WHERE lm.person_id = s.owner_id AND lm.track = 'messaging'
                                   AND lm.ended_at IS NULL AND lm.ends_at = 'infinity'))))
$right$;
COMMENT ON FUNCTION public.shop_right(uuid, uuid, text) IS
  'cursor-stage3-x2 (contract 8, CF-SHOP-2): whether a person holds a right in a shop now, by the role''s rows; asked on every call, held nowhere.';
REVOKE ALL ON FUNCTION public.shop_right(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_right(uuid, uuid, text) TO service_role;

CREATE FUNCTION public.shop_gate(p_person uuid, p_shop uuid, p_right text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $gate$
BEGIN
  -- a shop the caller is not in answers as one that is not there
  IF NOT EXISTS (SELECT 1 FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = p_person) THEN
    PERFORM public.door_refuse('shopNotFound');
  END IF;
  -- a null right asks for membership alone
  IF p_right IS NULL THEN
    RETURN;
  END IF;
  IF NOT public.shop_right(p_person, p_shop, p_right) THEN PERFORM public.door_refuse('permissionDenied', p_right); END IF;
  IF p_right IN ('settings', 'members') AND NOT public.second_factor_ready(p_person) THEN PERFORM public.door_refuse('twoStepRequired'); END IF;
END
$gate$;
COMMENT ON FUNCTION public.shop_gate(uuid, uuid, text) IS
  'cursor-stage3-x2 (contract 8): a shop door''s gate: the caller is in the shop, holds the right now (shop_right), and has two-step sign-in where the right changes the shop.';
REVOKE ALL ON FUNCTION public.shop_gate(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_gate(uuid, uuid, text) TO service_role;

CREATE FUNCTION public.notice_people(p_event text, p_person uuid, p_shop uuid DEFAULT NULL, p_conversation uuid DEFAULT NULL)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $people$
  -- a person is themselves
  SELECT p_person WHERE p_shop IS NULL AND p_person IS NOT NULL
  UNION
  -- a shop: its owner for its members' changes, its owner and managers for a strike, else whoever has the conversation or, while nobody has, all who answer
  SELECT m.user_id FROM public.shop_people m
   WHERE m.shop_id = p_shop
     AND CASE p_event
           WHEN 'shop.member_changed' THEN m.role = 'owner'
           WHEN 'shop.strike' THEN m.role IN ('owner', 'manager')
           ELSE public.shop_right(m.user_id, p_shop, 'messages')
                AND (m.user_id = (SELECT c.assignee_id FROM public.conversations c WHERE c.id = p_conversation)
                     OR NOT EXISTS (SELECT 1 FROM public.conversations c
                                     WHERE c.id = p_conversation AND public.shop_right(c.assignee_id, p_shop, 'messages')))
         END
$people$;
COMMENT ON FUNCTION public.notice_people(text, uuid, uuid, uuid) IS
  'cursor-stage3-x2 (contract 10): who is told for a party and an event: a person, or the shop''s people the event is for. A desk''s staff are told by the event''s permission, as every staff event is. The caller writes one notice per person through notify_emit.';
REVOKE ALL ON FUNCTION public.notice_people(text, uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.notice_people(text, uuid, uuid, uuid) TO service_role;

CREATE FUNCTION public.shop_log(p_shop uuid, p_actor uuid, p_kind text, p_member uuid DEFAULT NULL, p_role text DEFAULT NULL,
                                p_role_before text DEFAULT NULL, p_conversation uuid DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $log$
DECLARE
  v_id  uuid;
  v_who uuid;
BEGIN
  INSERT INTO public.shop_activity_rows (shop_id, actor_id, kind, member_id, role, role_before, conversation_id, home_country_code)
  SELECT s.id, p_actor, p_kind, p_member, p_role, p_role_before, p_conversation, s.home_country_code FROM public.shops s WHERE s.id = p_shop
  RETURNING id INTO v_id;
  IF p_kind IN ('member_added', 'role_set', 'member_removed', 'member_left') THEN
    FOR v_who IN SELECT public.notice_people('shop.member_changed', NULL, p_shop) LOOP
      PERFORM public.notify_emit('shop.member_changed', v_who, NULL, 'shop:' || v_id::text, jsonb_build_object('shop', p_shop::text, 'action', p_kind));
    END LOOP;
  END IF;
  RETURN v_id;
END
$log$;
COMMENT ON FUNCTION public.shop_log(uuid, uuid, text, uuid, text, text, uuid) IS
  'cursor-stage3-x2 (contract 8): writes one row of a shop''s activity, and tells its owner of a change among its members.';
REVOKE ALL ON FUNCTION public.shop_log(uuid, uuid, text, uuid, text, text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_log(uuid, uuid, text, uuid, text, text, uuid) TO service_role;

CREATE FUNCTION public.shop_assign(p_shop uuid, p_conversation uuid, p_member uuid, p_actor uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $assign$
DECLARE
  v_was uuid;
BEGIN
  -- the shop, then the conversation, then the member: the order a member's leaving takes them
  PERFORM 1 FROM public.shops s WHERE s.id = p_shop FOR SHARE;
  SELECT c.assignee_id INTO v_was
    FROM public.conversations c JOIN public.shops s ON s.owner_id = c.seller_id
   WHERE c.id = p_conversation AND s.id = p_shop FOR UPDATE OF c;
  IF NOT FOUND OR v_was IS NOT DISTINCT FROM p_member THEN
    RETURN false;
  END IF;
  IF p_member IS NOT NULL THEN
    PERFORM 1 FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = p_member FOR KEY SHARE;
    IF NOT FOUND THEN
      RETURN false;
    END IF;
  END IF;
  UPDATE public.conversations c SET assignee_id = p_member WHERE c.id = p_conversation;
  PERFORM public.shop_log(p_shop, p_actor, CASE WHEN p_member IS NULL THEN 'unassigned' ELSE 'assigned' END, coalesce(p_member, v_was), NULL, NULL, p_conversation);
  RETURN true;
END
$assign$;
COMMENT ON FUNCTION public.shop_assign(uuid, uuid, uuid, uuid) IS
  'cursor-stage3-x2 (contracts 8, 9): the one writer of a conversation''s assignee, with its activity row; false when nothing changes.';
REVOKE ALL ON FUNCTION public.shop_assign(uuid, uuid, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_assign(uuid, uuid, uuid, uuid) TO service_role;

CREATE FUNCTION public.shop_part(p_shop uuid, p_member uuid, p_actor uuid, p_kind text)
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $part$
DECLARE
  v_role text;
  v_conv uuid;
BEGIN
  -- the shop first, as shop_member_add takes it
  PERFORM 1 FROM public.shops s WHERE s.id = p_shop FOR NO KEY UPDATE;
  SELECT m.role INTO v_role FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = p_member;
  IF NOT FOUND THEN PERFORM public.door_refuse('memberNotFound'); END IF;
  IF v_role = 'owner' THEN PERFORM public.door_refuse('ownerStays'); END IF;
  -- the row first: shop_assign holds it while it gives a conversation, so what this loop reads after it is all of them
  DELETE FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = p_member;
  FOR v_conv IN
    SELECT c.id FROM public.conversations c JOIN public.shops s ON s.owner_id = c.seller_id
     WHERE s.id = p_shop AND c.assignee_id = p_member ORDER BY c.id
  LOOP
    PERFORM public.shop_assign(p_shop, v_conv, NULL, p_actor);
  END LOOP;
  PERFORM public.shop_log(p_shop, p_actor, p_kind, p_member, NULL, v_role);
END
$part$;
COMMENT ON FUNCTION public.shop_part(uuid, uuid, uuid, text) IS
  'cursor-stage3-x2 (contract 8): a member''s leaving, removed or by themselves: their conversations go back to nobody and the row goes, in one transaction. Their own marks stay, and open nothing: every door asks the right again.';
REVOKE ALL ON FUNCTION public.shop_part(uuid, uuid, uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.shop_part(uuid, uuid, uuid, text) TO service_role;

CREATE FUNCTION public.join_code_hash(p_code text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $hash$
  -- as a person types it: either case, with a space or a hyphen; null when it is not of a code's shape
  SELECT CASE WHEN c.code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$' THEN encode(sha256(convert_to(c.code, 'UTF8')), 'hex') END
    FROM (SELECT upper(regexp_replace(p_code, '[[:space:]-]', '', 'g')) AS code) c
$hash$;
COMMENT ON FUNCTION public.join_code_hash(text) IS
  'cursor-stage3-x2 (contract 8): a join code''s hash, the only form it is kept in; null for a text that is not a code.';
REVOKE ALL ON FUNCTION public.join_code_hash(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_code_hash(text) TO service_role;

CREATE FUNCTION public.join_code_holder(p_code text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $holder$
  SELECT j.user_id FROM public.join_codes j
   WHERE j.code_hash = public.join_code_hash(p_code) AND j.ends_at > now() AND NOT public.account_is_deactivated(j.user_id)
$holder$;
COMMENT ON FUNCTION public.join_code_holder(text) IS
  'cursor-stage3-x2 (contract 8): whose live join code this is; null alike for an unknown, an ended and a used one.';
REVOKE ALL ON FUNCTION public.join_code_holder(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.join_code_holder(text) TO service_role;


-- ------------------------------------------------------------ 4. the shop's own doors
CREATE FUNCTION public.shop_open()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_country character(2);
  v_shop    uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  SELECT p.home_country_code INTO v_country FROM public.profiles p WHERE p.user_id = v_ctx.uid;
  IF v_country IS NULL OR NOT public.market_feature_on(v_country, 'shops') THEN PERFORM public.door_refuse('featureOff'); END IF;
  -- the shop's name is the seller's own
  IF public.seller_public_alias(v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('noPublicName'); END IF;
  INSERT INTO public.shops (owner_id, home_country_code) VALUES (v_ctx.uid, v_country) ON CONFLICT (owner_id) DO NOTHING RETURNING id INTO v_shop;
  IF v_shop IS NULL THEN PERFORM public.door_refuse('shopExists'); END IF;
  INSERT INTO public.shop_people (shop_id, user_id, role, home_country_code) VALUES (v_shop, v_ctx.uid, 'owner', v_country);
  PERFORM public.shop_log(v_shop, v_ctx.uid, 'opened');
  RETURN jsonb_build_object('ok', true, 'shop', v_shop);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_open', 'shop_change', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_open() IS
  'cursor-stage3-x2 (contract 8): opens the caller''s shop where their market has shops on; their ads are the shop''s by its owner, so no ad row changes.';
REVOKE ALL ON FUNCTION public.shop_open() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_open() TO authenticated, service_role;

CREATE FUNCTION public.shop_state_set(p_shop uuid, p_open boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_state text;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_open IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT s.state INTO v_state FROM public.shops s WHERE s.id = p_shop FOR NO KEY UPDATE;
  IF v_state = 'suspended' THEN PERFORM public.door_refuse('shopSuspended'); END IF;
  IF (v_state = 'open') = p_open THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  UPDATE public.shops s SET state = CASE WHEN p_open THEN 'open' ELSE 'closed' END WHERE s.id = p_shop;
  PERFORM public.shop_log(p_shop, v_ctx.uid, CASE WHEN p_open THEN 'reopened' ELSE 'closed' END);
  RETURN jsonb_build_object('ok', true, 'state', CASE WHEN p_open THEN 'open' ELSE 'closed' END);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_state_set', 'shop_change', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_state_set(uuid, boolean) IS
  'cursor-stage3-x2 (contract 8): the owner closes the shop or opens it again; one a person of the staff suspended stays so.';
REVOKE ALL ON FUNCTION public.shop_state_set(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_state_set(uuid, boolean) TO authenticated, service_role;


-- ------------------------------------------------------------ 5. joining, by a code and no typed address
CREATE FUNCTION public.join_code_make()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_code  text := '';
  v_bytes bytea := extensions.gen_random_bytes(16);
  v_chars constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_ends  timestamptz;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  -- the shop's owner sees this name before adding
  IF public.seller_public_alias(v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('noPublicName'); END IF;
  FOR i IN 0..7 LOOP
    v_code := v_code || substr(v_chars, 1 + (get_byte(v_bytes, 2 * i) * 256 + get_byte(v_bytes, 2 * i + 1)) % char_length(v_chars), 1);
  END LOOP;
  v_ends := now() + make_interval(mins => public.screening_dial('join_code_minutes')::integer);
  INSERT INTO public.join_codes (user_id, code_hash, ends_at, home_country_code)
  SELECT p.user_id, public.join_code_hash(v_code), v_ends, p.home_country_code FROM public.profiles p WHERE p.user_id = v_ctx.uid
  ON CONFLICT (user_id) DO UPDATE SET code_hash = EXCLUDED.code_hash, ends_at = EXCLUDED.ends_at;
  RETURN jsonb_build_object('ok', true, 'code', v_code, 'ends_at', v_ends);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('join_code_make', 'shop_change', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.join_code_make() IS
  'cursor-stage3-x2 (contract 8): gives the caller one short-lived code to show to a shop; a new one ends the old, and only its hash is kept.';
REVOKE ALL ON FUNCTION public.join_code_make() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_code_make() TO authenticated, service_role;

CREATE FUNCTION public.shop_member_preview(p_shop uuid, p_code text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_who uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_member_try');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  v_who := public.join_code_holder(p_code);
  IF v_who IS NULL THEN PERFORM public.door_refuse('codeUnknown'); END IF;
  RETURN jsonb_build_object('ok', true, 'name', public.seller_public_alias(v_who));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_member_preview', 'shop_member_try', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_member_preview(uuid, text) IS
  'cursor-stage3-x2 (contract 8): the public name behind a join code, to one who may add members; an unknown, an ended and a used code answer alike.';
REVOKE ALL ON FUNCTION public.shop_member_preview(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_member_preview(uuid, text) TO authenticated, service_role;

CREATE FUNCTION public.shop_member_add(p_shop uuid, p_code text, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_who   uuid;
  v_owner uuid;
  v_place character(2);
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_member_try');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_role IS NULL OR p_role NOT IN ('manager', 'agent') THEN PERFORM public.door_refuse('badValue', 'role'); END IF;
  -- one addition at a time in a shop, so the count below is the count
  SELECT s.owner_id, s.home_country_code INTO v_owner, v_place FROM public.shops s WHERE s.id = p_shop FOR NO KEY UPDATE;
  IF NOT public.second_factor_ready(v_owner) THEN PERFORM public.door_refuse('twoStepRequired'); END IF;
  -- the code ends with its use; a refusal below gives it back with everything else
  DELETE FROM public.join_codes j WHERE j.user_id = public.join_code_holder(p_code) AND j.code_hash = public.join_code_hash(p_code) RETURNING j.user_id INTO v_who;
  IF v_who IS NULL THEN PERFORM public.door_refuse('codeUnknown'); END IF;
  IF EXISTS (SELECT 1 FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = v_who) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_role = 'manager' AND NOT public.second_factor_ready(v_who) THEN PERFORM public.door_refuse('twoStepRequired', 'member'); END IF;
  IF (SELECT count(*) FROM public.shop_people m WHERE m.shop_id = p_shop) >= public.screening_dial('shop_members_max') THEN
    PERFORM public.door_refuse('membersFull');
  END IF;
  INSERT INTO public.shop_people (shop_id, user_id, role, home_country_code) VALUES (p_shop, v_who, p_role, v_place);
  -- their own marks in the shop's conversations, read up to now: what came before them is not new to them. One who was here before keeps
  -- the marks they left: what was written since is new to them, and what the buyer reads as seen never goes back
  INSERT INTO public.conversation_parties (conversation_id, user_id, role, last_seen_seq, marks_from, country_code)
  SELECT c.id, v_who, 'seller', c.next_seq - 1, c.next_seq - 1, c.country_code FROM public.conversations c WHERE c.seller_id = v_owner AND c.buyer_id <> v_who
  ON CONFLICT (conversation_id, user_id) DO UPDATE SET archived_at = NULL;
  PERFORM public.shop_log(p_shop, v_ctx.uid, 'member_added', v_who, p_role);
  RETURN jsonb_build_object('ok', true, 'member', v_who, 'role', p_role);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_member_add', 'shop_member_try', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_member_add(uuid, text, text) IS
  'cursor-stage3-x2 (contract 8): adds the person whose join code this is, as manager or agent, and ends the code; the owner has two-step sign-in, and a manager too.';
REVOKE ALL ON FUNCTION public.shop_member_add(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_member_add(uuid, text, text) TO authenticated, service_role;

CREATE FUNCTION public.shop_member_role_set(p_shop uuid, p_member uuid, p_role text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_was text;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_role IS NULL OR p_role NOT IN ('manager', 'agent') THEN PERFORM public.door_refuse('badValue', 'role'); END IF;
  SELECT m.role INTO v_was FROM public.shop_people m WHERE m.shop_id = p_shop AND m.user_id = p_member FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('memberNotFound'); END IF;
  IF v_was = 'owner' THEN PERFORM public.door_refuse('ownerStays'); END IF;
  IF v_was = p_role THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  IF p_role = 'manager' AND NOT public.second_factor_ready(p_member) THEN PERFORM public.door_refuse('twoStepRequired', 'member'); END IF;
  UPDATE public.shop_people m SET role = p_role WHERE m.shop_id = p_shop AND m.user_id = p_member;
  PERFORM public.shop_log(p_shop, v_ctx.uid, 'role_set', p_member, p_role, v_was);
  RETURN jsonb_build_object('ok', true, 'role', p_role);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_member_role_set', 'shop_change', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_member_role_set(uuid, uuid, text) IS
  'cursor-stage3-x2 (contract 8): changes a member''s role between manager and agent; a manager has two-step sign-in, and the owner stays the owner.';
REVOKE ALL ON FUNCTION public.shop_member_role_set(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_member_role_set(uuid, uuid, text) TO authenticated, service_role;

CREATE FUNCTION public.shop_member_remove(p_shop uuid, p_member uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  PERFORM public.shop_part(p_shop, p_member, v_ctx.uid, 'member_removed');
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_member_remove', 'shop_change', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_member_remove(uuid, uuid) IS
  'cursor-stage3-x2 (contract 8): removes a member; the conversations they had go back to nobody in the same transaction. The owner stays.';
REVOKE ALL ON FUNCTION public.shop_member_remove(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_member_remove(uuid, uuid) TO authenticated, service_role;

CREATE FUNCTION public.shop_leave(p_shop uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'shop_change');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, NULL);
  PERFORM public.shop_part(p_shop, v_ctx.uid, v_ctx.uid, 'member_left');
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('shop_leave', 'shop_change', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.shop_leave(uuid) IS
  'cursor-stage3-x2 (contract 8): a member leaves a shop; its owner cannot.';
REVOKE ALL ON FUNCTION public.shop_leave(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_leave(uuid) TO authenticated, service_role;


-- ------------------------------------------------------------ 6. the readers
CREATE FUNCTION public.my_shops()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_uid  uuid;
  v_rows jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  v_uid := v_ctx.uid;
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'name', public.seller_public_alias(s.owner_id), 'role', p.role, 'state', s.state,
           'rights', (SELECT coalesce(jsonb_agg(r.right_name ORDER BY r.right_name), '[]'::jsonb)
                        FROM (SELECT DISTINCT rr.right_name FROM public.shop_role_rights rr) r WHERE public.shop_right(v_uid, s.id, r.right_name)),
           -- the buyers' messages after the caller's own mark, to a hundred, in the conversations the caller has not archived
           'unread', CASE WHEN public.shop_right(v_uid, s.id, 'messages') THEN
                       (SELECT count(*) FROM (
                          SELECT 1 FROM public.conversations c
                            JOIN public.conversation_parties cp ON cp.conversation_id = c.id AND cp.user_id = v_uid AND cp.role = 'seller'
                            JOIN public.messages m ON m.conversation_id = c.id AND m.seq > cp.last_seen_seq
                           WHERE c.seller_id = s.owner_id AND cp.archived_at IS NULL AND m.state = 'delivered' AND m.sender_id = c.buyer_id LIMIT 100) u)
                     ELSE 0 END) ORDER BY (p.role = 'owner') DESC, p.created_at, s.id), '[]'::jsonb)
    INTO v_rows
    FROM public.shop_people p JOIN public.shops s ON s.id = p.shop_id
   WHERE p.user_id = v_uid;
  -- can_open: whether shop_open would open one for the caller now, so a screen offers it only then
  RETURN jsonb_build_object('rows', v_rows, 'can_open',
    NOT EXISTS (SELECT 1 FROM public.shops s WHERE s.owner_id = v_uid)
    AND coalesce((SELECT public.market_feature_on(pr.home_country_code, 'shops') FROM public.profiles pr
                   WHERE pr.user_id = v_uid AND pr.home_country_code IS NOT NULL), false));
END
$door$;
COMMENT ON FUNCTION public.my_shops() IS
  'cursor-stage3-x2 (contract 8): the shops the caller owns or is a member of, each with the caller''s role, rights now and unread count.';
REVOKE ALL ON FUNCTION public.my_shops() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_shops() TO authenticated, service_role;

CREATE FUNCTION public.shop_members(p_shop uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, NULL);
  RETURN (SELECT jsonb_build_object('rows', coalesce(jsonb_agg(jsonb_build_object(
                   'member', m.user_id, 'name', public.seller_public_alias(m.user_id), 'role', m.role, 'me', m.user_id = v_ctx.uid, 'since', m.created_at)
                   ORDER BY (m.role = 'owner') DESC, (m.role = 'manager') DESC, m.created_at, m.user_id), '[]'::jsonb))
            FROM public.shop_people m WHERE m.shop_id = p_shop);
END
$door$;
COMMENT ON FUNCTION public.shop_members(uuid) IS
  'cursor-stage3-x2 (contract 8): a shop''s members by public name and role, to any of them.';
REVOKE ALL ON FUNCTION public.shop_members(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_members(uuid) TO authenticated, service_role;

CREATE FUNCTION public.shop_activity(p_shop uuid, p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('reader');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  PERFORM public.shop_gate(v_ctx.uid, p_shop, 'members');
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT a.*, row_number() OVER (ORDER BY a.created_at DESC, a.id DESC) AS rn
      FROM public.shop_activity_rows a
     WHERE a.shop_id = p_shop AND (p_before IS NULL OR (a.created_at, a.id) < (p_before, p_before_id))
     ORDER BY a.created_at DESC, a.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
                     'id', g.id, 'kind', g.kind, 'at', g.created_at, 'actor', public.seller_public_alias(g.actor_id),
                     'member', public.seller_public_alias(g.member_id), 'role', g.role, 'role_before', g.role_before, 'conversation', g.conversation_id)
                     ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g;
  RETURN v_out;
END
$door$;
COMMENT ON FUNCTION public.shop_activity(uuid, timestamp with time zone, uuid, integer) IS
  'cursor-stage3-x2 (contract 8): a shop''s activity, newest first, to one who manages its members.';
REVOKE ALL ON FUNCTION public.shop_activity(uuid, timestamp with time zone, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.shop_activity(uuid, timestamp with time zone, uuid, integer) TO authenticated, service_role;


-- ------------------------------------------------------------ 7. the proof
-- >>> BEGIN PROOF cursor-stage3-x2-file-7
-- (a) shop_open: refused featureOff while the market has shops off, then opened once with its owner; (b) a join code is kept as its hash, a new
-- one ends the old, an ended one and a guess answer codeUnknown; (c) an owner with no two-step sign-in adds nobody, nor a manager without it;
-- (d) the added member's rights by their role, their marks read up to now, their count of what comes after; (e) an agent changes nothing and a
-- stranger finds no shop; (f) the shop full at its dial; (g) a removed member loses every right at once and their conversation is nobody's;
-- (h) the owner stays, a closed shop leaves a member no messages, a suspended one is not reopened by its owner; (i) every change is an activity
-- row, and the owner is told of the members' ones.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_o      uuid := gen_random_uuid();
  v_m      uuid := gen_random_uuid();
  v_n      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_x      uuid := gen_random_uuid();
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_pub    text;
  v_ans    jsonb;
  v_got    text;
  v_state  text;
  v_msg    text;
  v_shop   uuid;
  v_one    text;
  v_two    text;
  v_conv   uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x2f7-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_o, v_m, v_n, v_b, v_x]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_o, v_m, v_n, v_b, v_x) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_o, v_m, v_n, v_b, v_x]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_o, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_o, v_m, v_n, v_b, v_x]) u, unnest(ARRAY['shop_change', 'shop_member_try', 'conversation_open', 'message_send']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    UPDATE public.profiles SET home_country_code = v_code WHERE user_id = v_o AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := (public.my_shops() ->> 'can_open');
    v_got := v_got || ' ' || (public.shop_open() ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature = 'shops';
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.my_shops() ->> 'can_open');
    v_shop := (public.shop_open() ->> 'shop')::uuid;
    v_got := v_got || ' ' || (public.shop_open() ->> 'message');
    v_got := v_got || ' ' || (public.my_shops() #>> '{rows,0,role}');
    v_got := v_got || ' ' || (public.my_shops() #>> '{rows,0,rights}');
    v_got := v_got || ' ' || (public.my_shops() ->> 'can_open');
    IF v_got IS DISTINCT FROM 'false featureOff true shopExists owner ["members", "messages", "settings"] false' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (a): %', v_got; END IF;
    -- a conversation of the ad, before anyone joins
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_conv := (public.message_store(v_b, v_pub, NULL, gen_random_uuid(), 'Is it there?') ->> 'conversation')::uuid;
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id = v_conv AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    -- (b)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_one := public.join_code_make() ->> 'code';
    v_two := public.join_code_make() ->> 'code';
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := (v_two ~ '^[A-HJKMNP-Z2-9]{8}$')::text;
    v_got := v_got || ' ' || (SELECT count(*) || ' ' || bool_or(j.code_hash = v_two)::text || ' ' || bool_and(j.code_hash = public.join_code_hash(lower(substr(v_two, 1, 4)) || '-' || substr(v_two, 5)))::text FROM public.join_codes j WHERE j.user_id = v_m);
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.shop_member_preview(v_shop, v_two) ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_two, 'agent') ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at) VALUES (gen_random_uuid(), v_o, v_tag || '-f', 'totp', 'verified', now(), now());
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.shop_member_preview(v_shop, v_one) ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_preview(v_shop, 'x') ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_preview(v_shop, v_two) ->> 'name' = public.seller_public_alias(v_m))::text;
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_two, 'manager') ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_two, 'owner') ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_two, 'agent') ->> 'role');
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_two, 'agent') ->> 'message');
    IF v_got IS DISTINCT FROM 'true 1 false true twoStepRequired twoStepRequired codeUnknown codeUnknown true twoStepRequired:member badValue:role agent codeUnknown' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (b, c): %', v_got;
    END IF;
    -- the code itself, past its end, answers as a guess does
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_one := public.join_code_make() ->> 'code';
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.join_codes SET ends_at = now() - interval '1 second' WHERE user_id = v_n AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_n AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := (public.shop_member_preview(v_shop, v_one) ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_one, 'agent') ->> 'message');
    IF v_got IS DISTINCT FROM 'codeUnknown codeUnknown' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (b): an ended code answered %', v_got; END IF;
    -- the owner's own stop is the shop's: a member speaks for no one who may not
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := public.shop_right(v_m, v_shop, 'messages')::text;
    UPDATE public.profiles SET account_status = 'deactivated' WHERE user_id = v_o AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.shop_right(v_m, v_shop, 'messages')::text;
    UPDATE public.profiles SET account_status = 'active' WHERE user_id = v_o AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    PERFORM public.standing_apply(v_o, 'messaging', 'message', (SELECT m.id FROM public.messages m WHERE m.conversation_id = v_conv LIMIT 1), 'spam');
    INSERT INTO public.standing_limits (person_id, track, strike_id, ends_at, home_country_code)
    SELECT v_o, 'messaging', s.id, 'infinity', v_code FROM public.standing_strikes s JOIN auth.users u ON u.id = s.person_id AND u.email LIKE 'e2e-mig-%' WHERE s.person_id = v_o;
    v_got := v_got || ' ' || public.shop_right(v_m, v_shop, 'messages')::text;
    v_got := v_got || ' ' || public.shop_right(v_o, v_shop, 'messages')::text;
    DELETE FROM public.standing_strikes WHERE person_id = v_o AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    v_got := v_got || ' ' || public.shop_right(v_m, v_shop, 'messages')::text;
    IF v_got IS DISTINCT FROM 'true false false true true' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (h): the owner stopped, a member''s right was %', v_got; END IF;
    -- (d)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_got := (public.my_shops() #>> '{rows,0,rights}');
    v_got := v_got || ' ' || (public.my_shops() #>> '{rows,0,unread}');
    v_got := v_got || ' ' || jsonb_array_length(public.shop_members(v_shop) -> 'rows');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM public.message_store(v_b, NULL, v_conv, gen_random_uuid(), 'Still there?');
    UPDATE public.messages SET state = 'delivered', delivered_at = now() WHERE conversation_id = v_conv AND state = 'pending' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_b AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_m::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_m::text)::text, true);
    v_got := v_got || ' ' || (public.my_shops() #>> '{rows,0,unread}');
    -- (e)
    v_got := v_got || ' ' || (public.shop_state_set(v_shop, false) ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_remove(v_shop, v_o) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_x::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_x::text)::text, true);
    v_got := v_got || ' ' || (public.shop_leave(v_shop) ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_preview(v_shop, v_two) ->> 'message');
    IF v_got IS DISTINCT FROM '["messages"] 0 2 1 permissionDenied:members permissionDenied:members shopNotFound shopNotFound' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (d, e): %', v_got;
    END IF;
    -- (f)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_one := public.join_code_make() ->> 'code';
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at) VALUES (gen_random_uuid(), v_n, v_tag || '-f', 'totp', 'verified', now(), now());
    UPDATE public.screening_dials SET value = 2 WHERE dial = 'shop_members_max' AND country_code IS NULL AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := public.shop_member_add(v_shop, v_one, 'manager') ->> 'message';
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.screening_dials SET value = 10 WHERE dial = 'shop_members_max' AND country_code IS NULL AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.shop_member_add(v_shop, v_one, 'manager') ->> 'role');
    v_got := v_got || ' ' || (public.shop_member_role_set(v_shop, v_m, 'manager') ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_role_set(v_shop, v_n, 'agent') ->> 'role');
    v_got := v_got || ' ' || (public.shop_member_role_set(v_shop, v_n, 'agent') ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_role_set(v_shop, v_x, 'agent') ->> 'message');
    v_got := v_got || ' ' || (public.shop_member_role_set(v_shop, v_o, 'agent') ->> 'message');
    -- (g)
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.shop_assign(v_shop, v_conv, v_m, v_o)::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notice_people('messages.received_shop', NULL, v_shop, v_conv));
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.shop_member_remove(v_shop, v_m) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || public.shop_right(v_m, v_shop, 'messages')::text;
    v_got := v_got || ' ' || coalesce((SELECT c.assignee_id::text FROM public.conversations c WHERE c.id = v_conv), 'nobody');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notice_people('messages.received_shop', NULL, v_shop, v_conv));
    -- (h)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.shop_leave(v_shop) ->> 'message');
    v_got := v_got || ' ' || (public.shop_state_set(v_shop, true) ->> 'message');
    v_got := v_got || ' ' || (public.shop_state_set(v_shop, false) ->> 'state');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := v_got || ' ' || (public.my_shops() #>> '{rows,0,rights}');
    PERFORM set_config('request.jwt.claims', '{}', true);
    UPDATE public.shops SET state = 'suspended' WHERE id = v_shop AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_o AND u.email LIKE 'e2e-mig-%');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := v_got || ' ' || (public.shop_state_set(v_shop, true) ->> 'message');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_n::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_n::text)::text, true);
    v_got := v_got || ' ' || (public.shop_leave(v_shop) ->> 'ok');
    IF v_got IS DISTINCT FROM 'membersFull manager twoStepRequired:member agent nothingChanged memberNotFound ownerStays true 1 true false nobody 2 ownerStays nothingChanged closed [] shopSuspended true' THEN
      RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (f, g, h): %', v_got;
    END IF;
    -- (i)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_o::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_o::text)::text, true);
    v_got := (SELECT string_agg(a ->> 'kind', ',' ORDER BY o DESC) FROM jsonb_array_elements(public.shop_activity(v_shop) -> 'rows') WITH ORDINALITY t(a, o));
    v_got := v_got || ' ' || (public.shop_activity(v_shop, NULL, NULL, 2) ->> 'more');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.notices n WHERE n.event = 'shop.member_changed' AND n.user_id = v_o);
    IF v_got IS DISTINCT FROM 'opened,member_added,member_added,role_set,assigned,unassigned,member_removed,closed,member_left true 5' THEN RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof (i): %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x2-file-7-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x2-file-7-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x2f7-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x2 file 7 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x2-file-7
INSERT INTO public.migration_marks (version) VALUES ('20261224030600') ON CONFLICT DO NOTHING;
