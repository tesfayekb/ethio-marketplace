-- e2e-areas: admin-services, auth, posting, ad-page

-- Cursor bundle C2a, Part C, file 3 of 5 — STAFF CAN PAUSE SIGN-UPS, POSTING AND CONTACT REVEALS (the incident runbook of the
-- plan-gap list, 25 Nov; brief docs/governance/briefs/cursor-bundle-c2a.md STEP 3 (3); file 2 is applied first).
--   1. public.pause_switches (new, service-only): three rows — signups, posting, reveals — seeded not paused, with who set it
--      and when; the CHECK holds the three names, so a new switch is one CHECK value, one row and one check.
--   2. public.pause_state() (new, public reader): {"signups": bool, "posting": bool, "reveals": bool} and nothing else.
--   3. public.admin_set_pause(text, boolean) (new staff door): services:manage in the global form with the second factor and the
--      staff_config dial — the permission, step-up and dial of admin_job_resume. An unknown switch refuses badValue:switch; a call
--      that changes nothing writes nothing; a change sets paused, since and changed_by and audits pause.set with old and new.
--   4. The sign-up switch is read by Supabase Auth's "Before User Created" hook. THE PREMISE OF THE BRIEF IS CORRECT IN ITS
--      DESIGN AND WRONG IN ITS NAME: the project already has that hook — public.hook_before_user_created(jsonb) (Bundle 16 turn S2,
--      the throwaway-mail refusal), switched on at both projects and in scripts/ci/local-backend-config.toml — and Auth holds ONE
--      function per hook. A second function could not be wired; this file therefore redeclares the existing hook WHOLE from its
--      last declaration (live md5 checked) with the one new check first: while signups are paused it answers
--      {"error":{"http_code":403,"message":"signupsPaused"}}, otherwise exactly as before. No dashboard step is needed.
--   5. The doors the switches govern refuse paused:<switch> (door_refuse('paused', <switch>)) after their gate and before any
--      read or write: publish_listing and renew_listing (posting), reveal_listing_contact (reveals), each redeclared WHOLE from
--      its last declaration (live md5s checked) with the one check added after door_context. The dial the gate spends is the
--      gate's own (door_context spends it with the permission); a refused call is counted once, as every refusal after the gate.
-- Proofs on scratch rows and, for the three real switch rows, inside the sentinel block that rolls back.

DO $pre$
DECLARE
  v_fn  text;
  v_md5 text;
  v_was text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129100100') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3: the mark 20261129100100 (file 2) must be applied first';
  END IF;
  IF to_regclass('public.pause_switches') IS NOT NULL OR to_regprocedure('public.pause_state()') IS NOT NULL
     OR to_regprocedure('public.admin_set_pause(text,boolean)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3: a pause object already exists';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3: the role supabase_auth_admin is missing';
  END IF;
  FOR v_fn, v_was IN VALUES
    ('public.hook_before_user_created(jsonb)', 'de4cb27538066d1679cd4666e16f22c7'),
    ('public.publish_listing(uuid,uuid[],text)', '84bd1f64f00f96a9e9f3149c5837c3ad'),
    ('public.renew_listing(uuid,uuid[],text)', '0b7f8f27d53d235df4f80cd9ae0329a7'),
    ('public.reveal_listing_contact(text)', '929461f20ea5cd52df058e3f3f6d1291')
  LOOP
    SELECT md5(replace(p.prosrc, chr(13), '')) INTO v_md5 FROM pg_proc p WHERE p.oid = v_fn::regprocedure;
    IF v_md5 IS DISTINCT FROM v_was THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3: the live % is not its last declaration''s body (%)', v_fn, v_md5;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. the switches (born closed)
CREATE TABLE public.pause_switches (
  switch     text        NOT NULL PRIMARY KEY CHECK (switch IN ('signups', 'posting', 'reveals')),
  paused     boolean     NOT NULL DEFAULT false,
  since      timestamptz,
  changed_by uuid        REFERENCES public.profiles (user_id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.pause_switches IS
  'Cursor bundle C2a, Part C: an incident pause per switch (signups, posting, reveals) — paused, when it last changed and by whom (staff). Read through pause_state(); set only by admin_set_pause. Service-only.';
CREATE TRIGGER pause_switches_updated_at BEFORE UPDATE ON public.pause_switches
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.pause_switches FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.pause_switches TO service_role;
ALTER TABLE public.pause_switches ENABLE ROW LEVEL SECURITY;
CREATE POLICY pause_switches_deny_select ON public.pause_switches FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY pause_switches_deny_insert ON public.pause_switches FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY pause_switches_deny_update ON public.pause_switches FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY pause_switches_deny_delete ON public.pause_switches FOR DELETE TO anon, authenticated USING (false);

INSERT INTO public.pause_switches (switch) VALUES ('signups'), ('posting'), ('reveals');

-- ------------------------------------------------------------ 2. the public reader
CREATE FUNCTION public.pause_state()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $reader$
  SELECT jsonb_build_object(
    'signups', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'signups'), false),
    'posting', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'posting'), false),
    'reveals', coalesce(bool_or(s.paused) FILTER (WHERE s.switch = 'reveals'), false))
    FROM public.pause_switches s
