-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 5 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 6, THE HOLD: one row for each conversation, case or person that may not be erased, the staff doors under
--   legal_requests, and record_held, the one question every eraser asks (CF-HOLD-1).
-- Chained after the mark 20261227130300; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130300') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 5: the mark 20261227130300 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130400') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 5: the mark 20261227130400 is already recorded';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the holds
INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES
  ('case_keep_years', NULL, 3, 1, 20, false, true);

-- item_id is a bare id: a hold names a conversation, a case or a person, and outlives none of its reasons
CREATE TABLE public.record_holds (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind              text NOT NULL CHECK (kind IN ('conversation', 'case', 'person')),
  item_id           uuid NOT NULL,
  reason            text NOT NULL CHECK (char_length(reason) BETWEEN 10 AND 280),
  set_by            uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  set_at            timestamptz NOT NULL DEFAULT now(),
  released_at       timestamptz NULL,
  released_by       uuid NULL REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  release_reason    text NULL CHECK (char_length(release_reason) BETWEEN 10 AND 280),
  home_country_code character(2) NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT record_holds_release_check CHECK ((released_at IS NULL) = (release_reason IS NULL))
);
COMMENT ON TABLE public.record_holds IS
  'cursor-stage3-x3 (contract 6): what may not be erased: a conversation, a case or everything of a person, with who asked in our own words, who set it and when it was let go. A row is never removed. Service role only.';
