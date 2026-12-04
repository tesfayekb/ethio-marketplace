-- Cursor stage 2, pull request A, part 4, file 4 of 8 — THE REST OF PART D'S SET: THE EDIT, THE DRAFT SAVE AND THE RENEWAL (brief
-- docs/governance/briefs/cursor-stage2-a4.md, Part D; DEC-454, DEC-550, DEC-551).
--   1. edit_my_listing, redeclared whole (md5 before 069de0fa64bf22b6236f5a4c7e8b59c9, after f19f85e3e7af60eefe21be5f1bcd889d) and submit_listing (md5 before 5987bdc89cf5f57c112e51b9dc2cc1eb, after
--      ae4f4f211929dc76f4d40f57792965d4): the posting gate (file 3), after the door's gate and before any read or write; no other line of either body changes.
--   2. renew_listing, redeclared whole (md5 before aacc7828d1964b359cf381932f8dfecb, after fabcf32ea90de867a8fa513a40925e18): the gate, after the door's gate and the posting pause;
--      and the renewal through the pipeline (DEC-551): with the market's switch off it renews as before; with it on, when the newest verdict
--      with a decision for the ad's present content is a pass it renews as before, otherwise the ad goes to screening with the renewal's fields
--      written as before, clock_kept true and kept_remaining the days the renewal gives capped by the seller's own date, and the door answers
--      the status screening. The state machine's kept-clock branch gives the ad that time when it is approved.
-- Grants as they stand. Chained after file 3 (the mark 20261204070200); its own mark is the last line. Proofs on scratch rows only, under a
-- sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
DECLARE
  v_fn  text;
  v_md5 text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261204070200') THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 4: the mark 20261204070200 (cursor-stage2-a4, file 3) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_posting_gate(uuid)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 4: the posting gate (file 3) must exist';
  END IF;
  -- the bodies this file redeclares are the ones the repository's last declarations left
  FOR v_fn, v_md5 IN VALUES
    ('public.edit_my_listing(uuid,jsonb,uuid[],text)', '069de0fa64bf22b6236f5a4c7e8b59c9'),
    ('public.submit_listing(uuid,smallint,uuid,text,text,text,jsonb,text,numeric,character,text,timestamp with time zone,uuid[],jsonb,integer,boolean)', '5987bdc89cf5f57c112e51b9dc2cc1eb'),
    ('public.renew_listing(uuid,uuid[],text)', 'aacc7828d1964b359cf381932f8dfecb')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = to_regprocedure(v_fn)) IS DISTINCT FROM v_md5 THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4: % is not the body this file redeclares', v_fn;
    END IF;
  END LOOP;
END $pre$;