$reader$;
COMMENT ON FUNCTION public.pause_state() IS
  'Cursor bundle C2a, Part C: which incident pauses are on — {signups, posting, reveals}, three booleans, no actor and no time. Public: a screen says "closed for now" without a refusal first.';
REVOKE ALL ON FUNCTION public.pause_state() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pause_state() TO anon, authenticated, service_role;

-- ------------------------------------------------------------ 3. the staff door
CREATE FUNCTION public.admin_set_pause(p_switch text, p_paused boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_old public.pause_switches%ROWTYPE;
BEGIN
  -- The door's authority, its second factor and its dial (staff_config), in one gate before its first read.
  PERFORM public.door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global');
  IF p_paused IS NULL THEN PERFORM public.door_refuse('badValue', 'paused'); END IF;
  SELECT * INTO v_old FROM public.pause_switches WHERE switch = p_switch FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'switch'); END IF;
  IF v_old.paused = p_paused THEN
    RETURN jsonb_build_object('ok', true, 'switch', p_switch, 'paused', p_paused, 'changed', false);
  END IF;
  UPDATE public.pause_switches SET paused = p_paused, since = now(), changed_by = auth.uid() WHERE switch = p_switch;
  PERFORM public.log_audit('pause.set', 'pause', p_switch,
    jsonb_build_object('old', jsonb_build_object('paused', v_old.paused, 'since', v_old.since),
                       'new', jsonb_build_object('paused', p_paused)));
  RETURN jsonb_build_object('ok', true, 'switch', p_switch, 'paused', p_paused, 'changed', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('admin_set_pause', 'staff_config', SQLERRM);
END $door$;
COMMENT ON FUNCTION public.admin_set_pause(text, boolean) IS
  'Cursor bundle C2a, Part C: staff pause or resume one switch (signups, posting, reveals). services:manage, second factor, staff_config dial; an unknown switch refuses badValue:switch; no change writes nothing; a change audits pause.set with old and new.';
REVOKE ALL ON FUNCTION public.admin_set_pause(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_pause(text, boolean) TO authenticated, service_role;

-- ------------------------------------------------------------ 4. the sign-up hook (whole from its last declaration; one check first)
CREATE OR REPLACE FUNCTION public.hook_before_user_created(event jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_email  text := lower(btrim(coalesce(event->'user'->>'email', '')));
  v_parts  text[];
  v_n      integer;
BEGIN
  -- C2a (Part C): while sign-ups are paused by staff, no account is created, whatever the method or the address.
  IF (public.pause_state() ->> 'signups')::boolean THEN
    RETURN jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'signupsPaused'));
  END IF;
  IF v_email = '' OR position('@' IN v_email) = 0 THEN
    RETURN '{}'::jsonb;
  END IF;
  v_parts := string_to_array(split_part(v_email, '@', 2), '.');
  v_n := coalesce(array_length(v_parts, 1), 0);
  -- The domain and each parent of it with at least two labels: a.b.example.com, b.example.com, example.com.
  FOR i IN 1 .. greatest(v_n - 1, 0) LOOP
    IF EXISTS (SELECT 1 FROM public.blocked_email_domains b
                WHERE b.domain = array_to_string(v_parts[i:v_n], '.')) THEN
      RETURN jsonb_build_object('error', jsonb_build_object(
        'http_code', 403,
        'message', 'disposableEmail: sign-ups from throwaway mail services are not accepted'));
    END IF;
  END LOOP;
  RETURN '{}'::jsonb;
END $function$;
REVOKE ALL ON FUNCTION public.hook_before_user_created(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hook_before_user_created(jsonb) TO supabase_auth_admin;

-- ------------------------------------------------------------ 5. the governed doors (whole from their last declarations; one check each)
CREATE OR REPLACE FUNCTION public.publish_listing(p_listing_id uuid, p_certified uuid[] DEFAULT NULL,
                                       p_language text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  v_row public.listings%ROWTYPE;
  v_cov uuid[];
  v_val jsonb;
  v_country char(2);
  v_market  public.market_settings%ROWTYPE;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'post');
  -- C2a (Part C): a staff pause on posting closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;

  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
  IF NOT FOUND OR v_row.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_row.status NOT IN ('draft','rejected') THEN
    PERFORM public.door_refuse('illegalTransition', v_row.status || '-screening');
  END IF;

  -- M5 step 20 — the home-country check (bundle 3 step 12) and the naming
  -- check (step 22) live in the judge at step 8, so their refusals arrive
  -- with any others.
  SELECT array_agg(ll.location_id) INTO v_cov
    FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id;

  v_val := public.validate_listing_draft(v_uid, 8::smallint, v_row.category_id, v_row.title,
             v_row.description, v_row.video_url, v_row.attributes, v_row.price_mode,
             v_row.price_amount, v_row.price_currency, v_row.price_period,
             v_row.poster_expires_at, v_cov, v_row.contact_pref, v_row.attributes,
             v_row.price_bp, v_row.price_negotiable, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;

  -- P-2 (a) M-1b (D305) — the free baseline: an ad at the baseline level publishes only while the seller's
  -- committed baseline ads in the ad's country (its primary place) are under the market's free_regular_ads.
  IF v_row.tier = public.baseline_level_key() THEN
    SELECT loc.country_code INTO v_country FROM public.locations loc WHERE loc.id = coalesce(v_row.location_id, v_cov[1]);
    IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotPlaced'); END IF;
    v_market := public.market_settings_for(v_country);
    IF public.seller_regular_live(v_uid, v_country) >= v_market.free_regular_ads THEN
      RETURN jsonb_build_object('ok', false, 'refusals', jsonb_build_array(
        jsonb_build_object('field', 'slots', 'reason', 'noFreeSlot', 'detail', v_market.free_regular_ads)));
    END IF;
  END IF;

  -- Bundle 22 turn 4 (L1 v2 item 4) — the acceptance and the publishing certification, before anything is written.
  PERFORM public.legal_certify(v_uid, p_listing_id, 'publish', p_certified, p_language);

  UPDATE public.listings SET
    status = 'screening',
    published_first_at = coalesce(published_first_at, now()),
    draft_step = 8,
    attested_at = now(),  -- M5 step 19 — the seller's statement, stamped on every publish
    updated_at = now()
  WHERE id = p_listing_id;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_uid, 'state',
            jsonb_build_object('status', v_row.status),
            jsonb_build_object('status', 'screening'), v_uid);

  RETURN jsonb_build_object('ok', true, 'status', 'screening');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('publish_listing', 'post', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.publish_listing(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_listing(uuid, uuid[], text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.renew_listing(p_listing_id uuid, p_certified uuid[] DEFAULT NULL,
                                     p_language text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_row    public.listings%ROWTYPE;
  v_policy public.listing_policy%ROWTYPE;
  v_poster timestamptz;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  -- C2a (Part C): a staff pause on posting closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;
  SELECT * INTO v_row FROM public.listings WHERE id = p_listing_id;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
  IF NOT FOUND OR v_row.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- D174 3, D175 2 (bundle 16) — an EXPIRED ad is renewed (a live one is not renewed early), when the admin allows it,
  -- for the admin's number of days; there is no waiting time between renewals.
  IF v_row.status <> 'expired' THEN
    RETURN jsonb_build_object('ok', false, 'refusals',
      jsonb_build_array(jsonb_build_object('field','status','reason','renewNeedsExpired')));
  END IF;
  SELECT * INTO v_policy FROM public.listing_policy WHERE id;
  IF NOT FOUND OR NOT v_policy.renew_allowed THEN
    RETURN jsonb_build_object('ok', false, 'refusals',
      jsonb_build_array(jsonb_build_object('field','renew','reason','renewOff')));
  END IF;
  -- D176 (the operator, 2026-10-14) — until the REQ-021 screening gateway exists, a renewed ad goes live at once: its
  -- content was approved and has not changed (an expired ad cannot be edited — edit_listing). It returns to the live
  -- status it expired from, with a fresh posting date (call D) and renewed_at; published_first_at is kept (D175 3).
  -- When the gateway is built, renewals pass through it.
  v_poster := CASE WHEN v_row.poster_expires_at <= now() THEN NULL ELSE v_row.poster_expires_at END;
  -- Bundle 22 turn 4 (L1 v2 item 4) — the acceptance and the publishing certification, before anything is written.
  PERFORM public.legal_certify(v_uid, p_listing_id, 'renew', p_certified, p_language);

  UPDATE public.listings SET
    status = coalesce(v_row.resume_status, 'active'),
    poster_expires_at = v_poster,
    expires_at = LEAST(v_poster, now() + make_interval(days => v_policy.renew_days)),
    published_at = now(),
    renewed_at = now(),
    renewed_count = renewed_count + 1,
    clock_kept = false, kept_remaining = NULL, resume_status = NULL,
    updated_at = now()
  WHERE id = p_listing_id;
  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_uid, 'state',
            jsonb_build_object('status', v_row.status, 'renewed_count', v_row.renewed_count,
                               'expires_at', v_row.expires_at, 'poster_expires_at', v_row.poster_expires_at),
            jsonb_build_object('status', coalesce(v_row.resume_status, 'active'),
                               'renewed_count', v_row.renewed_count + 1), v_uid);
  RETURN jsonb_build_object('ok', true, 'renewed_count', v_row.renewed_count + 1,
                            'status', coalesce(v_row.resume_status, 'active'));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('renew_listing', 'revise', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.renew_listing(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.renew_listing(uuid, uuid[], text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.reveal_listing_contact(p_public_id text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid       uuid := auth.uid();
  v_row       public.listings%ROWTYPE;
  v_channels  jsonb;
  v_cap       integer;
  v_sellers   integer;
  v_today     integer;
  v_fresh     boolean;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'contact_reveal');
  -- C2a (Part C): a staff pause on contact reveals closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'reveals')::boolean THEN PERFORM public.door_refuse('paused', 'reveals'); END IF;
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  -- INC-786: held against a DELETE until the day's reveal row is written; an ad gone first is not there.
  SELECT * INTO v_row FROM public.listings WHERE public_id = p_public_id FOR KEY SHARE;
  IF NOT FOUND THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- D201 rule 11 — a sold ad has no contact; a draft, a removed or an expired ad none either. The owner always sees his own.
  IF v_row.seller_id <> v_uid AND v_row.status <> 'active' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  -- Bundle 22 turn 6 (the operator 2026-10-19: no use of an account without accepting) — a viewer who owes a Terms
  -- or Privacy acceptance reveals nothing until he has accepted; the owner always sees his own.
  IF v_row.seller_id <> v_uid AND public.legal_acceptance_pending(v_uid, v_row.id) THEN
    PERFORM public.door_refuse('acceptanceRequired');
  END IF;

  IF v_row.seller_id <> v_uid
     AND NOT EXISTS (SELECT 1 FROM public.contact_reveals r
                      WHERE r.listing_id = v_row.id
                        AND r.viewer_id = v_uid
                        AND r.day = current_date) THEN
    -- D201 §6 (a) — DISTINCT SELLERS: ten different sellers in 24 hours is the ceiling (the dial, or the viewer's own
    -- override); this ad's seller does not count against it, so a viewer may always return to a seller he has reached.
    SELECT coalesce(o.max_count, d.max_count) INTO v_cap
      FROM public.rate_dials d
      LEFT JOIN public.rate_overrides o ON o.user_id = v_uid AND o.action = d.action
     WHERE d.action = 'contact_reveal_sellers';
    IF v_cap IS NULL THEN RAISE EXCEPTION 'unknown rate dial: contact_reveal_sellers'; END IF;
    SELECT count(DISTINCT l.seller_id) INTO v_sellers
      FROM public.contact_reveals r
      JOIN public.listings l ON l.id = r.listing_id
     WHERE r.viewer_id = v_uid
       AND r.created_at > now() - interval '24 hours'
       AND l.seller_id <> v_row.seller_id;
    IF v_sellers >= v_cap THEN
      -- INC-694 — the flag names a person: it carries his home country (Knowledge E3), from user_directory.
      INSERT INTO public.reveal_flags (viewer_id, day, sellers, home_country_code)
      VALUES (v_uid, current_date, v_sellers, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid))
      ON CONFLICT (viewer_id, day) DO UPDATE
        SET sellers = greatest(public.reveal_flags.sellers, EXCLUDED.sellers),
            hits = public.reveal_flags.hits + 1,
            last_at = now();
      RETURN jsonb_build_object('ok', false, 'reason', 'sellersCapReached',
                                'resets_at', (date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day') AT TIME ZONE 'utc');
    END IF;

    -- D201 §6 (b) — A NEW ACCOUNT: younger than 24 hours, with no listing and no reveal before today, is held to five
    -- reveals on its first day. Not a second dial: a ceiling computed here, under the 30-a-day gate at the door.
    SELECT (pr.created_at > now() - interval '24 hours')
           AND NOT EXISTS (SELECT 1 FROM public.listings l WHERE l.seller_id = v_uid)
           AND NOT EXISTS (SELECT 1 FROM public.contact_reveals r WHERE r.viewer_id = v_uid AND r.day < current_date)
      INTO v_fresh
      FROM public.profiles pr WHERE pr.user_id = v_uid;
    IF coalesce(v_fresh, false) THEN
      SELECT count(*) INTO v_today FROM public.contact_reveals r
       WHERE r.viewer_id = v_uid AND r.day = current_date;
      IF v_today >= 5 THEN
        RETURN jsonb_build_object('ok', false, 'reason', 'rateLimited',
                                  'resets_at', (date_trunc('day', now() AT TIME ZONE 'utc') + interval '1 day') AT TIME ZONE 'utc');
      END IF;
    END IF;

    -- INC-694 — the day row names the viewer: it carries his home country (Knowledge E3), from user_directory.
    INSERT INTO public.contact_reveals (listing_id, viewer_id, day, home_country_code)
    VALUES (v_row.id, v_uid, current_date, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_uid))
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
    INTO v_channels
    FROM jsonb_each(coalesce(v_row.contact_pref, '{}'::jsonb)) e
   WHERE e.key <> 'messages'
     AND coalesce((e.value->>'show')::boolean, false);

  RETURN jsonb_build_object('ok', true, 'channels', v_channels);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('reveal_listing_contact', 'contact_reveal', SQLERRM);
END $function$;
REVOKE ALL ON FUNCTION public.reveal_listing_contact(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.reveal_listing_contact(text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows; the three real switch rows only inside the rolled-back block)
--   (a) the table closed (no browser grant, RLS on, four deny policies), the three rows seeded not paused, the CHECK refuses
--       another name; pause_state, admin_set_pause and the hook: header, grants (the hook to supabase_auth_admin alone).
--   (b) pause_state: the three keys exactly, each switch alone moves its own key.
--   (c) the hook: paused signups refuse every sign-up (e-mail and phone alike) with signupsPaused 403; not paused it answers as
--       before (a clean address {}, a throwaway domain refused as disposableEmail).
--   (d) the doors: with posting paused publish_listing and renew_listing answer paused:posting (400) before any lookup, with
--       reveals paused reveal_listing_contact answers paused:reveals; each switch alone leaves the other doors on their own
--       answers (notYourListing / listingNotAvailable); nothing is written.
--   (e) admin_set_pause: no caller, a member, a country-only holder refused with their codes; the global holder's bad switch and
--       bad flag; a change (audited once with old and new, who and when set), the same value again (no write, no audit), the
--       resume; the dial counted for each call the gate let through.
DO $proof$
DECLARE
  -- Letters only (law 15): a scratch key never reads as a number.
  v_stem    text := translate(substr(md5(gen_random_uuid()::text), 1, 10), '0123456789', 'ghijkmnopr');
  v_tag     text;
  v_s       uuid := gen_random_uuid();
  v_c       uuid := gen_random_uuid();
  v_plain   uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_sess2   uuid := gen_random_uuid();
  v_role    uuid;
  v_claims  jsonb;
  v_answer  jsonb;
  v_who     text;
  v_call    text;
  v_want    text;
  v_status  text;
  v_got     text;
  v_st      text;
  v_fn      text;
  v_msg     text;
  v_n       integer;
  v_audits  integer;
  v_listing uuid := gen_random_uuid();
  v_public  text := 'abcdefghjk';
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
BEGIN
  -- (a)
  IF has_table_privilege('anon', 'public.pause_switches', 'SELECT')
     OR has_table_privilege('authenticated', 'public.pause_switches', 'SELECT')
     OR has_table_privilege('anon', 'public.pause_switches', 'INSERT')
     OR has_table_privilege('authenticated', 'public.pause_switches', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.pause_switches', 'DELETE')
     OR NOT has_table_privilege('service_role', 'public.pause_switches', 'SELECT')
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.pause_switches'::regclass)
     OR (SELECT count(*) FROM pg_policy WHERE polrelid = 'public.pause_switches'::regclass) <> 4 THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (a): the switches table is not closed';
  END IF;
  IF (SELECT array_agg(s.switch || '|' || s.paused::text || '|' || coalesce(s.since::text, '-') || '|' || coalesce(s.changed_by::text, '-')
                       ORDER BY s.switch) FROM public.pause_switches s)
       IS DISTINCT FROM ARRAY['posting|false|-|-', 'reveals|false|-|-', 'signups|false|-|-']::text[] THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (a): the seed differs';
  END IF;
  BEGIN
    INSERT INTO public.pause_switches (switch) VALUES ('e2e-mig-' || v_stem);
    RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (a): another switch name was admitted';
  EXCEPTION WHEN check_violation THEN NULL; END;
  FOREACH v_fn IN ARRAY ARRAY['public.pause_state()', 'public.admin_set_pause(text,boolean)',
                              'public.hook_before_user_created(jsonb)', 'public.publish_listing(uuid,uuid[],text)',
                              'public.renew_listing(uuid,uuid[],text)', 'public.reveal_listing_contact(text)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR (NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
           AND v_fn <> 'public.hook_before_user_created(jsonb)')
       OR NOT (SELECT prosecdef AND proconfig::text = '{search_path=public}' FROM pg_proc WHERE oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (a): %''s definer flag, search_path or PUBLIC grant differ', v_fn;
    END IF;
    IF has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') <> (v_fn = 'public.pause_state()')
       OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') <> (v_fn <> 'public.hook_before_user_created(jsonb)')
       OR has_function_privilege('supabase_auth_admin', v_fn::regprocedure, 'EXECUTE')
            <> (v_fn = 'public.hook_before_user_created(jsonb)') THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (a): %''s grants differ', v_fn;
    END IF;
  END LOOP;
  IF (SELECT provolatile <> 's' FROM pg_proc WHERE oid = 'public.pause_state()'::regprocedure)
     OR (SELECT provolatile <> 's' FROM pg_proc WHERE oid = 'public.hook_before_user_created(jsonb)'::regprocedure)
     OR (SELECT provolatile <> 'v' FROM pg_proc WHERE oid = 'public.admin_set_pause(text,boolean)'::regprocedure) THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (a): a volatility differs';
  END IF;

  v_tag := 'e2e-mig-c2a3-' || v_stem;
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);

    -- (b) pause_state
    v_answer := public.pause_state();
    IF v_answer IS DISTINCT FROM jsonb_build_object('signups', false, 'posting', false, 'reveals', false) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (b): the state at the seed was %', v_answer;
    END IF;
    FOREACH v_who IN ARRAY ARRAY['signups', 'posting', 'reveals'] LOOP
      UPDATE public.pause_switches SET paused = true WHERE switch = v_who;
      v_answer := public.pause_state();
      IF v_answer IS DISTINCT FROM (SELECT jsonb_object_agg(k, k = v_who) FROM unnest(ARRAY['signups', 'posting', 'reveals']) k) THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (b): pausing % answered %', v_who, v_answer;
      END IF;
      UPDATE public.pause_switches SET paused = false WHERE switch = v_who;
    END LOOP;

    -- (c) the hook
    UPDATE public.pause_switches SET paused = true WHERE switch = 'signups';
    FOREACH v_call IN ARRAY ARRAY['{"user":{"email":"a@gmail.com"}}', '{"user":{"phone":"1"}}', '{"user":{"email":"a@mailinator.com"}}', '{}'] LOOP
      v_answer := public.hook_before_user_created(v_call::jsonb);
      IF v_answer IS DISTINCT FROM jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'signupsPaused')) THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (c): paused signups answered % for %', v_answer, v_call;
      END IF;
    END LOOP;
    UPDATE public.pause_switches SET paused = false WHERE switch = 'signups';
    UPDATE public.pause_switches SET paused = true WHERE switch IN ('posting', 'reveals');
    IF public.hook_before_user_created('{"user":{"email":"a@gmail.com"}}'::jsonb) <> '{}'::jsonb
       OR public.hook_before_user_created('{"user":{"phone":"1"}}'::jsonb) <> '{}'::jsonb
       OR public.hook_before_user_created('{"user":{"email":"a@mailinator.com"}}'::jsonb) -> 'error' ->> 'message' NOT LIKE 'disposableEmail:%' THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (c): the hook changed for the other switches or for open signups';
    END IF;
    UPDATE public.pause_switches SET paused = false WHERE switch IN ('posting', 'reveals');

    -- the scratch callers
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof: the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_c, v_tag || '-c@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_plain, v_tag || '-p@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, 'staff_config', 1000 FROM unnest(ARRAY[v_s, v_c, v_plain]) u;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('services', 'manage'));
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof: the permission services:manage is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    INSERT INTO public.user_roles (user_id, role_id, scope_type, scope_country) VALUES (v_c, v_role, 'country', v_code);
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now()),
           (gen_random_uuid(), v_c, v_tag || '-f2', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal)
    VALUES (v_sess, v_s, now(), now(), 'aal2'), (v_sess2, v_c, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp'), (gen_random_uuid(), v_sess2, now(), now(), 'totp');
    v_claims := jsonb_build_object(
      'none', '{}',
      'plain', json_build_object('sub', v_plain::text, 'role', 'authenticated')::text,
      'c', json_build_object('sub', v_c::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess2::text)::text,
      's', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text);

    -- (d) the governed doors, as a plain member: each switch closes its own doors and no other
    SELECT count(*) INTO v_n FROM public.listings WHERE id = v_listing;
    FOR v_who, v_call, v_want, v_status IN
      SELECT * FROM (VALUES
        ('posting', format('publish_listing(%L)', v_listing), 'paused:posting', '400'),
        ('posting', format('renew_listing(%L)', v_listing), 'paused:posting', '400'),
        ('reveals', format('reveal_listing_contact(%L)', v_public), 'paused:reveals', '400'),
        ('reveals', format('publish_listing(%L)', v_listing), 'notYourListing', '404'),
        ('reveals', format('renew_listing(%L)', v_listing), 'notYourListing', '404'),
        ('posting', format('reveal_listing_contact(%L)', v_public), 'listingNotAvailable', '404'),
        ('signups', format('publish_listing(%L)', v_listing), 'notYourListing', '404'),
        ('signups', format('renew_listing(%L)', v_listing), 'notYourListing', '404'),
        ('signups', format('reveal_listing_contact(%L)', v_public), 'listingNotAvailable', '404')) AS t(who, call, want, status)
    LOOP
      UPDATE public.pause_switches SET paused = true WHERE switch = v_who;
      PERFORM set_config('request.jwt.claims', v_claims ->> 'plain', true);
      PERFORM set_config('response.status', '', true);
      v_answer := NULL;
      EXECUTE 'SELECT public.' || v_call INTO v_answer;
      v_got := v_answer ->> 'message';
      v_st := current_setting('response.status', true);
      PERFORM set_config('request.jwt.claims', '{}', true);
      UPDATE public.pause_switches SET paused = false WHERE switch = v_who;
      IF (v_got, v_st) IS DISTINCT FROM (v_want, v_status) THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (d): % with % paused answered % (%), not % (%)', v_call, v_who,
          v_got, v_st, v_want, v_status;
      END IF;
    END LOOP;
    IF (SELECT count(*) FROM public.listings WHERE id = v_listing) <> v_n
       OR EXISTS (SELECT 1 FROM public.contact_reveals WHERE viewer_id = v_plain)
       OR EXISTS (SELECT 1 FROM public.audit_log WHERE actor_id = v_plain) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (d): a refused call wrote a row';
    END IF;

    -- (e) admin_set_pause
    FOR v_who, v_call, v_want, v_status IN
      SELECT * FROM (VALUES
        ('none', 'admin_set_pause(''posting'', true)', 'notSignedIn', '401'),
        ('plain', 'admin_set_pause(''posting'', true)', 'permissionDenied', '403'),
        ('c', 'admin_set_pause(''posting'', true)', 'permissionDenied:scope', '403'),
        ('s', 'admin_set_pause(''bogus'', true)', 'badValue:switch', '400'),
        ('s', 'admin_set_pause(NULL, true)', 'badValue:switch', '400'),
        ('s', 'admin_set_pause(''posting'', NULL)', 'badValue:paused', '400')) AS t(who, call, want, status)
    LOOP
      PERFORM set_config('request.jwt.claims', v_claims ->> v_who, true);
      PERFORM set_config('response.status', '', true);
      v_answer := NULL;
      EXECUTE 'SELECT public.' || v_call INTO v_answer;
      v_got := v_answer ->> 'message';
      v_st := current_setting('response.status', true);
      IF (v_got, v_st) IS DISTINCT FROM (v_want, v_status) THEN
        RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): % as % answered % (%), not % (%)', v_call, v_who, v_got, v_st,
          v_want, v_status;
      END IF;
    END LOOP;
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.pause_switches WHERE paused OR since IS NOT NULL OR changed_by IS NOT NULL)
       OR EXISTS (SELECT 1 FROM public.audit_log WHERE actor_id IN (v_s, v_c, v_plain)) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): a refused call wrote a row';
    END IF;

    PERFORM set_config('request.jwt.claims', v_claims ->> 's', true);
    v_answer := public.admin_set_pause('posting', true);
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true, 'switch', 'posting', 'paused', true, 'changed', true)
       OR NOT (public.pause_state() ->> 'posting')::boolean THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): pausing posting answered %', v_answer;
    END IF;
    v_answer := public.admin_set_pause('posting', true);
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true, 'switch', 'posting', 'paused', true, 'changed', false) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): pausing again answered %', v_answer;
    END IF;
    SELECT count(*) INTO v_audits FROM public.audit_log WHERE actor_id = v_s AND action = 'pause.set';
    IF v_audits <> 1 OR NOT EXISTS (SELECT 1 FROM public.pause_switches s WHERE s.switch = 'posting' AND s.paused
                                      AND s.since IS NOT NULL AND s.changed_by = v_s)
       OR NOT EXISTS (SELECT 1 FROM public.audit_log a WHERE a.actor_id = v_s AND a.action = 'pause.set' AND a.entity_id = 'posting'
                        AND a.meta -> 'old' -> 'paused' = 'false'::jsonb AND a.meta -> 'new' -> 'paused' = 'true'::jsonb) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): the change left % audit rows or the wrong stamp', v_audits;
    END IF;
    v_answer := public.admin_set_pause('posting', false);
    IF v_answer IS DISTINCT FROM jsonb_build_object('ok', true, 'switch', 'posting', 'paused', false, 'changed', true)
       OR (public.pause_state() ->> 'posting')::boolean
       OR (SELECT count(*) FROM public.audit_log WHERE actor_id = v_s AND action = 'pause.set') <> 2
       OR EXISTS (SELECT 1 FROM public.pause_switches WHERE switch <> 'posting' AND (paused OR changed_by IS NOT NULL)) THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): the resume answered %', v_answer;
    END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    -- the dial: the six calls the gate let through (three then refused on their value, three answered) each count for the
    -- holder; the callers refused at the gate count nothing
    IF EXISTS (SELECT 1 FROM public.rate_limits WHERE key IN (v_plain::text, v_c::text) AND action = 'staff_config')
       OR EXISTS (SELECT 1 FROM public.rate_limits WHERE key = v_c::text)
       OR coalesce((SELECT sum(l.count) FROM public.rate_limits l WHERE l.key = v_s::text AND l.action = 'staff_config'), 0) <> 6 THEN
      RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof (e): the staff_config dial counted wrongly';
    END IF;

    RAISE EXCEPTION 'c2a-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2a-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('response.status', '', true);
  IF EXISTS (SELECT 1 FROM public.pause_switches WHERE paused OR since IS NOT NULL OR changed_by IS NOT NULL)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name = v_tag || '-staff') THEN
    RAISE EXCEPTION 'cursor-bundle-c2a file 3 proof: the rollback left a scratch row or a changed switch';
  END IF;
END;
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129100200') ON CONFLICT DO NOTHING;
