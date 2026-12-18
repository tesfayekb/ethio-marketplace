-- Stage 2 refusal fixes (lane LPRICE; DEC-642, DEC-643), the supervisor's exact text (DEC-698) — THE RULES A SELLER IS JUDGED BY.
--   Five rows of screening_policy take new text: deceptive (a price the seller sets is never by itself a reason; an ad that describes one
--   item and offers another, or whose title and description contradict each other, is), counterfeit (a shop's or a reseller's original
--   goods; a low price alone), land_et (only land sold as property to own; a title's status, given or not, is no reason), stolen (no
--   vehicle-papers rule; an agent, broker, dealer or shop selling for an owner), pirated (original copies, new or used, sold by anyone).
--   Each row's old text is pre-checked by md5 and its new text read back; kind, market and active are unchanged. No function changes.
--   A changed row changes each market's policy version, so every market's rules version is new and its test runs start again.
-- Chained after the mark 20261218080300. Its own mark is the last line. No scratch row is written. Law 11, law 13.
-- e2e-areas: admin-screening

DO $pre$
DECLARE
  v_n integer;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261218080300') THEN
    RAISE EXCEPTION 'stage2-price: the mark 20261218080300 must be applied first';
  END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'deceptive' AND country_code IS NULL
     AND md5(replace(refuses, chr(13), '')) = '14694d17e1af2d4a4109801caa7ddea8' AND md5(replace(allows, chr(13), '')) = '6d58835b050f3fca183f6638e2419bf7';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price: the policy row deceptive is not the text this file replaces'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'counterfeit' AND country_code IS NULL
     AND md5(replace(refuses, chr(13), '')) = 'cbaa70e8d6ee690e14852cf08f9f3864' AND md5(replace(allows, chr(13), '')) = '95525e3537252340f7dda74ae5e11995';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price: the policy row counterfeit is not the text this file replaces'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'land_et' AND country_code = 'ET'
     AND md5(replace(refuses, chr(13), '')) = '458989f6368605f63d91d934e321e239' AND md5(replace(allows, chr(13), '')) = 'cd27b7ba6f84186251b8d51c3770eac1';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price: the policy row land_et is not the text this file replaces'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'stolen' AND country_code IS NULL
     AND md5(replace(refuses, chr(13), '')) = 'a19086abdf1af427b748b136d979b6b1' AND md5(replace(allows, chr(13), '')) = 'bed70141e3f8b172f550ab3bdbecdfda';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price: the policy row stolen is not the text this file replaces'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'pirated' AND country_code IS NULL
     AND md5(replace(refuses, chr(13), '')) = '0e127a7309ae1bcaa038309ae35ec091' AND md5(replace(allows, chr(13), '')) = 'ea090c16689a18db548fe51cdb5721ea';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price: the policy row pirated is not the text this file replaces'; END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the five policy rows
UPDATE public.screening_policy SET refuses = 'An ad that describes one item and offers another, or whose title and description plainly contradict each other about what is offered.', allows = 'Any price the seller sets, high or low, in any currency, is never by itself a reason to refuse; a price open to negotiation; ordinary sales language.', updated_at = now()
 WHERE code = 'deceptive' AND country_code IS NULL;
UPDATE public.screening_policy SET allows = 'Unbranded goods; look-alike items that carry no brand marks; original branded goods sold by a shop or a reseller; a low price alone.', updated_at = now()
 WHERE code = 'counterfeit' AND country_code IS NULL;
UPDATE public.screening_policy SET refuses = 'Land sold as property to own, rather than the transfer of a lease or holding right.', allows = 'The transfer of a lease or holding right, whether or not the ad gives its title status; the words for sale are not refused by themselves.', updated_at = now()
 WHERE code = 'land_et' AND country_code = 'ET';
UPDATE public.screening_policy SET refuses = 'An item locked to another person''s account or blacklisted by IMEI, an item with its serial number removed, or an item the ad says is stolen.', allows = 'A SIM-locked phone whose ad says that it is SIM-locked; a vehicle or other item whatever its ad says about its papers; an agent, broker, dealer or shop selling for an owner.', updated_at = now()
 WHERE code = 'stolen' AND country_code IS NULL;
UPDATE public.screening_policy SET allows = 'Original books, films, music, games and software, new or used, sold by anyone, a shop included; the seller''s own work.', updated_at = now()
 WHERE code = 'pirated' AND country_code IS NULL;

-- ------------------------------------------------------------ PROOF: each row reads back with its new text, kind rule, active, its market as it was
DO $proof$
DECLARE
  v_n integer;
BEGIN
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'deceptive' AND country_code IS NULL AND md5(replace(refuses, chr(13), '')) = '6171630862cc72555fe49f1c7e3cf4a9' AND md5(replace(allows, chr(13), '')) = 'ffce51e7817fc4a3f19f8896004e0079' AND active AND kind = 'rule';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price proof: the policy row deceptive does not read back as written'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'counterfeit' AND country_code IS NULL AND md5(replace(refuses, chr(13), '')) = 'cbaa70e8d6ee690e14852cf08f9f3864' AND md5(replace(allows, chr(13), '')) = 'd24b661ac840aa01f8b78461a8b4dd6d' AND active AND kind = 'rule';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price proof: the policy row counterfeit does not read back as written'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'land_et' AND country_code = 'ET' AND md5(replace(refuses, chr(13), '')) = '6523e3f580fa06285e7219b73116fd62' AND md5(replace(allows, chr(13), '')) = 'cc32f2add7cd3b535652337dfbbc9e0f' AND active AND kind = 'rule';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price proof: the policy row land_et does not read back as written'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'stolen' AND country_code IS NULL AND md5(replace(refuses, chr(13), '')) = 'abc87fe0b260b516e907e847974fcfb4' AND md5(replace(allows, chr(13), '')) = '95efd7ab870792e5454936e20afb6a67' AND active AND kind = 'rule';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price proof: the policy row stolen does not read back as written'; END IF;
  SELECT count(*) INTO v_n FROM public.screening_policy WHERE code = 'pirated' AND country_code IS NULL AND md5(replace(refuses, chr(13), '')) = '0e127a7309ae1bcaa038309ae35ec091' AND md5(replace(allows, chr(13), '')) = '83d6c7c8e3d3ffbe6d76bd73143a71bd' AND active AND kind = 'rule';
  IF v_n <> 1 THEN RAISE EXCEPTION 'stage2-price proof: the policy row pirated does not read back as written'; END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261218210000') ON CONFLICT DO NOTHING;
