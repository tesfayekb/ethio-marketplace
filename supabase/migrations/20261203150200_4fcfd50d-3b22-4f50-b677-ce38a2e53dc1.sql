-- Cursor stage 2, pull request A, part 1, file 3 of 6 — THE ROUTE AND THE WORKER'S FIRST DOOR (brief docs/governance/briefs/cursor-stage2-a1.md,
-- Part B, the second part).
--   1. screening_item_country(kind, item): the market an item belongs to (a listing's home_country_code); NULL for a gone item.
--   2. screening_route(job, pass, codes, risk, language) → jsonb (service role only, read only): the spec's routing table, decided by code from
--      this job's passes for its fingerprint, the dials and the policy list — a severe code in any pass → hold; the rules pass with a code →
--      refuse, with none → next first; the first pass with no code, a risk under first.pass_mark.new (the market's or the site's) and no forcing →
--      pass, else next second; the second pass with no code and a risk under second.pass_mark → pass with a reading (disagreement), else refuse.
--      Forcing is the job's forced_second, a language screening_language_proven does not answer true for, or (bundle 5) a restricted seller.
--   3. screening_claim(limit, rules_version) → jsonb (DOOR 1, service role only): up to `limit` jobs that are due or whose lease ran out, oldest
--      first, FOR UPDATE SKIP LOCKED; a job past tries.max becomes failed; a job whose item is gone or no longer waits closes stale; otherwise one
--      more try, claimed for 120 seconds, the fingerprint stamped from the material read in this call (a changed one restarts at rules), and — when
--      a verdict with a decision exists for this item and fingerprint, made by a person or under the same rules version — the job goes straight to
--      apply, so the same content is never judged twice under the same rules.
-- A refusal inside the door is answered by the door shell's handler (door_refused, no dial). Helpers raise; the door that called them answers.
-- Chained after file 2 (the mark 20261203170100); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261203170100') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 3: the mark 20261203170100 (cursor-stage2-a1, file 2) must be applied first';
  END IF;
  IF to_regprocedure('public.screening_route(uuid,text,jsonb,numeric,text)') IS NOT NULL OR to_regprocedure('public.screening_claim(integer,text)') IS NOT NULL
     OR to_regprocedure('public.screening_item_country(text,uuid)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 3: the route and the claim already exist';
  END IF;
  IF to_regprocedure('public.screening_material(text,uuid)') IS NULL OR to_regprocedure('public.screening_dial(text,text)') IS NULL
     OR to_regprocedure('public.screening_language_proven(text)') IS NULL OR to_regprocedure('public.door_refused(text,text,text)') IS NULL THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 3: files 1 and 2 must exist';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the item's market
CREATE FUNCTION public.screening_item_country(p_kind text, p_item uuid)
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country text;
BEGIN
  IF p_kind = 'listing' THEN
    SELECT l.home_country_code INTO v_country FROM public.listings l WHERE l.id = p_item;
    RETURN v_country;
  END IF;
  PERFORM public.door_refuse('badValue', 'kind');
  RETURN NULL;
END
$function$;
REVOKE ALL ON FUNCTION public.screening_item_country(text, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_item_country(text, uuid) TO service_role;

-- ------------------------------------------------------------ 2. the route (the spec's routing table, by code)
CREATE FUNCTION public.screening_route(p_job uuid, p_pass text, p_codes jsonb, p_risk numeric, p_language text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job     public.screening_jobs%ROWTYPE;
  v_country text;
  v_flagged boolean := jsonb_array_length(p_codes) > 0;
  v_forced  boolean;
BEGIN
  SELECT * INTO v_job FROM public.screening_jobs j WHERE j.id = p_job;
  IF NOT FOUND THEN
    PERFORM public.door_refuse('staleJob');
  END IF;
  v_country := public.screening_item_country(v_job.item_kind, v_job.item_id);
  -- a severe code in any pass of this job for this content: held until a person decides
  IF EXISTS (
    SELECT 1 FROM public.screening_policy p
     WHERE p.kind = 'severe' AND p.active AND (p.country_code IS NULL OR p.country_code = v_country)
       AND (EXISTS (SELECT 1 FROM jsonb_array_elements(p_codes) c WHERE c ->> 'code' = p.code)
            OR EXISTS (SELECT 1 FROM public.screening_verdicts v, jsonb_array_elements(v.codes) c
                        WHERE v.job_id = p_job AND v.fingerprint = v_job.fingerprint AND c ->> 'code' = p.code))) THEN
    RETURN jsonb_build_object('decision', 'hold');
  END IF;
  IF p_pass = 'rules' THEN
    IF v_flagged THEN RETURN jsonb_build_object('decision', 'refuse'); END IF;
    RETURN jsonb_build_object('next', 'first');
  ELSIF p_pass = 'first' THEN
    -- the second AI always reads: a forced ad, a language not yet proven, (bundle 5) a seller whose standing is restricted
    v_forced := v_job.forced_second OR NOT public.screening_language_proven(p_language);
    IF NOT v_flagged AND NOT v_forced AND p_risk < public.screening_dial('first.pass_mark.new', v_country) THEN
      RETURN jsonb_build_object('decision', 'pass');
    END IF;
    RETURN jsonb_build_object('next', 'second');
  ELSIF p_pass = 'second' THEN
    IF NOT v_flagged AND p_risk < public.screening_dial('second.pass_mark', v_country) THEN
      RETURN jsonb_build_object('decision', 'pass', 'reading', 'disagreement');
    END IF;
    RETURN jsonb_build_object('decision', 'refuse');
  END IF;
  PERFORM public.door_refuse('badValue', 'pass');
  RETURN NULL;
END
$function$;
COMMENT ON FUNCTION public.screening_route(uuid, text, jsonb, numeric, text) IS
  'Cursor stage 2 A1: the routing table, decided by code — {decision} or {next}. Read only; the record door writes what it answers. Service role only.';
REVOKE ALL ON FUNCTION public.screening_route(uuid, text, jsonb, numeric, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_route(uuid, text, jsonb, numeric, text) TO service_role;

-- ------------------------------------------------------------ 3. door 1: claim
CREATE FUNCTION public.screening_claim(p_limit integer, p_rules_version text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_job      public.screening_jobs%ROWTYPE;
  v_out      jsonb := '[]'::jsonb;
  v_status   text;
  v_country  text;
  v_material jsonb;
  v_fp       text;
  v_stage    text;
  v_forced   boolean;
BEGIN
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 20 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_rules_version IS NULL OR char_length(p_rules_version) NOT BETWEEN 1 AND 60 THEN
    PERFORM public.door_refuse('badValue', 'rulesVersion');
  END IF;
  FOR v_job IN
    SELECT j.* FROM public.screening_jobs j
     WHERE (j.state = 'queued' AND j.run_after <= now()) OR (j.state = 'claimed' AND j.lease_until < now())
     ORDER BY j.run_after, j.created_at, j.id
     LIMIT p_limit
       FOR UPDATE SKIP LOCKED
  LOOP
    SELECT l.status, l.home_country_code INTO v_status, v_country FROM public.listings l WHERE l.id = v_job.item_id;
    IF NOT FOUND OR v_status IS DISTINCT FROM 'screening' THEN
      -- the item is gone or no longer waits: nothing to judge
      UPDATE public.screening_jobs j SET state = 'done', outcome = 'stale', lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    IF v_job.tries >= public.screening_dial('tries.max', v_country) THEN
      -- the staff list of the failure path: hidden work that will not be tried again by itself
      UPDATE public.screening_jobs j SET state = 'failed', outcome = 'failed', lease_until = NULL WHERE j.id = v_job.id;
      CONTINUE;
    END IF;
    v_material := public.screening_material(v_job.item_kind, v_job.item_id);
    v_fp := public.screening_fingerprint_of(v_material);
    v_stage := v_job.stage;
    v_forced := v_job.forced_second;
    IF v_job.fingerprint IS NOT NULL AND v_job.fingerprint <> v_fp THEN
      -- the content changed under a claimed job: judged again from the start
      v_stage := 'rules';
      v_forced := false;
    END IF;
    IF EXISTS (SELECT 1 FROM public.screening_verdicts v
                WHERE v.item_kind = v_job.item_kind AND v.item_id = v_job.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
                  AND (v.pass = 'person' OR v.rules_version = p_rules_version)) THEN
      v_stage := 'apply';
    END IF;
    UPDATE public.screening_jobs j
       SET state = 'claimed', tries = j.tries + 1, stage = v_stage, forced_second = v_forced, fingerprint = v_fp,
           claimed_at = now(), lease_until = now() + interval '120 seconds', heartbeat_at = now()
     WHERE j.id = v_job.id;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'job', v_job.id, 'kind', v_job.item_kind, 'item', v_job.item_id, 'stage', v_stage, 'fingerprint', v_fp,
      -- the street and the directions go to the rules check alone
      'material', CASE WHEN v_stage = 'rules' THEN v_material ELSE jsonb_build_object('judge', v_material -> 'judge') END));
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'jobs', v_out);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('screening_claim', NULL, SQLERRM);
END
$function$;
COMMENT ON FUNCTION public.screening_claim(integer, text) IS
  'Cursor stage 2 A1, door 1 of the screening worker: claims due jobs, stamps the fingerprint, reuses a standing decision. Service role only.';
REVOKE ALL ON FUNCTION public.screening_claim(integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_claim(integer, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the functions are the service role's alone, definer, search_path public; the claim and the route flags as declared.
--   (b) the route, one scratch job for each case of the routing table, the site's pass-mark dials parked inside the block (DEC-350), the language
--       store's stand-in swapped inside the block for the cases it decides: the rules pass with a code refuses, with none goes to first; the first
--       pass passes only with no code, a risk under the mark and no forcing, else goes to second; the second passes only with no code and a risk
--       under its mark, else refuses; a severe code in this pass, in an earlier pass, or a provider block holds; a market's own mark beats the
--       site's; a job that is not there refuses staleJob; an unknown pass refuses badValue:pass.
--   (c) the claim: a due job is claimed with its fingerprint, one try and a lease, its rules material holds the street and its later stages
--       the judge's part alone; a job not yet due, or under a live lease, is not taken; an expired lease is retaken; a job past tries.max (the
--       market's dial) fails and is not answered; a job whose ad no longer waits closes stale; a changed fingerprint restarts at rules; a
--       decision made under the same rules version, or by a person, sends the job straight to apply and one made under another does not;
--       the limit and the rules version refuse badValue and leave every job as it was.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_cur     character(3) := 'XTS';
  v_a       uuid := gen_random_uuid();
  v_l       uuid := gen_random_uuid();
  v_l2      uuid := gen_random_uuid();
  v_l3      uuid := gen_random_uuid();
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_job     uuid;
  v_job2    uuid;
  v_fp      text;
  v_fp2     text;
  v_case    record;
  v_answer  jsonb;
  v_route   jsonb;
  v_n       bigint;
  v_got     text;
  v_msg     text;
  v_s       text;
  v_before  text;
  v_rv      text := 'e2e-rules-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
BEGIN
  -- (a)
  FOR v_s IN SELECT unnest(ARRAY['public.screening_item_country(text,uuid)', 'public.screening_route(uuid,text,jsonb,numeric,text)',
                                 'public.screening_claim(integer,text)'])
  LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_s::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_s::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_s::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_s::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_s::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (a): the grants or flags of % differ', v_s;
    END IF;
  END LOOP;
  IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_claim(integer,text)'::regprocedure) <> 'v'
     OR (SELECT p.provolatile FROM pg_proc p WHERE p.oid = 'public.screening_route(uuid,text,jsonb,numeric,text)'::regprocedure) <> 's' THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (a): the claim is not volatile or the route is not stable';
  END IF;

  v_tag := 'e2e-mig-s2a3-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the site's pass-mark rows, parked: the sealing change sets their limits and values inside this block only
    UPDATE public.screening_dials SET value = 0.5, floor = 0, ceiling = 1, sealed = true WHERE dial = 'first.pass_mark.new' AND country_code IS NULL AND NOT sealed;
    UPDATE public.screening_dials SET value = 0.4, floor = 0, ceiling = 1, sealed = true WHERE dial = 'second.pass_mark' AND country_code IS NULL AND NOT sealed;
    IF (SELECT count(*) FROM public.screening_dials WHERE dial IN ('first.pass_mark.new', 'second.pass_mark') AND country_code IS NULL AND ceiling = 1) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof: the site''s pass-mark rows are sealed already, so they cannot be parked';
    END IF;
    -- the jobs of real ads stay out of this block's claims: parked a month ahead, inside the rollback
    UPDATE public.screening_jobs SET run_after = now() + interval '30 days' WHERE state = 'queued';
    INSERT INTO public.screening_policy (code, kind, country_code) VALUES ('e2e_mig_rule', 'rule', v_code);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                 price_currency, street_address)
    VALUES (v_l, v_a, v_cat, v_city, v_tag || ' one', 'scratch description of the first ad', v_code, 'screening', 'fixed', 100, v_cur, 'scratch-street-' || v_hex),
           (v_l2, v_a, v_cat, v_city, v_tag || ' two', 'scratch description of the second ad', v_code, 'screening', 'fixed', 100, v_cur, NULL),
           (v_l3, v_a, v_cat, v_city, v_tag || ' three', 'scratch description of the third ad', v_code, 'active', 'fixed', 100, v_cur, NULL);
    v_fp := public.screening_fingerprint('listing', v_l);
    IF public.screening_item_country('listing', v_l) IS DISTINCT FROM v_code OR public.screening_item_country('listing', gen_random_uuid()) IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (a): the item''s market is not read';
    END IF;

    -- (b) the route: a fresh claimed job for each case, so no case reads another's passes. Columns: pass, forced, codes, risk, language, proven, want
    FOR v_case IN SELECT * FROM (VALUES
      ('rules',  false, '[]'::jsonb,                                                               NULL::numeric, NULL::text, false, 'next:first'),
      ('rules',  false, '[{"code":"e2e_mig_rule","box":"title","evidence":"x"}]'::jsonb,            NULL, NULL, false, 'decision:refuse'),
      ('rules',  false, '[{"code":"child_safety","box":"title","evidence":"x"}]'::jsonb,            NULL, NULL, false, 'decision:hold'),
      ('first',  false, '[]'::jsonb,                                                                0.2,  'xx', true,  'decision:pass'),
      ('first',  false, '[]'::jsonb,                                                                0.2,  'xx', false, 'next:second'),
      ('first',  true,  '[]'::jsonb,                                                                0.2,  'xx', true,  'next:second'),
      ('first',  false, '[]'::jsonb,                                                                0.5,  'xx', true,  'next:second'),
      ('first',  false, '[]'::jsonb,                                                                0.9,  'xx', true,  'next:second'),
      ('first',  false, '[{"code":"e2e_mig_rule","box":"title","evidence":"x"}]'::jsonb,            0.1,  'xx', true,  'next:second'),
      ('first',  false, '[{"code":"trafficking","box":"title","evidence":"x"}]'::jsonb,             0.1,  'xx', true,  'decision:hold'),
      ('second', false, '[]'::jsonb,                                                                0.3,  'xx', false, 'decision:pass:disagreement'),
      ('second', false, '[]'::jsonb,                                                                0.4,  'xx', false, 'decision:refuse'),
      ('second', false, '[]'::jsonb,                                                                0.8,  'xx', false, 'decision:refuse'),
      ('second', false, '[{"code":"e2e_mig_rule","box":"title","evidence":"x"}]'::jsonb,            0.1,  'xx', false, 'decision:refuse'),
      ('second', false, '[{"code":"violence_terror","box":"title","evidence":"x"}]'::jsonb,         0.1,  'xx', false, 'decision:hold'),
      ('second', false, '[{"code":"provider_block","box":"all","evidence":""}]'::jsonb,             NULL, NULL, false, 'decision:hold'))
      AS t(pass, forced, codes, risk, language, proven, want)
    LOOP
      -- the language store is a later part's: the proof stubs the helper's answer inside the rolled-back block (built by format(): a proof's own stub, not a new function)
      UPDATE public.screening_jobs SET state = 'done', outcome = 'applied', lease_until = NULL WHERE item_id = v_l AND state IN ('queued', 'claimed');
      INSERT INTO public.screening_jobs (item_id, listing_id, state, stage, fingerprint, forced_second, tries, claimed_at, lease_until, heartbeat_at)
      VALUES (v_l, v_l, 'claimed', v_case.pass, v_fp, v_case.forced, 1, now(), now() + interval '2 minutes', now()) RETURNING id INTO v_job;
      IF v_case.proven THEN
        EXECUTE format('CREATE OR REPLACE FUNCTION %s(p_language text) RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS %L', 'public.screening_language_proven', 'SELECT true');
      ELSE
        EXECUTE format('CREATE OR REPLACE FUNCTION %s(p_language text) RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS %L', 'public.screening_language_proven', 'SELECT false');
      END IF;
      v_route := public.screening_route(v_job, v_case.pass, v_case.codes, v_case.risk, v_case.language);
      v_got := coalesce('decision:' || (v_route ->> 'decision') || coalesce(':' || (v_route ->> 'reading'), ''), 'next:' || (v_route ->> 'next'));
      IF v_got IS DISTINCT FROM v_case.want THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (b): % pass % answered % (wanted %)', v_case.pass, v_case.codes, v_got, v_case.want;
      END IF;
    END LOOP;
    EXECUTE format('CREATE OR REPLACE FUNCTION %s(p_language text) RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS %L', 'public.screening_language_proven', 'SELECT false');
    -- a severe code in an EARLIER pass of this job and content holds a clean later pass; the same code under other content does not
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied', lease_until = NULL WHERE item_id = v_l AND state IN ('queued', 'claimed');
    INSERT INTO public.screening_jobs (item_id, listing_id, state, stage, fingerprint, tries, claimed_at, lease_until, heartbeat_at)
    VALUES (v_l, v_l, 'claimed', 'second', v_fp, 1, now(), now() + interval '2 minutes', now()) RETURNING id INTO v_job;
    INSERT INTO public.screening_verdicts (item_id, listing_id, job_id, pass, fingerprint, risk, codes, rules_version)
    VALUES (v_l, v_l, v_job, 'first', encode(sha256(convert_to('other content', 'UTF8')), 'hex'), 0.1,
            '[{"code":"child_safety","box":"title","evidence":"x"}]'::jsonb, v_rv);
    IF (public.screening_route(v_job, 'second', '[]'::jsonb, 0.1, 'xx') ->> 'decision') IS DISTINCT FROM 'pass' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (b): a severe code under other content held this content';
    END IF;
    INSERT INTO public.screening_verdicts (item_id, listing_id, job_id, pass, fingerprint, risk, codes, rules_version)
    VALUES (v_l, v_l, v_job, 'first', v_fp, 0.1, '[{"code":"child_safety","box":"title","evidence":"x"}]'::jsonb, v_rv);
    IF (public.screening_route(v_job, 'second', '[]'::jsonb, 0.1, 'xx') ->> 'decision') IS DISTINCT FROM 'hold' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (b): a severe code of an earlier pass did not hold';
    END IF;
    -- a market's own pass mark beats the site's (market row inside the parked site limits)
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied', lease_until = NULL WHERE id = v_job;
    INSERT INTO public.screening_jobs (item_id, listing_id, state, stage, fingerprint, tries, claimed_at, lease_until, heartbeat_at)
    VALUES (v_l, v_l, 'claimed', 'second', v_fp, 1, now(), now() + interval '2 minutes', now()) RETURNING id INTO v_job;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES ('second.pass_mark', v_code, 0.1, 0, 1);
    IF (public.screening_route(v_job, 'second', '[]'::jsonb, 0.3, 'xx') ->> 'decision') IS DISTINCT FROM 'refuse' THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (b): the market''s own pass mark did not beat the site''s';
    END IF;
    DELETE FROM public.screening_dials WHERE dial = 'second.pass_mark' AND country_code = v_code;
    FOR v_s, v_got IN VALUES (gen_random_uuid()::text, 'staleJob'), (v_job::text, 'badValue:pass') LOOP
      BEGIN
        PERFORM public.screening_route(v_s::uuid, CASE WHEN v_got = 'staleJob' THEN 'first' ELSE 'apply' END, '[]'::jsonb, 0.1, 'xx');
        v_msg := 'accepted';
      EXCEPTION WHEN OTHERS THEN
        v_msg := SQLSTATE || ':' || SQLERRM;
      END;
      IF v_msg IS DISTINCT FROM 'P0D01:' || v_got THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (b): the route answered % (wanted %)', v_msg, v_got;
      END IF;
    END LOOP;

    -- (c) the claim. Every earlier job of the scratch ads is closed; l3 is live, so a job of it closes stale.
    UPDATE public.screening_jobs SET state = 'done', outcome = 'applied', lease_until = NULL WHERE item_id IN (v_l, v_l2, v_l3) AND state IN ('queued', 'claimed');
    -- refusals first: the limit and the rules version, each leaving every job as it was
    INSERT INTO public.screening_jobs (id, item_id, listing_id) VALUES (gen_random_uuid(), v_l, v_l) RETURNING id INTO v_job;
    SELECT md5(string_agg(j::text, ',' ORDER BY j.id)) INTO v_before FROM public.screening_jobs j;
    FOR v_s, v_got IN VALUES ('0', 'badValue:limit'), ('21', 'badValue:limit'), ('-3', 'badValue:limit'), ('NULL', 'badValue:limit') LOOP
      v_answer := public.screening_claim(CASE WHEN v_s = 'NULL' THEN NULL ELSE v_s::integer END, v_rv);
      IF (v_answer ->> 'ok') IS DISTINCT FROM 'false' OR (v_answer ->> 'message') IS DISTINCT FROM v_got THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a claim of limit % answered %', v_s, v_answer;
      END IF;
    END LOOP;
    FOREACH v_s IN ARRAY ARRAY['', repeat('x', 61)] LOOP
      v_answer := public.screening_claim(5, v_s);
      IF (v_answer ->> 'message') IS DISTINCT FROM 'badValue:rulesVersion' THEN
        RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a claim with the rules version % answered %', left(v_s, 5), v_answer;
      END IF;
    END LOOP;
    v_answer := public.screening_claim(5, NULL);
    IF (v_answer ->> 'message') IS DISTINCT FROM 'badValue:rulesVersion'
       OR (SELECT md5(string_agg(j::text, ',' ORDER BY j.id)) FROM public.screening_jobs j) IS DISTINCT FROM v_before THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a refused claim changed a job (%)', v_answer;
    END IF;

    -- a due job is claimed: one try, a lease, its fingerprint, the street in its rules material only
    v_answer := public.screening_claim(20, v_rv);
    IF (v_answer ->> 'ok') IS DISTINCT FROM 'true' OR jsonb_array_length(v_answer -> 'jobs') < 1
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job::text AND e ->> 'kind' = 'listing'
                         AND e ->> 'item' = v_l::text AND e ->> 'stage' = 'rules' AND e ->> 'fingerprint' = v_fp
                         AND (e -> 'material' -> 'rules_only' ->> 'street') = 'scratch-street-' || v_hex AND (e -> 'material' -> 'judge') IS NOT NULL)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'claimed' AND j.tries = 1 AND j.fingerprint = v_fp
                         AND j.stage = 'rules' AND j.lease_until > now() + interval '100 seconds' AND j.lease_until <= now() + interval '121 seconds'
                         AND j.claimed_at IS NOT NULL AND j.heartbeat_at IS NOT NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): the claim answered % ', v_answer;
    END IF;
    -- under a live lease it is not taken again; once the lease runs out it is, its try counted
    v_answer := public.screening_claim(20, v_rv);
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job::text)
       OR (SELECT tries FROM public.screening_jobs WHERE id = v_job) <> 1 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a job under a live lease was taken again';
    END IF;
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second', stage = 'first' WHERE id = v_job;
    v_answer := public.screening_claim(20, v_rv);
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job::text AND e ->> 'stage' = 'first'
                      AND (e -> 'material' -> 'rules_only') IS NULL AND (e -> 'material' -> 'judge' ->> 'title') = v_tag || ' one')
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'claimed' AND j.tries = 2 AND j.stage = 'first') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): an expired lease was not retaken with its try counted and the judge''s material alone: %', v_answer;
    END IF;
    -- not yet due: left alone
    UPDATE public.screening_jobs SET state = 'queued', lease_until = NULL, run_after = now() + interval '1 hour' WHERE id = v_job;
    v_answer := public.screening_claim(20, v_rv);
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job::text)
       OR (SELECT tries FROM public.screening_jobs WHERE id = v_job) <> 2 THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a job that is not yet due was claimed';
    END IF;
    -- past tries.max (the market's own dial, 2): failed, outcome failed, not answered
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling) VALUES ('tries.max', v_code, 2, 1, 5);
    UPDATE public.screening_jobs SET run_after = now() - interval '1 second' WHERE id = v_job;
    v_answer := public.screening_claim(20, v_rv);
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job::text)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job AND j.state = 'failed' AND j.outcome = 'failed' AND j.tries = 2 AND j.lease_until IS NULL) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a job past tries.max was not failed and left unanswered';
    END IF;
    -- the market's own dial moves inside its limits for the cases below (a value change, not a limit change)
    UPDATE public.screening_dials SET value = 5 WHERE dial = 'tries.max' AND country_code = v_code;
    -- an ad that no longer waits: its job closes stale
    INSERT INTO public.screening_jobs (id, item_id, listing_id) VALUES (gen_random_uuid(), v_l3, v_l3) RETURNING id INTO v_job2;
    v_answer := public.screening_claim(20, v_rv);
    IF EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job2::text)
       OR NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.state = 'done' AND j.outcome = 'stale' AND j.tries = 0) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): the job of an ad that is live did not close stale';
    END IF;
    -- a changed fingerprint under a claimed job restarts at rules (forcing cleared); the same one keeps its stage
    INSERT INTO public.screening_jobs (id, item_id, listing_id, state, stage, fingerprint, forced_second, tries, claimed_at, lease_until, heartbeat_at, run_after)
    VALUES (gen_random_uuid(), v_l2, v_l2, 'claimed', 'second', encode(sha256(convert_to('older content', 'UTF8')), 'hex'), true, 1, now() - interval '1 hour',
            now() - interval '1 second', now() - interval '1 hour', now() - interval '1 hour') RETURNING id INTO v_job2;
    v_fp2 := public.screening_fingerprint('listing', v_l2);
    v_answer := public.screening_claim(20, v_rv);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.state = 'claimed' AND j.stage = 'rules' AND NOT j.forced_second
                      AND j.fingerprint = v_fp2 AND j.tries = 2)
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job2::text AND e ->> 'stage' = 'rules') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a changed fingerprint did not restart the job at rules';
    END IF;
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second', stage = 'second', forced_second = true, tries = 1 WHERE id = v_job2;
    v_answer := public.screening_claim(20, v_rv);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.stage = 'second' AND j.forced_second AND j.tries = 2) THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): the same fingerprint lost its stage';
    END IF;
    -- the same content is not judged twice under the same rules: a decision made under this rules version, or by a person, goes straight to apply
    INSERT INTO public.screening_verdicts (item_id, listing_id, job_id, pass, fingerprint, risk, decision, rules_version)
    VALUES (v_l2, v_l2, v_job2, 'second', v_fp2, 0.1, 'pass', v_rv);
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second', stage = 'rules', tries = 1 WHERE id = v_job2;
    v_answer := public.screening_claim(20, 'another-' || v_rv);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.stage = 'rules') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a decision made under another rules version was reused';
    END IF;
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second' WHERE id = v_job2;
    v_answer := public.screening_claim(20, v_rv);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.stage = 'apply')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_answer -> 'jobs') e WHERE (e ->> 'job') = v_job2::text AND e ->> 'stage' = 'apply') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a decision under the same rules version was not reused';
    END IF;
    UPDATE public.screening_jobs SET lease_until = now() - interval '1 second', stage = 'rules', tries = 1 WHERE id = v_job2;
    INSERT INTO public.screening_verdicts (item_id, listing_id, job_id, pass, fingerprint, decision, rules_version)
    VALUES (v_l2, v_l2, v_job2, 'person', v_fp2, 'refuse', 'person');
    v_answer := public.screening_claim(20, 'yet-another-' || v_rv);
    IF NOT EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.id = v_job2 AND j.stage = 'apply') THEN
      RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof (c): a person''s decision was not reused';
    END IF;

    RAISE EXCEPTION 'stage2-a1-file-3-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-a1-file-3-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.screening_jobs j WHERE j.item_id IN (v_l, v_l2, v_l3))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR (SELECT count(*) FROM public.screening_dials WHERE country_code IS NOT NULL) <> 0
     OR (SELECT string_agg(dial || ':' || value || ':' || ceiling || ':' || sealed, ',' ORDER BY dial) FROM public.screening_dials)
        IS DISTINCT FROM 'auto_decide.listing:0:1:true,first.pass_mark.new:0:0:false,second.pass_mark:0:0:false,tries.max:3:5:true'
     OR public.screening_language_proven('xx') THEN
    RAISE EXCEPTION 'cursor-stage2-a1 file 3 proof: the rollback left a scratch row, a parked dial or the language stand-in changed';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261203170200') ON CONFLICT DO NOTHING;
