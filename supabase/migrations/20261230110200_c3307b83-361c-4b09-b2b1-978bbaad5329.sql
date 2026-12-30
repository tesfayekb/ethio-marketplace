-- e2e-areas: admin-services, messages
-- cursor-stage3-x7 file 3 (docs/governance/briefs/cursor-stage3-x7.md):
--   contract 7, THE HELP ANSWERS NAME A CONTROL AS THE SCREEN DOES (DEC-751): each answer takes its new text, only where
--   the row still holds the text the supervisor read on production (its md5); a row staff changed stays. Nothing but
--   the answer changes. The rows below were written by script from the package's help-answers-x7.tsv and
--   help-answers-x7-old.tsv; each carries the sha256 of its new text, and the file refuses a text that differs from it.
--   (K4: the rows are named by their key and language, as their seed named them, a recorded data exception.)
-- Chained after the mark 20261230130100; its own mark is the last line. Proofs on scratch keys only, under a sentinel
-- rollback. The function that does the work is dropped when its work is done.

-- >>> BEGIN PRE-CHECK
DO $precheck$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130100') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 3: the mark 20261230130100 is not recorded';
  END IF;
  IF EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261230130200') THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 3: this file is already applied (mark 20261230130200)';
  END IF;
  IF to_regprocedure('public.desk_help_names_core(jsonb, text[])') IS NOT NULL THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 3: an object of this file already exists';
  END IF;
END
$precheck$;
-- <<< END PRE-CHECK

-- ------------------------------------------------------------ 1. the work, over every key or the keys named
CREATE FUNCTION public.desk_help_names_core(p_answers jsonb, p_only text[] DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $names$
DECLARE
  v_n integer;
BEGIN
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_answers) r
              WHERE encode(sha256(convert_to(r ->> 4, 'UTF8')), 'hex') IS DISTINCT FROM r ->> 3) THEN
    RAISE EXCEPTION 'desk_help_names_core: a text differs from its sha256';
  END IF;
  -- each entry is key, language, the md5 of the text to replace, the sha256 of the new text, the new text
  UPDATE public.desk_answers a SET answer = e.becomes
    FROM (SELECT r ->> 0 AS key, r ->> 1 AS language, r ->> 2 AS was, r ->> 4 AS becomes FROM jsonb_array_elements(p_answers) r) e
   WHERE a.key = e.key AND a.language = e.language AND md5(a.answer) = e.was AND (p_only IS NULL OR a.key = ANY (p_only));
  GET DIAGNOSTICS v_n = ROW_COUNT;
  RETURN v_n;
