-- e2e-areas: admin-screening, admin-services, messages
-- cursor-stage3-x3 file 9 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 11, THE AI SEATS ARE READY (INC-1733, INC-1735): the under-18 check can be on for one market; its quote is compared
--   with the text as the model read it. Contract 9: its two claims gain a core with a list of ids.
-- Chained after the mark 20261227130700; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130700') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the mark 20261227130700 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227130800') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the mark 20261227130800 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_quote_ok(uuid, text, text, uuid, uuid)'::regprocedure)
     IS DISTINCT FROM '6709442c21605f09b2121a32b7c7bfed' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live minor_quote_ok is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_check_record(uuid, uuid, text, text, text, text, text, text)'::regprocedure)
     IS DISTINCT FROM '6097cb4b5bcf1158e5abbf7b9635fb15' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live minor_check_record is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_appeal_record(uuid, uuid, text, text, text, text, text)'::regprocedure)
     IS DISTINCT FROM '6a41ebac3b6e2d158fdee1e8e31beb37' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live minor_appeal_record is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.age_check_on()'::regprocedure)
     IS DISTINCT FROM 'af7987967239175967739455f4180e58' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live age_check_on is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.ai_feature_gate(text)'::regprocedure)
     IS DISTINCT FROM '28dc5607ed9e9af1e3feb9bd8cb70407' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live ai_feature_gate is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_check_claim(integer)'::regprocedure)
     IS DISTINCT FROM 'abe512cadd8dd65a62972c9305b49918' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live minor_check_claim is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_appeal_claim(integer)'::regprocedure)
     IS DISTINCT FROM '6b883b69ef16914e3f8f88865270ba14' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9: the live minor_appeal_claim is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. a market's own row for a feature that is read by market
CREATE TABLE public.ai_feature_markets (
  feature      text NOT NULL REFERENCES public.ai_features (feature) ON DELETE CASCADE CHECK (feature = 'age_check'),
  country_code character(2) NOT NULL REFERENCES public.markets (country_code) ON DELETE CASCADE,
  enabled      boolean NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (feature, country_code)
);
COMMENT ON TABLE public.ai_feature_markets IS
  'cursor-stage3-x3 (contract 11, INC-1735): a market''s own switch of an AI feature, over the feature''s own; the under-18 check alone is read by market. No row ships. Service role only.';
CREATE INDEX ai_feature_markets_country_idx ON public.ai_feature_markets (country_code);
CREATE TRIGGER market_row_check BEFORE INSERT OR UPDATE OF country_code ON public.ai_feature_markets
  FOR EACH ROW EXECUTE FUNCTION public.market_row_check('country_code');
