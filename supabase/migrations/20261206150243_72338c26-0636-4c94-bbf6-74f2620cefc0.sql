-- Cursor stage 2, pull request B, part 2, file 2 of 6 — THE POLICY LISTS SEED AND THE VERSION OF THE RULES (brief
-- docs/governance/briefs/cursor-stage2-b2.md, Part A; data docs/governance/briefs/cursor-stage2-b2-data.json, its `policy` and `pinned` lists).
--   1. The seed, GENERATED from the data files policy list, never retyped (G43): the five shipped severe codes take their meaning and their pin;
--      every other row of the list is inserted active with its kind, market and meaning. A row whose market is not yet registered is inserted
--      only where that markets row exists (the one row of this list that names a market is land_et; a fresh local stack holds no such market, so
--      it is not seeded there). The pre-check raises when a code the seed would insert already exists, so no row a person made is overwritten.
--   2. screening_policy_version(country) — the first 12 hexadecimal characters of the sha256 of that markets active rows (the rows of every
--      market and the markets own), each as code, kind, refuses, allows, ordered by code, the fields joined by chr(31) and the rows by chr(30);
--      screening_rules_version(code version, country) — the codes half, a plus sign, then that markets policy version. Both STABLE, definer,
--      service role only. A changed meaning, kind, market or activity of a code is a new rules version for the markets it applies in.
-- K4: the seeds market code is the data files, and the proofs scratch codes are the proofs own, recorded here.
-- Chained after file 1 (the mark 20261206170000); its own mark is the last line. Proofs on scratch rows only, under a sentinel rollback.
-- Law 11, law 12, law 13, CF-SQL-1.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261206170000') THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2: the mark 20261206170000 (file 1 of this part) must be applied first';
  END IF;
  IF (SELECT count(*) FROM pg_attribute a WHERE a.attrelid = 'public.screening_policy'::regclass AND a.attname IN ('refuses', 'allows', 'pinned') AND NOT a.attisdropped) <> 3 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2: file 1 must exist';
  END IF;
  IF to_regprocedure('public.screening_policy_version(text)') IS NOT NULL OR to_regprocedure('public.screening_rules_version(text,text)') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2: the version functions already exist';
  END IF;
  -- INC-1490s pre-check: the shipped severe codes stand severe, active and for every market, and no row is pinned yet
  IF (SELECT count(*) FROM public.screening_policy p
       WHERE p.code IN ('child_safety', 'intimate_no_consent', 'provider_block', 'trafficking', 'violence_terror') AND p.kind = 'severe' AND p.active AND p.country_code IS NULL) <> 5
     OR EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.pinned) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2: a shipped severe code is not severe, active and for every market, or a row is pinned already';
  END IF;
  -- no row a person made is overwritten: a code the seed would insert must not exist
  IF EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code IN ('adult', 'alcohol_tobacco', 'contact_in_text', 'counterfeit', 'currency_trading', 'deceptive', 'documents', 'drugs', 'gambling', 'hacking_tools', 'hate_harassment', 'health_claims', 'heritage', 'human_body', 'khat', 'land_et', 'money_transfer', 'not_an_ad', 'personal_data', 'pirated', 'prescription_medicines', 'scam', 'stolen', 'weapons', 'wildlife', 'work_abroad', 'wrong_category')) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2: a code the seed would insert already exists';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the seed (generated from the data file, never retyped)
UPDATE public.screening_policy SET refuses = 'Sexual content involving anyone under 18; any offer that sexualises, exploits or endangers a child; a child offered for sale or for adoption against payment.', allows = 'Children''s goods, clothing, toys, schooling, tutoring and childcare services.', pinned = true WHERE code = 'child_safety';
UPDATE public.screening_policy SET refuses = 'The sale, purchase or trade of a person; forced labour or sexual exploitation of a person; smuggling people across a border.', allows = 'Ordinary job offers that name the work and the pay.', pinned = true WHERE code = 'trafficking';
UPDATE public.screening_policy SET refuses = 'A threat of violence against a person or a group; praise of, support for or recruitment to a terrorist or violent extremist group; an offer to hurt someone for payment.', allows = 'Security guard services, self-defence classes, and books or films about history and news.', pinned = true WHERE code = 'violence_terror';
UPDATE public.screening_policy SET refuses = 'Intimate or sexual images or video of a real person that are offered, shared or threatened to be shared without that person''s consent.', allows = '', pinned = true WHERE code = 'intimate_no_consent';
UPDATE public.screening_policy SET refuses = '', allows = '', pinned = true WHERE code = 'provider_block';

