-- cursor-s2f1, file 11 — A SUSPENSION ENDS BY ITSELF (brief docs/governance/briefs/cursor-s2f1.md, contract 13).
--   account_action_expire_core lifts each suspension whose end has passed, through the one core, each in its own block; one the
--   under-18 rule closed meanwhile stays closed. The scheduled job suspension-end runs it every 15 minutes, on the job mechanism
--   with its heartbeat.
-- e2e-areas: admin-users, admin-operations

DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20270102040200') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 11: the mark 20270102040200 must be applied first';
  END IF;
  IF to_regprocedure('public.account_action_expire_core(uuid[])') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.scheduled_jobs j WHERE j.job = 'suspension-end') THEN
    RAISE EXCEPTION 'cursor-s2f1 file 11: already applied';
  END IF;
END
$precheck$;

CREATE FUNCTION public.account_action_expire_core(p_only uuid[] DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $expire$
DECLARE
  v_batch  constant integer := 200;
  v_a      record;
  v_looked integer := 0;
  v_ended  integer := 0;
  v_failed integer := 0;
BEGIN
  FOR v_a IN SELECT a.id, a.person_id FROM public.account_actions a
              WHERE a.ended_at IS NULL AND a.kind = 'suspend' AND a.ends_at <= now() AND (p_only IS NULL OR a.id = ANY (p_only))
              ORDER BY a.ends_at, a.id LIMIT v_batch LOOP
    v_looked := v_looked + 1;
    -- each suspension in its own block (INC-1760): one that fails keeps nothing, is counted, and the next is still ended
    BEGIN
      IF v_a.person_id IS NOT NULL THEN
        -- the core's own order: the ads, then the person; lifted or banned while this waited, nothing is done
        PERFORM 1 FROM public.listings l WHERE l.seller_id = v_a.person_id ORDER BY l.id FOR UPDATE;
        PERFORM 1 FROM public.profiles p WHERE p.user_id = v_a.person_id FOR UPDATE;
        CONTINUE WHEN NOT EXISTS (SELECT 1 FROM public.account_actions a WHERE a.id = v_a.id AND a.ended_at IS NULL AND a.ends_at <= now());
        PERFORM public.account_action_apply(v_a.person_id, 'lift', NULL, 'ended', NULL, NULL);
      ELSE
        -- the person was erased: only the record is left to close
        UPDATE public.account_actions a SET ended_at = now(), ended_reason = 'ended' WHERE a.id = v_a.id AND a.ended_at IS NULL;
      END IF;
      v_ended := v_ended + 1;
    EXCEPTION WHEN OTHERS THEN
      v_failed := v_failed + 1;
      RAISE WARNING 'account_action_expire_core: the suspension % was not ended (%)', v_a.id, SQLSTATE;
    END;
  END LOOP;
  RETURN jsonb_build_object('looked', v_looked, 'ended', v_ended, 'failed', v_failed);
END
$expire$;
REVOKE ALL ON FUNCTION public.account_action_expire_core(uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.account_action_expire_core(uuid[]) TO service_role;

INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('suspension-end', 'sql', 'account_action_expire_core', 900);
DO $cron$ BEGIN PERFORM cron.schedule('suspension-end', '*/15 * * * *', 'SELECT public.job_run(''suspension-end'')'); END $cron$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the core is the service's alone, and the job is registered and scheduled every 15 minutes.
--   (b) a suspension past its end is ended: the account given back and the ad to review; one not yet due is left; one of an account the
--       under-18 rule closed ends, and the account stays closed.
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_sl     uuid[] := ARRAY[gen_random_uuid(), gen_random_uuid(), gen_random_uuid()];
  v_ad     uuid := gen_random_uuid();
  v_anc    uuid;
  v_region uuid;
  v_city   uuid;
  v_cat    uuid;
  v_ids    uuid[];
  v_check  uuid;
  v_got    text := '';
BEGIN
  IF has_function_privilege('authenticated', 'public.account_action_expire_core(uuid[])'::regprocedure, 'EXECUTE')
     OR NOT EXISTS (SELECT 1 FROM public.scheduled_jobs j WHERE j.job = 'suspension-end' AND j.kind = 'sql'
                      AND j.core = 'account_action_expire_core' AND j.every_seconds = 900)
     OR (SELECT count(*) FROM cron.job c WHERE c.jobname = 'suspension-end' AND c.schedule = '*/15 * * * *'
           AND c.command = 'SELECT public.job_run(''suspension-end'')') <> 1 THEN
    RAISE EXCEPTION 'cursor-s2f1 file 11 proof (a): the grants or the job differ';
  END IF;
  BEGIN
    v_tag := 'e2e-mig-s2f1k-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    PERFORM set_config('door.outer', '', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-s2f1 file 11 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(v_sl) u;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_ad, v_sl[1], v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(),
            now() + interval '10 days', 'fixed', 100, v_cur);
    PERFORM public.account_action_apply(u, 'suspend', 1, 'scratch stop', NULL, NULL) FROM unnest(v_sl) u;
    -- the third is closed by the under-18 rule meanwhile
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code)
    VALUES ('words', v_sl[3], 'listing', v_ad, repeat('a', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code)
    VALUES (v_sl[3], v_check, 'e2e scratch words', true, v_code);
    UPDATE public.minor_pauses p SET closed_at = now() WHERE p.person_id = v_sl[3] AND p.check_id = v_check;
    UPDATE public.account_actions a SET ends_at = now() - interval '1 minute' WHERE a.person_id IN (v_sl[1], v_sl[3]);
    SELECT array_agg(a.id) INTO v_ids FROM public.account_actions a WHERE a.person_id = ANY (v_sl);
    v_got := public.account_action_expire_core(v_ids)::text;
    v_got := v_got || ' ' || (SELECT string_agg(p.account_status || ':' || (a.ended_at IS NOT NULL)::text, ',' ORDER BY g.g)
                                FROM generate_series(1, 3) g JOIN public.profiles p ON p.user_id = v_sl[g.g]
                                JOIN public.account_actions a ON a.person_id = p.user_id);
    v_got := v_got || ' ' || (SELECT l.status FROM public.listings l WHERE l.id = v_ad);
    IF v_got IS DISTINCT FROM '{"ended": 2, "failed": 0, "looked": 2} active:true,deactivated:false,deactivated:true screening' THEN
      RAISE EXCEPTION 'cursor-s2f1 file 11 proof (b): %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-s2f1-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'cursor-s2f1-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM auth.users u WHERE u.email LIKE 'e2e-mig-%' AND u.email LIKE v_tag || '-%')
     OR EXISTS (SELECT 1 FROM public.countries c WHERE c.code = v_code AND c.name_en LIKE 'e2e-mig-%' AND c.name_en = v_tag) THEN
    RAISE EXCEPTION 'cursor-s2f1 file 11 proof: a scratch row survived';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20270102040300') ON CONFLICT DO NOTHING;