END
$names$;
REVOKE ALL ON FUNCTION public.desk_help_names_core(jsonb, text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.desk_help_names_core(jsonb, text[]) TO service_role;

-- ------------------------------------------------------------ 2. the rows
SELECT public.desk_help_names_core(jsonb_build_array(
  jsonb_build_array('acc_2fa', 'en', '0f6a89afe193c5e5869955b64b9db82e', 'd6a4249696d9a4b1f20239a758f856714fb99d65f0d22fded295c21245eeedb2',
    'Turn on the code from your phone in "My settings". Use a long password that you use nowhere else.'),
  jsonb_build_array('acc_2fa', 'am', 'eb433272818a3d9169e45bd8556d77a2', '05ae74500d0415a1dd3fbd7a6799cfe5162e01e79b5279ee4beab5b0b3698d55',
    '«የእኔ ቅንብሮች» ውስጥ ከስልክዎ የሚገኘውን ኮድ ያብሩ። ሌላ ቦታ የማይጠቀሙበት ረጅም የይለፍ ቃል ይምረጡ።'),
  jsonb_build_array('acc_cant', 'en', 'a20cc54886e16b6a86b565135bea5317', 'dbd9d3543d87d7fb09be644d3490b81ad16895f27ca8b305dbd0dd95052b4934',
    'Check the e-mail address, then choose "Forgot your password?" to set a new one. If you joined with Google, use "Continue with Google".'),
  jsonb_build_array('acc_cant', 'am', 'e2af96687b615ab6f27f9a6837ff2c5c', '312fe2b8859d47e49334b38b8d033729f5b0f2832c6a5217c205c473b5627ca8',
    'የኢሜይል አድራሻውን ያረጋግጡ፤ ከዚያ አዲስ የይለፍ ቃል ለማስገባት «የይለፍ ቃልዎን ረሱት?» የሚለውን ይምረጡ። በGoogle ከተመዘገቡ «በGoogle ይቀጥሉ» የሚለውን ይጠቀሙ።'),
  jsonb_build_array('acc_create', 'en', '1d80faf211319bad85389118455ece47', '37b146eb0e70ffb9d2ef7c22dab091f8c38faf79d74549ac25d29fe1f6a49461',
    'Press "Sign in", then "Create account". Use your e-mail or "Continue with Google". Then open the link we send you.'),
  jsonb_build_array('acc_create', 'am', '55ea5f2aaaa5e632490505057d98724e', '2bfae63490fee85ce480a08a7428c9e5648fd1c6765dd43ca760875f1a3246b5',
    '«ይግቡ» የሚለውን ከዚያም «አካውንት ይክፈቱ» የሚለውን ይጫኑ። ኢሜይልዎን ይጠቀሙ ወይም «በGoogle ይቀጥሉ» የሚለውን ይምረጡ። ከዚያ የምንልክልዎትን አገናኝ ይክፈቱ።'),
  jsonb_build_array('acc_limit', 'en', '470da395d9a678867ee4164a9f155f1d', 'ae2d2d7227b5cac460f17598b009fc8dd7a2e28c798ad5b7386b57e08b3f9aeb',
    'Your account may have a limit. "Your account standing" gives the reason, the end date, and how to appeal.'),
  jsonb_build_array('acc_limit', 'am', '67779f5ebc9076ee44ffd763cbdeb11d', '34ec4578655eb47f0ec9af8d4990e916c2612f2e2339a1c7c2d2958db952951c',
    'በመለያዎ ላይ ገደብ ሊኖር ይችላል። «የአካውንትዎ ሁኔታ» ምክንያቱን፣ የሚያበቃበትን ቀንና ይግባኝ እንዴት እንደሚሉ ይገልጻል።'),
  jsonb_build_array('acc_lost', 'en', '75595432b6f43dff4d1a1dfcfc86eeb5', '94f296f09143e8b1cf18f766af190049646590cd634604d59b14a337a78b3c86',
    'Set a new password at once. Then open "Sign-in and security" and sign out the other devices.'),
  jsonb_build_array('acc_lost', 'am', '2ad255fadb2d529135bb1529b11aecc0', 'dea1e5b8e588eecf7fdc11e8468a3d99601a26b8d73eb91cd72025ff3279043c',
    'ወዲያውኑ አዲስ የይለፍ ቃል ያስገቡ። ከዚያ «መግቢያ እና ደህንነት» የሚለውን ይክፈቱና ሌሎቹን መሣሪያዎች ያስወጡ።'),
  jsonb_build_array('acc_name', 'en', '580878c5d5dd895704c0576f03675ba7', '6f5cdccc5c54c4ebe10ec28ed294b314860c63f1008c94175852bcaaafea2220',
    'Open "Account" and press "Edit profile". Your ads follow the change.'),
  jsonb_build_array('acc_name', 'am', '51cd9ef326da2a75d6cd21e865d98d3e', '89e4e29bb05694ed85113aa4838fb3b97b4231a5b04edba5aacb164f72bfd7e0',
    '«አካውንት» የሚለውን ይክፈቱና «መገለጫ አርትዕ» የሚለውን ይጫኑ። ለውጡ በማስታወቂያዎችዎ ላይም ይታያል።'),
  jsonb_build_array('acc_notices', 'en', 'da2540394c81a0840010b0ae3966b9c9', 'f05989e77b1462eb9480e1c5b477f750d9d6d6a1fa4357c62afc3f099c5994ce',
    'Choose what reaches you, and how, in "My settings". "Seller Centre" has its own list.'),
  jsonb_build_array('acc_notices', 'am', 'c26fb46770a0a00b1062b36ea73a165a', '31436307b9a0fded26283417ce6a2245328860108281f72a15d843a941805812',
    'ምን እንደሚደርስዎትና እንዴት እንደሆነ «የእኔ ቅንብሮች» ውስጥ ይምረጡ። «የሻጭ ማዕከል» የራሱ ዝርዝር አለው።'),
  jsonb_build_array('acc_password', 'en', 'ee4d7233a8cddbfa88953fda643ebc14', '3e03408e6b2fac32c8bc92a8faa166e9276cfb3c702ef8522070ac9c871db620',
    'Open "My settings", then "Sign-in and security".'),
  jsonb_build_array('acc_password', 'am', '5aa4b0b26aa2c9a35a7fbe44e5561e62', '7de13bae431e9894836449d5d7e2e8e2799435d1428ce5aca816f4b592481e2f',
    '«የእኔ ቅንብሮች» ውስጥ «መግቢያ እና ደህንነት» የሚለውን ይክፈቱ።'),
  jsonb_build_array('ad_delete', 'en', 'b63f891ad3823af0184a61cb4a57afe2', '342f847ace1e12891b1f63b9b1dcbf7b9d949e494565c8ed8a501c112d7cad78',
    'Open the ad in "My listings" and choose "Delete".'),
  jsonb_build_array('ad_delete', 'am', 'd41f6728ab3bdb7c9ceb45415f04c4ed', '8475ca3cf9b1d1511e344ed5de599c198016eba1446425c4d299045c7f7394f5',
    'ማስታወቂያውን «የእኔ ማስታወቂያዎች» ውስጥ ይክፈቱና «ሰርዝ» የሚለውን ይምረጡ።'),
  jsonb_build_array('ad_edit', 'en', 'd8cb6d2f13d4f2b05be2687ec1fc265c', '22f15baecf55025ab12ac890861b7858323e928ceab277595e4d650a0ff38f16',
    'Open it in "My listings" and press "Edit". Buyers keep seeing the old version until your change is checked.'),
  jsonb_build_array('ad_edit', 'am', 'ed06575f9edeec676c8e1cde705f43b3', 'b409eab3f02b2ff3b1061b909fd2a1ad3089898c8f2322a32683da58c167b821',
    '«የእኔ ማስታወቂያዎች» ውስጥ ይክፈቱትና «አርትዕ» የሚለውን ይጫኑ። ለውጡ እስኪመረመር ድረስ ገዢዎች የቀድሞውን ያያሉ።'),
  jsonb_build_array('ad_ended', 'en', '847c113b9ae477e1ed754158e95faaba', '31f83ca8668bab8a63e94f2f391a5047e5c6584dff44682dddd72a459d248802',
    'Yes. The ad''s page in "My listings" shows its end date. Press "Renew" to put it up again.'),
  jsonb_build_array('ad_ended', 'am', '58ca910226799e45048c79c172eeb720', 'f23d0eab86b75474cd9ac106a4421694fbeca4c2190467685590e9bb45abc511',
    'አዎ። የሚያበቃበት ቀን «የእኔ ማስታወቂያዎች» ውስጥ በማስታወቂያው ገጽ ላይ ይታያል። እንደገና እንዲታይ «አድስ» የሚለውን ይጫኑ።'),
  jsonb_build_array('ad_find', 'en', '59b73a1caa628cece5bf848a692fbfc3', 'ec20391b63996c950d91f68efdafecbe257eef4f19720cbb9e47f60523202440',
    'Look at its state in "My listings": only a live ad is shown to buyers. If it is live, check the place and the category you are browsing.'),
  jsonb_build_array('ad_find', 'am', '4fe93b5e89ef2d03b0d5132fcc375ae0', '6900a3ef1353fa109f5b1b81c582c12a1302cc6228b48332352d0c788f8ab223',
    '«የእኔ ማስታወቂያዎች» ውስጥ ሁኔታውን ይመልከቱ፤ ለገዢዎች የሚታየው የጸደቀ ማስታወቂያ ብቻ ነው። እየታየ ከሆነ የመረጡትን ቦታና ምድብ ያረጋግጡ።'),
  jsonb_build_array('ad_phone', 'en', 'cc65159fdbdbda0a3d94f42ed7ae9a04', '50dd1f548257d398086f5109063a503413ae850102f658003f3aabca0ba380e3',
    'Numbers in the text attract scammers. Choose how buyers reach you in the "Contact" step; signed-in buyers then press "Show contact".'),
  jsonb_build_array('ad_phone', 'am', '7828a624ff8d3883b4fc066468a300a3', '548f4692efc5b77d5cfa55179167731869eae2d6a8694e1ea29c801fdd7c51d2',
    'በጽሑፉ ውስጥ ያለ ቁጥር አጭበርባሪዎችን ይስባል። ገዢዎች እንዴት እንደሚያገኙዎት «አድራሻ» በሚለው ደረጃ ላይ ይምረጡ፤ የገቡ ገዢዎች «ግንኙነት አሳይ» የሚለውን ይጫናሉ።'),
  jsonb_build_array('ad_sold', 'en', 'b646be80eac17be9e98450790d2d7bc4', 'b8531f85ad910f19a15f6146db69289558cd256bf87bbe68ed034b64d5af7582',
    'Open the ad in "My listings" and press "Mark as sold". Buyers then stop writing about it.'),
  jsonb_build_array('ad_sold', 'am', 'fc1d23cbfb7a3b2dd7e140db9194fe2d', 'df0684de6b3505c42a6b62a922aa3998fb26d8520ab6d024acdf030807802e55',
    'ማስታወቂያውን «የእኔ ማስታወቂያዎች» ውስጥ ይክፈቱና «እንደተሸጠ ምልክት አድርግ» የሚለውን ይጫኑ። ከዚያ ገዢዎች ስለሱ መጻፍ ያቆማሉ።'),
  jsonb_build_array('buy_contact', 'en', 'c4ac4c4db32792ce65317efe9e960c0e', '2817b6dc8dddfb5f3d686369c10129d389a32ab2b3cb30a6d73dd776ee5331cb',
    'Open the ad and send a message, ask a question, or press "Show contact". You need to be signed in.'),
  jsonb_build_array('buy_contact', 'am', '6ee8a539f89124f6c5dc298e658f1889', '6e3f396a40df87861158883d68d86d1869d4156b6786236833e007664bd26acc',
    'ማስታወቂያውን ይክፈቱና መልእክት ይላኩ፣ ጥያቄ ይጠይቁ ወይም «ግንኙነት አሳይ» የሚለውን ይጫኑ። መግባት ያስፈልግዎታል።'),
  jsonb_build_array('buy_find', 'en', 'a8341a1165fc8de5630da04e2e8c9b21', '8122102444019499f4a6604a0e04467dac3e7b4dae8dd8990bc92576e00f2110',
    'Type it in the search box, or open a category. Then narrow the list with "Filters" and "Sort".'),
  jsonb_build_array('buy_find', 'am', '5142aca9f0dfad1136a702da381ba9e6', '3e58a43d102de57831e153a76d6e220684b90eb69fed235e1e6e20d830bcf1af',
    'በመፈለጊያው ሳጥን ውስጥ ይጻፉ ወይም ምድብ ይክፈቱ። ከዚያ «ማጣሪያዎች» እና «አደራደር» በሚሉት ዝርዝሩን ያጥብቡ።'),
  jsonb_build_array('buy_save', 'en', 'acdc88b8e3197af4a1dc9d4b01f12351', 'b727c57e6dee0b7b6002f9ff5dcca4347dd69fc28a324241fb3acb14d67c8c5e',
    'Press the heart on the ad. You find it again under "Saved".'),
  jsonb_build_array('buy_save', 'am', '968c87dfea2469504f645249709f26d6', '9040c3efd84dba5d62c2781a762270160b1bdcd55877f00518e730a5e703bbb3',
    'በማስታወቂያው ላይ ያለውን ልብ ይጫኑ። «የተቀመጡ» ውስጥ እንደገና ያገኙታል።'),
  jsonb_build_array('data_copy', 'en', '19ae2fa578376d79e25181f4ac984174', '8c21164fb61e1ac01ecdecaa5c448fb3c24c3b2080b9f83efc51f7cf2f40cb0a',
    'Contact us and choose "My personal data". We answer in "My requests".'),
  jsonb_build_array('data_copy', 'am', 'ef41a6f91e8cdd816332370513bcc9a4', 'ac3ba2c2472d839a7d6d5c668279bd7743bbad0a198788c84b892b0e731d6fa0',
    'ያግኙንና «የግል መረጃዬ» የሚለውን ይምረጡ። «ጥያቄዎቼ» ውስጥ እንመልስልዎታለን።'),
  jsonb_build_array('data_sell', 'en', 'ffdb32fd122be5beed631fdca292aa72', '2730237406ef461b346ac38ffa0d0dff0cfb9dd52227f33e46aba3503357695e',
    'The "Privacy Policy" says exactly who receives data and for what.'),
  jsonb_build_array('data_sell', 'am', 'ecee95c6e17f30aa42c4c87931da938c', 'caa021391e35d68a63dc43f8aa21687bc88cea127616d7fdb4cdeebc3361d922',
    'መረጃ ማን እንደሚደርሰውና ለምን እንደሆነ «የግላዊነት መመሪያ» በትክክል ይገልጻል።'),
  jsonb_build_array('data_terms', 'en', 'dc2da719bba436748a99129889d2fc01', '83960760760a6b265709abe3e804d883e0bcfc263c87231daabc329cdb5e2b5f',
    'In "Account", "Legal documents" shows each document and the day you agreed.'),
  jsonb_build_array('data_terms', 'am', 'f855ceb052c380e15de1e516440011d6', '403afec5466baeab11646a66e31ad5220c942fcf7ea97ae5d629b6651191ef90',
    '«አካውንት» ውስጥ «ሕጋዊ ሰነዶች» የሚለው እያንዳንዱን ሰነድና የተስማሙበትን ቀን ያሳያል።'),
  jsonb_build_array('data_what', 'en', '3f2f62a54a13d1c2a4072215228502be', 'da42459053f72c3800d17ee1a55fa794d9034cb3f367abf6655122d9b003ff2f',
    'The "Privacy Policy" lists what we keep and why. Buyers see your seller name and the contact ways you choose.'),
  jsonb_build_array('data_what', 'am', 'c243f4890ca9f86520b70327edc9fba9', '8d7dba0cd36c135140b700627ea3af3c364c489072dae5b9d18ed07c23f55343',
    'ምን እንደምናስቀምጥና ለምን እንደሆነ «የግላዊነት መመሪያ» ይገልጻል። ገዢዎች የሻጭ ስምዎንና የመረጧቸውን የመገናኛ መንገዶች ያያሉ።'),
  jsonb_build_array('msg_away', 'en', '10e5925f34ad59cdd5303f22b29bb228', 'ffe7f7d3513e78955447369ef91b6f146e828bb702f877b8a8f9379158304e45',
    'Set "Away mode" in "Seller settings". You can hide your ads, or keep them up with an answer for buyers.'),
  jsonb_build_array('msg_away', 'am', '9a832e8a94b258c50a23f56b6f00a8d4', '19b786be2da6823bc4038db86706c887b444b7ea9397f76697f735f0dd796f80',
    '«የሻጭ ቅንብሮች» ውስጥ «የእረፍት ጊዜ» የሚለውን ያስገቡ። ማስታወቂያዎችዎን መደበቅ ወይም ለገዢዎች መልስ ትተው እንዲታዩ ማድረግ ይችላሉ።'),
  jsonb_build_array('msg_block', 'en', '5549f4f0b4c577c437a52eacbcb31e0b', '45668eae344d119f57332713630c5875c1803dfb3ba1c588ffa035cf4d15f67a',
    'Open the conversation, press its options and choose "Block". That person can''t write to you any more.'),
  jsonb_build_array('msg_block', 'am', '0f43fe1b9303139e6a1eb6a70f507d53', 'a67d3a3c13e0b1fd108200fa488cfba44e88bb4ec9f8949ef7ef1b03cbfbadf5',
    'ውይይቱን ይክፈቱ፣ አማራጮቹን ይጫኑና «አግድ» የሚለውን ይምረጡ። ከዚያ በኋላ ሰውዬው ሊጽፍልዎት አይችልም።'),
  jsonb_build_array('msg_none', 'en', 'b156ed6e171e5a50fac6038428fa888a', '93a8fe3759d85fe3e14e70e296369fd11073bcd78c72cf025a3b1780ad90e0bf',
    'Give the seller a day. The ad shows how fast this seller usually answers. You can also press "Show contact", or look at a similar ad.'),
  jsonb_build_array('msg_none', 'am', 'c96ece648316fefce1c23a1abef64a75', 'e0537ca914df1d5199151d9387464b04b15e5716f12cc496988059f8db164ffd',
    'አንድ ቀን ይጠብቁ። ሻጩ ብዙውን ጊዜ በምን ያህል ጊዜ እንደሚመልስ በማስታወቂያው ላይ ይታያል። «ግንኙነት አሳይ» የሚለውን መጫን ወይም ተመሳሳይ ማስታወቂያ ማየትም ይችላሉ።'),
  jsonb_build_array('msg_replies', 'en', '7b1e8891d2149674859cc8d9cf39073a', '1f21a86e39fda74631f1cae85489fa1297ee0314ba0d5fa41805b4686961aa8a',
    'Save your usual answers under "Saved replies" in "Seller settings", and use them with one tap.'),
  jsonb_build_array('msg_replies', 'am', 'dbf31746e78134c7dd38afc221185cac', 'e5e19ecc1747b72eb9c5f322fc43e3a6d761d8993192b281b7c335d30773e6b4',
    'የተለመዱ መልሶችዎን «የሻጭ ቅንብሮች» ውስጥ «የተቀመጡ መልሶች» ላይ ያስቀምጡና በአንድ ንክኪ ይጠቀሙባቸው።'),
  jsonb_build_array('msg_report', 'en', 'cc9e0cf1356a98c339e512a791bd8b5f', 'ec78c33aad17f357dc4dc1a3e7411c530a3445e05b1248854f40610158f7638f',
    'Open the conversation, press its options and choose "Report". Pick the message and the reason. We look at every report.'),
  jsonb_build_array('msg_report', 'am', 'edef1144da8548f1f41c6b97c9914923', '87f79270ffc6dc1d954829f4d7ebb822db2ac49e0c392106f83a8cc493da0d6c',
    'ውይይቱን ይክፈቱ፣ አማራጮቹን ይጫኑና «ሪፖርት አድርግ» የሚለውን ይምረጡ። መልእክቱንና ምክንያቱን ይምረጡ። እያንዳንዱን እንመለከታለን።'),
  jsonb_build_array('msg_where', 'en', 'd4ae8cb06a23e0596a2baaa247b47ee7', '60d7a14191303afd4d6be05c3e33c4b64f8f0cd2d20fb6b6a0c5d9a56c90be8c',
    'Messages to sellers are in "Account", under "Messages". Messages from buyers are in "Seller Centre", under "Messages".'),
  jsonb_build_array('msg_where', 'am', '8526a29ee0fb055e651dd6a314acdda9', '38367659fd79db18da12277878bb9a757b6fc9e637a70da55d629bdea7512a0f',
    'ለሻጮች የላኳቸው «አካውንት» ውስጥ «መልእክቶች» ላይ ናቸው። ከገዢዎች የመጡት «የሻጭ ማዕከል» ውስጥ «መልእክቶች» ላይ ናቸው።'),
  jsonb_build_array('post_cost', 'en', 'c6f51c73b58a918930631e6bc2e1c1c7', '6e7b0b9ea87fea1bdfe8155fee70b9ad4367bd10478716ca5ac0e8d9b7555ab0',
    'Regular ads are free. Each market lets you keep a number of them live at the same time. "My listings" shows how many you have left.'),
  jsonb_build_array('post_cost', 'am', 'ac753da1e3c54800290cd2df502e6f13', 'd8ab9854272b7c265c9a11032c504c9ed3bb4401c51c7db75de6fc17947a03fe',
    'መደበኛ ማስታወቂያ ነጻ ነው። በእያንዳንዱ ገበያ በአንድ ጊዜ የተወሰነ ቁጥር ያላቸው ማስታወቂያዎች እንዲታዩ ማድረግ ይችላሉ። ምን ያህል እንደቀረዎት «የእኔ ማስታወቂያዎች» ላይ ይታያል።'),
  jsonb_build_array('post_how', 'en', '15e5359e1ced61ac74997dc319076032', '44a65e9035f5d4a7006bdcb6af304634b365c791a9d7b1863ef492e153c2285d',
    'Press "Post listing" and follow the eight steps: "Category", "Photos", "Specifications", "Title and description", "Price", "Place", "Contact", "Review". Your draft saves itself, so you can stop and come back.'),
  jsonb_build_array('post_how', 'am', '55a1e12809e9094a596b9a68a2f78904', '9bd2597633adcdd30590653cc7aedd5d8c97aa331a1278bb85c35ca5f5f8fdcf',
    '«ማስታወቂያ ይለጥፉ» የሚለውን ይጫኑና ስምንቱን ደረጃዎች ይከተሉ፦ «ምድብ»፣ «ፎቶዎች»፣ «ዝርዝሮች»፣ «አርዕስት እና መግለጫ»፣ «ዋጋ»፣ «ቦታ»፣ «አድራሻ»፣ «ገምግም»። ረቂቁ በራሱ ይቀመጣል፤ አቁመው በኋላ መቀጠል ይችላሉ።'),
  jsonb_build_array('safe_report_ad', 'en', 'ad5c57f64f390f7ed3f3d81faac96fea', 'd7db276c75e1d733db1a65c9fdd887a5073d774e20b745f9197d41c2c58a1e3a',
    'Open the ad and press "Report this ad". Choose the reason. We look at every report.'),
  jsonb_build_array('safe_report_ad', 'am', '3766b2b153b34b258af8ce7fd8a0ba30', 'db3fc4dadd8a438b9cf269508e2b65a0d807ba884c34ae35e1831abadc01a42b',
    'ማስታወቂያውን ይክፈቱና «ማስታወቂያውን ሪፖርት አድርግ» የሚለውን ይጫኑ። ምክንያቱን ይምረጡ። እያንዳንዱን እንመለከታለን።'),
  jsonb_build_array('shop_open', 'en', '3749018fa854d42e7fe7375f9871b06d', '5ab45dd0e82332e20c6998bc68f143228a9e3be3d9cfe0b44a391858ddb305c2',
    'When shops are open in your market, "Seller Centre" offers to open one under your seller name.'),
  jsonb_build_array('shop_open', 'am', 'f30a174625dcd00f094bcc4252ee8117', 'a63f0626b9f0665b91ca8b7527661863cee04039835797cf10c4768209fe05b0',
    'በገበያዎ ሱቅ ሲጀመር፣ «የሻጭ ማዕከል» በሻጭ ስምዎ ሱቅ እንዲከፍቱ ያቀርብልዎታል።')
));

-- >>> BEGIN PROOF cursor-stage3-x7-file-3
-- (a) closed; (b) a row holding the expected text changes, a row staff changed does not, a row of a key outside the
-- list stays, and nothing but the answer changes; (c) a second run changes nothing; (d) a text that is not its sha256
-- is refused
DO $proof$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_k     text;
  v_lang  text;
  v_keys  text[];
  v_rows  jsonb;
  v_got   text;
  v_state text;
  v_msg   text;
BEGIN
  BEGIN
    v_k := 'e2e_' || translate(substr(v_hex, 1, 12), '0123456789', 'ghijkmnopr');
    v_keys := ARRAY[v_k || '_a', v_k || '_b', v_k || '_c'];
    -- (a)
    IF has_function_privilege('authenticated', 'public.desk_help_names_core(jsonb, text[])', 'EXECUTE')
       OR has_function_privilege('anon', 'public.desk_help_names_core(jsonb, text[])', 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 3 proof (a): the work is open to a browser';
    END IF;
    SELECT g.code INTO v_lang FROM public.languages g WHERE g.is_base AND g.enabled_public;
    IF v_lang IS NULL THEN RAISE EXCEPTION 'cursor-stage3-x7 file 3 proof: no base language on the site'; END IF;
    INSERT INTO public.desk_answers (key, language, question, answer, button, is_on) VALUES
      (v_keys[1], v_lang, 'e2e question', 'e2e expected', 'e2e button', false),
      (v_keys[2], v_lang, 'e2e question', 'e2e changed by staff', NULL, false),
      (v_keys[3], v_lang, 'e2e question', 'e2e expected', NULL, false);
    SELECT jsonb_agg(jsonb_build_array(k, v_lang, md5('e2e expected'),
                                       encode(sha256(convert_to('e2e new', 'UTF8')), 'hex'), 'e2e new'))
      INTO v_rows FROM unnest(v_keys) k;
    -- (b)
    v_got := public.desk_help_names_core(v_rows, v_keys[1:2])::text;
    v_got := v_got || ' ' || (
      SELECT string_agg(a.answer || ':' || a.question || ':' || coalesce(a.button, '-') || ':' || a.is_on::text, ','
                        ORDER BY array_position(v_keys, a.key))
        FROM public.desk_answers a WHERE a.key = ANY (v_keys));
    IF v_got IS DISTINCT FROM '1 e2e new:e2e question:e2e button:false,e2e changed by staff:e2e question:-:false,'
                              || 'e2e expected:e2e question:-:false' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 3 proof (b): the rows answered %', v_got;
    END IF;
    -- (c)
    v_got := public.desk_help_names_core(v_rows, v_keys[1:2])::text;
    IF v_got IS DISTINCT FROM '0' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 3 proof (c): a second run changed % rows', v_got;
    END IF;
    -- (d)
    BEGIN
      PERFORM public.desk_help_names_core(jsonb_build_array(jsonb_build_array(v_keys[3], v_lang, md5('e2e expected'),
        encode(sha256(convert_to('e2e new', 'UTF8')), 'hex'), 'e2e other')), v_keys);
      v_got := 'taken';
    EXCEPTION WHEN raise_exception THEN
      v_got := 'refused';
    END;
    v_got := v_got || ' ' || (SELECT a.answer FROM public.desk_answers a WHERE a.key = v_keys[3]);
    IF v_got IS DISTINCT FROM 'refused e2e expected' THEN
      RAISE EXCEPTION 'cursor-stage3-x7 file 3 proof (d): a text that differs was %', v_got;
    END IF;
    RAISE EXCEPTION 'cursor-stage3-x7-file-3-proof-ok';
  END;
EXCEPTION WHEN raise_exception THEN
  GET STACKED DIAGNOSTICS v_state = RETURNED_SQLSTATE, v_msg = MESSAGE_TEXT;
  IF v_state <> 'P0001' OR v_msg <> 'cursor-stage3-x7-file-3-proof-ok' THEN
    RAISE;
  END IF;
  IF EXISTS (SELECT 1 FROM public.desk_answers a WHERE a.key = ANY (v_keys)) THEN
    RAISE EXCEPTION 'cursor-stage3-x7 file 3 proof: a scratch row survived the rollback';
  END IF;
END
$proof$;
-- <<< END PROOF cursor-stage3-x7-file-3

DROP FUNCTION public.desk_help_names_core(jsonb, text[]);
INSERT INTO public.migration_marks (version) VALUES ('20261230130200') ON CONFLICT DO NOTHING;