CREATE UNIQUE INDEX record_holds_standing_idx ON public.record_holds (kind, item_id) WHERE released_at IS NULL;
CREATE INDEX record_holds_page_idx ON public.record_holds (set_at DESC, id DESC);
CREATE INDEX record_holds_set_by_idx ON public.record_holds (set_by);
CREATE INDEX record_holds_released_by_idx ON public.record_holds (released_by);
REVOKE ALL ON public.record_holds FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.record_holds TO service_role;
ALTER TABLE public.record_holds ENABLE ROW LEVEL SECURITY;
CREATE POLICY record_holds_deny_select ON public.record_holds FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY record_holds_deny_insert ON public.record_holds FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY record_holds_deny_update ON public.record_holds FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY record_holds_deny_delete ON public.record_holds FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER record_holds_updated_at BEFORE UPDATE ON public.record_holds
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ------------------------------------------------------------ 2. the one question, and the turn an eraser and a hold take
CREATE FUNCTION public.record_held(p_kind text, p_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $held$
DECLARE
  v_conv  public.conversations%ROWTYPE;
  v_case  public.staff_cases%ROWTYPE;
  v_since timestamptz;
  v_talk  uuid;
BEGIN
  IF p_kind IS NULL OR p_kind NOT IN ('conversation', 'case', 'person') OR p_id IS NULL THEN
    RAISE EXCEPTION 'record_held: what is asked about has no kind or no id';
  END IF;
  IF EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = p_kind AND h.item_id = p_id AND h.released_at IS NULL) THEN RETURN true; END IF;
  IF p_kind = 'person' THEN RETURN false; END IF;

  IF p_kind = 'case' THEN
    SELECT * INTO v_case FROM public.staff_cases c WHERE c.id = p_id;
    IF NOT FOUND THEN RETURN false; END IF;
    -- the conversation it is about: named by it, or by its message, its strike's or its check's
    v_talk := coalesce(v_case.conversation_id,
      (SELECT m.conversation_id FROM public.messages m WHERE m.id = v_case.message_id),
      (SELECT m.conversation_id FROM public.standing_strikes k JOIN public.messages m ON m.id = k.item_id WHERE k.id = v_case.strike_id AND k.item_kind = 'message'),
      (SELECT m.conversation_id FROM public.age_checks a JOIN public.messages m ON m.id = a.item_id WHERE a.case_id = p_id AND a.item_kind = 'message' LIMIT 1));
    SELECT * INTO v_conv FROM public.conversations c WHERE c.id = v_talk;
    -- a case of a conversation that still stands is kept as long as it keeps the conversation: open, or closed inside the same years
    IF v_conv.id IS NOT NULL AND (v_case.state <> 'closed' OR v_case.closed_at > now() - make_interval(years => public.screening_dial('case_keep_years', v_conv.country_code)::integer)) THEN
      RETURN true;
    END IF;
    -- a standing hold on that conversation, on its person, on who reported, or on either of the conversation's people
    RETURN EXISTS (
      SELECT 1 FROM public.record_holds h
       WHERE h.released_at IS NULL
         AND ((h.kind = 'person' AND h.item_id IN (v_case.person_id, v_case.reporter_id, v_conv.buyer_id, v_conv.seller_id))
              OR (h.kind = 'conversation' AND h.item_id = v_conv.id)));
  END IF;

  SELECT * INTO v_conv FROM public.conversations c WHERE c.id = p_id;
  IF NOT FOUND THEN RETURN false; END IF;
  -- a standing hold on either of its people, or on a member of the seller's shop who took part
  IF EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = 'person' AND h.released_at IS NULL
                AND (h.item_id IN (v_conv.buyer_id, v_conv.seller_id)
                     OR h.item_id IN (SELECT p.user_id FROM public.conversation_parties p WHERE p.conversation_id = p_id))) THEN
    RETURN true;
  END IF;
  -- a case of it: its own, a report on a message of it, a strike for one or a check of one: held itself, open, or closed inside the years a case is kept
  v_since := now() - make_interval(years => public.screening_dial('case_keep_years', v_conv.country_code)::integer);
  RETURN EXISTS (
    SELECT 1 FROM public.staff_cases c
     WHERE c.id IN (SELECT o.id FROM public.staff_cases o WHERE o.conversation_id = p_id
                    UNION SELECT r.id FROM public.staff_cases r JOIN public.messages m ON m.id = r.message_id WHERE m.conversation_id = p_id
                    UNION SELECT s.id FROM public.staff_cases s JOIN public.standing_strikes k ON k.id = s.strike_id AND k.item_kind = 'message'
                                             JOIN public.messages m ON m.id = k.item_id WHERE m.conversation_id = p_id
                    UNION SELECT a.case_id FROM public.age_checks a JOIN public.messages m ON m.id = a.item_id WHERE a.item_kind = 'message' AND m.conversation_id = p_id)
       AND (c.state <> 'closed' OR c.closed_at > v_since
            OR EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = 'case' AND h.item_id = c.id AND h.released_at IS NULL)))
    -- an appeal about one of its messages, open or answered inside the same years
    OR EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.messages m ON m.id = a.item_id
                WHERE a.item_kind = 'message' AND m.conversation_id = p_id AND (a.state = 'open' OR a.updated_at > v_since));
END
$held$;
COMMENT ON FUNCTION public.record_held(text, uuid) IS
  'cursor-stage3-x3 (contract 6, CF-HOLD-1): THE ONE QUESTION of every eraser: may this conversation, case or person not be erased? A standing hold on it, on its people or its case, or a case of it that is open or inside the years a case is kept.';
