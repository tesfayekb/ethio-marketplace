-- e2e-areas: admin-screening, messages
-- cursor-stage3-x3 file 14 (docs/governance/briefs/cursor-stage3-x3.md):
--   contract 17, NO LINK OFF THE SITE IN A PERSON'S WORDS (DEC-739): text_has_foreign_link, the database's half of the one rule of
--   src/lib/links.ts, and the eleven doors a browser calls itself, which refuse linkNotAllowed before they write.
-- Chained after the mark 20261227131200; its own mark is the last line. Proofs on scratch rows only, under a sentinel
-- rollback.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131200') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the mark 20261227131200 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261227131300') THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the mark 20261227131300 is already recorded';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_open(text, text, text, uuid, jsonb, text, text)'::regprocedure)
     IS DISTINCT FROM '1645f55ca6949c9dd946bd107ed2614e' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live case_open is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.case_reply(uuid, text, uuid)'::regprocedure)
     IS DISTINCT FROM '5e82323ed50d48e642993979aa3ae7bd' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live case_reply is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_question_ask(text, text)'::regprocedure)
     IS DISTINCT FROM '4d46d576fb42f29f7290a3948beab142' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live listing_question_ask is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.listing_question_answer(uuid, text, boolean)'::regprocedure)
     IS DISTINCT FROM 'be6c9711dcfc9f04deaa9acd92c10d03' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live listing_question_answer is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.conversation_report(uuid, bigint, text, text)'::regprocedure)
     IS DISTINCT FROM 'bc9c08534df7a18cc6f4916f4b0a4298' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live conversation_report is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.report_listing(text, text, text)'::regprocedure)
     IS DISTINCT FROM 'ea80f5424bf8a6fb511723ece53f54bb' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live report_listing is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.appeal_listing(uuid, text)'::regprocedure)
     IS DISTINCT FROM '8443bb5766b7ae6a439f6b47e29cd7e6' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live appeal_listing is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.appeal_strike(uuid, text)'::regprocedure)
     IS DISTINCT FROM 'a17c95b2bbabc9d36e95e98167e91f07' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live appeal_strike is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.minor_appeal_open(text)'::regprocedure)
     IS DISTINCT FROM '16bbde57efc8645e875bbca328f49bdd' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live minor_appeal_open is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.saved_reply_set(uuid, text)'::regprocedure)
     IS DISTINCT FROM 'e37b130d43489ca4ec9cad74501f1cf2' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live saved_reply_set is not the body this file redeclares';
  END IF;
  IF (SELECT md5(replace(p.prosrc, chr(13), '')) FROM pg_proc p WHERE p.oid = 'public.seller_away_set(timestamptz, text, boolean)'::regprocedure)
     IS DISTINCT FROM '2ee816028fd728f7f66c232e61cec506' THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14: the live seller_away_set is not the body this file redeclares';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the rule
