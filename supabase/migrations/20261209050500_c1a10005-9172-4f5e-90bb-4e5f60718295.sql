-- Cursor lane C-1, file 5 of 7 — THE FOUR READERS: THE SELLER'S RESULT TELLS A SEVERE REASON AS ONE GENERAL ENTRY, THE PRIVATE NUMBERS ASK THEIR SECOND
-- FACTOR ON THE READ SIDE, AND THE READINGS NAME THEIR MARKER (brief docs/governance/briefs/cursor-c1.md, Part B; INC-1539, INC-1540, INC-1529; DEC-600).
--   Each function is redeclared whole as CREATE OR REPLACE (same arguments, same result, same flags; the grants and revokes restated). Each new body is
--   byte for byte the live one (md5s read in the proof's pre-check) but for the named changes, each proved by the file's own post-check: the new body
--   with the changes put back has the old body's md5.
--   my_listing_result(uuid), old md5 636ad836fc28e557c13a277f5289ec1d, new md5 162ad111ef3cbd5530f991dd7308ce17:
--     1. the codes of a refusal or a reduction: every code whose policy row is severe is told as ONE entry {code: severe, kind: severe, box: null}
--        placed before the others; no severe code's own name is told; the other entries keep their keys and their order.
--   admin_screening_dials(), old md5 2a166193f6d1337326ec83a918705225, new md5 b35d620b8132b0b9703b261eebdd6d19; admin_screening_log(...), old md5 2069d590afb97d18fd29b41e7f7786f9, new md5 42467297adddbf5909782de1615ad6fa;
--   admin_screening_readings(...), old md5 e3708981413e8a9c23af32e75355282d, new md5 884f454da24515089b8443bfba6ae96a:
--     2. a holder of screening:dials is a holder of the private numbers only while require_step_up_if_needed('screening','dials') passes: when it raises
--        P0009 (a missing or stale second factor) the reader answers the shape a viewer reads (a sealed number says set, no risk) and does not refuse.
--   admin_screening_readings(...) also:
--     3. each reading carries marked_by_name, the display name of its marker (profiles.display_name; null for an unmarked reading), beside marked_by.
-- K4: the proof's scratch policy codes and dial are the proof's own, recorded here. Chained after file 4 (the mark 20261209070300); its own mark is the last line.
-- Proofs on scratch rows only, under a sentinel rollback. Law 11, law 12, law 13, CF-SQL-1.
-- e2e-areas: admin-screening

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261209070300') THEN
    RAISE EXCEPTION 'cursor-c1 file 5: the mark 20261209070300 must be applied first';
  END IF;
  IF to_regprocedure('public.my_listing_result(uuid)') IS NULL OR to_regprocedure('public.admin_screening_dials()') IS NULL OR to_regprocedure('public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)') IS NULL OR to_regprocedure('public.admin_screening_readings(boolean,integer,integer)') IS NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 5: a reader this file redeclares is not there';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.my_listing_result(uuid)'::regprocedure)
     IS DISTINCT FROM '636ad836fc28e557c13a277f5289ec1d' THEN
    RAISE EXCEPTION 'cursor-c1 file 5: the live body of public.my_listing_result is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_dials()'::regprocedure)
     IS DISTINCT FROM '2a166193f6d1337326ec83a918705225' THEN
    RAISE EXCEPTION 'cursor-c1 file 5: the live body of public.admin_screening_dials is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure)
     IS DISTINCT FROM '2069d590afb97d18fd29b41e7f7786f9' THEN
    RAISE EXCEPTION 'cursor-c1 file 5: the live body of public.admin_screening_log is not the one this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.admin_screening_readings(boolean,integer,integer)'::regprocedure)
     IS DISTINCT FROM 'e3708981413e8a9c23af32e75355282d' THEN
    RAISE EXCEPTION 'cursor-c1 file 5: the live body of public.admin_screening_readings is not the one this file redeclares';
  END IF;
END $pre$;