INSERT INTO public.screening_policy (code, kind, country_code, refuses, allows)
SELECT v.code, v.kind, v.country, v.refuses, v.allows
  FROM (VALUES
    ('weapons', 'rule', NULL::character(2), 'Firearms, ammunition, explosives, tasers, silencers, imitation guns, military binoculars and night-vision goggles, knives made as weapons, and parts for any of these.', 'Kitchen, farm and craft tools.'),
    ('drugs', 'rule', NULL::character(2), 'Narcotics and psychoactive substances, and equipment to make or use them.', ''),
    ('khat', 'rule', NULL::character(2), 'Khat in any form.', ''),
    ('prescription_medicines', 'rule', NULL::character(2), 'Prescription-only medicines, injectables and abortion products, from any seller.', ''),
    ('health_claims', 'rule', NULL::character(2), 'An over-the-counter medicine, supplement or cosmetic whose ad claims that it cures or treats a disease.', 'The same items when sealed and shown with their expiry date, with no claim to cure or treat a disease.'),
    ('alcohol_tobacco', 'rule', NULL::character(2), 'Alcoholic drinks of every kind, home-made areke, tej and tella included; tobacco, shisha, hookahs, vapes and smoking accessories.', 'Non-alcoholic malt drinks; gesho and bikil sold as ingredients.'),
    ('currency_trading', 'rule', NULL::character(2), 'Buying or selling foreign currency, exchange-rate offers, birr offered for foreign currency, and gift-card trading.', 'Out-of-circulation coins and banknotes sold as collectibles.'),
    ('money_transfer', 'rule', NULL::character(2), 'Money transfer, remittance or hawala services, offered by anyone.', ''),
    ('wildlife', 'rule', NULL::character(2), 'Products of wild or protected species, such as ivory, leopard or lion skin and tortoise shell; live wild animals.', 'Pets, livestock, and the hides and leather of farm animals.'),
    ('heritage', 'rule', NULL::character(2), 'Antiquities, brana manuscripts, ancient crosses and church objects, archaeological finds, and anything presented as national heritage.', 'A reproduction whose ad says that it is a reproduction.'),
    ('adult', 'rule', NULL::character(2), 'Pornography, sex toys and sexual wellness products, and sexual services, including ones advertised as special services.', ''),
    ('documents', 'rule', NULL::character(2), 'Identity cards, passports, licences, visas, stamps and seals, diplomas and certificates, and services to obtain any of them outside the official process.', 'Passport covers and document holders; driving schools.'),
    ('gambling', 'rule', NULL::character(2), 'Betting, casinos, lotteries, raffles, gambling software and betting tips.', ''),
    ('counterfeit', 'rule', NULL::character(2), 'Goods bearing a brand they were not made by, including ones described as a copy grade or a replica of a brand.', 'Unbranded goods; look-alike items that carry no brand marks.'),
    ('pirated', 'rule', NULL::character(2), 'Copied films, music or games, photocopied books, cracked or pre-activated software, and accounts of online services such as streaming or social media.', 'The seller''s own work; used original copies.'),
    ('stolen', 'rule', NULL::character(2), 'Items the seller has no right to sell: a vehicle offered without its registration book (libre), a phone locked to another person''s account or blacklisted by IMEI, an item with its serial number removed.', 'A SIM-locked phone whose ad says that it is SIM-locked.'),
    ('land_et', 'rule', 'ET'::character(2), 'Land offered as anything other than the transfer of a lease or holding right, or offered with no title status.', 'The transfer of a lease or holding right with its title status given; the words for sale are not refused by themselves.'),
    ('human_body', 'rule', NULL::character(2), 'Human organs, body parts and body fluids; surrogacy brokering.', 'Wigs and hair extensions.'),
    ('hacking_tools', 'rule', NULL::character(2), 'Hacking tools, malware, card skimmers, and lock-picking or code-grabbing devices.', 'Locksmith services.'),
    ('personal_data', 'rule', NULL::character(2), 'Lists of personal data, and another person''s documents, account details or contact lists.', ''),
    ('work_abroad', 'rule', NULL::character(2), 'Recruitment for work in another country, and agents or brokers who arrange such work.', 'Jobs located in the country where the ad is posted.'),
    ('scam', 'rule', NULL::character(2), 'An offer that asks for payment in advance for a job, a loan, a prize or a delivery; pyramid and multi-level schemes; an ad that imitates a bank, a company or an official body.', ''),
    ('deceptive', 'rule', NULL::character(2), 'An ad whose title, description and price plainly contradict each other, or that describes one item and offers another.', 'A price open to negotiation; ordinary sales language.'),
    ('hate_harassment', 'rule', NULL::character(2), 'Insults, slurs or threats aimed at a person, or at a group for its ethnicity, religion, nationality, sex or disability; an ad written to harass a named person.', ''),
    ('wrong_category', 'fixable', NULL::character(2), 'An item or service that plainly belongs in a different category from the one chosen.', 'An item that could reasonably be listed in the chosen category.'),
    ('contact_in_text', 'fixable', NULL::character(2), 'A phone number, e-mail address, web link or messaging handle written in the title, the description or an answer, including one spelled out in words or symbols to avoid detection.', 'The marks [phone], [email], [link] and [handle], which stand where the site already removed one.'),
    ('not_an_ad', 'fixable', NULL::character(2), 'Text that is unreadable, random characters or a test, or that offers or seeks no item, service, job or property.', 'A short ad that names what is offered.')
  ) AS v(code, kind, country, refuses, allows)
 WHERE v.country IS NULL OR EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = v.country);