CREATE FUNCTION public.link_is_ours(p_link text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
PARALLEL SAFE
SET search_path = public
AS $ours$
DECLARE
  v_link   text := CASE WHEN p_link ~* '^[a-z][a-z0-9+.-]*:' THEN p_link ELSE 'https://' || p_link END;
  v_scheme text;
  v_host   text;
  v_port   text;
BEGIN
  -- isOurPage of src/lib/links.ts: a scheme of the web, no user and no word, no port but the scheme's own, and exactly our host
  v_scheme := lower(substring(v_link FROM '^([A-Za-z][A-Za-z0-9+.-]*):'));
  IF v_link LIKE '%\\%' OR v_scheme NOT IN ('http', 'https') THEN
    RETURN false;
  END IF;
  v_host := substring(v_link FROM '^[A-Za-z]+:/*([^/?#]*)');
  IF v_host ~ '^:?@[^@]*$' THEN
    v_host := substring(v_host FROM '@(.*)$');
  END IF;
  v_port := substring(v_host FROM ':([0-9]*)$');
  IF v_port IS NOT NULL THEN
    IF v_port <> '' AND ltrim(v_port, '0') <> (CASE v_scheme WHEN 'https' THEN '443' ELSE '80' END) THEN
      RETURN false;
    END IF;
    v_host := regexp_replace(v_host, ':[0-9]*$', '');
  END IF;
  -- a letter or a stop written by its number is that letter, read once, as a browser reads a host
  IF v_host LIKE '%\%%' THEN
    SELECT string_agg(CASE WHEN m.part[1] ~* '^%(2e|4[1-9a-f]|5[0-9a]|6[1-9a-f]|7[0-9a])$' THEN chr(('x' || substr(m.part[1], 2))::bit(8)::integer) ELSE m.part[1] END, '' ORDER BY m.n)
      INTO v_host FROM regexp_matches(v_host, '(%[0-9A-Fa-f]{2}|.)', 'g') WITH ORDINALITY m(part, n);
  END IF;
  RETURN lower(v_host) IN ('ethio.com', 'www.ethio.com');
END
$ours$;
COMMENT ON FUNCTION public.link_is_ours(text) IS
  'cursor-stage3-x3 (contract 17, DEC-739): whether one link of a text is a page of this site, by its exact host; the twin of isOurPage in src/lib/links.ts.';
REVOKE ALL ON FUNCTION public.link_is_ours(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.link_is_ours(text) TO service_role;

CREATE FUNCTION public.text_has_foreign_link(p_text text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
PARALLEL SAFE
SET search_path = public
AS $link$
DECLARE
  -- the closed list of top-level names, written here by a script from src/lib/links.ts; scripts/conformance/link-rule.test.ts holds the two equal
  c_names constant text[] := ARRAY[
    'com', 'net', 'org', 'info', 'biz', 'edu', 'gov', 'mil', 'int', 'name', 'pro', 'mobi', 'asia', 'tel', 'travel', 'jobs', 'xyz', 'top', 'site', 'online',
    'shop', 'store', 'club', 'live', 'life', 'link', 'click', 'vip', 'win', 'bid', 'loan', 'work', 'world', 'today', 'space', 'website', 'tech', 'app', 'dev', 'page',
    'cloud', 'fun', 'icu', 'cyou', 'buzz', 'rest', 'cfd', 'sbs', 'cc', 'ws', 'tk', 'ml', 'ga', 'cf', 'gq', 'to', 'me', 'co', 'io', 'ai',
    'tv', 'fm', 'ly', 'gl', 'gd', 'sh', 'ms', 'im', 'et', 'er', 'so', 'dj', 'ke', 'ug', 'tz', 'rw', 'sd', 'ss', 'eg', 'za',
    'ng', 'gh', 'us', 'ca', 'uk', 'gb', 'ie', 'au', 'nz', 'de', 'fr', 'it', 'es', 'nl', 'be', 'ch', 'at', 'se', 'no', 'dk',
    'fi', 'pl', 'ru', 'ua', 'tr', 'il', 'ae', 'sa', 'qa', 'kw', 'bh', 'om', 'jo', 'lb', 'in', 'cn', 'jp', 'kr', 'sg', 'my',
    'br', 'mx', 'ar', 'eu'];
  -- every letter and number beyond ASCII, written here by the same script
  c_word constant text := '['
    || '\u00aa\u00b2-\u00b3\u00b5\u00b9-\u00ba\u00bc-\u00be\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u02c1\u02c6-\u02d1\u02e0-\u02e4\u02ec\u02ee'
    || '\u0370-\u0374\u0376-\u037d\u037f\u0386\u0388-\u03f5\u03f7-\u0481\u048a-\u0559\u0560-\u0588\u05d0-\u05f2\u0620-\u064a\u0660-\u0669\u066e-\u066f'
    || '\u0671-\u06d3\u06d5\u06e5-\u06e6\u06ee-\u06fc\u06ff\u0710\u0712-\u072f\u074d-\u07a5\u07b1-\u07ea\u07f4-\u07f5\u07fa\u0800-\u0815'
    || '\u081a\u0824\u0828\u0840-\u0858\u0860-\u0887\u0889-\u088f\u08a0-\u08c9\u0904-\u0939\u093d\u0950\u0958-\u0961\u0966-\u096f'
    || '\u0971-\u0980\u0985-\u09b9\u09bd\u09ce\u09dc-\u09e1\u09e6-\u09f1\u09f4-\u09f9\u09fc\u0a05-\u0a39\u0a59-\u0a6f\u0a72-\u0a74\u0a85-\u0ab9'
    || '\u0abd\u0ad0-\u0ae1\u0ae6-\u0aef\u0af9\u0b05-\u0b39\u0b3d\u0b5c-\u0b61\u0b66-\u0b6f\u0b71-\u0b77\u0b83-\u0bb9\u0bd0\u0be6-\u0bf2'
    || '\u0c05-\u0c39\u0c3d\u0c58-\u0c61\u0c66-\u0c6f\u0c78-\u0c7e\u0c80\u0c85-\u0cb9\u0cbd\u0cdc-\u0ce1\u0ce6-\u0cf2\u0d04-\u0d3a\u0d3d'
    || '\u0d4e\u0d54-\u0d56\u0d58-\u0d61\u0d66-\u0d78\u0d7a-\u0d7f\u0d85-\u0dc6\u0de6-\u0def\u0e01-\u0e30\u0e32-\u0e33\u0e40-\u0e46\u0e50-\u0e59\u0e81-\u0eb0'
    || '\u0eb2-\u0eb3\u0ebd-\u0ec6\u0ed0-\u0f00\u0f20-\u0f33\u0f40-\u0f6c\u0f88-\u0f8c\u1000-\u102a\u103f-\u1049\u1050-\u1055\u105a-\u105d\u1061\u1065-\u1066'
    || '\u106e-\u1070\u1075-\u1081\u108e\u1090-\u1099\u10a0-\u10fa\u10fc-\u135a\u1369-\u138f\u13a0-\u13fd\u1401-\u166c\u166f-\u167f\u1681-\u169a\u16a0-\u16ea'
    || '\u16ee-\u1711\u171f-\u1731\u1740-\u1751\u1760-\u1770\u1780-\u17b3\u17d7\u17dc\u17e0-\u17f9\u1810-\u1884\u1887-\u18a8\u18aa-\u191e\u1946-\u19da'
    || '\u1a00-\u1a16\u1a20-\u1a54\u1a80-\u1a99\u1aa7\u1b05-\u1b33\u1b45-\u1b4c\u1b50-\u1b59\u1b83-\u1ba0\u1bae-\u1be5\u1c00-\u1c23\u1c40-\u1c7d\u1c80-\u1cbf'
    || '\u1ce9-\u1cec\u1cee-\u1cf3\u1cf5-\u1cf6\u1cfa-\u1dbf\u1e00-\u1fbc\u1fbe\u1fc2-\u1fcc\u1fd0-\u1fdb\u1fe0-\u1fec\u1ff2-\u1ffc\u2070-\u2079\u207f-\u2089'
    || '\u2090-\u209c\u2102\u2107\u210a-\u2113\u2115\u2119-\u211d\u2124\u2126\u2128\u212a-\u212d\u212f-\u2139\u213c-\u213f'
    || '\u2145-\u2149\u214e\u2150-\u2189\u2460-\u249b\u24ea-\u24ff\u2776-\u2793\u2c00-\u2ce4\u2ceb-\u2cee\u2cf2-\u2cf3\u2cfd\u2d00-\u2d6f\u2d80-\u2dde'
    || '\u2e2f\u3005-\u3007\u3021-\u3029\u3031-\u3035\u3038-\u303c\u3041-\u3096\u309d-\u309f\u30a1-\u30fa\u30fc-\u318e\u3192-\u3195\u31a0-\u31bf\u31f0-\u31ff'
    || '\u3220-\u3229\u3248-\u324f\u3251-\u325f\u3280-\u3289\u32b1-\u32bf\u3400-\u4dbf\u4e00-\ua48c\ua4d0-\ua4fd\ua500-\ua60c\ua610-\ua66e\ua67f-\ua69d\ua6a0-\ua6ef'
    || '\ua717-\ua71f\ua722-\ua788\ua78b-\ua801\ua803-\ua805\ua807-\ua80a\ua80c-\ua822\ua830-\ua835\ua840-\ua873\ua882-\ua8b3\ua8d0-\ua8d9\ua8f2-\ua8f7\ua8fb'
    || '\ua8fd-\ua8fe\ua900-\ua925\ua930-\ua946\ua960-\ua97c\ua984-\ua9b2\ua9cf-\ua9d9\ua9e0-\ua9e4\ua9e6-\uaa28\uaa40-\uaa42\uaa44-\uaa4b\uaa50-\uaa59\uaa60-\uaa76'
    || '\uaa7a\uaa7e-\uaaaf\uaab1\uaab5-\uaab6\uaab9-\uaabd\uaac0\uaac2-\uaadd\uaae0-\uaaea\uaaf2-\uaaf4\uab01-\uab5a\uab5c-\uab69\uab70-\uabe2'
    || '\uabf0-\ud7fb\uf900-\ufb1d\ufb1f-\ufb28\ufb2a-\ufbb1\ufbd3-\ufd3d\ufd50-\ufd8f\ufd92-\ufdc7\ufdf0-\ufdfb\ufe70-\ufefc\uff10-\uff19\uff21-\uff3a\uff41-\uff5a'
    || '\uff66-\uffdc\U00010000-\U000100fa\U00010107-\U00010133\U00010140-\U00010178\U0001018a-\U0001018b\U00010280-\U000102d0\U000102e1-\U00010375\U00010380-\U0001039d\U000103a0-\U000103cf\U000103d1-\U00010563\U00010570-\U00010855\U00010858-\U00010876'
    || '\U00010879-\U0001091b\U00010920-\U00010939\U00010940-\U00010a00\U00010a10-\U00010a35\U00010a40-\U00010a48\U00010a60-\U00010a7e\U00010a80-\U00010ac7\U00010ac9-\U00010ae4\U00010aeb-\U00010aef\U00010b00-\U00010b35\U00010b40-\U00010b91\U00010ba9-\U00010d23'
    || '\U00010d30-\U00010d65\U00010d6f-\U00010d85\U00010e60-\U00010ea9\U00010eb0-\U00010ec7\U00010f00-\U00010f45\U00010f51-\U00010f54\U00010f70-\U00010f81\U00010fb0-\U00010ff6\U00011003-\U00011037\U00011052-\U0001106f\U00011071-\U00011072\U00011075'
    || '\U00011083-\U000110af\U000110d0-\U000110f9\U00011103-\U00011126\U00011136-\U0001113f\U00011144\U00011147-\U00011172\U00011176\U00011183-\U000111b2\U000111c1-\U000111c4\U000111d0-\U000111da\U000111dc\U000111e1-\U0001122b'
    || '\U0001123f-\U00011240\U00011280-\U000112a8\U000112b0-\U000112de\U000112f0-\U000112f9\U00011305-\U00011339\U0001133d\U00011350\U0001135d-\U00011361\U00011380-\U000113b7\U000113d1\U000113d3\U00011400-\U00011434'
    || '\U00011447-\U0001144a\U00011450-\U00011459\U0001145f-\U000114af\U000114c4-\U000114c5\U000114c7-\U000115ae\U000115d8-\U000115db\U00011600-\U0001162f\U00011644-\U00011659\U00011680-\U000116aa\U000116b8\U000116c0-\U0001171a\U00011730-\U0001173b'
    || '\U00011740-\U0001182b\U000118a0-\U0001192f\U0001193f\U00011941\U00011950-\U000119d0\U000119e1\U000119e3\U00011a00\U00011a0b-\U00011a32\U00011a3a\U00011a50\U00011a5c-\U00011a89'
    || '\U00011a9d\U00011ab0-\U00011af8\U00011bc0-\U00011be0\U00011bf0-\U00011c2e\U00011c40\U00011c50-\U00011c6c\U00011c72-\U00011c8f\U00011d00-\U00011d30\U00011d46\U00011d50-\U00011d89\U00011d98-\U00011ef2\U00011f02'
    || '\U00011f04-\U00011f33\U00011f50-\U00011f59\U00011fb0-\U00011fd4\U00012000-\U0001246e\U00012480-\U00012ff0\U00013000-\U0001342f\U00013441-\U00013446\U00013460-\U0001611d\U00016130-\U00016a69\U00016a70-\U00016aed\U00016b00-\U00016b2f\U00016b40-\U00016b43'
    || '\U00016b50-\U00016d6c\U00016d70-\U00016e96\U00016ea0-\U00016f4a\U00016f50\U00016f93-\U00016fe1\U00016fe3\U00016ff2-\U0001bc99\U0001ccf0-\U0001ccf9\U0001d2c0-\U0001d2f3\U0001d360-\U0001d6c0\U0001d6c2-\U0001d6da\U0001d6dc-\U0001d6fa'
    || '\U0001d6fc-\U0001d714\U0001d716-\U0001d734\U0001d736-\U0001d74e\U0001d750-\U0001d76e\U0001d770-\U0001d788\U0001d78a-\U0001d7a8\U0001d7aa-\U0001d7c2\U0001d7c4-\U0001d7ff\U0001df00-\U0001df2a\U0001e030-\U0001e06d\U0001e100-\U0001e12c\U0001e137-\U0001e14e'
    || '\U0001e290-\U0001e2ad\U0001e2c0-\U0001e2eb\U0001e2f0-\U0001e2f9\U0001e4d0-\U0001e4eb\U0001e4f0-\U0001e5ed\U0001e5f0-\U0001e5fa\U0001e6c0-\U0001e6e2\U0001e6e4-\U0001e6e5\U0001e6e7-\U0001e6ed\U0001e6f0-\U0001e6f4\U0001e6fe-\U0001e8cf\U0001e900-\U0001e943'
    || '\U0001e94b-\U0001e959\U0001ec71-\U0001ecab\U0001ecad-\U0001ecaf\U0001ecb1-\U0001ed2d\U0001ed2f-\U0001eebb\U0001f100-\U0001f10c\U0001fbf0-\U0001fbf9\U00020000-\U00033479'
    || ']';
  -- in a pattern below, U+E000 stands for one such letter or number
  c_end constant text := '[^ \t\n\v\f\r<>"''`]';
  v_rest text;
  v_kind text;
  v_hit  text[];
BEGIN
  IF p_text IS NULL THEN
    RETURN false;
  END IF;
  -- the disguises undone: compatibility forms, marks no eye sees, a stop or a colon in brackets, hxxp
  v_rest := regexp_replace(normalize(p_text, NFKC), '[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufeff\uffa0]', '', 'g');
  v_rest := translate(v_rest, chr(57344) || chr(5760) || chr(8232) || chr(8233) || chr(12290), chr(57345) || '   .');
  v_rest := regexp_replace(v_rest, '[[({][ \t\n\v\f\r]*(?:\.|dot)[ \t\n\v\f\r]*[\])}]', '.', 'gi');
  v_rest := regexp_replace(v_rest, '[[({][ \t\n\v\f\r]*:[ \t\n\v\f\r]*[\])}]', ':', 'g');
  -- no stop and no colon: no link, and the longer work is not done
  IF v_rest !~ '[.:]' THEN
    RETURN false;
  END IF;
  v_rest := regexp_replace(v_rest, '(?<![A-Za-z0-9_])hxxp(s?)(?![A-Za-z0-9_])', 'http\1', 'gi');
  v_rest := regexp_replace(v_rest, c_word, chr(57344), 'g');
  -- a scheme's address, a payload's address, a www. address; each kind is blanked before the next is looked for
  FOREACH v_kind IN ARRAY ARRAY[
    '(^|[^A-Za-z0-9\ue000])([a-z][a-z0-9+.-]{1,31}://' || c_end || '+)',
    '(^|[^A-Za-z0-9\ue000])((?:javascript|vbscript|data|file|blob):' || c_end || '+)',
    '(^|[^A-Za-z0-9\ue000@_%-])(www[0-9]{0,3}\.[A-Za-z0-9\ue000]' || c_end || '*)']
  LOOP
    FOR v_hit IN SELECT regexp_matches(v_rest, v_kind, 'gi') LOOP
      IF NOT public.link_is_ours(v_hit[2]) THEN
        RETURN true;
      END IF;
    END LOOP;
    v_rest := regexp_replace(v_rest, v_kind, '\1 ', 'gi');
  END LOOP;
  -- a bare name on the list, or a bare IPv4 address
  FOR v_hit IN
    SELECT regexp_matches(v_rest, '(^|[^A-Za-z0-9\ue000@_%-])((?:[A-Za-z0-9\ue000_](?:[A-Za-z0-9\ue000_-]*[A-Za-z0-9\ue000_])?\.)+[A-Za-z0-9\ue000](?:[A-Za-z0-9\ue000-]*[A-Za-z0-9\ue000])?)(?![A-Za-z0-9\ue000@_-])((?::[0-9]{1,5})?(?:[/?#]' || c_end || '*)?)', 'g')
  LOOP
    IF (lower(substring(v_hit[2] FROM '[^.]*$')) = ANY (c_names)
        OR (v_hit[2] ~ '^[0-9]{1,3}(\.[0-9]{1,3}){3}$' AND 255 >= ALL (string_to_array(v_hit[2], '.')::integer[])))
       AND NOT public.link_is_ours(v_hit[2] || coalesce(v_hit[3], '')) THEN
      RETURN true;
    END IF;
  END LOOP;
  RETURN false;
END
$link$;
COMMENT ON FUNCTION public.text_has_foreign_link(text) IS
  'cursor-stage3-x3 (contract 17, DEC-739): whether a person''s words hold a link off this site: the same yes or no as foreignLinks of src/lib/links.ts. No model and no server ever opens one.';
REVOKE ALL ON FUNCTION public.text_has_foreign_link(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.text_has_foreign_link(text) TO service_role;


-- ------------------------------------------------------------ 2. the doors a browser calls itself refuse it before they write
CREATE OR REPLACE FUNCTION public.case_open(p_kind text, p_subject text, p_text text, p_client uuid, p_facts jsonb DEFAULT NULL,
                                 p_topic text DEFAULT NULL, p_question text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $open$
DECLARE
  v_ctx     public.door_ctx;
  v_subject text := public.case_text(p_subject, 120, false);
  v_text    text := public.case_text(p_text, 4000, true);
  v_place   text;
  v_bad     text := public.help_letter_bad(p_topic, p_question);
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'case_open');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_kind IS NULL OR NOT EXISTS (SELECT 1 FROM public.staff_case_kinds k WHERE k.kind = p_kind AND k.member_opens) THEN
    PERFORM public.door_refuse('badValue', 'kind');
  END IF;
  IF v_subject IS NULL THEN PERFORM public.door_refuse('badValue', 'subject'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF public.text_has_foreign_link(v_subject || chr(10) || v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  -- cursor-stage3-x3 (contract 15): the topic and the answer it is written from, as the Help page shows them
  IF v_bad IS NOT NULL THEN PERFORM public.door_refuse('badValue', v_bad); END IF;
  -- a place request carries the country and the place's name as typed, and nothing else; no other kind carries facts
  IF p_kind = 'place' THEN
    v_place := CASE WHEN jsonb_typeof(p_facts -> 'place') = 'string' THEN public.case_text(p_facts ->> 'place', 120, false) END;
    IF p_facts IS NULL OR jsonb_typeof(p_facts) <> 'object' OR (p_facts - 'country' - 'place') <> '{}'::jsonb OR v_place IS NULL
       OR NOT EXISTS (SELECT 1 FROM public.countries k WHERE k.code = p_facts ->> 'country') THEN
      PERFORM public.door_refuse('badValue', 'facts');
    END IF;
    IF public.text_has_foreign_link(v_place) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  ELSIF p_facts IS NOT NULL THEN
    PERFORM public.door_refuse('badValue', 'facts');
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', public.case_start(
    p_kind, v_ctx.uid, v_subject, v_text, p_client,
    CASE WHEN p_kind = 'place' THEN jsonb_build_object('country', p_facts ->> 'country', 'place', v_place) END, NULL,
    public.help_letter_topic(p_topic, p_question), p_question));
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_open', 'case_open', SQLERRM);
END
$open$;
CREATE OR REPLACE FUNCTION public.case_reply(p_case uuid, p_text text, p_client uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $reply$
DECLARE
  v_ctx  public.door_ctx;
  v_case public.staff_cases%ROWTYPE;
  v_text text := public.case_text(p_text, 4000, true);
  v_new  uuid;
  v_out  jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'case_reply');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF v_text IS NULL THEN PERFORM public.door_refuse('badValue', 'text'); END IF;
  IF public.text_has_foreign_link(v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  IF p_client IS NULL THEN PERFORM public.door_refuse('badValue', 'client'); END IF;
  SELECT c.* INTO v_case FROM public.staff_cases c JOIN public.staff_desks d ON d.desk = c.desk AND d.has_letters
   WHERE c.id = p_case AND c.person_id = v_ctx.uid FOR UPDATE OF c;
  IF NOT FOUND THEN PERFORM public.door_refuse('caseNotFound'); END IF;
  -- cursor-stage3-x3 (contract 16): a letter to a closed request opens a new one of the same kind, subject and topic; a retry of a letter that
  -- stands in the closed one answers it
  IF v_case.state = 'closed'
     AND NOT EXISTS (SELECT 1 FROM public.staff_case_letters l WHERE l.case_id = v_case.id AND l.client_id = p_client) THEN
    v_new := public.case_start(v_case.kind, v_ctx.uid, v_case.subject, v_text, p_client, v_case.facts, v_case.language, v_case.topic, v_case.question);
    RETURN jsonb_build_object('ok', true, 'case', v_new, 'seq', 1, 'opened', true);
  END IF;
  v_out := public.case_letter_write(v_case.id, 'person', v_ctx.uid, false, v_text, p_client);
  IF NOT (v_out ->> 'again')::boolean THEN
    IF v_case.state IN ('waiting', 'answered') THEN
      PERFORM public.case_move(v_case.id, CASE WHEN v_case.owner_id IS NULL THEN 'new' ELSE 'assigned' END, v_case.owner_id, 'case.reply');
    ELSE
      PERFORM public.log_audit('case.letter', 'staff_cases', v_case.id::text, jsonb_build_object('seq', (v_out ->> 'seq')::bigint));
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case.id, 'seq', (v_out ->> 'seq')::bigint, 'opened', false);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('case_reply', 'case_reply', SQLERRM);
END
$reply$;
CREATE OR REPLACE FUNCTION public.listing_question_ask(p_listing text, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_ad      public.listings%ROWTYPE;
  v_country character(2);
  v_id      uuid;
  v_listing uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_listing IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  -- cursor-stage3-x2 (INC-1714): the ad by its public id, as listing_messaging takes it; an id of no ad is an ad that is not there
  IF p_listing ~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    SELECT l.id INTO v_listing FROM public.listings l WHERE l.public_id = p_listing;
  END IF;
  IF v_listing IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  -- the one gate of person-to-person text, first: the messages pause, the account, the acceptance, the ladder, a block with the seller
  v_gate := public.message_gate(v_ctx.uid, v_listing, NULL);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, v_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  IF public.text_has_foreign_link(v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  -- held against a delete until the question and its job are written
  SELECT l.* INTO v_ad FROM public.listings l WHERE l.id = v_listing FOR KEY SHARE;
  IF NOT FOUND OR v_ad.status NOT IN ('active', 'reduced') THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_ad.seller_id IN (SELECT public.acts_for(v_ctx.uid)) THEN PERFORM public.door_refuse('ownListing'); END IF;
  v_country := public.listing_place_country(v_ad.id);
  IF v_country IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  INSERT INTO public.listing_questions (listing_id, asker_id, body, country_code)
  VALUES (v_ad.id, v_ctx.uid, v_text, v_country)
  RETURNING id INTO v_id;
  PERFORM public.screening_enqueue('question', v_id);
  RETURN jsonb_build_object('ok', true, 'question', v_id, 'state', 'pending');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_ask', 'message_send', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.listing_question_answer(p_question uuid, p_text text, p_public boolean)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx     public.door_ctx;
  v_gate    text;
  v_text    text;
  v_listing uuid;
  v_asker   uuid;
  v_conv    uuid;
  v_seller  uuid;
  v_pub     text;
  v_res     jsonb;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_send');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_question IS NULL OR p_public IS NULL THEN PERFORM public.door_refuse('badValue'); END IF;
  SELECT q.listing_id, q.asker_id INTO v_listing, v_asker FROM public.listing_questions q WHERE q.id = p_question;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'question'); END IF;
  -- cursor-stage3-x2 (contract 9): whose ad it is comes before what stands between its people: a stranger learns neither
  SELECT l.seller_id INTO v_seller FROM public.listings l WHERE l.id = v_listing;
  IF (v_seller IN (SELECT public.acts_for(v_ctx.uid))) IS NOT TRUE THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- the one gate of person-to-person text, first, as for the question: the seller to the asker (a block either way round refuses), in
  -- the ad's conversation with the asker when one exists
  SELECT c.id INTO v_conv FROM public.conversations c WHERE c.listing_id = v_listing AND c.buyer_id = v_asker
     AND c.seller_id IN (SELECT public.acts_for(v_ctx.uid));
  v_gate := public.message_gate(v_ctx.uid, v_listing, v_conv, v_asker);
  IF v_gate IS NOT NULL THEN PERFORM public.message_gate_refuse(v_gate); END IF;
  -- the write-door guard (DEC-215) reads the check in the door's own body; the gate has asked it already
  IF public.legal_acceptance_pending(v_ctx.uid, v_listing) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  IF public.text_has_foreign_link(v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  -- the ad's row before the question's (the ad, then what hangs on it)
  SELECT l.seller_id, l.public_id INTO v_seller, v_pub FROM public.listings l WHERE l.id = v_listing FOR KEY SHARE;
  -- cursor-stage3-x2 (contract 9): the seller, or a member who answers for the seller's shop, asked again with the shop held
  PERFORM 1 FROM public.shops s WHERE s.owner_id = v_seller FOR SHARE;
  IF (v_seller IN (SELECT public.acts_for(v_ctx.uid))) IS NOT TRUE THEN PERFORM public.door_refuse('notYourListing'); END IF;
  IF p_public THEN
    -- a public answer: a question that passed, not answered yet or its public answer hidden (and no appeal of that open); the answer
    -- waits for the judge, and a pass publishes the pair
    UPDATE public.listing_questions q
       SET answer = v_text, answer_state = 'pending', answer_public = true, answered_at = now(),
           answer_hidden_code = NULL, answer_judged_at = NULL, published_at = NULL,
           answered_by = v_ctx.uid, shop_id = public.seller_shop(v_seller)
     WHERE q.id = p_question AND q.state = 'passed'
       AND (q.answered_at IS NULL OR (q.answer_public AND q.answer_state = 'hidden'
            -- cursor-stage3-x2 (contract 9): a hidden answer is its writer's to write again, and another's once its writer answers no more
            AND (q.answered_by IS NULL OR q.answered_by = v_ctx.uid OR NOT EXISTS (SELECT 1 FROM public.acts_for(q.answered_by) a(id) WHERE a.id = v_seller))))
       AND NOT EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = 'question' AND a.item_id = q.id AND a.state = 'open');
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    PERFORM public.screening_enqueue('question', p_question);
    RETURN jsonb_build_object('ok', true, 'question', p_question, 'state', 'pending');
  END IF;
  -- ruling 1 (DEC-707): a private answer is a message to the asker in the ad's conversation with them (opened if none exists), judged
  -- as a message; the question keeps no text of it, only that it was answered privately, and gets no job
  UPDATE public.listing_questions q SET answer_public = false, answered_at = now(), answered_by = v_ctx.uid, shop_id = public.seller_shop(v_seller)
   WHERE q.id = p_question AND q.state = 'passed' AND q.answered_at IS NULL;
  IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  v_res := public.message_store(v_ctx.uid, v_pub, NULL, md5(p_question::text || ':answer')::uuid, v_text, 'person', p_question);
  IF (v_res ->> 'ok')::boolean IS NOT TRUE THEN
    IF v_res ->> 'code' = 'rateLimited' THEN
      PERFORM public.door_refuse('rateLimited', v_res ->> 'resets_at');
    END IF;
    PERFORM public.message_gate_refuse(concat_ws(':', v_res ->> 'code', v_res ->> 'resets_at'));
  END IF;
  RETURN jsonb_build_object('ok', true, 'question', p_question, 'conversation', v_res -> 'conversation', 'message', v_res -> 'message',
                            'state', v_res ->> 'state');
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('listing_question_answer', 'message_send', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.conversation_report(p_conversation uuid, p_seq bigint, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_conv public.conversations%ROWTYPE;
  v_msg  public.messages%ROWTYPE;
  v_case uuid;
  v_job  uuid;
  v_note text;
  v_stop text;
  v_read boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'message_report');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF p_conversation IS NULL OR p_seq IS NULL OR p_seq < 1
     OR p_reason IS NULL OR p_reason NOT IN ('scam', 'harassment', 'spam', 'minor', 'other') THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  -- cursor-stage3-x1b (DEC-715): the reporter's words go with other alone, 1 to 280 characters of plain text (no control character but
  -- a line's end); staff read them, no judge does
  IF p_note IS NOT NULL THEN
    v_note := regexp_replace(p_note, '^[[:space:]]+|[[:space:]]+$', '', 'g');
    IF p_reason <> 'other' OR char_length(v_note) NOT BETWEEN 1 AND 280
       OR translate(v_note, chr(10) || chr(13), '') ~ '[[:cntrl:]]' THEN
      PERFORM public.door_refuse('badValue', 'note');
    END IF;
    IF public.text_has_foreign_link(v_note) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  END IF;
  SELECT c.* INTO v_conv
    FROM public.conversations c
    JOIN public.conversation_parties p ON p.conversation_id = c.id AND p.user_id = v_ctx.uid
   WHERE c.id = p_conversation;
  -- cursor-stage3-x2 (contract 9): a row of marks opens nothing by itself: the caller is on a side of it now
  IF NOT FOUND OR public.conversation_side(p_conversation, v_ctx.uid) IS NULL THEN PERFORM public.door_refuse('conversationNotFound'); END IF;
  -- the other person's own words, delivered: a person's message, never the caller's, an automatic one or one the judge hid
  SELECT m.* INTO v_msg
    FROM public.messages m
   WHERE m.conversation_id = v_conv.id AND m.seq = p_seq AND m.author_kind = 'person' AND m.state = 'delivered'
     -- the other side's message, never the caller's own or their shop's
     AND m.sender_id IS NOT NULL AND (m.sender_id = v_conv.buyer_id) <> (v_ctx.uid = v_conv.buyer_id);
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'seq'); END IF;
  -- cursor-stage3-x2 (contract 11): the limits of a reporter whose reports about a child kept proving unfounded
  v_stop := public.reporter_limit(v_ctx.uid, v_conv.country_code);
  IF v_stop = 'reportingPaused' THEN PERFORM public.door_refuse('reportingPaused'); END IF;
  IF v_stop = 'reasonUnavailable' AND p_reason = 'minor' THEN PERFORM public.door_refuse('reasonUnavailable'); END IF;
  -- a message a person of the staff has already delivered is no judge's to take back: its report goes to a person at once (DEC-601)
  v_read := coalesce((SELECT v.pass = 'person' FROM public.screening_verdicts v WHERE v.item_kind = 'message' AND v.item_id = v_msg.id AND v.decision IS NOT NULL
                       ORDER BY v.created_at DESC, v.id DESC LIMIT 1), false);
  -- the ad's row first, as the store holds it, before the case and the job (the lock order: an ad, then the rows that hang on it)
  PERFORM 1 FROM public.listings l WHERE l.id = v_conv.listing_id FOR KEY SHARE;
  PERFORM 1 FROM public.conversations c WHERE c.id = v_conv.id FOR KEY SHARE;
  INSERT INTO public.staff_cases (kind, person_id, reporter_id, conversation_id, message_id, reason, note, state, home_country_code)
  VALUES ('report', v_msg.sender_id, v_ctx.uid, v_conv.id, v_msg.id, p_reason, v_note,
          -- cursor-stage3-x2 (DEC-725): every report is read first; one about a child by its own check, which leaves it to a person when in doubt
          CASE WHEN v_read AND p_reason <> 'minor' THEN 'open' ELSE 'review' END, v_conv.country_code)
  ON CONFLICT (reporter_id, message_id) WHERE kind = 'report' DO NOTHING
  RETURNING id INTO v_case;
  IF v_case IS NULL THEN PERFORM public.door_refuse('nothingChanged'); END IF;
  -- the second judge re-reads the message through the pipeline (file 5 lets a reported, delivered message be claimed)
  IF p_reason = 'minor' THEN
    PERFORM public.minor_case_open('report', 'message', v_msg.id, v_case);
  ELSIF NOT v_read THEN
    v_job := public.screening_enqueue('message', v_msg.id);
  END IF;
  RETURN jsonb_build_object('ok', true, 'case', v_case);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('conversation_report', 'message_report', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.report_listing(p_public_id text, p_reason text, p_note text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid    uuid := auth.uid();
  v_id     uuid;
  v_seller uuid;
  v_note   text;
  v_home   character(2);
BEGIN
  PERFORM public.door_context('owner', NULL, NULL, 'report');
  IF p_public_id IS NULL OR p_public_id !~ '^[23456789abcdefghjkmnpqrstuvwxyz]{10}$' THEN
    PERFORM public.door_refuse('listingNotAvailable');
  END IF;
  IF p_reason IS NULL OR p_reason NOT IN ('spam', 'scam', 'prohibited', 'wrongCategory', 'duplicate', 'alreadySold', 'under18', 'copyright', 'other') THEN
    PERFORM public.door_refuse('badReason');
  END IF;
  v_note := nullif(btrim(coalesce(p_note, '')), '');
  IF v_note IS NOT NULL AND char_length(v_note) > 500 THEN
    PERFORM public.door_refuse('noteTooLong');
  END IF;
  IF public.text_has_foreign_link(v_note) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  -- The public predicate (listings_public_read): a live ad, or a sold one within its 30 days.
  -- INC-786: held against a DELETE until the report is written; an ad gone first is not there.
  SELECT l.id, l.seller_id INTO v_id, v_seller FROM public.listings l
   WHERE l.public_id = p_public_id
     AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))
     FOR KEY SHARE;
  IF v_id IS NULL THEN PERFORM public.door_refuse('listingNotAvailable'); END IF;
  IF v_seller = v_uid THEN PERFORM public.door_refuse('ownListing'); END IF;
  IF EXISTS (SELECT 1 FROM public.listing_reports r
              WHERE r.listing_id = v_id AND r.reporter_id = v_uid AND r.status = 'open') THEN
    PERFORM public.door_refuse('alreadyReported');
  END IF;
  SELECT d.home_country_code INTO v_home FROM public.user_directory d WHERE d.user_id = v_uid;
  INSERT INTO public.listing_reports (listing_id, reporter_id, home_country_code, reason, note)
  VALUES (v_id, v_uid, v_home, p_reason, v_note);
  RETURN jsonb_build_object('ok', true);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('report_listing', 'report', SQLERRM);
END $$;
CREATE OR REPLACE FUNCTION public.appeal_listing(p_listing uuid, p_sentence text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ctx      public.door_ctx;
  v_uid      uuid;
  v_seller   uuid;
  v_country  character(2);
  v_chk      jsonb;
  v_sentence text;
  v_appeal   uuid;
BEGIN
  -- Stage 2 (A4), Part C: the seller's first appeal of the ad's present refusal. It writes that row and, by the one enqueue, the one job that
  -- reads it (B3: the second AI's work item), in this transaction and under the ad's lock.
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  v_uid := v_ctx.uid;
  SELECT l.seller_id, l.home_country_code INTO v_seller, v_country FROM public.listings l WHERE l.id = p_listing;
  IF v_seller IS NULL OR v_seller <> v_uid THEN PERFORM public.door_refuse('notYourListing'); END IF;
  -- the ad's row is locked, after the ownership check (a stranger never locks it) and before the check that reads the appeals: two sends at once
  -- answer one success and one alreadyAppealed
  PERFORM 1 FROM public.listings l WHERE l.id = p_listing FOR UPDATE;
  v_chk := public.screening_appeal_check(p_listing);
  IF (v_chk ->> 'refusal') IS NOT NULL THEN PERFORM public.door_refuse(v_chk ->> 'refusal'); END IF;
  -- the sentence is a person's words, stored as data: tabs and line breaks become one space, other control characters go, spaces collapse
  v_sentence := btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p_sentence, ''), '[\t\r\n\v\f]+', ' ', 'g'), '[[:cntrl:]]', '', 'g'), ' {2,}', ' ', 'g'));
  IF v_sentence = '' OR char_length(v_sentence) > 500 THEN PERFORM public.door_refuse('badValue', 'sentence'); END IF;
  IF public.text_has_foreign_link(v_sentence) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
  VALUES ('listing', p_listing, p_listing, (v_chk ->> 'verdict_id')::uuid, v_uid, v_country, v_sentence, 1)
  RETURNING id INTO v_appeal;
  PERFORM public.screening_enqueue('listing', p_listing, v_appeal);
  RETURN jsonb_build_object('ok', true, 'level', 1);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('appeal_listing', 'appeal', SQLERRM);
END $function$;
CREATE OR REPLACE FUNCTION public.appeal_strike(p_strike uuid, p_sentence text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx      public.door_ctx;
  v_s        public.standing_strikes%ROWTYPE;
  v_hidden   boolean;
  v_country  character(2);
  v_fp       text;
  v_v        public.screening_verdicts%ROWTYPE;
  v_sentence text;
  v_appeal   uuid;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  -- the caller's own strike, given by a message or a question; an ad's strike is appealed through appeal_listing
  SELECT s.* INTO v_s FROM public.standing_strikes s WHERE s.id = p_strike AND s.person_id = v_ctx.uid;
  IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'strike'); END IF;
  IF v_s.item_kind NOT IN ('message', 'question') THEN PERFORM public.door_refuse('badValue', 'kind'); END IF;
  -- no appeal of a severe code (DEC-447)
  IF v_s.severe OR EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code = v_s.code AND p.kind = 'severe') THEN
    PERFORM public.door_refuse('severeNoAppeal');
  END IF;
  -- the strike stands, and the part it was given for is still hidden: the message, or the caller's part of the question
  IF v_s.item_kind = 'message' THEN
    SELECT m.state = 'hidden', m.country_code INTO v_hidden, v_country FROM public.messages m
      JOIN public.conversation_parties p ON p.conversation_id = m.conversation_id AND p.user_id = v_ctx.uid
     WHERE m.id = v_s.item_id;
  ELSE
    SELECT CASE WHEN q.asker_id = v_ctx.uid THEN q.state = 'hidden' ELSE q.answer_state = 'hidden' END, q.country_code
      INTO v_hidden, v_country FROM public.listing_questions q WHERE q.id = v_s.item_id;
  END IF;
  IF v_s.overturned_at IS NOT NULL OR v_hidden IS NOT TRUE THEN PERFORM public.door_refuse('notRefused'); END IF;
  -- the verdict that hid it: the newest decided one on the item's content as it stands
  v_fp := public.screening_fingerprint(v_s.item_kind, v_s.item_id);
  SELECT v.* INTO v_v FROM public.screening_verdicts v
   WHERE v.item_kind = v_s.item_kind AND v.item_id = v_s.item_id AND v.fingerprint = v_fp AND v.decision IS NOT NULL
   ORDER BY v.created_at DESC, v.id DESC LIMIT 1;
  IF NOT FOUND THEN PERFORM public.door_refuse('notRefused'); END IF;
  IF v_v.pass = 'person' THEN PERFORM public.door_refuse('personDecided'); END IF;
  IF now() > v_v.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_country)::integer) THEN
    PERFORM public.door_refuse('appealWindowClosed');
  END IF;
  -- one appeal per strike
  IF EXISTS (SELECT 1 FROM public.screening_appeals a WHERE a.item_kind = v_s.item_kind AND a.item_id = v_s.item_id) THEN
    PERFORM public.door_refuse('alreadyAppealed');
  END IF;
  -- the sentence as appeal_listing cleans and bounds it
  v_sentence := btrim(regexp_replace(regexp_replace(regexp_replace(coalesce(p_sentence, ''), '[\t\r\n\v\f]+', ' ', 'g'), '[[:cntrl:]]', '', 'g'), ' {2,}', ' ', 'g'));
  IF v_sentence = '' OR char_length(v_sentence) > 500 THEN PERFORM public.door_refuse('badValue', 'sentence'); END IF;
  IF public.text_has_foreign_link(v_sentence) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  BEGIN
    INSERT INTO public.screening_appeals (item_kind, item_id, listing_id, verdict_id, appellant_id, home_country_code, sentence, level)
    VALUES (v_s.item_kind, v_s.item_id, NULL, v_v.id, v_ctx.uid, v_country, v_sentence, 1)
    RETURNING id INTO v_appeal;
  EXCEPTION WHEN unique_violation THEN
    -- a second appeal of the same verdict in the same moment
    PERFORM public.door_refuse('alreadyAppealed');
  END;
  PERFORM public.screening_enqueue(v_s.item_kind, v_s.item_id, v_appeal);
  RETURN jsonb_build_object('ok', true, 'level', 1);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('appeal_strike', 'appeal', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.minor_appeal_open(p_statement text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $door$
DECLARE
  v_ctx   public.door_ctx;
  v_pause public.minor_pauses%ROWTYPE;
  v_text  text := public.case_text(p_statement, 500, true);
  v_again boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'appeal');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  IF v_text IS NULL OR char_length(v_text) < 10 THEN PERFORM public.door_refuse('badValue', 'statement'); END IF;
  IF public.text_has_foreign_link(v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  PERFORM 1 FROM public.profiles p WHERE p.user_id = v_ctx.uid FOR UPDATE;
  SELECT * INTO v_pause FROM public.minor_pauses p WHERE p.person_id = v_ctx.uid AND p.ended_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN PERFORM public.door_refuse('notRefused'); END IF;
  IF EXISTS (SELECT 1 FROM public.minor_appeals a WHERE a.pause_id = v_pause.id) THEN PERFORM public.door_refuse('alreadyAppealed'); END IF;
  IF now() > v_pause.created_at + make_interval(days => public.screening_dial('appeal.window_days', v_pause.home_country_code)::integer) THEN
    PERFORM public.door_refuse('appealWindowClosed');
  END IF;
  -- paused again after the AI released them once: a person reads this one
  v_again := EXISTS (SELECT 1 FROM public.minor_pauses p WHERE p.person_id = v_ctx.uid AND p.id <> v_pause.id AND p.ended_by_ai);
  INSERT INTO public.minor_appeals (pause_id, level, statement, state, decided_at)
  VALUES (v_pause.id, 1, v_text, CASE WHEN v_again THEN 'left' ELSE 'open' END, CASE WHEN v_again THEN now() END);
  IF v_again THEN
    PERFORM public.minor_appeal_to_person(v_pause.id);
  END IF;
  RETURN jsonb_build_object('ok', true, 'appeal', CASE WHEN v_again THEN 'person' ELSE 'reading' END);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('minor_appeal_open', 'appeal', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.saved_reply_set(p_reply uuid, p_text text)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_text text;
  v_row  public.saved_replies%ROWTYPE;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit() THEN PERFORM public.door_refuse('badValue'); END IF;
  IF public.text_has_foreign_link(v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  IF p_reply IS NULL THEN
    PERFORM 1 FROM public.profiles p WHERE p.user_id = v_ctx.uid FOR KEY SHARE;
    IF (SELECT count(*) FROM public.saved_replies r WHERE r.user_id = v_ctx.uid) >= public.screening_dial('saved_replies_max', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid)) THEN
      PERFORM public.door_refuse('savedReplyLimit');
    END IF;
    INSERT INTO public.saved_replies (user_id, body, home_country_code)
    VALUES (v_ctx.uid, v_text, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
    RETURNING * INTO v_row;
  ELSE
    UPDATE public.saved_replies r SET body = v_text
     WHERE r.id = p_reply AND r.user_id = v_ctx.uid
    RETURNING * INTO v_row;
    IF NOT FOUND THEN PERFORM public.door_refuse('badValue', 'reply'); END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'reply', v_row.id);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('saved_reply_set', 'seller_tools', SQLERRM);
END
$door$;
CREATE OR REPLACE FUNCTION public.seller_away_set(p_until timestamptz, p_text text, p_hide boolean DEFAULT true)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path TO 'public'
AS $door$
DECLARE
  v_ctx  public.door_ctx;
  v_text text;
  v_row  public.seller_tools%ROWTYPE;
  v_hid  boolean;
BEGIN
  v_ctx := public.door_context('owner', NULL, NULL, 'seller_tools');
  IF v_ctx.uid IS NULL THEN PERFORM public.door_refuse('notSignedIn'); END IF;
  -- the Away text reaches buyers: a person who owes an acceptance sets none until it is given
  IF public.legal_acceptance_pending(v_ctx.uid, NULL) THEN PERFORM public.door_refuse('acceptanceRequired'); END IF;
  -- cursor-stage3-x1b (DEC-713): whether the ads are hidden now, the row held to the end of the call: only a change of it moves ads
  SELECT t.away_hides INTO v_hid FROM public.seller_tools t WHERE t.user_id = v_ctx.uid FOR UPDATE;
  v_hid := coalesce(v_hid, false);
  IF p_until IS NULL THEN
    -- Away off; the text stays for next time, and hidden ads come back
    UPDATE public.seller_tools SET away_until = NULL, away_hides = false WHERE user_id = v_ctx.uid AND away_until IS NOT NULL;
    IF NOT FOUND THEN PERFORM public.door_refuse('nothingChanged'); END IF;
    IF v_hid THEN
      PERFORM public.feed_reindex_enqueue_listings(ARRAY(
        SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN ('active', 'sold')));
    END IF;
    RETURN jsonb_build_object('ok', true, 'away', false);
  END IF;
  v_text := regexp_replace(coalesce(p_text, ''), '^[[:space:]]+|[[:space:]]+$', '', 'g');
  IF char_length(v_text) < 1 OR char_length(v_text) > public.message_body_limit()
     OR p_hide IS NULL OR p_until <= now() OR p_until > now() + make_interval(days => public.screening_dial('away_max_days', (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))::integer) THEN
    PERFORM public.door_refuse('badValue');
  END IF;
  IF public.text_has_foreign_link(v_text) THEN PERFORM public.door_refuse('linkNotAllowed'); END IF;
  -- not judged here (ruling 1): each Away reply the store writes from this text waits for the judge as any message
  INSERT INTO public.seller_tools (user_id, away_until, away_text, away_hides, home_country_code)
  VALUES (v_ctx.uid, p_until, v_text, p_hide, (SELECT d.home_country_code FROM public.user_directory d WHERE d.user_id = v_ctx.uid))
  ON CONFLICT (user_id) DO UPDATE
     SET away_until = EXCLUDED.away_until, away_text = EXCLUDED.away_text, away_hides = EXCLUDED.away_hides
  RETURNING * INTO v_row;
  -- the seller's shown ads leave the index, or come back to it, with its next minute's drain
  IF v_row.away_hides IS DISTINCT FROM v_hid THEN
    PERFORM public.feed_reindex_enqueue_listings(ARRAY(
      SELECT l.id FROM public.listings l WHERE l.seller_id = v_ctx.uid AND l.status IN ('active', 'sold')));
  END IF;
  RETURN jsonb_build_object('ok', true, 'away', true, 'until', v_row.away_until, 'hide', v_row.away_hides);
EXCEPTION WHEN SQLSTATE 'P0D01' THEN
  RETURN public.door_refused('seller_away_set', 'seller_tools', SQLERRM);
END
$door$;

-- The redeclared functions keep the grants they have, restated here.
REVOKE ALL ON FUNCTION public.case_open(text, text, text, uuid, jsonb, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_open(text, text, text, uuid, jsonb, text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.case_reply(uuid, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.case_reply(uuid, text, uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_question_ask(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_ask(text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.listing_question_answer(uuid, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.listing_question_answer(uuid, text, boolean) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.conversation_report(uuid, bigint, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conversation_report(uuid, bigint, text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.report_listing(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_listing(text, text, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.appeal_listing(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_listing(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.appeal_strike(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.appeal_strike(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.minor_appeal_open(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.minor_appeal_open(text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.saved_reply_set(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saved_reply_set(uuid, text) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.seller_away_set(timestamptz, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.seller_away_set(timestamptz, text, boolean) TO authenticated, service_role;

-- >>> BEGIN PROOF cursor-stage3-x3-file-14
-- (a) the shared samples of scripts/conformance/link-samples.ts, each with the answer the TypeScript rule gives it; (b) every door refuses a link and
-- writes nothing, and takes a page of ours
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
  -- one of each kind: a scheme, www., a bare name, a disguise, a bare address
  v_kinds  text[] := ARRAY['e2e words with https://example.org/a', 'e2e words with www.example.org', 'e2e words with deals.xyz', 'e2e words with deals[.]xyz', 'e2e words with 192.0.2.7'];
  v_good   text := 'e2e words with ethio.com/post in them';
  v_one    uuid;
  v_two    uuid;
  v_conv   uuid;
BEGIN
  -- (a)
  SELECT string_agg(s.n::text, ',' ORDER BY s.n) INTO v_got FROM (VALUES
    (1, E'see https://shop.example/offer?id=1', true),
    (2, E'ftp://files.example/a', true),
    (3, E'open custom-app://pay/now', true),
    (4, E'javascript:alert(1)', true),
    (5, E'a data:text/html,hello b', true),
    (6, E'www.shop-deals.zz', true),
    (7, E'www2.deals.zz', true),
    (8, E'pay at deals.xyz now', true),
    (9, E'deals.xyz', true),
    (10, E'Deals.COM/offer#top', true),
    (11, E'sub.deals.co:8080/x', true),
    (12, E'go to 192.168.10.4/pay', true),
    (13, E't.me/someone', true),
    (14, E'(deals.shop)', true),
    (15, E'one two\nthree deals.link four', true),
    (16, E'deals[.]com', true),
    (17, E'deals(dot)com', true),
    (18, E'deals (dot) com', false),
    (19, E'deals{ DOT }xyz', true),
    (20, E'hxxps://shop.example', true),
    (21, E'https[:]//shop.example', true),
    (22, E'deals\u200b.\u200bcom', true),
    (23, E'de\u00adals.com', true),
    (24, E'deals。com', true),
    (25, E'deals\uff0ecom', true),
    (26, E'\uff44\uff45\uff41\uff4c\uff53.\uff43\uff4f\uff4d', true),
    (27, E'\u202edeals.com', true),
    (28, E'https://ethio.com.deals.xyz/listing/1', true),
    (29, E'https://ethio.com@deals.xyz/', true),
    (30, E'https://user:word@ethio.com/', true),
    (31, E'https://ethio.com:8443/', true),
    (32, E'ethio.com:443/x', true),
    (33, E'https://ethio.com\\@deals.xyz', true),
    (34, E'https://m.ethio.com/', true),
    (35, E'ethio-com.shop', true),
    (36, E'ethiо.com', true),
    (37, E'https://ethio.com. ', true),
    (38, E'ftp://ethio.com/', true),
    (39, E'https://ethio.com/ and deals.xyz', true),
    (40, E'httpss://ethio.com/', true),
    (41, E'https://ethi%6%66.com/', true),
    (42, E'https://ethio%252ecom/', true),
    (43, E'https://ethio.com/listing/abc', false),
    (44, E'http://www.ethio.com', false),
    (45, E'ETHIO.com/post', false),
    (46, E'see www.ethio.com/contact?about=place today', false),
    (47, E'Our page is ethio.com.', false),
    (48, E'https://ethio.com:443/a', false),
    (49, E'https://ethio%2ecom/', false),
    (50, E'https://%65thio.com/x', false),
    (51, E'https:///ethio.com/a', false),
    (52, E'https://@ethio.com/a', false),
    (53, E'ethio[.]com', false),
    (54, E'ይህን ይመልከቱ deals.com ነው', true),
    (55, E'ሱቅ.com', true),
    (56, E'пример.com', true),
    (57, E'ዋጋው 1500.00 ብር ነው።', false),
    (58, E'ሰላም። እንዴት ነህ? ነገ እንገናኝ።', false),
    (59, E'ነገርdeals.com', true),
    (60, E'ቤት.ሱቅ', false),
    (61, E'', false),
    (62, E'Is it still available?', false),
    (63, E'The price is 1,500.50. Fine.', false),
    (64, E'Done.Thanks', false),
    (65, E'I am at the shop.Come today', false),
    (66, E'version 1.2.3.4.5', false),
    (67, E'999.10.10.10', false),
    (68, E'write to abeba@example.com please', false),
    (69, E'first.last@mail.example.org', true),
    (70, E'first.last@example.org', false),
    (71, E'a_b@deals.com', false),
    (72, E'etc. and so on...', false),
    (73, E'ratio 3:4, at 10:30', false),
    (74, E'e.g. a phone', false),
    (75, E'file: the red one', false),
    (76, E'25.12.2026', false),
    (77, E'dot com', false),
    (78, E'-deals.com', false),
    (79, E'deals.com_x', false)
  ) s(n, words, foreign_link) WHERE public.text_has_foreign_link(s.words) IS DISTINCT FROM s.foreign_link;
  IF v_got IS NOT NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (a): the samples % are read another way', v_got; END IF;
  IF public.text_has_foreign_link(NULL) THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (a): no words hold no link'; END IF;
  BEGIN
    v_tag := 'e2e-mig-s3x3f14-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijkmnopr');
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) OR EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof: a scratch code already exists';
    END IF;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
    SELECT u, v_tag || '-' || substr(u::text, 1, 8) || '@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()
      FROM unnest(ARRAY[v_a, v_s, v_b]) u;
    UPDATE public.profiles p
       SET seller_type = 'person', first_name = 'Scratch', last_name = 'Person', seller_alias = 'scratch_' || substr(p.user_id::text, 1, 8) || '_' || substr(v_hex, 1, 6)
     WHERE p.user_id IN (v_a, v_s, v_b) AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = p.user_id AND u.email LIKE 'e2e-mig-%');
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, public.language_code('base'), 'e2e-mig' FROM unnest(ARRAY[v_a, v_s, v_b]) u
      JOIN public.legal_versions v ON v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open') ON CONFLICT DO NOTHING;
    UPDATE public.market_features SET state = 'on' WHERE country_code = v_code AND feature IN ('messages');
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof: the scratch market has no anchor'; END IF;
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
    SELECT u, act, 1000 FROM unnest(ARRAY[v_a, v_s, v_b]) u, unnest(ARRAY['case_open', 'case_reply', 'message_send', 'message_report', 'report', 'appeal', 'seller_tools']) act ON CONFLICT DO NOTHING;
    -- the pause reads its switch itself, so no scratch row can stand for it: opened inside the rolled-back block
    UPDATE public.pause_switches SET paused = false
     WHERE switch = 'messages' AND EXISTS (SELECT 1 FROM auth.users u WHERE u.id = v_a AND u.email LIKE 'e2e-mig-%'); -- park (DEC-350)
    -- (b) the desks: each door is asked with each kind of link, then its rows are counted
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := 'cases';
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.case_open('help', k.bad, 'e2e words', gen_random_uuid()) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.case_open('help', 'e2e', k.bad, gen_random_uuid()) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.case_open('place', 'e2e', 'e2e words', gen_random_uuid(), jsonb_build_object('country', v_code, 'place', k.bad)) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_cases c WHERE c.person_id = v_a);
    v_one := (public.case_open('help', 'e2e', v_good, gen_random_uuid()) ->> 'case')::uuid;
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.case_reply(v_one, k.bad, gen_random_uuid()) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_case_letters l WHERE l.case_id = v_one);
    IF v_got IS DISTINCT FROM 'cases 5 5 5 0 5 1' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (b): the desks answered %', v_got; END IF;
    -- a question and its answer
    v_got := 'questions';
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.listing_question_ask(v_pub, k.bad) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.listing_questions q WHERE q.asker_id = v_a);
    v_got := v_got || ' ' || (public.listing_question_ask(v_pub, v_good) ->> 'ok');
    UPDATE public.listing_questions q SET state = 'passed', judged_at = now() WHERE q.asker_id = v_a RETURNING q.id INTO v_two;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.listing_question_answer(v_two, k.bad, true) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT (q.answer IS NULL)::text FROM public.listing_questions q WHERE q.id = v_two);
    v_got := v_got || ' ' || (public.listing_question_answer(v_two, v_good, true) ->> 'ok');
    IF v_got IS DISTINCT FROM 'questions 5 0 true 5 true true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (b): the questions answered %', v_got; END IF;
    -- a seller's tools
    v_got := 'tools';
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.saved_reply_set(NULL, k.bad) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.saved_replies r WHERE r.user_id = v_s);
    v_got := v_got || ' ' || (public.saved_reply_set(NULL, v_good) ->> 'ok');
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.seller_away_set(now() + interval '12 hours', k.bad, false) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.seller_tools t WHERE t.user_id = v_s AND t.away_until IS NOT NULL);
    v_got := v_got || ' ' || (public.seller_away_set(now() + interval '12 hours', v_good, false) ->> 'ok');
    IF v_got IS DISTINCT FROM 'tools 5 0 true 5 0 true' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (b): the seller''s tools answered %', v_got; END IF;
    -- the reports: an ad's, and a delivered message's
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.conversations (listing_id, buyer_id, seller_id, country_code, last_message_at) VALUES (v_ad, v_a, v_s, v_code, now()) RETURNING id INTO v_conv;
    INSERT INTO public.conversation_parties (conversation_id, user_id, role, country_code) VALUES (v_conv, v_a, 'buyer', v_code), (v_conv, v_s, 'seller', v_code);
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code, state, delivered_at) VALUES (v_conv, 1, v_s, 'e2e words', gen_random_uuid(), v_code, 'delivered', now());
    INSERT INTO public.messages (conversation_id, seq, sender_id, body, client_id, country_code, state, judged_at, hidden_at, hidden_code)
    VALUES (v_conv, 2, v_a, 'e2e other words', gen_random_uuid(), v_code, 'hidden', now(), now(), 'scam') RETURNING id INTO v_two;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := 'reports';
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.report_listing(v_pub, 'other', k.bad) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.listing_reports r WHERE r.reporter_id = v_a);
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.conversation_report(v_conv, 1, 'other', k.bad) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_cases c WHERE c.reporter_id = v_a);
    v_got := v_got || ' ' || (public.conversation_report(v_conv, 1, 'other', v_good) ->> 'ok');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.staff_cases c WHERE c.reporter_id = v_a);
    IF v_got IS DISTINCT FROM 'reports 5 0 5 0 true 1' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (b): the reports answered %', v_got; END IF;
    -- the appeals: a strike's, a refused ad's, an under-18 pause's
    PERFORM set_config('request.jwt.claims', '{}', true);
    INSERT INTO public.standing_strikes (person_id, track, item_kind, item_id, code, severe, step, home_country_code) VALUES (v_a, 'messaging', 'message', v_two, 'scam', false, 1, v_code) RETURNING id INTO v_one;
    INSERT INTO public.screening_dials (dial, country_code, value, floor, ceiling, is_switch, sealed) VALUES ('auto_decide.listing', v_code, 1, 0, 1, true, true);
    INSERT INTO public.screening_verdicts (item_kind, item_id, listing_id, pass, fingerprint, decision, codes, rules_version, created_at)
    SELECT i.kind, i.id, CASE WHEN i.kind = 'listing' THEN i.id END, 'second', public.screening_fingerprint(i.kind, i.id), 'refuse', '[{"code": "scam", "box": "description", "evidence": "e2e"}]'::jsonb, 'e2e-mig', clock_timestamp()
      FROM (VALUES ('message', v_two), ('listing', v_ad)) i(kind, id);
    UPDATE public.listings SET status = 'rejected' WHERE id = v_ad;
    INSERT INTO public.age_checks (source, person_id, item_kind, item_id, text_hash, home_country_code) VALUES ('words', v_b, 'listing', v_ad, repeat('a', 64), v_code) RETURNING id INTO v_two;
    INSERT INTO public.minor_pauses (person_id, check_id, quote, by_ai, home_country_code) VALUES (v_b, v_two, 'e2e quote', true, v_code) RETURNING id INTO v_two;
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := 'appeals';
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.appeal_strike(v_one, k.bad) ->> 'message') = 'linkNotAllowed');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.appeal_listing(v_ad, k.bad) ->> 'message') = 'linkNotAllowed');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_b::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_b::text)::text, true);
    v_got := v_got || ' ' || (SELECT count(*) FROM unnest(v_kinds) k(bad) WHERE (public.minor_appeal_open(k.bad) ->> 'message') = 'linkNotAllowed');
    v_got := v_got || ' ' || (SELECT count(*) FROM public.screening_appeals a WHERE a.appellant_id IN (v_a, v_s));
    v_got := v_got || ' ' || (SELECT count(*) FROM public.minor_appeals a WHERE a.pause_id = v_two);
    v_got := v_got || ' ' || (public.minor_appeal_open(v_good) ->> 'ok');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_s::text)::text, true);
    v_got := v_got || ' ' || (public.appeal_listing(v_ad, v_good) ->> 'ok');
    PERFORM set_config('request.jwt.claims', json_build_object('sub', v_a::text, 'role', 'authenticated', 'aal', 'aal1', 'session_id', v_a::text)::text, true);
    v_got := v_got || ' ' || (public.appeal_strike(v_one, v_good) ->> 'ok');
    PERFORM set_config('request.jwt.claims', '{}', true);
    v_got := v_got || ' ' || has_function_privilege('authenticated', 'public.text_has_foreign_link(text)', 'EXECUTE')::text;
    IF v_got IS DISTINCT FROM 'appeals 5 5 5 0 0 true true true false' THEN RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof (b): the appeals answered %', v_got; END IF;
    RAISE EXCEPTION 'cursor-stage3-x3-file-14-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x3-file-14-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM auth.users WHERE email LIKE 'e2e-mig-s3x3f14-%') OR EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
    RAISE EXCEPTION 'cursor-stage3-x3 file 14 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x3-file-14
INSERT INTO public.migration_marks (version) VALUES ('20261227131300') ON CONFLICT DO NOTHING;