REVOKE ALL ON FUNCTION public.record_held(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_held(text, uuid) TO service_role;

CREATE FUNCTION public.record_hold_turn()
RETURNS void
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $turn$
  -- a hold and an eraser take turns: a hold that was answered ok is seen by every erasure after it
  SELECT pg_advisory_xact_lock(hashtextextended('record_holds', 0))
$turn$;
COMMENT ON FUNCTION public.record_hold_turn() IS
  'cursor-stage3-x3 (contract 6): an eraser and a new hold take turns, to the end of each one''s transaction.';
REVOKE ALL ON FUNCTION public.record_hold_turn() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_hold_turn() TO service_role;


-- ------------------------------------------------------------ 3. the staff doors
CREATE FUNCTION public.admin_holds(p_open boolean DEFAULT true, p_before timestamptz DEFAULT NULL, p_before_id uuid DEFAULT NULL, p_limit integer DEFAULT 25)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $list$
DECLARE
  v_ctx public.door_ctx;
  v_out jsonb;
BEGIN
  v_ctx := public.door_context('staff-reader', 'legal_requests', 'view', NULL, NULL, 'filter');
  IF p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 50 OR (p_before IS NULL) <> (p_before_id IS NULL) THEN PERFORM public.door_refuse('badValue'); END IF;
  WITH page AS (
    SELECT h.*, row_number() OVER (ORDER BY h.set_at DESC, h.id DESC) AS rn
      FROM public.record_holds h
     WHERE (v_ctx.countries IS NULL OR h.home_country_code = ANY (v_ctx.countries))
       AND (p_open IS NULL OR (h.released_at IS NULL) = p_open)
       AND (p_before IS NULL OR (h.set_at, h.id) < (p_before, p_before_id))
     ORDER BY h.set_at DESC, h.id DESC LIMIT p_limit + 1)
  SELECT jsonb_build_object(
           'rows', coalesce(jsonb_agg(jsonb_build_object(
             'id', g.id, 'kind', g.kind, 'item', g.item_id, 'reason', g.reason, 'set_by', g.set_by, 'set_by_name', p.display_name, 'set_at', g.set_at,
             'released_at', g.released_at, 'release_reason', g.release_reason) ORDER BY g.rn) FILTER (WHERE g.rn <= p_limit), '[]'::jsonb),
           'more', coalesce(bool_or(g.rn > p_limit), false))
    INTO v_out FROM page g LEFT JOIN public.profiles p ON p.user_id = g.set_by;
  RETURN v_out;
END
$list$;
COMMENT ON FUNCTION public.admin_holds(boolean, timestamptz, uuid, integer) IS
  'cursor-stage3-x3 (contract 6): the holds, newest first, one page after another: the standing ones, the released ones, or both.';
REVOKE ALL ON FUNCTION public.admin_holds(boolean, timestamptz, uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_holds(boolean, timestamptz, uuid, integer) TO authenticated, service_role;

CREATE FUNCTION public.admin_hold_set(p_kind text, p_id uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx    public.door_ctx;
  v_there  boolean;
  v_home   character(2);
  v_reason text;
  v_hold   uuid;
BEGIN
  IF p_kind = 'conversation' THEN
    SELECT true, c.country_code INTO v_there, v_home FROM public.conversations c WHERE c.id = p_id;
  ELSIF p_kind = 'case' THEN
    SELECT true, c.home_country_code INTO v_there, v_home FROM public.staff_cases c WHERE c.id = p_id;
  ELSIF p_kind = 'person' THEN
    SELECT true, p.home_country_code INTO v_there, v_home FROM public.profiles p WHERE p.user_id = p_id;
  END IF;
  v_ctx := public.door_context('staff', 'legal_requests', 'work', 'staff_moderation', v_home, 'match');
  IF p_kind IS NULL OR p_kind NOT IN ('conversation', 'case', 'person') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  v_reason := public.staff_reason(p_reason);
  PERFORM public.record_hold_turn();
  -- read again after the turn: an erasure that was running has ended
  v_there := CASE p_kind WHEN 'conversation' THEN EXISTS (SELECT 1 FROM public.conversations c WHERE c.id = p_id)
                         WHEN 'case' THEN EXISTS (SELECT 1 FROM public.staff_cases c WHERE c.id = p_id)
                         ELSE EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = p_id) END;
  IF NOT v_there AND p_kind = 'conversation' THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  IF NOT v_there AND p_kind = 'case' THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  IF NOT v_there THEN PERFORM public.door_refuse('unknownUser'); END IF;
  IF EXISTS (SELECT 1 FROM public.record_holds h WHERE h.kind = p_kind AND h.item_id = p_id AND h.released_at IS NULL) THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  INSERT INTO public.record_holds (kind, item_id, reason, set_by, home_country_code) VALUES (p_kind, p_id, v_reason, v_ctx.uid, v_home) RETURNING id INTO v_hold;
  PERFORM public.log_audit('hold.set', 'record_hold', v_hold::text, jsonb_build_object('kind', p_kind, 'item', p_id, 'reason', v_reason));
  RETURN jsonb_build_object('ok', true, 'id', v_hold);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_hold_set', 'staff_moderation', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_hold_set(text, uuid, text) IS
  'cursor-stage3-x3 (contract 6): a conversation, a case or everything of a person is kept until the hold is let go; the reason names who asked, in our own words.';
REVOKE ALL ON FUNCTION public.admin_hold_set(text, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_hold_set(text, uuid, text) TO authenticated, service_role;

CREATE FUNCTION public.admin_hold_release(p_hold uuid, p_reason text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx    public.door_ctx;
  v_hold   public.record_holds%ROWTYPE;
  v_reason text;
BEGIN
  SELECT * INTO v_hold FROM public.record_holds h WHERE h.id = p_hold;
  v_ctx := public.door_context('staff', 'legal_requests', 'work', 'staff_moderation', v_hold.home_country_code, 'match');
  IF v_hold.id IS NULL THEN PERFORM public.door_refuse('holdNotFound'); END IF;
  v_reason := public.staff_reason(p_reason);
  UPDATE public.record_holds h SET released_at = now(), released_by = v_ctx.uid, release_reason = v_reason WHERE h.id = p_hold AND h.released_at IS NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  PERFORM public.log_audit('hold.release', 'record_hold', p_hold::text,
    jsonb_build_object('kind', v_hold.kind, 'item', v_hold.item_id, 'reason', v_reason, 'before', jsonb_build_object('reason', v_hold.reason, 'set_at', v_hold.set_at)));
  RETURN jsonb_build_object('ok', true, 'id', p_hold);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_hold_release', 'staff_moderation', SQLERRM);
END
$door$;
COMMENT ON FUNCTION public.admin_hold_release(uuid, text) IS
  'cursor-stage3-x3 (contract 6): a hold is let go, with a reason; its row stays.';
REVOKE ALL ON FUNCTION public.admin_hold_release(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_hold_release(uuid, text) TO authenticated, service_role;


-- >>> BEGIN PROOF cursor-stage3-x3-file-5
-- (a) a hold of each kind set, seen and let go; (b) a case of a conversation, open, closed inside its years and past them; (c) who may
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_s      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
  v_c      uuid := gen_random_uuid();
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
  v_conv   uuid;
  v_case   uuid;
  v_hold   uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_s, v_b, v_c]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_s, v_b, v_c) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_s, v_b, v_c]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_s, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_s, v_b, v_c]) u, unnest(ARRAY['staff_moderation']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_a, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_a, v_a, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_a, now(), now(), 'totp');
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-hold', v_tag);
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT o.id, p.id FROM public.roles o, public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE o.name = v_tag || '-hold' AND (r.name, p.action) IN (('legal_requests', 'view'), ('legal_requests', 'work'));
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) SELECT v_a, o.id, 'global', NULL FROM public.roles o WHERE o.name = v_tag || '-hold';
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at) VALUES (v_ad, v_b, v_s, v_code, now()) RETURNING id INTO v_conv;
    -- (a)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_a::text)::text, true);
    v_got := (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (public.admin_hold_set('conversation', v_conv, 'short') ->> 'message');
    v_got := v_got || ' ' || (public.admin_hold_set('ad', v_conv, 'order 1 of an e2e court') ->> 'message');
    v_got := v_got || ' ' || (public.admin_hold_set('conversation', gen_random_uuid(), 'order 1 of an e2e court') ->> 'message');
    v_hold := (public.admin_hold_set('conversation', v_conv, 'order 1 of an e2e court') ->> 'id')::uuid;
    v_got := v_got || ' ' || (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (public.admin_hold_set('conversation', v_conv, 'order 2 of an e2e court') ->> 'message');
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.admin_holds() -> 'rows') r WHERE r ->> 'id' = v_hold::text AND r ->> 'set_by' = v_a::text);
    v_got := v_got || ' ' || (public.admin_hold_release(v_hold, 'the e2e order ended') ->> 'ok');
    v_got := v_got || ' ' || (public.admin_hold_release(v_hold, 'the e2e order ended') ->> 'message');
    v_got := v_got || ' ' || (public.admin_hold_release(gen_random_uuid(), 'the e2e order ended') ->> 'message');
    v_got := v_got || ' ' || (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (SELECT count(*) FROM jsonb_array_elements(public.admin_holds(false) -> 'rows') r WHERE r ->> 'id' = v_hold::text AND r ->> 'release_reason' = 'the e2e order ended');
    IF v_got IS DISTINCT FROM 'false reasonRequired badValue:kind conversationNotFound true nothingChanged 1 true nothingChanged holdNotFound false 1' THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof (a): the holds answered %', v_got;
    END IF;
    v_hold := (public.admin_hold_set('person', v_b, 'order 3 of an e2e court') ->> 'id')::uuid;
    v_got := (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (public.record_held('person', v_b))::text;
    v_got := v_got || ' ' || (public.record_held('person', v_s))::text;
    v_got := v_got || ' ' || (public.admin_hold_release(v_hold, 'the e2e order ended') ->> 'ok');
    v_got := v_got || ' ' || (public.record_held('conversation', v_conv))::text;
    IF v_got IS DISTINCT FROM 'true true false true false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof (a): the person''s hold answered %', v_got; END IF;
    -- (b)
    INSERT INTO public.staff_cases (kind, reason, person_id, reporter_id, conversation_id, state, home_country_code)
    VALUES ('report', 'scam', v_s, v_b, v_conv, 'open', v_code) RETURNING id INTO v_case;
    v_got := (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (public.record_held('case', v_case))::text;
    UPDATE public.staff_cases SET state = 'closed', outcome = 'cleared', closed_at = now() - interval '3 years' + interval '1 day' WHERE id = v_case;
    v_got := v_got || ' ' || (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (public.record_held('case', v_case))::text;
    UPDATE public.staff_cases SET closed_at = now() - interval '3 years' - interval '1 day' WHERE id = v_case;
    v_got := v_got || ' ' || (public.record_held('conversation', v_conv))::text;
    v_hold := (public.admin_hold_set('case', v_case, 'order 4 of an e2e court') ->> 'id')::uuid;
    v_got := v_got || ' ' || (public.record_held('conversation', v_conv))::text;
    v_got := v_got || ' ' || (public.record_held('case', v_case))::text;
    v_got := v_got || ' ' || (public.admin_hold_release(v_hold, 'the e2e order ended') ->> 'ok');
    v_hold := (public.admin_hold_set('conversation', v_conv, 'order 5 of an e2e court') ->> 'id')::uuid;
    v_got := v_got || ' ' || (public.record_held('case', v_case))::text;
    v_got := v_got || ' ' || (public.admin_hold_release(v_hold, 'the e2e order ended') ->> 'ok');
    v_got := v_got || ' ' || (public.record_held('case', v_case))::text;
    IF v_got IS DISTINCT FROM 'true true true true false true true true true true false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof (b): the case''s hold answered %', v_got; END IF;
    -- (c)
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_c::text)::text, true);
    v_got := (public.admin_hold_set('conversation', v_conv, 'order 6 of an e2e court') ->> 'message');
    v_got := v_got || ' ' || (public.admin_hold_release(v_hold, 'the e2e order ended') ->> 'message');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || has_table_privilege('authenticated', 'public.record_holds', 'SELECT')::text;
    v_got := v_got || ' ' || has_function_privilege('authenticated', 'public.record_held(text, uuid)', 'EXECUTE')::text;
    IF v_got NOT LIKE 'permissionDenied% permissionDenied% false false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof (c): the doors answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-5-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-5-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f5-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.record_holds h WHERE h.reason LIKE 'order % of an e2e court') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 5 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-5
INSERT INTO public.migration_marks (version) VALUES ('20261227130400') ON CONFLICT DO NOTHING;