CREATE OR REPLACE FUNCTION public.my_listing_result(p_listing uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx := public.door_context('reader');
  v_uid    uuid := v_ctx.uid;
  v_l      public.listings%ROWTYPE;
  v_v      public.screening_verdicts%ROWTYPE;
  v_fp     text;
  v_chk    jsonb;
  v_out    jsonb;
  v_appeal record;
BEGIN
  IF v_uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  SELECT * INTO v_l FROM public.listings l WHERE l.id = p_listing;
  -- One answer for "not yours" and "not there", so the door tells nobody which ads exist.
  IF NOT FOUND OR v_l.seller_id <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  v_fp := public.screening_fingerprint('listing', p_listing);
  SELECT * INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = 'listing' AND v.item_id = p_listing AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  -- a decision is told only once it was applied: the ad is in the state it maps to (a shadow verdict's ad still waits in review)
  IF NOT FOUND OR v_l.status IS DISTINCT FROM public.screening_decision_status(v_v.decision) THEN
    RETURN jsonb_build_object('decision', NULL);
  END IF;
  v_out := jsonb_build_object('decision', v_v.decision, 'by', CASE WHEN v_v.pass = 'person' THEN 'person' ELSE 'automatic' END);
  IF v_v.decision IN ('refuse', 'reduce') THEN
    -- DEC-600 (INC-1539): every severe reason is told as ONE general entry, before the others; a severe code's own name never reaches the seller
    v_out := v_out || jsonb_build_object('codes',
      CASE WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(v_v.codes) e JOIN public.screening_policy p ON p.code = e ->> 'code' WHERE p.kind = 'severe')
           THEN jsonb_build_array(jsonb_build_object('code', 'severe', 'kind', 'severe', 'box', NULL)) ELSE '[]'::jsonb END
      || coalesce((
      SELECT jsonb_agg(jsonb_build_object('code', e ->> 'code', 'kind', p.kind, 'box', e ->> 'box') ORDER BY o)
        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> 'code'
       WHERE p.kind IS DISTINCT FROM 'severe'), '[]'::jsonb));
  END IF;
  IF v_v.decision = 'refuse' THEN
    SELECT a.id, a.level, a.state INTO v_appeal
      FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
     WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND av.fingerprint = v_fp
     ORDER BY a.level DESC LIMIT 1;
    v_chk := public.screening_appeal_check(p_listing);
    v_out := v_out || jsonb_build_object(
      'appeal', CASE WHEN v_appeal.level IS NULL THEN NULL ELSE jsonb_build_object('appeal_id', v_appeal.id, 'level', v_appeal.level, 'state', v_appeal.state) END,
      'may_appeal', (v_chk ->> 'refusal') IS NULL,
      'appeal_last_day', CASE WHEN (v_chk ->> 'refusal') IS NULL THEN v_chk -> 'last_day' END,
      'may_ask_person', EXISTS (SELECT 1 FROM public.screening_appeals a JOIN public.screening_verdicts av ON av.id = a.verdict_id
                                 WHERE a.item_kind = 'listing' AND a.item_id = p_listing AND a.level = 1 AND av.fingerprint = v_fp
                                   AND public.screening_ask_check(a.id, v_uid) IS NULL));
  END IF;
  RETURN v_out;
END $function$;

COMMENT ON FUNCTION public.my_listing_result(uuid) IS
  'Cursor stage 2 A1/B3, cursor lane C-1: the seller''s screening result of their own ad; the codes of a refusal or reduction tell every severe reason as one general entry (DEC-600), never a severe code''s own name.';
REVOKE ALL ON FUNCTION public.my_listing_result(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_listing_result(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_screening_dials()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_answer jsonb;
BEGIN
  -- Stage 2 (A4), Part B: every dial row. The private-number law: a private dial's value and limits only for a holder of screening:dials.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  IF v_holder THEN
    -- INC-1540: the private numbers follow their permission's second factor on the read side as on the write side; a factor that is stale
    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal
    BEGIN
      PERFORM public.require_step_up_if_needed('screening', 'dials');
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_holder := false;
    END;
  END IF;
  SELECT coalesce(jsonb_agg(
           jsonb_build_object('dial', d.dial, 'country', d.country_code, 'is_switch', d.is_switch, 'sealed', d.sealed,
                              'private', public.screening_dial_private(d.dial))
           || CASE
                WHEN NOT public.screening_dial_private(d.dial) OR v_holder
                  THEN jsonb_build_object('value', d.value, 'floor', d.floor, 'ceiling', d.ceiling)
                ELSE jsonb_build_object('set', d.sealed)
              END
           ORDER BY d.dial, d.country_code NULLS FIRST), '[]'::jsonb)
    INTO v_answer
    FROM public.screening_dials d
   WHERE d.country_code IS NULL OR v_ctx.countries IS NULL OR d.country_code = ANY (v_ctx.countries);
  RETURN v_answer;
END $function$;

COMMENT ON FUNCTION public.admin_screening_dials() IS
  'Cursor stage 2 A4, cursor lane C-1: every screening dial row for screening:view; a private dial''s value and limits only for a holder of screening:dials whose second factor is fresh, everyone else reads set.';
REVOKE ALL ON FUNCTION public.admin_screening_dials() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_dials() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_screening_log(
  p_listing uuid DEFAULT NULL, p_decision text DEFAULT NULL, p_from timestamptz DEFAULT NULL, p_to timestamptz DEFAULT NULL,
  p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_ids    uuid[];
  v_more   boolean;
  v_rows   jsonb;
BEGIN
  -- Stage 2 (A4), Part B: the verdicts, shadow ones included. Newest first; one ad's verdicts (p_listing) in the order they were made.
  -- The risk beside a decision is a pass mark's shadow: only a holder of screening:dials reads it.
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_decision IS NOT NULL AND p_decision NOT IN ('pass', 'reduce', 'refuse', 'hold') THEN
    PERFORM public.door_refuse('badValue', 'decision');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  IF p_from IS NOT NULL AND p_to IS NOT NULL AND p_from > p_to THEN
    PERFORM public.door_refuse('badValue', 'range');
  END IF;
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  IF v_holder THEN
    -- INC-1540: the private numbers follow their permission's second factor on the read side as on the write side; a factor that is stale
    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal
    BEGIN
      PERFORM public.require_step_up_if_needed('screening', 'dials');
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_holder := false;
    END;
  END IF;
  -- one more than a page is read, to say whether another page follows (no total: the log is the longest list)
  IF p_listing IS NULL THEN
    SELECT coalesce(array_agg(s.id ORDER BY s.o), ARRAY[]::uuid[]) INTO v_ids
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at DESC, v.id DESC) AS o
              FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
             WHERE (p_decision IS NULL OR v.decision = p_decision) AND (p_from IS NULL OR v.created_at >= p_from)
               AND (p_to IS NULL OR v.created_at < p_to) AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
             ORDER BY v.created_at DESC, v.id DESC LIMIT p_limit + 1 OFFSET p_offset) s;
  ELSE
    SELECT coalesce(array_agg(s.id ORDER BY s.o), ARRAY[]::uuid[]) INTO v_ids
      FROM (SELECT v.id, row_number() OVER (ORDER BY v.created_at ASC, v.id ASC) AS o
              FROM public.screening_verdicts v JOIN public.listings l ON l.id = v.listing_id
             WHERE v.item_kind = 'listing' AND v.item_id = p_listing
               AND (p_decision IS NULL OR v.decision = p_decision) AND (p_from IS NULL OR v.created_at >= p_from)
               AND (p_to IS NULL OR v.created_at < p_to) AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
             ORDER BY v.created_at ASC, v.id ASC LIMIT p_limit + 1 OFFSET p_offset) s;
  END IF;
  v_more := coalesce(array_length(v_ids, 1), 0) > p_limit;
  SELECT coalesce(jsonb_agg(
           jsonb_build_object(
             'id', v.id, 'listing_id', v.item_id, 'pass', v.pass, 'decision', v.decision, 'codes', v.codes, 'language', v.language,
             'blocked', v.blocked, 'rules_version', v.rules_version, 'model', v.model, 'at', v.created_at,
             'job_outcome', CASE WHEN j.outcome IN ('applied', 'shadow') THEN j.outcome ELSE 'none' END)
           || CASE WHEN v_holder THEN jsonb_build_object('risk', v.risk) ELSE '{}'::jsonb END
           ORDER BY t.o), '[]'::jsonb)
    INTO v_rows
    FROM unnest(v_ids[1:p_limit]) WITH ORDINALITY AS t(id, o)
    JOIN public.screening_verdicts v ON v.id = t.id
    LEFT JOIN public.screening_jobs j ON j.id = v.job_id;
  RETURN jsonb_build_object('rows', v_rows, 'more', v_more);
END $function$;

COMMENT ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) IS
  'Cursor stage 2 A4, cursor lane C-1: the verdicts, newest first; the risk only for a holder of screening:dials whose second factor is fresh.';
REVOKE ALL ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_log(uuid, text, timestamptz, timestamptz, integer, integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_screening_readings(p_marked boolean DEFAULT false, p_limit integer DEFAULT 25, p_offset integer DEFAULT 0)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx    public.door_ctx;
  v_holder boolean;
  v_total  bigint;
  v_rows   jsonb;
BEGIN
  -- Stage 2 (B3), Part C: the list read afterwards (DEC-450): the readings of the ads in the caller's markets, oldest verdict first. The risk
  -- beside a decision is a pass mark's shadow: only a holder of screening:dials reads it (the log's own law).
  v_ctx := public.door_context('staff-reader', 'screening', 'view', NULL, NULL, 'filter');
  IF p_marked IS NULL THEN
    PERFORM public.door_refuse('badValue', 'marked');
  END IF;
  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 50 THEN
    PERFORM public.door_refuse('badValue', 'limit');
  END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN
    PERFORM public.door_refuse('badValue', 'offset');
  END IF;
  v_holder := public.has_permission(auth.uid(), 'screening', 'dials');
  IF v_holder THEN
    -- INC-1540: the private numbers follow their permission's second factor on the read side as on the write side; a factor that is stale
    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal
    BEGIN
      PERFORM public.require_step_up_if_needed('screening', 'dials');
    EXCEPTION WHEN SQLSTATE 'P0009' THEN
      v_holder := false;
    END;
  END IF;
  WITH hits AS MATERIALIZED (
    SELECT r.verdict_id, v.created_at
      FROM public.screening_readings r
      JOIN public.screening_verdicts v ON v.id = r.verdict_id
      JOIN public.listings l ON l.id = v.listing_id
     WHERE (r.mark IS NOT NULL) = p_marked AND (v_ctx.countries IS NULL OR l.home_country_code = ANY (v_ctx.countries))
  ), page AS (
    SELECT h.verdict_id, h.created_at FROM hits h ORDER BY h.created_at ASC, h.verdict_id ASC LIMIT p_limit OFFSET p_offset
  )
  SELECT (SELECT count(*) FROM hits),
         coalesce((
           SELECT jsonb_agg(
                    jsonb_build_object(
                      'verdict_id', v.id, 'listing_id', l.id, 'title', l.title, 'country', l.home_country_code,
                      'pass', v.pass, 'decision', v.decision, 'codes', v.codes, 'reason', r.reason,
                      'applied_at', aj.applied_at, 'at', v.created_at,
                      'mark', r.mark, 'marked_at', r.marked_at, 'marked_by', r.marked_by, 'marked_by_name', mp.display_name)
                    || CASE WHEN v_holder THEN jsonb_build_object('risk', v.risk) ELSE '{}'::jsonb END
                    ORDER BY pg.created_at ASC, pg.verdict_id ASC)
             FROM page pg
             JOIN public.screening_readings r ON r.verdict_id = pg.verdict_id
             JOIN public.screening_verdicts v ON v.id = r.verdict_id
             JOIN public.listings l ON l.id = v.listing_id
             -- INC-1529: the marker's name beside its id (a person without a profile name reads null)
             LEFT JOIN public.profiles mp ON mp.user_id = r.marked_by
             LEFT JOIN LATERAL (SELECT min(j.applied_at) AS applied_at FROM public.screening_jobs j WHERE j.applied_verdict_id = v.id) aj ON true
         ), '[]'::jsonb)
    INTO v_total, v_rows;
  RETURN jsonb_build_object('total', v_total, 'rows', v_rows);
END $function$;

COMMENT ON FUNCTION public.admin_screening_readings(boolean, integer, integer) IS
  'Cursor stage 2 B3, cursor lane C-1: the readings, marked or not, oldest first, each with its marker''s name; the risk only for a holder of screening:dials whose second factor is fresh.';
REVOKE ALL ON FUNCTION public.admin_screening_readings(boolean, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_screening_readings(boolean, integer, integer) TO authenticated, service_role;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.my_listing_result(uuid)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '162ad111ef3cbd5530f991dd7308ce17' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '    -- DEC-600 (INC-1539): every severe reason is told as ONE general entry, before the others; a severe code''s own name never reaches the seller' || chr(10) || '    v_out := v_out || jsonb_build_object(''codes'',' || chr(10) || '      CASE WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(v_v.codes) e JOIN public.screening_policy p ON p.code = e ->> ''code'' WHERE p.kind = ''severe'')' || chr(10) || '           THEN jsonb_build_array(jsonb_build_object(''code'', ''severe'', ''kind'', ''severe'', ''box'', NULL)) ELSE ''[]''::jsonb END' || chr(10) || '      || coalesce((' || chr(10) || '      SELECT jsonb_agg(jsonb_build_object(''code'', e ->> ''code'', ''kind'', p.kind, ''box'', e ->> ''box'') ORDER BY o)' || chr(10) || '        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> ''code''' || chr(10) || '       WHERE p.kind IS DISTINCT FROM ''severe''), ''[]''::jsonb));' || chr(10) || '', ''))) <> 1 * length('    -- DEC-600 (INC-1539): every severe reason is told as ONE general entry, before the others; a severe code''s own name never reaches the seller' || chr(10) || '    v_out := v_out || jsonb_build_object(''codes'',' || chr(10) || '      CASE WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(v_v.codes) e JOIN public.screening_policy p ON p.code = e ->> ''code'' WHERE p.kind = ''severe'')' || chr(10) || '           THEN jsonb_build_array(jsonb_build_object(''code'', ''severe'', ''kind'', ''severe'', ''box'', NULL)) ELSE ''[]''::jsonb END' || chr(10) || '      || coalesce((' || chr(10) || '      SELECT jsonb_agg(jsonb_build_object(''code'', e ->> ''code'', ''kind'', p.kind, ''box'', e ->> ''box'') ORDER BY o)' || chr(10) || '        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> ''code''' || chr(10) || '       WHERE p.kind IS DISTINCT FROM ''severe''), ''[]''::jsonb));' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '    -- DEC-600 (INC-1539): every severe reason is told as ONE general entry, before the others; a severe code''s own name never reaches the seller' || chr(10) || '    v_out := v_out || jsonb_build_object(''codes'',' || chr(10) || '      CASE WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(v_v.codes) e JOIN public.screening_policy p ON p.code = e ->> ''code'' WHERE p.kind = ''severe'')' || chr(10) || '           THEN jsonb_build_array(jsonb_build_object(''code'', ''severe'', ''kind'', ''severe'', ''box'', NULL)) ELSE ''[]''::jsonb END' || chr(10) || '      || coalesce((' || chr(10) || '      SELECT jsonb_agg(jsonb_build_object(''code'', e ->> ''code'', ''kind'', p.kind, ''box'', e ->> ''box'') ORDER BY o)' || chr(10) || '        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> ''code''' || chr(10) || '       WHERE p.kind IS DISTINCT FROM ''severe''), ''[]''::jsonb));' || chr(10) || '', '    v_out := v_out || jsonb_build_object(''codes'', coalesce((' || chr(10) || '      SELECT jsonb_agg(jsonb_build_object(''code'', e ->> ''code'', ''kind'', p.kind, ''box'', e ->> ''box'') ORDER BY o)' || chr(10) || '        FROM jsonb_array_elements(v_v.codes) WITH ORDINALITY t(e, o) LEFT JOIN public.screening_policy p ON p.code = e ->> ''code''), ''[]''::jsonb));' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '636ad836fc28e557c13a277f5289ec1d' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_screening_dials()'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM 'b35d620b8132b0b9703b261eebdd6d19' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> 1 * length('  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '', '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '2a166193f6d1337326ec83a918705225' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '42467297adddbf5909782de1615ad6fa' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> 1 * length('  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: change 1 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '', '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM '2069d590afb97d18fd29b41e7f7786f9' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

DO $post$
DECLARE v_src text;
BEGIN
  SELECT replace(p.prosrc, chr(13), '') INTO v_src FROM pg_proc p WHERE p.oid = 'public.admin_screening_readings(boolean,integer,integer)'::regprocedure;
  IF md5(v_src) IS DISTINCT FROM '884f454da24515089b8443bfba6ae96a' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the live body is not the one this file declares';
  END IF;
  IF (length(v_src) - length(replace(v_src, '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '', ''))) <> 1 * length('  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '') THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: change 1 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '''mark'', r.mark, ''marked_at'', r.marked_at, ''marked_by'', r.marked_by, ''marked_by_name'', mp.display_name)', ''))) <> 1 * length('''mark'', r.mark, ''marked_at'', r.marked_at, ''marked_by'', r.marked_by, ''marked_by_name'', mp.display_name)') THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: change 2 is not present 1 time(s)';
  END IF;
  IF (length(v_src) - length(replace(v_src, '             JOIN public.listings l ON l.id = v.listing_id' || chr(10) || '             -- INC-1529: the marker''s name beside its id (a person without a profile name reads null)' || chr(10) || '             LEFT JOIN public.' || 'profiles mp ON mp.user_id = r.marked_by' || chr(10) || '             LEFT JOIN LATERAL (SELECT min(j.applied_at)', ''))) <> 1 * length('             JOIN public.listings l ON l.id = v.listing_id' || chr(10) || '             -- INC-1529: the marker''s name beside its id (a person without a profile name reads null)' || chr(10) || '             LEFT JOIN public.' || 'profiles mp ON mp.user_id = r.marked_by' || chr(10) || '             LEFT JOIN LATERAL (SELECT min(j.applied_at)') THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: change 3 is not present 1 time(s)';
  END IF;
  v_src := replace(v_src, '             JOIN public.listings l ON l.id = v.listing_id' || chr(10) || '             -- INC-1529: the marker''s name beside its id (a person without a profile name reads null)' || chr(10) || '             LEFT JOIN public.' || 'profiles mp ON mp.user_id = r.marked_by' || chr(10) || '             LEFT JOIN LATERAL (SELECT min(j.applied_at)', '             JOIN public.listings l ON l.id = v.listing_id' || chr(10) || '             LEFT JOIN LATERAL (SELECT min(j.applied_at)');
  v_src := replace(v_src, '''mark'', r.mark, ''marked_at'', r.marked_at, ''marked_by'', r.marked_by, ''marked_by_name'', mp.display_name)', '''mark'', r.mark, ''marked_at'', r.marked_at, ''marked_by'', r.marked_by)');
  v_src := replace(v_src, '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '  IF v_holder THEN' || chr(10) || '    -- INC-1540: the private numbers follow their permission''s second factor on the read side as on the write side; a factor that is stale' || chr(10) || '    -- reads as a person without the permission (the same shape every viewer reads), never as a refusal' || chr(10) || '    BEGIN' || chr(10) || '      PERFORM public.require_step_up_if_needed(''screening'', ''dials'');' || chr(10) || '    EXCEPTION WHEN SQLSTATE ''P0009'' THEN' || chr(10) || '      v_holder := false;' || chr(10) || '    END;' || chr(10) || '  END IF;' || chr(10) || '', '  v_holder := public.has_permission(auth.uid(), ''screening'', ''dials'');' || chr(10) || '');
  IF md5(v_src) IS DISTINCT FROM 'e3708981413e8a9c23af32e75355282d' THEN
    RAISE EXCEPTION 'cursor-c1 file 5 post: the body differs from the old one by more than the named changes';
  END IF;
END $post$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the objects: each reader's grants and flags, a browser role's execute where it was, the bodies declared; the permission screening:dials asks
--       its second factor (the premise of change 2).
--   (b) the seller's result: a refusal naming two severe codes, a rule and a fixable tells ONE severe entry first and the two others in their order,
--       and the severe codes' own names appear nowhere in the answer; a refusal with no severe code tells its codes as before, no general entry.
--   (c) the private numbers: a viewer, a holder with a fresh second factor and the same holder on a session whose factor is thirty minutes old, on the
--       three readers: the fresh holder reads the numbers and the risk; the stale holder answers exactly what the viewer answers (no refusal).
--   (d) the readings' marker: a marked reading carries its marker's name, an unmarked reading carries marked_by_name null.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_code2   character(2) := 'XY';
  v_cur     character(3) := 'XTS';
  v_seller  uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_anc     uuid;
  v_anc2    uuid;
  v_region  uuid;
  v_city    uuid;
  v_city2   uuid;
  v_cat     uuid;
  v_r0      text;
  v_msg     text;
  v_ad      uuid;
  v_ad2     uuid;
  v_ad3     uuid;
  v_vd1     uuid;
  v_vd2     uuid;
  v_vd3     uuid;
  v_su_v    uuid := gen_random_uuid();
  v_su_h    uuid := gen_random_uuid();
  v_mk      uuid := gen_random_uuid();
  v_old     uuid := gen_random_uuid();
  v_sr_v    uuid;
  v_sr_h    uuid;
  v_mark    numeric;
  v_json    jsonb;
  v_viewer  jsonb;
  v_holder  jsonb;
  v_stale   jsonb;
  v_row     jsonb;
  v_name    text;
  v_fns     text[] := ARRAY['public.my_listing_result(uuid)', 'public.admin_screening_dials()',
                            'public.admin_screening_log(uuid,text,timestamptz,timestamptz,integer,integer)', 'public.admin_screening_readings(boolean,integer,integer)'];
  v_fn      text;
BEGIN
  -- (a) the objects
  FOR v_fn IN SELECT unnest(v_fns) LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (a): the grants or flags of % differ', v_fn;
    END IF;
    IF (SELECT p.provolatile FROM pg_proc p WHERE p.oid = v_fn::regprocedure) <> 's' THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (a): % is not stable', v_fn;
    END IF;
  END LOOP;
  IF (SELECT count(*) FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
       WHERE r.name = 'screening' AND p.action = 'dials' AND p.requires_step_up) <> 1 THEN
    RAISE EXCEPTION 'cursor-c1 file 5 proof (a): the permission screening:dials does not ask its second factor';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-c1f5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    SELECT a.id INTO v_anc2 FROM public.locations a WHERE a.country_code = v_code2 AND a.level = 'country' AND a.name_en = v_tag || ' two' AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL OR v_anc2 IS NULL THEN RAISE EXCEPTION 'cursor-c1 file 5 proof: a scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id IN (v_anc, v_anc2) AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code2, v_tag || ' region two', v_tag || '-r2', true, v_anc2) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code2, v_tag || ' city two', v_tag || '-c2', true, v_region, 9.03, 38.74) RETURNING id INTO v_city2;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_seller, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_other, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    -- the scratch markets' free-slot room (the table's guard counts a seller's ads in review and live)
    v_r0 := 'e2e_mig_r0_' || substr(v_hex, 11, 8);
    INSERT INTO public.listing_packages (key, kind, name_en, days, enabled, self_serve, extends_lifetime, sort) VALUES (v_r0, 'reach', v_tag || ' reach', 30, true, true, false, 9001);
    INSERT INTO public.market_settings (country_code, free_regular_ads, included_reach, paid_levels) VALUES (v_code, 50, v_r0, false), (v_code2, 50, v_r0, false);
    -- each scratch market's own switch row, off (the site's row is never read here)
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('auto_decide.listing', v_code, 0, 0, 1, true, true), ('auto_decide.listing', v_code2, 0, 0, 1, true, true);

    -- the proof's own helpers (rolled back with the rest)
    CREATE FUNCTION pg_temp.c1_ad(p_name text, p_code text, p_seller uuid, p_status text DEFAULT 'screening') RETURNS uuid LANGUAGE plpgsql AS $ad$
    DECLARE
      v_id   uuid := gen_random_uuid();
      v_city uuid;
      v_cat  uuid;
    BEGIN
      SELECT l.id INTO v_city FROM public.locations l WHERE l.country_code = p_code AND l.level = 'city' AND l.name_en LIKE 'e2e-mig-%';
      SELECT c.id INTO v_cat FROM public.categories c WHERE c.name_en LIKE 'e2e-mig-c1f5-%' AND c.name_en LIKE '% leaf';
      INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status, price_mode, price_amount,
                                   price_currency, published_at, published_first_at, expires_at)
      VALUES (v_id, p_seller, v_cat, v_city, 'e2e-mig-c1f5 ' || p_name || ' ' || translate(replace(v_id::text, '-', ''), '0123456789', 'ghijkmnopr'),
              'scratch description of ' || p_name, p_code, p_status, 'fixed', 100, 'XTS',
              CASE WHEN p_status = 'active' THEN now() END, CASE WHEN p_status = 'active' THEN now() END,
              CASE WHEN p_status = 'active' THEN now() + interval '10 days' END);
      INSERT INTO public.listing_locations (listing_id, location_id, position) VALUES (v_id, v_city, 1);
      RETURN v_id;
    END
    $ad$;
    REVOKE ALL ON FUNCTION pg_temp.c1_ad(text, text, uuid, text) FROM PUBLIC;
    -- a job's row as one text (a refusal leaves it as it was)
    CREATE FUNCTION pg_temp.c1_snap(p_job uuid) RETURNS text LANGUAGE sql AS $snap$
      SELECT md5(coalesce((SELECT to_jsonb(j)::text FROM public.screening_jobs j WHERE j.id = p_job), ''))
    $snap$;
    REVOKE ALL ON FUNCTION pg_temp.c1_snap(uuid) FROM PUBLIC;
    -- the staff callers: a viewer, a holder of the dials, both with a verified factor and a session that used it just now (the session's id is the
    -- person's own id); the holder has a second session whose factor is thirty minutes old; a marker, a person with a profile name and no role
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES (v_su_v, v_tag || '-sv@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_su_h, v_tag || '-sh@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
           (v_mk, v_tag || '-mk@example.invalid', jsonb_build_object('name', v_tag || ' marker', 'full_name', v_tag || ' marker'), 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-v', v_tag) RETURNING id INTO v_sr_v;
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-h', v_tag) RETURNING id INTO v_sr_h;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT t.role_id, p.id
      FROM (VALUES (v_sr_v, 'screening', 'view'), (v_sr_h, 'screening', 'view'), (v_sr_h, 'screening', 'dials')) AS t(role_id, res, act)
      JOIN public.resources r ON r.name = t.res
      JOIN public.permissions p ON p.resource_id = r.id AND p.action = t.act;
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id IN (v_sr_v, v_sr_h)) <> 3 THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof: a permission of the scratch roles is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_su_v, v_sr_v, 'global'), (v_su_h, v_sr_h, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    SELECT gen_random_uuid(), u, v_tag || '-' || substr(u::text, 1, 8), 'totp', 'verified', now(), now() FROM unnest(ARRAY[v_su_v, v_su_h]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) SELECT u, u, now(), now(), 'aal2' FROM unnest(ARRAY[v_su_v, v_su_h]) u;
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    SELECT gen_random_uuid(), u, now(), now(), 'totp' FROM unnest(ARRAY[v_su_v, v_su_h]) u;
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_old, v_su_h, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_old, now() - interval '30 minutes', now() - interval '30 minutes', 'totp');

    CREATE FUNCTION pg_temp.c1_as(p_user uuid, p_session uuid DEFAULT NULL) RETURNS void LANGUAGE sql AS $as$
      SELECT set_config('request.jwt.claims', json_build_object('sub', p_user::text, 'role', 'authenticated', 'aal', 'aal2',
                                                                'session_id', coalesce(p_session, p_user)::text)::text, true)
    $as$;
    CREATE FUNCTION pg_temp.c1_service() RETURNS void LANGUAGE sql AS $svc$
      SELECT set_config('request.jwt.claims', '{"role":"service_role"}', true)
    $svc$;
    REVOKE ALL ON FUNCTION pg_temp.c1_as(uuid, uuid) FROM PUBLIC;
    REVOKE ALL ON FUNCTION pg_temp.c1_service() FROM PUBLIC;

    -- the scratch policy rows: two severe, a rule and a fixable of the scratch market (the codes are the proof's own)
    PERFORM pg_temp.c1_service();
    INSERT INTO public.screening_policy (code, kind, active, country_code)
    VALUES ('e2e_mig_c1_s1', 'severe', true, v_code), ('e2e_mig_c1_s2', 'severe', true, v_code), ('e2e_mig_c1_r1', 'rule', true, v_code), ('e2e_mig_c1_f1', 'fixable', true, v_code);

    -- (b) the seller's result
    v_ad := pg_temp.c1_ad('one', v_code, v_seller, 'rejected');
    v_ad2 := pg_temp.c1_ad('two', v_code, v_seller, 'rejected');
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, codes, created_at)
    VALUES ('listing', v_ad, v_ad, 'first', public.screening_fingerprint('listing', v_ad), 0.123, 'refuse', 'scratch-model', 'scratch-rules',
            jsonb_build_array(jsonb_build_object('code', 'e2e_mig_c1_r1', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_c1_s1', 'box', 'description', 'evidence', 'x'),
                              jsonb_build_object('code', 'e2e_mig_c1_f1', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_c1_s2', 'box', 'all', 'evidence', 'x')),
            now() - interval '3000 days') RETURNING id INTO v_vd1;
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, risk, decision, model, rules_version, codes, created_at)
    VALUES ('listing', v_ad2, v_ad2, 'first', public.screening_fingerprint('listing', v_ad2), 0.456, 'refuse', 'scratch-model', 'scratch-rules',
            jsonb_build_array(jsonb_build_object('code', 'e2e_mig_c1_r1', 'box', 'title', 'evidence', 'x'), jsonb_build_object('code', 'e2e_mig_c1_f1', 'box', 'description', 'evidence', 'x')),
            now() - interval '2999 days') RETURNING id INTO v_vd2;
    PERFORM pg_temp.c1_as(v_seller);
    v_json := public.my_listing_result(v_ad);
    IF v_json ->> 'decision' IS DISTINCT FROM 'refuse'
       OR v_json -> 'codes' IS DISTINCT FROM jsonb_build_array(
            jsonb_build_object('code', 'severe', 'kind', 'severe', 'box', NULL),
            jsonb_build_object('code', 'e2e_mig_c1_r1', 'kind', 'rule', 'box', 'title'),
            jsonb_build_object('code', 'e2e_mig_c1_f1', 'kind', 'fixable', 'box', 'title')) THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (b): the seller''s codes are not one severe entry first and the others in order: %', v_json;
    END IF;
    IF position('e2e_mig_c1_s' IN v_json::text) > 0 THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (b): the seller''s answer names a severe code: %', v_json;
    END IF;
    v_json := public.my_listing_result(v_ad2);
    IF v_json -> 'codes' IS DISTINCT FROM jsonb_build_array(
            jsonb_build_object('code', 'e2e_mig_c1_r1', 'kind', 'rule', 'box', 'title'),
            jsonb_build_object('code', 'e2e_mig_c1_f1', 'kind', 'fixable', 'box', 'description')) THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (b): an answer without a severe code changed its codes: %', v_json;
    END IF;

    -- (c) the private numbers: a scratch private dial whose number is drawn at run time (never written here), its site row sealed
    v_mark := round((0.2 + random() * 0.6)::numeric, 3);
    PERFORM pg_temp.c1_service();
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed)
    VALUES ('e2e_mig_c1.pass_mark', NULL, v_mark, 0, 1, false, true);
    IF NOT public.screening_dial_private('e2e_mig_c1.pass_mark') THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (c): the scratch dial holding pass_mark is not private';
    END IF;
    PERFORM pg_temp.c1_as(v_su_v);
    v_viewer := public.admin_screening_dials();
    PERFORM pg_temp.c1_as(v_su_h);
    v_holder := public.admin_screening_dials();
    PERFORM pg_temp.c1_as(v_su_h, v_old);
    v_stale := public.admin_screening_dials();
    IF v_stale IS DISTINCT FROM v_viewer OR v_holder IS NOT DISTINCT FROM v_viewer
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_viewer) e WHERE e ->> 'dial' = 'e2e_mig_c1.pass_mark' AND (e ->> 'set')::boolean AND NOT e ? 'value')
       OR NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_holder) e WHERE e ->> 'dial' = 'e2e_mig_c1.pass_mark' AND (e ->> 'value')::numeric = v_mark AND NOT e ? 'set') THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (c): the dials reader does not answer a stale second factor as a viewer, or the fresh holder does not read the number';
    END IF;
    -- the log
    PERFORM pg_temp.c1_as(v_su_v);
    v_viewer := public.admin_screening_log(p_listing => v_ad);
    PERFORM pg_temp.c1_as(v_su_h);
    v_holder := public.admin_screening_log(p_listing => v_ad);
    PERFORM pg_temp.c1_as(v_su_h, v_old);
    v_stale := public.admin_screening_log(p_listing => v_ad);
    IF jsonb_array_length(v_viewer -> 'rows') <> 1 OR v_stale IS DISTINCT FROM v_viewer OR position('risk' IN v_stale::text) > 0
       OR (v_holder -> 'rows' -> 0 ->> 'risk')::numeric IS DISTINCT FROM 0.123 THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (c): the log does not answer a stale second factor as a viewer, or the fresh holder does not read the risk: % / %', v_viewer, v_holder;
    END IF;
    -- the readings (and (d): one marked reading with its marker's name, one unmarked)
    PERFORM pg_temp.c1_service();
    INSERT INTO public.screening_readings (verdict_id, reason) VALUES (v_vd1, 'sample'), (v_vd2, 'sample');
    UPDATE public.screening_readings SET mark = 'right', marked_by = v_mk, marked_at = now() WHERE verdict_id = v_vd2;
    PERFORM pg_temp.c1_as(v_su_v);
    v_viewer := public.admin_screening_readings(false, 50, 0);
    PERFORM pg_temp.c1_as(v_su_h);
    v_holder := public.admin_screening_readings(false, 50, 0);
    PERFORM pg_temp.c1_as(v_su_h, v_old);
    v_stale := public.admin_screening_readings(false, 50, 0);
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_viewer -> 'rows') e WHERE e ->> 'verdict_id' = v_vd1::text)
       OR v_stale IS DISTINCT FROM v_viewer OR position('risk' IN v_stale::text) > 0
       OR (SELECT (e ->> 'risk')::numeric FROM jsonb_array_elements(v_holder -> 'rows') e WHERE e ->> 'verdict_id' = v_vd1::text) IS DISTINCT FROM 0.123 THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (c): the readings reader does not answer a stale second factor as a viewer, or the fresh holder does not read the risk';
    END IF;
    -- (d) the marker's name
    SELECT e INTO v_row FROM jsonb_array_elements(v_viewer -> 'rows') e WHERE e ->> 'verdict_id' = v_vd1::text;
    IF NOT v_row ? 'marked_by_name' OR jsonb_typeof(v_row -> 'marked_by_name') IS DISTINCT FROM 'null' OR v_row ->> 'marked_by' IS NOT NULL THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (d): an unmarked reading does not carry marked_by_name null: %', v_row;
    END IF;
    v_viewer := public.admin_screening_readings(true, 50, 0);
    SELECT e INTO v_row FROM jsonb_array_elements(v_viewer -> 'rows') e WHERE e ->> 'verdict_id' = v_vd2::text;
    SELECT pr.display_name INTO v_name FROM public.profiles pr WHERE pr.user_id = v_mk AND pr.display_name LIKE 'e2e-mig-%';
    IF v_name IS NULL OR v_row ->> 'marked_by' IS DISTINCT FROM v_mk::text OR v_row ->> 'marked_by_name' IS DISTINCT FROM v_name THEN
      RAISE EXCEPTION 'cursor-c1 file 5 proof (d): a marked reading does not carry its marker''s name: % (profile name %)', v_row, v_name;
    END IF;

    RAISE EXCEPTION 'cursor-c1-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'cursor-c1-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2) OR name_en LIKE 'e2e-mig-c1f5-%')
     OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur)
     OR EXISTS (SELECT 1 FROM auth.users WHERE id IN (v_seller, v_other, v_su_v, v_su_h, v_mk) OR email LIKE 'e2e-mig-c1f5-%')
     OR EXISTS (SELECT 1 FROM public.screening_jobs WHERE item_id IN (SELECT l.id FROM public.listings l WHERE l.home_country_code IN (v_code, v_code2)))
     OR to_regprocedure('pg_temp.c1_ad(text,text,uuid,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-c1 file 5 proof: the rollback left a scratch row';
  END IF;
  IF EXISTS (SELECT 1 FROM public.roles WHERE name LIKE 'e2e-mig-c1f5-%')
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_c1_%')
     OR EXISTS (SELECT 1 FROM public.screening_dials WHERE dial LIKE 'e2e_mig_c1.%')
     OR EXISTS (SELECT 1 FROM auth.sessions WHERE id = v_old) THEN
    RAISE EXCEPTION 'cursor-c1 file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261209070400') ON CONFLICT DO NOTHING;