-- ------------------------------------------------------------ 1. edit and draft save, whole
CREATE OR REPLACE FUNCTION public.edit_my_listing(p_listing_id uuid, p_changes jsonb, p_certified uuid[] DEFAULT NULL,
                                       p_language text DEFAULT NULL)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_prev   public.listings%ROWTYPE;
  v_row    public.listings%ROWTYPE;
  v_val    jsonb;
  v_key    text;
  v_attrs  jsonb;
  v_video  text;
  v_review boolean;
  v_before jsonb;
  v_after  jsonb;
  v_diff_a jsonb := '{}'::jsonb;
  v_diff_b jsonb := '{}'::jsonb;
  -- Bundle 16 turn E2a (D187) — the places, the contact and the place text a box may change.
  v_step     smallint := 5;
  v_cov_prev uuid[];
  v_cov      uuid[];
  v_contact  jsonb;
  v_street   text;
  v_dirs     text;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);
  -- What a seller's box may change (D172, D187): never the category or the end date.
  IF p_changes IS NULL OR jsonb_typeof(p_changes) <> 'object' OR p_changes = '{}'::jsonb THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(p_changes) k LOOP
    IF v_key NOT IN ('title','description','video_url','attributes','price_mode','price_amount',
                     'price_currency','price_period','price_bp','price_negotiable',
                     'coverage','contact_pref','street_address','directions') THEN
      PERFORM public.door_refuse('notEditable', v_key);
    END IF;
  END LOOP;

  SELECT * INTO v_prev FROM public.listings WHERE id = p_listing_id FOR UPDATE;
  -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer; the caller's own deleted
  -- ad is gone.
  IF NOT FOUND OR v_prev.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF v_prev.deleted_at IS NOT NULL THEN PERFORM public.door_refuse('listingNotFound'); END IF;
  IF v_prev.status = 'draft' THEN PERFORM public.door_refuse('draftNotEdited'); END IF;
  -- Call G — an ad in review waits for its answer.
  IF v_prev.status IN ('screening','held') THEN
    PERFORM public.door_refuse('inReview');
  END IF;
  -- D174 3 — an expired ad is renewed before it is edited; an edit never renews it.
  IF v_prev.status = 'expired' THEN
    PERFORM public.door_refuse('renewFirst');
  END IF;
  IF v_prev.status NOT IN ('active','reduced','closed','paused','rejected') THEN
    PERFORM public.door_refuse('listingNotEditable', v_prev.status);
  END IF;

  -- The seller's content rules for what a box changes (staff's edit is judged the same way, INC-552):
  -- validate_listing_draft through step 5, every field the seller does not change read from the ad as it stands;
  -- the end date is not sent — a box does not change it. Bundle 16 turn E2a (D187): the places are judged at step 6
  -- when sent (the plan's caps, a city or sub-city each), the contact at step 7 when sent; what is not sent is
  -- read from the ad as it stands.
  v_video := CASE WHEN p_changes ? 'video_url' THEN nullif(btrim(coalesce(p_changes->>'video_url', '')), '')
                  ELSE v_prev.video_url END;
  SELECT coalesce(array_agg(ll.location_id ORDER BY ll.position, ll.location_id), ARRAY[]::uuid[])
    INTO v_cov_prev FROM public.listing_locations ll WHERE ll.listing_id = p_listing_id;
  IF p_changes ? 'coverage' THEN
    IF jsonb_typeof(p_changes->'coverage') <> 'array' THEN PERFORM public.door_refuse('badShape', 'coverage'); END IF;
    BEGIN
      SELECT coalesce(array_agg(x.value::uuid ORDER BY x.ordinality), ARRAY[]::uuid[]) INTO v_cov
        FROM jsonb_array_elements_text(p_changes->'coverage') WITH ORDINALITY x(value, ordinality);
    EXCEPTION WHEN invalid_text_representation THEN
      PERFORM public.door_refuse('badShape', 'coverage');
    END;
    v_step := 6;
  ELSE
    v_cov := v_cov_prev;
  END IF;
  IF p_changes ? 'contact_pref' THEN
    IF jsonb_typeof(p_changes->'contact_pref') <> 'object' THEN PERFORM public.door_refuse('badShape', 'contact_pref'); END IF;
    v_contact := p_changes->'contact_pref';
    v_step := 7;
  ELSE
    v_contact := v_prev.contact_pref;
  END IF;
  -- The place text, sanitised as set_listing_pin sanitises it (bundle 2 step 10): a line the seller does not send is
  -- kept as it stands; a sent empty line clears it.
  v_street := CASE WHEN p_changes ? 'street_address'
                   THEN nullif(btrim(regexp_replace(regexp_replace(coalesce(p_changes->>'street_address', ''),
                                                                     '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g')), '')
                   ELSE v_prev.street_address END;
  IF v_street IS NOT NULL AND char_length(v_street) > 200 THEN PERFORM public.door_refuse('streetTooLong', char_length(v_street)::text); END IF;
  IF v_street IS NOT NULL AND v_street IS DISTINCT FROM v_prev.street_address AND public.attr_contact_like(v_street) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;
  v_dirs := CASE WHEN p_changes ? 'directions'
                 THEN nullif(btrim(regexp_replace(regexp_replace(coalesce(p_changes->>'directions', ''),
                                                                  '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g')), '')
                 ELSE v_prev.directions END;
  IF v_dirs IS NOT NULL AND char_length(v_dirs) > 200 THEN PERFORM public.door_refuse('directionsTooLong', char_length(v_dirs)::text); END IF;
  IF v_dirs IS NOT NULL AND v_dirs IS DISTINCT FROM v_prev.directions AND public.attr_contact_like(v_dirs) THEN
    PERFORM public.door_refuse('contactInNote');
  END IF;
  v_val := public.validate_listing_draft(v_uid, v_step, v_prev.category_id,
    CASE WHEN p_changes ? 'title' THEN p_changes->>'title' ELSE v_prev.title END,
    CASE WHEN p_changes ? 'description' THEN p_changes->>'description' ELSE v_prev.description END,
    v_video,
    CASE WHEN p_changes ? 'attributes' THEN p_changes->'attributes' ELSE v_prev.attributes END,
    CASE WHEN p_changes ? 'price_mode' THEN p_changes->>'price_mode' ELSE v_prev.price_mode END,
    CASE WHEN p_changes ? 'price_amount' THEN (p_changes->>'price_amount')::numeric ELSE v_prev.price_amount END,
    CASE WHEN p_changes ? 'price_currency' THEN (p_changes->>'price_currency')::char(3) ELSE v_prev.price_currency END,
    CASE WHEN p_changes ? 'price_period' THEN p_changes->>'price_period' ELSE v_prev.price_period END,
    NULL, CASE WHEN cardinality(v_cov) = 0 THEN NULL ELSE v_cov END, v_contact, v_prev.attributes,
    CASE WHEN p_changes ? 'price_bp' THEN (p_changes->>'price_bp')::integer ELSE v_prev.price_bp END,
    CASE WHEN p_changes ? 'price_negotiable' THEN coalesce((p_changes->>'price_negotiable')::boolean, false)
         ELSE v_prev.price_negotiable END, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;
  v_attrs := coalesce(v_val->'attrs', '{}'::jsonb);

  -- D177 (the operator, 2026-10-14) — what goes to review: free text — the title, the description, the video link,
  -- a typed price note, a typed answer (a text question, or the words of an "Other"); a refused ad's edit is its
  -- resubmission. Amounts and answers picked from a list apply at once and the ad stays as it is.
  -- Bundle 16 turn E2a (D187): a place or a contact change applies at once; a changed street or directions line is
  -- typed text and goes to review like the title.
  v_review := v_prev.status = 'rejected'
    OR v_street IS DISTINCT FROM v_prev.street_address
    OR v_dirs IS DISTINCT FROM v_prev.directions
    OR (v_val->>'title') IS DISTINCT FROM v_prev.title
    OR (v_val->>'description') IS DISTINCT FROM v_prev.description
    OR v_video IS DISTINCT FROM v_prev.video_url
    OR (v_val->>'price_unit_text') IS DISTINCT FROM v_prev.price_unit_text
    OR EXISTS (
      SELECT 1
        FROM (SELECT k FROM jsonb_object_keys(v_attrs) k
              UNION
              SELECT k FROM jsonb_object_keys(coalesce(v_prev.attributes, '{}'::jsonb)) k) ak(k)
       WHERE (v_attrs -> ak.k) IS DISTINCT FROM (v_prev.attributes -> ak.k)
         AND (public.attr_answer_other_text(v_attrs -> ak.k)
                IS DISTINCT FROM public.attr_answer_other_text(v_prev.attributes -> ak.k)
              OR NOT EXISTS (SELECT 1
                               FROM public.effective_category_links(v_prev.category_id) e
                               JOIN public.attributes a ON a.id = e.attribute_id
                              WHERE a.attr_key = ak.k AND a.attr_type <> 'text')));

  -- C2b (INC-1395): an edit that goes to review is closed by the staff pause on posting, after the gate and before the
  -- first write (the certification); an edit that needs no review applies as it did while posting is paused.
  IF v_review AND (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;

  -- Bundle 22 turn 4 (L1 v2 item 4) — the acceptance and the publishing certification, before anything is written.
  PERFORM public.legal_certify(v_uid, p_listing_id, 'edit', p_certified, p_language);

  UPDATE public.listings SET
    title            = v_val->>'title',
    description      = v_val->>'description',
    video_url        = v_video,
    attributes       = v_attrs,
    price_amount     = (v_val->>'price_amount')::numeric,
    price_currency   = (v_val->>'price_currency')::char(3),
    price_mode       = v_val->>'price_mode',
    price_period     = v_val->>'price_period',
    price_bp         = (v_val->>'price_bp')::integer,
    price_negotiable = coalesce((v_val->>'price_negotiable')::boolean, false),
    price_unit       = v_val->>'price_unit',
    price_unit_text  = v_val->>'price_unit_text',
    -- D187 — the first place is the ad's own; the contact and the place text as sent.
    location_id      = CASE WHEN p_changes ? 'coverage' AND cardinality(v_cov) > 0 THEN v_cov[1] ELSE location_id END,
    contact_pref     = v_contact,
    street_address   = v_street,
    directions       = v_dirs,
    status           = CASE WHEN v_review THEN 'screening' ELSE v_prev.status END,
    -- Bundle 16 call A, as edit_listing — an ad that goes to review keeps the time it had left until its answer.
    clock_kept       = CASE WHEN v_review AND v_prev.status IN ('active','reduced','closed','paused') THEN true
                            ELSE v_prev.clock_kept END,
    kept_remaining   = CASE WHEN v_review AND v_prev.status IN ('active','reduced') THEN
                              CASE WHEN v_prev.expires_at IS NULL THEN NULL
                                   ELSE greatest(v_prev.expires_at - now(), interval '0') END
                            ELSE v_prev.kept_remaining END,
    resume_status    = CASE WHEN v_review THEN NULL ELSE v_prev.resume_status END,
    updated_at       = now()
  WHERE id = p_listing_id
  RETURNING * INTO v_row;

  -- D187 — the places, rewritten in the sent order; the feed index follows (its listing_locations triggers).
  IF p_changes ? 'coverage' AND v_cov IS DISTINCT FROM v_cov_prev THEN
    DELETE FROM public.listing_locations WHERE listing_id = p_listing_id;
    INSERT INTO public.listing_locations (listing_id, location_id, position)
      SELECT p_listing_id, u.id, u.ordinality
        FROM unnest(v_cov) WITH ORDINALITY u(id, ordinality);
  END IF;

  v_after  := to_jsonb(v_row) - 'search_tsv' - 'updated_at';
  v_before := to_jsonb(v_prev) - 'search_tsv' - 'updated_at';
  IF v_cov IS DISTINCT FROM v_cov_prev THEN
    v_after  := v_after  || jsonb_build_object('coverage', to_jsonb(v_cov));
    v_before := v_before || jsonb_build_object('coverage', to_jsonb(v_cov_prev));
  END IF;
  FOR v_key IN SELECT k FROM jsonb_object_keys(v_after) k LOOP
    IF (v_after->v_key) IS DISTINCT FROM (v_before->v_key) THEN
      v_diff_a := v_diff_a || jsonb_build_object(v_key, v_after->v_key);
      v_diff_b := v_diff_b || jsonb_build_object(v_key, v_before->v_key);
    END IF;
  END LOOP;
  IF v_diff_a = '{}'::jsonb THEN
    PERFORM public.door_refuse('nothingChanged');
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (p_listing_id, v_uid, 'edit', v_diff_b, v_diff_a, v_uid);

  RETURN jsonb_build_object('ok', true, 'status', v_row.status, 'review', v_review);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('edit_my_listing', 'revise', SQLERRM);
END $function$;

CREATE OR REPLACE FUNCTION public.submit_listing(p_listing_id uuid, p_step smallint, p_category_id uuid, p_title text, p_description text, p_video_url text, p_attributes jsonb, p_price_mode text, p_price_amount numeric, p_price_currency character, p_price_period text, p_poster_expires_at timestamp with time zone, p_coverage uuid[], p_contact_pref jsonb, p_price_bp integer DEFAULT NULL::integer, p_price_negotiable boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 VOLATILE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid    uuid := auth.uid();
  v_obs    char(2);
  v_prev   public.listings%ROWTYPE;
  v_row    public.listings%ROWTYPE;
  v_val    jsonb;
  v_step   smallint;
  v_id     uuid;
  v_before jsonb;
  v_after  jsonb;
  v_diff_b jsonb := '{}'::jsonb;
  v_diff_a jsonb := '{}'::jsonb;
  v_key    text;
BEGIN
  -- F5: gates -> capture -> mutate. A refusal writes nothing.
  PERFORM public.door_context('owner', NULL, NULL, 'draft');
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);

  IF p_step IS NULL OR p_step < 1 OR p_step > 8 THEN PERFORM public.door_refuse('badValue', 'step'); END IF;

  IF p_listing_id IS NOT NULL THEN
    SELECT * INTO v_prev FROM public.listings WHERE id = p_listing_id FOR UPDATE;
    -- DEC-391 (F1-5a) — an ad that is not the caller's, or no ad at all, is one answer.
    IF NOT FOUND OR v_prev.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
    IF v_prev.status <> 'draft' THEN
      PERFORM public.door_refuse('notADraft');
    END IF;
  END IF;

  -- DEC-068: residency is a server fact, never client-supplied.
  SELECT d.observed_country_code INTO v_obs FROM public.user_directory d WHERE d.user_id = v_uid;
  IF v_obs IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'refusals',
      jsonb_build_array(jsonb_build_object('field','residency','reason','residencyUnknown')));
  END IF;

  v_step := greatest(coalesce(v_prev.draft_step, 0::smallint), p_step);

  v_val := public.validate_listing_draft(v_uid, p_step, p_category_id, p_title, p_description,
             p_video_url, p_attributes, p_price_mode, p_price_amount, p_price_currency,
             p_price_period, p_poster_expires_at, p_coverage, p_contact_pref,
             coalesce(v_prev.attributes, '{}'::jsonb), p_price_bp, p_price_negotiable, p_listing_id);
  IF NOT coalesce((v_val->>'ok')::boolean, false) THEN
    RETURN v_val;
  END IF;

  IF p_listing_id IS NULL THEN
    INSERT INTO public.listings (
      seller_id, category_id, location_id, title, description, attributes,
      price_amount, price_currency, price_bp, price_negotiable, price_mode, price_period, poster_expires_at,
      video_url, contact_pref, status, home_country_code, draft_step, draft_updated_at,
      price_unit, price_unit_text
    ) VALUES (
      v_uid, p_category_id, (v_val->>'location_id')::uuid, v_val->>'title', v_val->>'description',
      v_val->'attrs', (v_val->>'price_amount')::numeric, (v_val->>'price_currency')::char(3),
      (v_val->>'price_bp')::int, coalesce((v_val->>'price_negotiable')::boolean, false), v_val->>'price_mode', v_val->>'price_period', p_poster_expires_at,
      p_video_url, coalesce(p_contact_pref, '{"messages": true}'::jsonb), 'draft', v_obs,
      v_step, now(),
      v_val->>'price_unit', v_val->>'price_unit_text'
    ) RETURNING * INTO v_row;
    v_id := v_row.id;
  ELSE
    UPDATE public.listings SET
      category_id       = p_category_id,
      location_id       = coalesce((v_val->>'location_id')::uuid, location_id),
      title             = v_val->>'title',
      description       = v_val->>'description',
      attributes        = v_val->'attrs',
      price_amount      = (v_val->>'price_amount')::numeric,
      price_currency    = (v_val->>'price_currency')::char(3),
      price_bp          = (v_val->>'price_bp')::int,
      price_negotiable  = coalesce((v_val->>'price_negotiable')::boolean, false),
      price_mode        = v_val->>'price_mode',
      price_period      = v_val->>'price_period',
      poster_expires_at = p_poster_expires_at,
      video_url         = p_video_url,
      contact_pref      = coalesce(p_contact_pref, contact_pref),
      price_unit        = v_val->>'price_unit',
      price_unit_text   = v_val->>'price_unit_text',
      home_country_code = v_obs,
      draft_step        = v_step,
      draft_updated_at  = now(),
      updated_at        = now()
    WHERE id = p_listing_id
    RETURNING * INTO v_row;
    -- INC-324: the row is locked for the save; a delete that won the race is
    -- answered as not found, never as a null write.
    IF NOT FOUND THEN PERFORM public.door_refuse('listingNotFound'); END IF;
    v_id := v_row.id;
  END IF;

  -- Coverage replaces wholesale (batch) once step 6 has spoken.
  IF p_coverage IS NOT NULL AND array_length(p_coverage, 1) IS NOT NULL THEN
    DELETE FROM public.listing_locations WHERE listing_id = v_id;
    INSERT INTO public.listing_locations (listing_id, location_id, position)
      SELECT v_id, c.id, row_number() OVER (ORDER BY c.first_position)::integer
        FROM (SELECT u.id, min(u.ordinality) AS first_position
                FROM unnest(p_coverage) WITH ORDINALITY u(id, ordinality)
               GROUP BY u.id) c
      ON CONFLICT DO NOTHING;
  END IF;

  -- Revision: the changed fields only.
  v_after  := to_jsonb(v_row) - 'search_tsv';
  v_before := CASE WHEN p_listing_id IS NULL THEN NULL ELSE to_jsonb(v_prev) - 'search_tsv' END;
  IF v_before IS NOT NULL THEN
    FOR v_key IN SELECT k FROM jsonb_object_keys(v_after) k LOOP
      IF (v_after->v_key) IS DISTINCT FROM (v_before->v_key) THEN
        v_diff_a := v_diff_a || jsonb_build_object(v_key, v_after->v_key);
        v_diff_b := v_diff_b || jsonb_build_object(v_key, v_before->v_key);
      END IF;
    END LOOP;
  ELSE
    v_diff_a := v_after;
    v_diff_b := NULL;
  END IF;

  INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
    VALUES (v_id, v_uid, CASE WHEN p_listing_id IS NULL THEN 'create' ELSE 'edit' END,
            v_diff_b, v_diff_a, v_uid);

  -- INC-321 — the answer names the currency the door stored (its own home fill
  -- included) so the client can mirror it; nothing else in the answer changes.
  RETURN jsonb_build_object('ok', true, 'listing_id', v_id, 'draft_step', v_step,
                            'price_currency', v_row.price_currency);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('submit_listing', 'draft', SQLERRM);
END $function$;

-- ------------------------------------------------------------ 2. renew, whole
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
  v_decision text;
  v_screen boolean := false;
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'revise');
  -- C2a (Part C): a staff pause on posting closes this door, after its gate and before any read or write.
  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;
  -- Stage 2 (A4) — a seller with an ad held as severe in a market that decides automatically posts nothing: refused before any read or write.
  PERFORM public.screening_posting_gate(v_uid);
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

  -- Stage 2 (A4) (DEC-551) — renewals pass through the pipeline: with the market's switch on, the ad comes back live at once only when the
  -- newest verdict with a decision for exactly its present content is a pass; otherwise it goes to screening (the entry trigger queues its
  -- job) with the renewal's fields written as above and its time kept for the state machine's kept-clock branch: the days the renewal gives,
  -- capped by the seller's own date as above. With the switch off it renews as before.
  IF public.screening_dial('auto_decide.listing', v_row.home_country_code) <> 0 THEN
    SELECT sv.decision INTO v_decision FROM public.screening_verdicts sv
     WHERE sv.item_kind = 'listing' AND sv.item_id = p_listing_id AND sv.decision IS NOT NULL
       AND sv.fingerprint = public.screening_fingerprint('listing', p_listing_id)
     ORDER BY sv.created_at DESC, sv.id DESC LIMIT 1;
    v_screen := v_decision IS DISTINCT FROM 'pass';
  END IF;
  IF v_screen THEN
    UPDATE public.listings SET
      status = 'screening',
      poster_expires_at = v_poster,
      expires_at = NULL,
      published_at = now(),
      renewed_at = now(),
      renewed_count = renewed_count + 1,
      clock_kept = true,
      kept_remaining = LEAST(v_poster - now(), make_interval(days => v_policy.renew_days)),
      resume_status = NULL,
      updated_at = now()
    WHERE id = p_listing_id;
    INSERT INTO public.listing_revisions (listing_id, seller_id, kind, before, after, actor)
      VALUES (p_listing_id, v_uid, 'state',
              jsonb_build_object('status', v_row.status, 'renewed_count', v_row.renewed_count,
                                 'expires_at', v_row.expires_at, 'poster_expires_at', v_row.poster_expires_at),
              jsonb_build_object('status', 'screening', 'renewed_count', v_row.renewed_count + 1), v_uid);
    RETURN jsonb_build_object('ok', true, 'renewed_count', v_row.renewed_count + 1, 'status', 'screening');
  END IF;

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

-- the redeclared doors keep their closed grants: stated again, nothing changes (the proofs below read the ACLs)
REVOKE ALL ON FUNCTION public.edit_my_listing(uuid, jsonb, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.edit_my_listing(uuid, jsonb, uuid[], text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.submit_listing(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, integer, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_listing(uuid, smallint, uuid, text, text, text, jsonb, text, numeric, character, text, timestamp with time zone, uuid[], jsonb, integer, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.renew_listing(uuid, uuid[], text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.renew_listing(uuid, uuid[], text) TO authenticated, service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the bodies are the ones this file names (md5), the flags and grants of the three doors are as before.
--   (b) a seller with an ad held in a market whose switch is on: the draft save, the edit and the renewal each answer postingHeld and write
--       nothing (the seller's ads, revisions, jobs, appeals, notices and audit rows are as they were).
--   (c) with the switch off, and after the held ad is released, the draft save and the edit answer as they answer a seller who holds no
--       held ad; the held seller's renewals come back live with the switch off and go to screening once the switch is on.
--   (d) the renewal: with the switch off an expired ad comes back live as before; with it on a pass for exactly its content gives the same;
--       no verdict, a refusal as the newest verdict, a pass for content since changed, each send it to screening with the renewal's fields,
--       clock_kept true and the kept time (the renewal's days, capped by the seller's own date), a queued job and a state revision; the state
--       machine's kept-clock branch gives the ad that time when the service role approves it with a passing verdict.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_lang    text := public.language_code('base');
  v_r0      text;
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_ca      text := json_build_object('sub', v_a::text, 'role', 'authenticated')::text;
  v_cb      text := json_build_object('sub', v_b::text, 'role', 'authenticated')::text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_held    uuid := gen_random_uuid();
  v_live_a  uuid := gen_random_uuid();
  v_live_b  uuid := gen_random_uuid();
  v_e_a     uuid := gen_random_uuid();
  v_e_a2    uuid := gen_random_uuid();
  v_e_off   uuid := gen_random_uuid();
  v_e_pass  uuid := gen_random_uuid();
  v_e_none  uuid := gen_random_uuid();
  v_e_ref   uuid := gen_random_uuid();
  v_e_cap   uuid := gen_random_uuid();
  v_e_chg   uuid := gen_random_uuid();
  v_all     uuid[];
  v_fn      text;
  v_md5     text;
  v_answer  jsonb;
  v_got     record;
  v_want    record;
  v_before  text;
  v_after   text;
  v_case    record;
  v_row     public.listings%ROWTYPE;
  v_fp      text;
  v_days    integer;
  v_msg     text;
BEGIN
  -- (a)
  FOR v_fn, v_md5 IN VALUES
    ('public.edit_my_listing(uuid,jsonb,uuid[],text)', 'f19f85e3e7af60eefe21be5f1bcd889d'),
    ('public.submit_listing(uuid,smallint,uuid,text,text,text,jsonb,text,numeric,character,text,timestamp with time zone,uuid[],jsonb,integer,boolean)', 'ae4f4f211929dc76f4d40f57792965d4'),
    ('public.renew_listing(uuid,uuid[],text)', 'fabcf32ea90de867a8fa513a40925e18')
  LOOP
    IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = v_fn::regprocedure) IS DISTINCT FROM v_md5
       OR NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure)
       OR EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (a): % is not the body this file names, or its flags or grants differ', v_fn;
    END IF;
  END LOOP;

  v_tag := 'e2e-mig-s2a4d-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
  v_all := ARRAY[v_held, v_live_a, v_live_b, v_e_a, v_e_a2, v_e_off, v_e_pass, v_e_none, v_e_ref, v_e_cap, v_e_chg];
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    -- the scratch market's own switch row, off: no expectation rests on the site's row
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_b, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_b]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, d, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['post', 'revise', 'draft']) d;
    UPDATE public.user_directory d SET observed_country_code = v_code, country_source = 'user_confirmed'
     WHERE d.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = d.user_id AND u.email LIKE 'e2e-mig-%');
    UPDATE public.profiles p SET seller_type = 'person', first_name = 'Scratch', last_name = 'Seller',
           seller_alias = 'Scratch ' || CASE p.user_id WHEN v_a THEN 'Alpha ' ELSE 'Bravo ' END || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort)
    VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 40, v_r0, false)
    ON CONFLICT (country_code) DO UPDATE SET free_regular_ads = 40, included_reach = v_r0;
    -- renewal is allowed for 30 days whatever the database holds (rolled back with the rest)
    UPDATE public.listing_policy SET renew_allowed = true, renew_days = 30 WHERE id;
    v_days := 30;

    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount, price_currency)
    VALUES (v_held, v_a, v_cat, v_city, v_tag || ' held', 'scratch description of the held ad', v_code, 'held', 'fixed', 100, v_cur);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, price_mode, price_amount, price_currency)
    SELECT t.id, t.seller, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of the ad ' || t.name, v_code, 'active', now(), now(),
           now() + interval '10 days', 'fixed', 100, v_cur
      FROM (VALUES (v_live_a, v_a, 'live a'), (v_live_b, v_b, 'live b')) AS t(id, seller, name);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, published_at,
                                 published_first_at, expires_at, resume_status, poster_expires_at, price_mode, price_amount, price_currency)
    SELECT t.id, t.seller, v_cat, v_city, v_tag || ' ' || t.name, 'scratch description of the ad ' || t.name, v_code, 'expired', now() - interval '40 days',
           now() - interval '40 days', now() - interval '1 day', 'active', t.poster, 'fixed', 100, v_cur
      FROM (VALUES (v_e_a, v_a, 'e a', NULL::timestamptz), (v_e_a2, v_a, 'e a2', NULL), (v_e_off, v_b, 'e off', NULL), (v_e_pass, v_b, 'e pass', NULL),
                   (v_e_none, v_b, 'e none', NULL), (v_e_ref, v_b, 'e ref', NULL), (v_e_cap, v_b, 'e cap', now() + interval '3 days'),
                   (v_e_chg, v_b, 'e chg', NULL)) AS t(id, seller, name, poster);
    INSERT INTO public.listing_locations (listing_id, location_id, position)
    SELECT l, v_city, 1 FROM unnest(ARRAY[v_live_a, v_live_b, v_e_a, v_e_a2, v_e_off, v_e_pass, v_e_none, v_e_ref, v_e_cap, v_e_chg]) l;
    -- the verdicts the cases stand on: a pass (newest) for e_pass; a pass then a refusal for e_ref; a pass for e_chg's content as it is now
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    SELECT 'listing', t.id, t.id, 'first', public.screening_fingerprint('listing', t.id), 0.1, t.decision, 'e2e-rules', t.at
      FROM (VALUES (v_e_pass, 'pass', now() - interval '1 hour'), (v_e_ref, 'pass', now() - interval '2 hours'), (v_e_ref, 'refuse', now() - interval '1 hour'),
                   (v_e_chg, 'pass', now() - interval '1 hour')) AS t(id, decision, at);
    -- the content of e_chg changes after its pass: the pass is for content that is gone
    UPDATE public.listings SET description = description || ' changed' WHERE id = v_e_chg;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = v_e_chg AND v.fingerprint = public.screening_fingerprint('listing', v_e_chg)) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof: the changed description did not change the content''s fingerprint';
    END IF;

    CREATE FUNCTION pg_temp.s2a4_snap4() RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT string_agg(to_jsonb(l)::text, '|' ORDER BY l.id) FROM public.listings l
                            WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4d-%')), '') || '#'
                 || (SELECT count(*) FROM public.listing_revisions r WHERE r.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4d-%'))::text || '#'
                 || (SELECT count(*) FROM public.audit_log a WHERE a.actor_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4d-%'))::text || '#'
                 || (SELECT count(*) FROM public.screening_jobs j WHERE j.listing_id IN
                      (SELECT l.id FROM public.listings l WHERE l.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4d-%')))::text || '#'
                 || (SELECT count(*) FROM public.seller_notices n WHERE n.seller_id IN (SELECT u.id FROM auth.users u WHERE u.email LIKE 'e2e-mig-s2a4d-%'))::text)
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_snap4() FROM PUBLIC;
    -- the certification a client sends: the statements that apply to the ad (none where the database holds none)
    CREATE FUNCTION pg_temp.s2a4_cert(p_ad uuid) RETURNS uuid[] LANGUAGE sql AS $cert$
      SELECT coalesce(array_agg((e ->> 'version_id')::uuid ORDER BY (e ->> 'version_id')::uuid), ARRAY[]::uuid[])
        FROM jsonb_array_elements(public.legal_publishing_set(p_ad)) e
    $cert$;
    REVOKE ALL ON FUNCTION pg_temp.s2a4_cert(uuid) FROM PUBLIC;

    -- (b) the switch on, the seller's ad held: each door refuses postingHeld and writes nothing
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    PERFORM set_config('request.jwt.claims', v_ca, true);
    v_before := pg_temp.s2a4_snap4();
    FOR v_case IN SELECT * FROM (VALUES (1), (2), (3)) AS t(n)
    LOOP
      v_answer := CASE v_case.n
        WHEN 1 THEN public.submit_listing(NULL, 1::smallint, v_cat, v_tag || ' new', 'scratch description of the new ad', NULL, '{}'::jsonb, 'fixed', 100, v_cur,
                                          NULL, NULL, ARRAY[v_city], '{}'::jsonb)
        WHEN 2 THEN public.edit_my_listing(v_live_a, jsonb_build_object('price_amount', 150), pg_temp.s2a4_cert(v_live_a), v_lang)
        ELSE public.renew_listing(v_e_a, pg_temp.s2a4_cert(v_e_a), v_lang) END;
      IF (v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason') IS DISTINCT FROM ('false', 'postingHeld', 'postingHeld') THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (b): door % with a held ad answered %', v_case.n, v_answer;
      END IF;
    END LOOP;
    IF pg_temp.s2a4_snap4() IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (b): a refused posting door wrote a row';
    END IF;

    -- (c) the control seller's answers, then the held seller's with the switch off and after the release
    FOR v_case IN SELECT * FROM (VALUES (1), (2)) AS t(n)
    LOOP
      PERFORM set_config('request.jwt.claims', v_cb, true);
      v_answer := CASE v_case.n
        WHEN 1 THEN public.submit_listing(NULL, 1::smallint, v_cat, v_tag || ' new', 'scratch description of the new ad', NULL, '{}'::jsonb, 'fixed', 100, v_cur,
                                          NULL, NULL, ARRAY[v_city], '{}'::jsonb)
        ELSE public.edit_my_listing(v_live_b, jsonb_build_object('price_amount', 150), pg_temp.s2a4_cert(v_live_b), v_lang) END;
      v_want := ROW(v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
      IF (v_answer ->> 'message') = 'postingHeld' OR (v_case.n = 2 AND (v_answer ->> 'ok') IS DISTINCT FROM 'true') THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (c): the control seller''s door % answered %', v_case.n, v_answer;
      END IF;
      UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
      PERFORM set_config('request.jwt.claims', v_ca, true);
      v_answer := CASE v_case.n
        WHEN 1 THEN public.submit_listing(NULL, 1::smallint, v_cat, v_tag || ' new', 'scratch description of the new ad', NULL, '{}'::jsonb, 'fixed', 100, v_cur,
                                          NULL, NULL, ARRAY[v_city], '{}'::jsonb)
        ELSE public.edit_my_listing(v_live_a, jsonb_build_object('price_amount', 150), pg_temp.s2a4_cert(v_live_a), v_lang) END;
      v_got := ROW(v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (c): door % with the switch off answered % (the control answered %)', v_case.n, v_answer, v_want;
      END IF;
      UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
      UPDATE public.listings SET status = 'active', published_at = now(), published_first_at = now(), expires_at = now() + interval '10 days' WHERE id = v_held;
      v_answer := CASE v_case.n
        WHEN 1 THEN public.submit_listing(NULL, 1::smallint, v_cat, v_tag || ' new', 'scratch description of the new ad', NULL, '{}'::jsonb, 'fixed', 100, v_cur,
                                          NULL, NULL, ARRAY[v_city], '{}'::jsonb)
        ELSE public.edit_my_listing(v_live_a, jsonb_build_object('price_amount', 175), pg_temp.s2a4_cert(v_live_a), v_lang) END;
      v_got := ROW(v_answer ->> 'ok', v_answer ->> 'message', v_answer -> 'refusals' -> 0 ->> 'reason');
      IF v_got IS DISTINCT FROM v_want THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (c): door % after the release answered % (the control answered %)', v_case.n, v_answer, v_want;
      END IF;
      UPDATE public.listings SET status = 'held' WHERE id = v_held;
    END LOOP;
    -- the held seller's renewal with the switch off comes back live; after the release, with the switch on and no verdict, it goes to screening
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_answer := public.renew_listing(v_e_a, pg_temp.s2a4_cert(v_e_a), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'active') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (c): the held seller''s renewal with the switch off answered %', v_answer;
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    UPDATE public.listings SET status = 'active', published_at = now(), published_first_at = now(), expires_at = now() + interval '10 days' WHERE id = v_held;
    v_answer := public.renew_listing(v_e_a2, pg_temp.s2a4_cert(v_e_a2), v_lang);
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'screening') THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (c): the released seller''s renewal with the switch on answered %', v_answer;
    END IF;

    -- (d) the renewal (the control seller; the switch is on)
    PERFORM set_config('request.jwt.claims', v_cb, true);
    UPDATE public.screening_dials SET value = 0 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    v_answer := public.renew_listing(v_e_off, pg_temp.s2a4_cert(v_e_off), v_lang);
    SELECT * INTO v_row FROM public.listings l WHERE l.id = v_e_off;
    IF (v_answer ->> 'ok', v_answer ->> 'status', v_answer ->> 'renewed_count') IS DISTINCT FROM ('true', 'active', '1')
       OR v_row.status <> 'active' OR v_row.clock_kept OR v_row.kept_remaining IS NOT NULL OR v_row.resume_status IS NOT NULL OR v_row.renewed_count <> 1
       OR v_row.renewed_at IS NULL OR v_row.published_at < now() - interval '1 minute'
       OR v_row.expires_at NOT BETWEEN now() + make_interval(days => v_days) - interval '1 minute' AND now() + make_interval(days => v_days) + interval '1 minute' THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (d): the renewal with the switch off answered % and left %', v_answer, to_jsonb(v_row);
    END IF;
    UPDATE public.screening_dials SET value = 1 WHERE dial = 'auto_decide.listing' AND country_code = v_code;
    -- a pass for exactly its content: as before
    v_answer := public.renew_listing(v_e_pass, pg_temp.s2a4_cert(v_e_pass), v_lang);
    SELECT * INTO v_row FROM public.listings l WHERE l.id = v_e_pass;
    IF (v_answer ->> 'ok', v_answer ->> 'status') IS DISTINCT FROM ('true', 'active') OR v_row.status <> 'active' OR v_row.clock_kept
       OR v_row.expires_at NOT BETWEEN now() + make_interval(days => v_days) - interval '1 minute' AND now() + make_interval(days => v_days) + interval '1 minute'
       OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_e_pass) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (d): the renewal with a pass answered % and left %', v_answer, to_jsonb(v_row);
    END IF;
    -- no verdict, a refusal as the newest verdict, a pass for content since changed, a seller's own date three days off: screening
    FOR v_case IN SELECT * FROM (VALUES (v_e_none, v_days * 86400), (v_e_ref, v_days * 86400), (v_e_chg, v_days * 86400), (v_e_cap, 3 * 86400)) AS t(ad, want_secs)
    LOOP
      v_answer := public.renew_listing(v_case.ad, pg_temp.s2a4_cert(v_case.ad), v_lang);
      SELECT * INTO v_row FROM public.listings l WHERE l.id = v_case.ad;
      IF (v_answer ->> 'ok', v_answer ->> 'status', v_answer ->> 'renewed_count') IS DISTINCT FROM ('true', 'screening', '1')
         OR v_row.status <> 'screening' OR NOT v_row.clock_kept OR v_row.expires_at IS NOT NULL OR v_row.resume_status IS NOT NULL
         OR v_row.renewed_count <> 1 OR v_row.renewed_at IS NULL OR v_row.published_at < now() - interval '1 minute'
         OR extract(epoch FROM v_row.kept_remaining) NOT BETWEEN v_case.want_secs - 120 AND v_case.want_secs
         OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id = v_case.ad AND j.state = 'queued')
         OR NOT EXISTS (SELECT 1 FROM public.listing_revisions r WHERE r.listing_id = v_case.ad AND r.kind = 'state' AND r.after ->> 'status' = 'screening'
                          AND r.before ->> 'status' = 'expired' AND r.actor = v_b) THEN
        RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (d): the renewal of % answered % and left %', v_case.ad, v_answer, to_jsonb(v_row);
      END IF;
    END LOOP;
    -- the state machine gives the renewed ad its kept time when the service role approves it with a pass for exactly its content
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, rules_version, created_at)
    VALUES ('listing', v_e_none, v_e_none, 'first', public.screening_fingerprint('listing', v_e_none), 0.1, 'pass', 'e2e-rules', now());
    v_answer := public.transition_listing_core(v_e_none, 'active');
    SELECT * INTO v_row FROM public.listings l WHERE l.id = v_e_none;
    IF (v_answer ->> 'status') IS DISTINCT FROM 'active' OR v_row.status <> 'active' OR v_row.clock_kept OR v_row.kept_remaining IS NOT NULL
       OR v_row.expires_at NOT BETWEEN now() + make_interval(days => v_days) - interval '2 minutes' AND now() + make_interval(days => v_days) THEN
      RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof (d): the approval of a renewed ad answered % and left %', v_answer, to_jsonb(v_row);
    END IF;

    RAISE EXCEPTION 'stage2-a4-file-4-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a4-file-4-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_verdicts v WHERE v.item_id = ANY (v_all))
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE country_code = v_code)
     OR to_regprocedure('pg_temp.s2a4_snap4()') IS NOT NULL OR to_regprocedure('pg_temp.s2a4_cert(uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a4 file 4 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261204070300') ON CONFLICT DO NOTHING;