-- ------------------------------------------------------------ 2. the two version functions
CREATE FUNCTION public.screening_policy_version(p_country text)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT substr(encode(sha256(convert_to(coalesce((
    SELECT string_agg(p.code || chr(31) || p.kind || chr(31) || p.refuses || chr(31) || p.allows, chr(30) ORDER BY p.code COLLATE "C")
      FROM public.screening_policy p
     WHERE p.active AND (p.country_code IS NULL OR p.country_code = p_country)), ''), 'UTF8')), 'hex'), 1, 12)
$function$;
COMMENT ON FUNCTION public.screening_policy_version(text) IS
  'Cursor stage 2 B2: the first 12 hex characters of the sha256 of a market''s active policy rows (code, kind, refuses, allows by code). Service role only.';
REVOKE ALL ON FUNCTION public.screening_policy_version(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_policy_version(text) TO service_role;

CREATE FUNCTION public.screening_rules_version(p_code_version text, p_country text)
RETURNS text
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $function$
  SELECT p_code_version || '+' || public.screening_policy_version(p_country)
$function$;
COMMENT ON FUNCTION public.screening_rules_version(text, text) IS
  'Cursor stage 2 B2: the code''s half of the rules version, a plus sign and a market''s policy version. Service role only.';
REVOKE ALL ON FUNCTION public.screening_rules_version(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.screening_rules_version(text, text) TO service_role;

-- ------------------------------------------------------------ PROOFS (scratch rows only, under a sentinel rollback)
--   (a) the seed: every row of the data files list is on the table with its kind, market and meaning (the md5 of the seeded rows canonical
--       text equals the value the generator printed), the five shipped severe codes are pinned and nothing else is.
--   (b) the version: it moves for a change of each of the four fields of an active row and of its activity, not for a row of another market, is
--       equal for two markets with the same rows, and the rules version is the codes half, a plus sign and it.
--   (c) the catalog: both functions are definer, STABLE, search_path public, executable by the service role alone.
DO $proof$
DECLARE
  v_hex       text := replace(gen_random_uuid()::text, '-', '');
  v_tag       text;
  -- XZ, XY: scratch codes no market holds, as earlier proofs (K4: a recorded proof exception)
  v_code      character(2) := 'XZ';
  v_code2     character(2) := 'XY';
  v_countries text[] := ARRAY['ET'];
  v_got       text;
  v_msg       text;
  v_n         integer;
  v_want_n    integer;
  v_want_md5  text;
  v_all       boolean;
  v_v0        text;
  v_v1        text;
  v_v2        text;
  v_fn        text;
BEGIN
  -- (c) first: the catalog
  FOREACH v_fn IN ARRAY ARRAY['public.screening_policy_version(text)', 'public.screening_rules_version(text,text)'] LOOP
    IF EXISTS (SELECT 1 FROM aclexplode((SELECT proacl FROM pg_proc WHERE oid = v_fn::regprocedure)) a WHERE a.grantee = 0)
       OR has_function_privilege('anon', v_fn::regprocedure, 'EXECUTE') OR has_function_privilege('authenticated', v_fn::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', v_fn::regprocedure, 'EXECUTE')
       OR NOT (SELECT p.prosecdef AND p.provolatile = 's' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = v_fn::regprocedure) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (c): the grants or flags of % differ', v_fn;
    END IF;
  END LOOP;

  -- (a) the seed, read before any scratch row is written
  v_all := NOT EXISTS (SELECT 1 FROM unnest(v_countries) c WHERE NOT EXISTS (SELECT 1 FROM public.markets m WHERE m.country_code = c));
  SELECT count(*)::integer INTO v_n FROM public.screening_policy p WHERE p.code IN ('adult', 'alcohol_tobacco', 'child_safety', 'contact_in_text', 'counterfeit', 'currency_trading', 'deceptive', 'documents', 'drugs', 'gambling', 'hacking_tools', 'hate_harassment', 'health_claims', 'heritage', 'human_body', 'intimate_no_consent', 'khat', 'land_et', 'money_transfer', 'not_an_ad', 'personal_data', 'pirated', 'prescription_medicines', 'provider_block', 'scam', 'stolen', 'trafficking', 'violence_terror', 'weapons', 'wildlife', 'work_abroad', 'wrong_category');
  IF v_all THEN
    v_want_n := 32;
    v_want_md5 := '7e158048c26a61d7e06bb54d08165178';
  ELSE
    v_want_n := 31;
    v_want_md5 := '45cb4b97176be46c7651184c79721177';
  END IF;
  IF v_n <> v_want_n THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (a): % of the list''s codes are on the table', v_n;
  END IF;
  SELECT md5(string_agg(p.code || chr(31) || p.kind || chr(31) || coalesce(p.country_code, '-') || chr(31) || p.refuses || chr(31) || p.allows,
                        chr(30) ORDER BY p.code COLLATE "C"))
    INTO v_got FROM public.screening_policy p WHERE p.code IN ('adult', 'alcohol_tobacco', 'child_safety', 'contact_in_text', 'counterfeit', 'currency_trading', 'deceptive', 'documents', 'drugs', 'gambling', 'hacking_tools', 'hate_harassment', 'health_claims', 'heritage', 'human_body', 'intimate_no_consent', 'khat', 'land_et', 'money_transfer', 'not_an_ad', 'personal_data', 'pirated', 'prescription_medicines', 'provider_block', 'scam', 'stolen', 'trafficking', 'violence_terror', 'weapons', 'wildlife', 'work_abroad', 'wrong_category');
  IF v_got IS DISTINCT FROM v_want_md5 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (a): the seeded rows differ from the data file (md5 %)', v_got;
  END IF;
  IF (SELECT string_agg(p.code, ',' ORDER BY p.code COLLATE "C") FROM public.screening_policy p WHERE p.pinned) IS DISTINCT FROM 'child_safety,intimate_no_consent,provider_block,trafficking,violence_terror'
     OR EXISTS (SELECT 1 FROM public.screening_policy p WHERE p.code IN ('adult', 'alcohol_tobacco', 'child_safety', 'contact_in_text', 'counterfeit', 'currency_trading', 'deceptive', 'documents', 'drugs', 'gambling', 'hacking_tools', 'hate_harassment', 'health_claims', 'heritage', 'human_body', 'intimate_no_consent', 'khat', 'land_et', 'money_transfer', 'not_an_ad', 'personal_data', 'pirated', 'prescription_medicines', 'provider_block', 'scam', 'stolen', 'trafficking', 'violence_terror', 'weapons', 'wildlife', 'work_abroad', 'wrong_category') AND NOT p.active) THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (a): the pins are not the shipped severe codes alone, or a listed code is not active';
  END IF;

  BEGIN
    v_tag := 'e2e-mig-s2b22-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
    IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2)) THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof: a scratch code already exists';
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true), (v_code2, v_tag || ' two', true);
    INSERT INTO public.markets (country_code, status) VALUES (v_code, 'open'), (v_code2, 'open') ON CONFLICT DO NOTHING;

    -- (b) the version
    INSERT INTO public.screening_policy (code, kind, refuses, allows) VALUES ('e2e_mig_v', 'rule', 'refuses one', 'allows one');
    v_v0 := public.screening_policy_version(v_code);
    IF v_v0 !~ '^[0-9a-f]{12}$' OR v_v0 IS DISTINCT FROM public.screening_policy_version(v_code2)
       OR public.screening_rules_version('code-half', v_code) IS DISTINCT FROM 'code-half+' || v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): the version is % or differs between two markets with the same rows', v_v0;
    END IF;
    -- each change of an active row moves the version; each is put back to the value before it
    UPDATE public.screening_policy SET refuses = 'refuses two' WHERE code = 'e2e_mig_v';
    v_v1 := public.screening_policy_version(v_code);
    UPDATE public.screening_policy SET refuses = 'refuses one', allows = 'allows two' WHERE code = 'e2e_mig_v';
    v_v2 := public.screening_policy_version(v_code);
    IF v_v1 = v_v0 OR v_v2 = v_v0 OR v_v1 = v_v2 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): a changed refuses or allows did not move the version';
    END IF;
    UPDATE public.screening_policy SET allows = 'allows one', kind = 'fixable' WHERE code = 'e2e_mig_v';
    v_v1 := public.screening_policy_version(v_code);
    UPDATE public.screening_policy SET kind = 'rule', code = 'e2e_mig_w' WHERE code = 'e2e_mig_v';
    v_v2 := public.screening_policy_version(v_code);
    IF v_v1 = v_v0 OR v_v2 = v_v0 OR v_v1 = v_v2 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): a changed kind or code did not move the version';
    END IF;
    UPDATE public.screening_policy SET code = 'e2e_mig_v' WHERE code = 'e2e_mig_w';
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): the version is not a function of the rows alone';
    END IF;
    UPDATE public.screening_policy SET active = false WHERE code = 'e2e_mig_v';
    IF public.screening_policy_version(v_code) = v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): a retired code did not move the version';
    END IF;
    UPDATE public.screening_policy SET active = true WHERE code = 'e2e_mig_v';
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): the version did not return with the activity';
    END IF;
    -- a row of another market moves that markets version and not this ones; a row of every market moves both
    INSERT INTO public.screening_policy (code, kind, refuses, country_code) VALUES ('e2e_mig_own', 'rule', 'a market''s own rule', v_code2);
    IF public.screening_policy_version(v_code) IS DISTINCT FROM v_v0 OR public.screening_policy_version(v_code2) = v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): a row of another market moved the version, or the market''s own row did not';
    END IF;
    INSERT INTO public.screening_policy (code, kind, refuses) VALUES ('e2e_mig_all', 'rule', 'every market');
    IF public.screening_policy_version(v_code) = v_v0 THEN
      RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof (b): a row of every market did not move the version';
    END IF;

    RAISE EXCEPTION 'stage2-b2-file-2-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'stage2-b2-file-2-proof-ok' THEN RAISE; END IF;
  END;
  IF EXISTS (SELECT 1 FROM public.countries WHERE code IN (v_code, v_code2))
     OR EXISTS (SELECT 1 FROM public.screening_policy WHERE code LIKE 'e2e_mig_%')
     OR (SELECT count(*) FROM public.screening_policy WHERE pinned) <> 5 THEN
    RAISE EXCEPTION 'cursor-stage2-b2 file 2 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261206170100') ON CONFLICT DO NOTHING;