REVOKE ALL ON public.ai_feature_markets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_feature_markets TO service_role;
ALTER TABLE public.ai_feature_markets ENABLE ROW LEVEL SECURITY;
CREATE POLICY ai_feature_markets_deny_select ON public.ai_feature_markets FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY ai_feature_markets_deny_insert ON public.ai_feature_markets FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY ai_feature_markets_deny_update ON public.ai_feature_markets FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY ai_feature_markets_deny_delete ON public.ai_feature_markets FOR DELETE TO anon, authenticated USING (false);
CREATE TRIGGER ai_feature_markets_updated_at BEFORE UPDATE ON public.ai_feature_markets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE FUNCTION public.ai_feature_on(p_feature text, p_country text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $on$
  -- the market's row, else the site's; a feature its budget stopped is off everywhere until that month ends, as ai_feature_gate reads it
  SELECT coalesce((SELECT CASE WHEN m.feature IS NULL THEN f.enabled OR coalesce(f.off_reason = 'budget' AND f.off_at < b.month, false)
                               ELSE m.enabled AND NOT (NOT f.enabled AND coalesce(f.off_reason = 'budget' AND f.off_at >= b.month, false)) END
                     FROM public.ai_features f
                    CROSS JOIN (SELECT (date_trunc('month', now() AT TIME ZONE 'utc')) AT TIME ZONE 'utc' AS month) b
                     LEFT JOIN public.ai_feature_markets m ON m.feature = f.feature AND m.country_code = p_country
                    WHERE f.feature = p_feature), false)
$on$;
COMMENT ON FUNCTION public.ai_feature_on(text, text) IS
  'cursor-stage3-x3 (contract 11): whether an AI feature is switched on for a market.';
REVOKE ALL ON FUNCTION public.ai_feature_on(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_feature_on(text, text) TO service_role;

DROP FUNCTION public.age_check_on();
CREATE FUNCTION public.age_check_on(p_country text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $on$
  SELECT public.ai_feature_on('age_check', p_country)
$on$;
COMMENT ON FUNCTION public.age_check_on(text) IS
  'cursor-stage3-x3 (contract 11): whether the under-18 check asks the AI in a market.';
REVOKE ALL ON FUNCTION public.age_check_on(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.age_check_on(text) TO service_role;

DROP FUNCTION public.ai_feature_gate(text);
CREATE FUNCTION public.ai_feature_gate(p_feature text, p_country text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v       public.ai_features%ROWTYPE;
  v_month timestamptz := (date_trunc('month', now() AT TIME ZONE 'utc')) AT TIME ZONE 'utc';
  v_on    boolean;
  v_cost  bigint;
BEGIN
  SELECT * INTO v FROM public.ai_features WHERE feature = p_feature;
  IF NOT FOUND THEN RAISE EXCEPTION 'unknownFeature'; END IF;
  v_on := v.enabled OR (v.off_reason = 'budget' AND v.off_at < v_month);
  -- cursor-stage3-x3 (contract 11): a market's own row speaks for that market; no row opens a feature past its month's budget
  IF EXISTS (SELECT 1 FROM public.ai_feature_markets m WHERE m.feature = v.feature AND m.country_code = p_country) THEN
    v_on := public.ai_feature_on(v.feature, p_country);
    IF v_on AND v.monthly_budget_cents IS NOT NULL THEN
      SELECT sum(s.cost_microusd) INTO v_cost FROM public.ai_spend_days s
       WHERE s.feature = v.feature AND s.day >= date_trunc('month', now() AT TIME ZONE 'utc')::date;
      IF coalesce(v_cost, 0) >= v.monthly_budget_cents::bigint * 10000 THEN
        RETURN jsonb_build_object('feature', v.feature, 'on', false, 'off_reason', 'budget');
      END IF;
    END IF;
  END IF;
  -- the day budget (the UTC day, as ai_record_spend writes it): a day spent holds the feature; a new day has no row yet and needs no write
  IF v_on AND v.daily_budget_cents IS NOT NULL THEN
    SELECT s.cost_microusd INTO v_cost FROM public.ai_spend_days s
     WHERE s.feature = v.feature AND s.day = (now() AT TIME ZONE 'utc')::date;
    IF coalesce(v_cost, 0) >= v.daily_budget_cents::bigint * 10000 THEN
      RETURN jsonb_build_object('feature', v.feature, 'on', false, 'off_reason', 'budget');
    END IF;
  END IF;
  -- a stopped provider pauses its features; an open probe lets one that may probe through (all of them where none may)
  IF v_on AND EXISTS (
       SELECT 1 FROM public.ai_providers p
        WHERE p.provider = v.provider AND p.state = 'stopped'
          AND NOT (p.probe_open AND (v.probe OR NOT EXISTS (
                     SELECT 1 FROM public.ai_features f WHERE f.provider = v.provider AND f.probe)))) THEN
    RETURN jsonb_build_object('feature', v.feature, 'on', false, 'off_reason', 'provider');
  END IF;
  RETURN jsonb_build_object('feature', v.feature, 'on', v_on,
                            'off_reason', CASE WHEN v_on THEN NULL ELSE coalesce(v.off_reason, 'staff') END);
END;
$$;
COMMENT ON FUNCTION public.ai_feature_gate(text, text) IS
  'The gateway''s question before a paid call: on, or off with its reason. cursor-stage3-x3 (contract 11): with a country, that market''s own row speaks.';
REVOKE ALL ON FUNCTION public.ai_feature_gate(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_feature_gate(text, text) TO service_role;


-- ------------------------------------------------------------ 2. the two claims, by market and by a list of ids
DROP FUNCTION public.minor_check_claim(integer);
CREATE FUNCTION public.minor_check_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (id uuid, claim uuid, own text, before text, min_age integer, country text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
DECLARE
  v_check  uuid;
  v_person uuid;
BEGIN
  -- switched off, or its tries used up: a person decides, and nobody is paused meanwhile
  FOR v_check, v_person IN SELECT k.id, k.person_id FROM public.age_checks k
    WHERE k.state = 'waiting' AND (p_only IS NULL OR k.id = ANY (p_only))
      AND (NOT public.age_check_on(k.home_country_code) OR (k.tries >= 3 AND (k.lease_until IS NULL OR k.lease_until < now()))) ORDER BY k.created_at LOOP
    -- someone decides about them this moment: the next minute reads it again
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_person FOR UPDATE SKIP LOCKED;
    IF FOUND AND EXISTS (SELECT 1 FROM public.age_checks k WHERE k.id = v_check AND k.state = 'waiting') THEN
      PERFORM public.minor_to_person(v_check);
    END IF;
  END LOOP;
  RETURN QUERY
  WITH due AS (
    SELECT k.id FROM public.age_checks k WHERE k.state = 'waiting' AND k.tries < 3 AND (k.lease_until IS NULL OR k.lease_until < now())
       AND (p_only IS NULL OR k.id = ANY (p_only)) AND public.age_check_on(k.home_country_code)
     ORDER BY k.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE SKIP LOCKED
  ), taken AS (
    UPDATE public.age_checks k SET tries = k.tries + 1, claim = gen_random_uuid(), lease_until = now() + interval '3 minutes' FROM due WHERE k.id = due.id RETURNING k.*)
  SELECT t.id, t.claim, i.words,
         -- the other person's last message before it, so that "15" after "how old are you?" can be read
         (SELECT m.body FROM public.messages m WHERE m.conversation_id = i.conversation_id AND m.seq < i.seq AND m.sender_id IS DISTINCT FROM t.person_id
             AND m.state = 'delivered' ORDER BY m.seq DESC LIMIT 1),
         public.screening_dial('standing_min_age', t.home_country_code)::integer, t.home_country_code::text
    FROM taken t LEFT JOIN LATERAL public.age_item(t.item_kind, t.item_id) i ON true;
END
$claim$;
COMMENT ON FUNCTION public.minor_check_claim_core(integer, uuid[]) IS
  'cursor-stage3-x3 (contracts 9 and 11): minor_check_claim''s work; with a list of checks it touches those alone. Each check is read with its own market''s switch.';
REVOKE ALL ON FUNCTION public.minor_check_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_claim_core(integer, uuid[]) TO service_role;

CREATE FUNCTION public.minor_check_claim(p_limit integer)
RETURNS TABLE (id uuid, claim uuid, own text, before text, min_age integer, country text)
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
  SELECT * FROM public.minor_check_claim_core(p_limit, NULL)
$claim$;
COMMENT ON FUNCTION public.minor_check_claim(integer) IS
  'The under-18 checks that wait for the AI, claimed for this run; each says its market, which the gateway''s gate is asked with.';
REVOKE ALL ON FUNCTION public.minor_check_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_claim(integer) TO service_role;

DROP FUNCTION public.minor_appeal_claim(integer);
CREATE FUNCTION public.minor_appeal_claim_core(p_limit integer, p_only uuid[] DEFAULT NULL)
RETURNS TABLE (id uuid, claim uuid, quoted text, before text, statement text, min_age integer, country text)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
DECLARE
  v_pause  uuid;
  v_person uuid;
BEGIN
  FOR v_pause, v_person IN SELECT p.id, p.person_id FROM public.minor_appeals a JOIN public.minor_pauses p ON p.id = a.pause_id
    WHERE a.level = 1 AND a.state = 'open' AND (p_only IS NULL OR a.id = ANY (p_only))
      AND (NOT public.age_check_on(p.home_country_code) OR (a.tries >= 3 AND (a.lease_until IS NULL OR a.lease_until < now()))) ORDER BY a.created_at LOOP
    -- the person's row first; someone decides about them this moment: the next minute reads it again
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_person FOR UPDATE SKIP LOCKED;
    CONTINUE WHEN NOT FOUND;
    UPDATE public.minor_appeals a SET state = 'left', decided_at = now(), claim = NULL, lease_until = NULL WHERE a.pause_id = v_pause AND a.level = 1 AND a.state = 'open';
    IF FOUND THEN
      PERFORM public.minor_appeal_to_person(v_pause);
    END IF;
  END LOOP;
  RETURN QUERY
  WITH due AS (
    SELECT a.id FROM public.minor_appeals a JOIN public.minor_pauses o ON o.id = a.pause_id
     WHERE a.level = 1 AND a.state = 'open' AND a.tries < 3 AND (a.lease_until IS NULL OR a.lease_until < now())
       AND (p_only IS NULL OR a.id = ANY (p_only)) AND public.age_check_on(o.home_country_code)
     ORDER BY a.created_at LIMIT least(greatest(coalesce(p_limit, 0), 0), 20) FOR UPDATE OF a SKIP LOCKED
  ), taken AS (
    UPDATE public.minor_appeals a SET tries = a.tries + 1, claim = gen_random_uuid(), lease_until = now() + interval '3 minutes' FROM due WHERE a.id = due.id RETURNING a.*)
  SELECT t.id, t.claim, p.quote,
         (SELECT m.body FROM public.messages m WHERE m.conversation_id = i.conversation_id AND m.seq < i.seq AND m.sender_id IS DISTINCT FROM p.person_id
             AND m.state = 'delivered' ORDER BY m.seq DESC LIMIT 1),
         t.statement, public.screening_dial('standing_min_age', p.home_country_code)::integer, p.home_country_code::text
    FROM taken t JOIN public.minor_pauses p ON p.id = t.pause_id JOIN public.age_checks k ON k.id = p.check_id
    LEFT JOIN LATERAL public.age_item(k.item_kind, k.item_id) i ON true;
END
$claim$;
COMMENT ON FUNCTION public.minor_appeal_claim_core(integer, uuid[]) IS
  'cursor-stage3-x3 (contracts 9 and 11): minor_appeal_claim''s work; with a list of appeals it touches those alone. Each appeal is read with its own market''s switch.';
REVOKE ALL ON FUNCTION public.minor_appeal_claim_core(integer, uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_claim_core(integer, uuid[]) TO service_role;

CREATE FUNCTION public.minor_appeal_claim(p_limit integer)
RETURNS TABLE (id uuid, claim uuid, quoted text, before text, statement text, min_age integer, country text)
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $claim$
  SELECT * FROM public.minor_appeal_claim_core(p_limit, NULL)
$claim$;
COMMENT ON FUNCTION public.minor_appeal_claim(integer) IS
  'The appeals of an under-18 pause that wait for the AI, claimed for this run; each says its market.';
REVOKE ALL ON FUNCTION public.minor_appeal_claim(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_claim(integer) TO service_role;

CREATE OR REPLACE FUNCTION public.minor_check_record(p_check uuid, p_claim uuid, p_outcome text, p_quote text, p_reason text, p_note text, p_version text, p_model text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_check public.age_checks%ROWTYPE;
  v_off   boolean;
BEGIN
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_check.person_id FOR UPDATE;
  SELECT * INTO v_check FROM public.age_checks k WHERE k.id = p_check AND k.state = 'waiting' AND k.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  -- an answer after its lease, or with the feature switched off meanwhile, decides nothing: a person does
  IF v_check.lease_until IS NULL OR v_check.lease_until <= now() OR NOT public.age_check_on(v_check.home_country_code) THEN
    RETURN public.minor_check_failed(p_check, p_claim, true);
  END IF;
  -- the rule is held here: a pause stands only on the person's own statement about themselves, quoted word for word
  IF p_outcome IS NULL OR p_outcome NOT IN ('pause', 'clear', 'unsure') OR p_reason IS NULL OR p_reason NOT IN ('ownAge', 'ownGrade', 'someoneElse', 'notStated')
     OR (p_outcome = 'pause' AND (p_reason NOT IN ('ownAge', 'ownGrade') OR NOT public.minor_quote_ok(v_check.person_id, p_quote, v_check.item_kind, v_check.item_id))) THEN
    RETURN public.minor_check_failed(p_check, p_claim);
  END IF;
  v_off := public.screening_dial('auto_decide.minor', v_check.home_country_code) = 0;
  UPDATE public.age_checks k
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_quote = nullif(left(btrim(p_quote), 280), ''), ai_remark = nullif(left(btrim(p_note), 280), ''),
         ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
   WHERE k.id = p_check;
  IF v_off OR p_outcome = 'unsure' THEN
    PERFORM public.minor_to_person(p_check);
    RETURN CASE WHEN v_off THEN 'shadow' ELSE 'person' END;
  END IF;
  IF p_outcome = 'pause' THEN
    PERFORM public.minor_pause_write(p_check, p_quote, NULL, NULL);
    RETURN 'paused';
  END IF;
  PERFORM public.minor_case_close(p_check, 'clear', NULL, NULL);
  RETURN 'cleared';
END
$core$;
CREATE OR REPLACE FUNCTION public.minor_appeal_record(p_appeal uuid, p_claim uuid, p_outcome text, p_reason text, p_note text, p_version text, p_model text)
RETURNS text
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $core$
DECLARE
  v_a     public.minor_appeals%ROWTYPE;
  v_pause public.minor_pauses%ROWTYPE;
  v_off   boolean;
BEGIN
  SELECT p.* INTO v_pause FROM public.minor_pauses p JOIN public.minor_appeals a ON a.pause_id = p.id WHERE a.id = p_appeal;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_pause.person_id FOR UPDATE;
  SELECT * INTO v_a FROM public.minor_appeals a WHERE a.id = p_appeal AND a.level = 1 AND a.state = 'open' AND a.claim = p_claim FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'stale';
  END IF;
  IF v_a.lease_until IS NULL OR v_a.lease_until <= now() OR NOT public.age_check_on(v_pause.home_country_code) THEN
    RETURN public.minor_appeal_failed(p_appeal, p_claim, true);
  END IF;
  -- grant and confirmed go together, and only together
  IF p_outcome IS NULL OR p_outcome NOT IN ('grant', 'keep') OR p_reason IS NULL OR p_reason NOT IN ('confirmed', 'notStated', 'contradicts', 'notExplained')
     OR (p_outcome = 'grant') <> (p_reason = 'confirmed') THEN
    RETURN public.minor_appeal_failed(p_appeal, p_claim);
  END IF;
  v_off := public.screening_dial('auto_decide.minor', v_pause.home_country_code) = 0;
  UPDATE public.minor_appeals a
     SET ai_outcome = p_outcome, ai_reason = p_reason, ai_remark = nullif(left(btrim(p_note), 280), ''), ai_version = p_version, ai_model = p_model, ai_at = now(), ai_shadow = v_off
   WHERE a.id = p_appeal;
  IF p_outcome = 'grant' AND NOT v_off THEN
    PERFORM public.minor_pause_end(v_pause.id, NULL, nullif(left(btrim(p_note), 280), ''));
    RETURN 'granted';
  END IF;
  UPDATE public.minor_appeals a SET state = CASE WHEN v_off THEN 'left' ELSE 'kept' END, decided_at = now(), claim = NULL, lease_until = NULL WHERE a.id = p_appeal;
  PERFORM public.minor_appeal_to_person(v_pause.id);
  RETURN CASE WHEN v_off THEN 'shadow' ELSE 'person' END;
END
$core$;

-- ------------------------------------------------------------ 3. a quote is compared with the text as the model read it
CREATE FUNCTION public.words_as_read(p_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
SET search_path = public
AS $read$
  -- src/lib/untrusted-text.ts: a mark no reader sees becomes a space, and every run of spaces and lines is one space
  SELECT btrim(regexp_replace(regexp_replace(p_text, '[\u0001-\u0020\u007f-\u00a0\u00ad\u1680\u2000-\u200f\u2028-\u202f\u205f-\u2064\u2066-\u2069\u3000\ufeff]', ' ', 'g'), ' +', ' ', 'g'))
$read$;
COMMENT ON FUNCTION public.words_as_read(text) IS
  'cursor-stage3-x3 (contract 11, INC-1733): a person''s words as the gateway renders them to a model, lines folded to spaces, so that a quote of them is found.';
REVOKE ALL ON FUNCTION public.words_as_read(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.words_as_read(text) TO service_role;

CREATE OR REPLACE FUNCTION public.minor_quote_ok(p_person uuid, p_quote text, p_kind text, p_item uuid, p_conversation uuid DEFAULT NULL)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $quote$
  -- word for word: the quote as it stands, and never the middle of a longer number or word ("15" is not in "150"), in any script; a number
  -- may touch a letter of a script that joins its words to it
  SELECT coalesce(char_length(public.words_as_read(p_quote)) BETWEEN 1 AND 280 AND EXISTS (
    SELECT 1 FROM (
      SELECT public.words_as_read(i.words) AS words FROM public.age_item(p_kind, p_item) i WHERE i.person_id = p_person
      UNION ALL
      SELECT public.words_as_read(m.body) FROM public.messages m WHERE m.conversation_id = p_conversation AND m.sender_id = p_person AND m.author_kind = 'person') w
     WHERE w.words ~ (CASE WHEN public.words_as_read(p_quote) ~ '^[0-9]' THEN '(^|[^0-9A-Za-z])' WHEN public.words_as_read(p_quote) ~ '^[[:alpha:]]' THEN '(^|[^[:alnum:]])' ELSE '' END
                      || regexp_replace(public.words_as_read(p_quote), '([][\\^$.|?*+(){}-])', '\\\1', 'g')
                      || CASE WHEN public.words_as_read(p_quote) ~ '[0-9]$' THEN '($|[^0-9A-Za-z])' WHEN public.words_as_read(p_quote) ~ '[[:alpha:]]$' THEN '($|[^[:alnum:]])' ELSE '' END)), false)
$quote$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.minor_quote_ok(uuid, text, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_quote_ok(uuid, text, text, uuid, uuid) TO service_role;
REVOKE ALL ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_check_record(uuid, uuid, text, text, text, text, text, text) TO service_role;
REVOKE ALL ON FUNCTION public.minor_appeal_record(uuid, uuid, text, text, text, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.minor_appeal_record(uuid, uuid, text, text, text, text, text) TO service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-9
-- (a) a quote of a text with lines and hidden marks is found, and a part of a longer number is not; (b) the switch of one market;
-- (c) the claims take their list alone, on for the scratch market and off for the site; (d) the budget's stop holds past a market's row
DO $proof$
DECLARE
  v_hex    text := replace(gen_random_uuid()::text, '-', '');
  v_tag    text;
  -- 'XZ', 'XTS': scratch codes no market holds (K4: a recorded proof exception)
  v_code   character(2) := 'XZ';
  v_cur    character(3) := 'XTS';
  v_a      uuid := gen_random_uuid();
  v_b      uuid := gen_random_uuid();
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
  v_check  uuid;
  v_other  uuid;
  v_pause  uuid;
  v_appeal uuid;
BEGIN
  BEGIN
    v_tag := 'e2e-mig-s3x3f9-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof: the scratch market has no anchor'; END IF;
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
    VALUES (v_ad, v_a, v_cat, v_city, v_tag || ' ad', 'scratch description', v_code, 'active', now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_ad, v_city, 1);
    SELECT l.public_id INTO v_pub FROM public.listings l WHERE l.id = v_ad;
    INSERT INTO public.rate_overrides (user_id, action, max_count)
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_b]) u, unnest(ARRAY['staff_config']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- (a)
    UPDATE public.listings SET description = E'Hello.\n\nI am\u200b 15 \t years\nold, call 0911150' WHERE id = v_ad;
    v_got := public.minor_quote_ok(v_a, 'I am 15 years old', 'listing', v_ad)::text;
    v_got := v_got || ' ' || public.minor_quote_ok(v_a, E'I am  15 years\nold', 'listing', v_ad)::text;
    v_got := v_got || ' ' || public.minor_quote_ok(v_a, '1115', 'listing', v_ad)::text;
    v_got := v_got || ' ' || public.minor_quote_ok(v_a, 'I am 16 years old', 'listing', v_ad)::text;
    v_got := v_got || ' ' || public.minor_quote_ok(v_a, E'\u200b', 'listing', v_ad)::text;
    IF v_got IS DISTINCT FROM 'true true false false false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof (a): the quotes answered %', v_got; END IF;
    -- (b)
    v_got := (public.age_check_on(v_code) = public.age_check_on(NULL))::text;
    INSERT INTO public.ai_feature_markets (feature, country_code, enabled) VALUES ('age_check', v_code, false);
    v_got := v_got || ' ' || public.age_check_on(v_code)::text;
    v_got := v_got || ' ' || (public.ai_feature_gate('age_check', v_code) ->> 'on');
    -- (c) off in its market: a person decides
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_a, 'listing', v_ad, repeat('a', 64), v_code) RETURNING id INTO v_check;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_a, 'listing', v_ad, repeat('b', 64), v_code) RETURNING id INTO v_other;
    v_got := v_got || ' ' || (SELECT count(*) FROM public.minor_check_claim_core(5, ARRAY[v_check]));
    v_got := v_got || ' ' || (SELECT string_agg(k.state, ',' ORDER BY k.text_hash) FROM public.age_checks k WHERE k.id IN (v_check, v_other));
    UPDATE public.ai_feature_markets SET enabled = true WHERE country_code = v_code;
    v_got := v_got || ' ' || public.age_check_on(v_code)::text;
    v_got := v_got || ' ' || (SELECT string_agg(c.country || ':' || (c.id = v_other)::text, ',') FROM public.minor_check_claim_core(5, ARRAY[v_other]) c);
    IF v_got IS DISTINCT FROM 'true false false 0 person,waiting true XZ:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof (b): the checks answered %', v_got; END IF;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code) VALUES (v_a, v_other, 'I am 15', true, v_code) RETURNING id INTO v_pause;
    INSERT INTO public.minor_appeals (pause_id, level, statement) VALUES (v_pause, 1, 'an e2e statement') RETURNING id INTO v_appeal;
    v_got := (SELECT count(*) FROM public.minor_appeal_claim_core(5, ARRAY[v_pause]));
    v_got := v_got || ' ' || (SELECT string_agg(c.country || ':' || (c.id = v_appeal)::text, ',') FROM public.minor_appeal_claim_core(5, ARRAY[v_appeal]) c);
    IF v_got IS DISTINCT FROM '0 XZ:true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof (c): the appeals answered %', v_got; END IF;
    -- (d)
    UPDATE public.ai_features f SET enabled = false, off_reason = 'budget', off_at = now()
     WHERE f.feature = 'age_check' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    v_got := public.age_check_on(v_code)::text;
    v_got := v_got || ' ' || (public.ai_feature_gate('age_check', v_code) ->> 'off_reason');
    IF v_got IS DISTINCT FROM 'false budget' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof (d): the budget answered %', v_got; END IF;
    PERFORM set_config('request.jwt.claims', '{}', true);
    RAISE EXCEPTION 'cursor-stage3-x3-file-9-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-9-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f9-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 9 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-9
INSERT INTO public.migration_marks (version) VALUES ('20261227130800') ON CONFLICT DO NOTHING;
