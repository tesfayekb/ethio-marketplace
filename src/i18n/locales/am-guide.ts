import type { enGuide } from "./en-guide";

/** P-1c (D313) — the Guide layer in Amharic; typed to every English guide key (en-guide.ts). */
export const amGuide: { [K in keyof typeof enGuide]: string } = {
  "admin.safety.agePhrases.guide.what":
    "ጽሑፍ ሲነበብ የሚያገለግሉ በአንደኛ ሰው የተነገሩ የዕድሜና የትምህርት ክፍል ሐረጎች። ሐረግ ብቻውን ምንም አይወስንም።",
  "admin.safety.agePhrases.guide.col.form": "ሐረጉ፤ ዕድሜ የሚናገር ከሆነ ከቁጥሩ ቦታ ጋር።",
  "admin.safety.agePhrases.guide.col.language": "የዚህ ሐረግ ቋንቋ።",
  "admin.safety.agePhrases.guide.col.kind": "ዕድሜ ወይም የትምህርት ክፍል።",
  "admin.safety.agePhrases.guide.col.market": "አንድ ገበያ ወይም ሁሉም ገበያ።",
  "admin.safety.agePhrases.guide.col.on": "ሐረጉ አሁን ሥራ ላይ መሆን አለመሆኑ።",
  "admin.safety.agePhrases.guide.how": "ሐረግ ይጨምሩ ወይም በማስተካከያው ማንኛውንም ክፍል ይቀይሩ፤ ከዚያ ያስቀምጡ።",
  "admin.safety.agePhrases.guide.next": "ወደ የደህንነት አጠቃላይ እይታ ይመለሱ።",
  "sellerShop.guide.what": "ሱቅዎና በስሙ ለገዢዎች የሚመልሱ ሰዎች።",
  "sellerShop.guide.part.open": "ሱቆች በገበያዎ ሲከፈቱ በሻጭ ስምዎ ሱቅ ይክፈቱ።",
  "sellerShop.guide.part.join": "ወደ ሱቅ ለመቀላቀል አንድ ጊዜ የሚሠራ ኮድ ወስደው ለሱቁ ባለቤት ይስጡ።",
  "sellerShop.guide.part.people": "ባለቤቱ ሰዎችን ይጨምራሉ፣ ሚናቸውን ይቀይራሉ፣ ያስወግዳሉ።",
  "sellerShop.guide.part.activity": "ባለቤቱ ምን እንደተደረገና ማን እንደቀየረው ያያሉ።",
  "sellerShop.guide.how": "ሰው ከመጨመርዎ በፊት ኮዱን ያረጋግጡ። ሰው ከማስወገድ ወይም ሱቁን ከመዝጋት በፊት ያረጋግጡ።",
  "sellerShop.guide.next": "የጋራ መልእክቶቹን ከፍተው እያንዳንዱን ውይይት ማን እንደሚይዘው ይምረጡ።",
  "admin.safety.readings.guide.what": "በሰው በድጋሚ የተነበቡ የምርመራ ውሳኔዎች፣ የቆየው መጀመሪያ።",
  "admin.safety.readings.guide.how":
    "ምልክት ያልተደረገባቸውን ወይም የተደረገባቸውን ንባቦች ይምረጡ። ከምክንያት ጋር ትክክል ወይም ስህተት ብለው ምልክት ለማድረግ የረድፉን ተግባራት ይክፈቱ።",
  "admin.safety.readings.guide.next": "የውሳኔ መዝገቡን ያንብቡ።",
  "admin.safety.readings.guide.col.ad": "የማስታወቂያው ርዕስ፣ መክፈት ሲችሉ ብቻ ከአገናኝ ጋር።",
  "admin.safety.readings.guide.col.market": "ማስታወቂያው የሆነበት ገበያ።",
  "admin.safety.readings.guide.col.pass": "የደንቦች፣ የመጀመሪያ፣ የሁለተኛ፣ የይግባኝ ወይም የሰው ዙር።",
  "admin.safety.readings.guide.col.decision": "የተመዘገበው ውሳኔ፣ ወይም «ውሳኔ የለም»።",
  "admin.safety.readings.guide.col.codes": "የምርመራ ኮዶቹ፣ ሳጥኖቹና ማስረጃዎቹ፣ እንደ ጽሑፍ የሚታዩ።",
  "admin.safety.readings.guide.col.reason": "ውድቅ ማድረግ፣ አለመስማማት ወይም ናሙና።",
  "admin.safety.readings.guide.col.applied": "ብይኑ የተፈጸመበት ጊዜ፣ ወይም «የለም»።",
  "admin.safety.readings.guide.col.mark":
    "ትክክል ወይም ስህተት፣ ከምልክት አድራጊውና ከቀኑ ጋር፤ ያለበለዚያ «ገና ምልክት አልተደረገበትም»።",
  "admin.safety.readings.guide.col.risk": "የተመዘገበው ስጋት፣ ንባቡ ሲያካትተው ብቻ፤ ምንም እሴት ካልተመዘገበ «የለም»።",

  "admin.safety.log.guide.what":
    "የተመዘገቡ የምርመራ ብይኖች፣ አዲሱ መጀመሪያ፤ የአንድ ማስታወቂያ ብይኖች ከመጀመሪያው እስከ መጨረሻው ይታያሉ።",
  "admin.safety.log.guide.how": "በውሳኔና በቀን ያጣሩ። የአንድን ማስታወቂያ ታሪክ ለማንበብ ከ«ልዩ ጉዳዮች» «ብይኖቹ»ን ይክፈቱ።",
  "admin.safety.log.guide.next": "የ«ልዩ ጉዳዮች» ዝርዝሮችን ያንብቡ።",
  "admin.safety.log.guide.col.when": "ብይኑ የተመዘገበበት ጊዜ።",
  "admin.safety.log.guide.col.ad": "የማስታወቂያው መለያ፣ መክፈት ሲችሉ ከ«ማስታወቂያውን ክፈት» ጋር።",
  "admin.safety.log.guide.col.pass": "የደንቦች፣ የመጀመሪያ፣ የሁለተኛ፣ የይግባኝ ወይም የሰው ዙር።",
  "admin.safety.log.guide.col.decision": "የተመዘገበው ውሳኔ፣ ወይም «ውሳኔ የለም»።",
  "admin.safety.log.guide.col.codes": "የምርመራ ኮዶቹ፣ ሳጥኖቹና ማስረጃዎቹ፣ እንደ ጽሑፍ የሚታዩ።",
  "admin.safety.log.guide.col.language": "የተለየው ቋንቋ ስም፣ ወይም «አልተለየም»።",
  "admin.safety.log.guide.col.blocked": "አቅራቢው መልሱን አግዶ እንደሆነ።",
  "admin.safety.log.guide.col.rules": "የደንቦቹ ስሪት፣ ወይም «የለም»።",
  "admin.safety.log.guide.col.model": "የሞዴሉ ስም፣ ወይም «የለም»።",
  "admin.safety.log.guide.col.outcome": "«ተፈጽሟል»፣ «በሙከራ ብቻ» ወይም «አልተፈጸመም»።",
  "admin.safety.log.guide.col.risk": "የተመዘገበው ስጋት፣ ንባቡ ሲያካትተው ብቻ፤ ምንም እሴት ካልተመዘገበ «የለም»።",

  "admin.safety.exceptions.held.guide.what": "ለሰው ውሳኔ የተያዙ ማስታወቂያዎች፣ አሮጌው መጀመሪያ።",
  "admin.safety.exceptions.held.guide.col.ad": "ማስታወቂያውና እንደ ከባድ የተያዘ መሆኑ።",
  "admin.safety.exceptions.held.guide.col.market": "ማስታወቂያው የሚገኝበት ገበያ።",
  "admin.safety.exceptions.held.guide.col.at": "ማስታወቂያው ውሳኔ መጠበቅ የጀመረበት ጊዜ።",
  "admin.safety.exceptions.held.guide.col.codes": "የምርመራ ኮዶቹ፣ ሳጥኖቹና ማስረጃዎቹ፣ እንደ ጽሑፍ የሚታዩ።",
  "admin.safety.exceptions.held.guide.how":
    "ማስታወቂያውን ለመልቀቅ ወይም ውድቅ ለማድረግ የረድፉን ምናሌ ይክፈቱ፤ ምክንያት ይጻፉና የማረጋገጫ ኮድዎን ያስገቡ።",
  "admin.safety.exceptions.held.guide.next": "የደህንነት አጠቃላይ እይታውን ያንብቡ።",
  "admin.safety.exceptions.appeals.guide.what": "የሰው ውሳኔ የሚጠብቁ ይግባኞች፣ አሮጌው መጀመሪያ።",
  "admin.safety.exceptions.appeals.guide.col.ad": "የይግባኙ ደረጃና የሰውዬው ዓረፍተ ነገር፣ እንደ ጽሑፍ የሚታይ።",
  "admin.safety.exceptions.appeals.guide.col.market": "ይግባኝ የተባለበት ማስታወቂያ የሚገኝበት ገበያ።",
  "admin.safety.exceptions.appeals.guide.col.at": "ሰውዬው ይህን ይግባኝ የጠየቀበት ጊዜ።",
  "admin.safety.exceptions.appeals.guide.col.codes": "የምርመራ ኮዶቹ፣ ሳጥኖቹና ማስረጃዎቹ፣ እንደ ጽሑፍ የሚታዩ።",
  "admin.safety.exceptions.appeals.guide.how":
    "ውድቅነቱን ለማጽናት ወይም ለመሻር የረድፉን ምናሌ ይክፈቱ፤ ምክንያት ይጻፉና የማረጋገጫ ኮድዎን ያስገቡ።",
  "admin.safety.exceptions.appeals.guide.next": "የደህንነት አጠቃላይ እይታውን ያንብቡ።",

  "admin.screening.guide.col.seller": "የሻጩ የሕዝብ ስም — እንደ ንግድ ሲለጥፉ የንግዱ ስም — እና ማየት ሲፈቀድልዎ ኢሜይላቸው።",
  "admin.monetisation.markets.guide.what":
    "በየሀገሩ አንድ ረድፍ፣ ከዚያም የራሱ ረድፍ ለሌለው ማንኛውም ሀገር ነባሪ ረድፍ። እያንዳንዱ ረድፍ እዚያ ያሉ ሻጮች በነጻ ምን እንደሚያገኙ እና የሚከፈልባቸው ደረጃዎች መብራታቸውን ይወስናል።",
  "admin.monetisation.markets.guide.col.market":
    "ይህ ረድፍ የሚመለከተው ሀገር፤ ነባሪው ረድፍ የራሱ ረድፍ የሌለውን እያንዳንዱን ሀገር ይሸፍናል።",
  "admin.monetisation.markets.guide.col.freeAds":
    "በዚህ ገበያ ያለ ሻጭ ያለ ክፍያ ስንት መደበኛ ማስታወቂያዎችን በአንድ ጊዜ ሊያስተላልፍ እንደሚችል።",
  "admin.monetisation.markets.guide.col.includedReach":
    "በዚህ ገበያ ያለ እያንዳንዱ ማስታወቂያ ሳይከፍል የሚያገኘው ተደራሽነት።",
  "admin.monetisation.markets.guide.col.paidLevels":
    "እዚህ ያሉ ሻጮች ከፍ ያለ ደረጃ መግዛት ይችሉ እንደሆነ፤ ጠፍቶ ከሆነ እያንዳንዱ ደረጃ ያለ ክፍያ ይቀመጣል።",
  "admin.monetisation.markets.guide.col.launch":
    "የሚከፈልባቸው ደረጃዎች ሲበሩ እያንዳንዱ ሻጭ የሚቀበለው የነጻ ጥቅል ክሬዲቶች እና ቀናት።",
  "admin.monetisation.markets.guide.col.since": "እዚህ የሚከፈልባቸው ደረጃዎች የበሩበት ቀን፤ ጠፍተው እያሉ ባዶ ነው።",
  "admin.monetisation.markets.guide.col.createdBy": "ይህን ረድፍ የጨመረው ማን ነው።",
  "admin.monetisation.markets.guide.col.updatedBy": "ይህን ረድፍ በመጨረሻ የቀየረው ማን ነው።",
  "admin.monetisation.markets.guide.col.updated": "ይህ ረድፍ በመጨረሻ የተቀየረበት ጊዜ።",
  "admin.monetisation.markets.guide.how":
    "«ገበያ ጨምር» ረድፍ ለሌለው ሀገር ረድፍ ይከፍታል፤ ነባሪው ረድፍ ሊወገድ አይችልም። «አርትዕ» ረድፍን ይቀይራል፤ የሚከፈልባቸውን ደረጃዎች ማብራት የመክፈቻ ጥቅል (ክሬዲቶች እና ቀናት) ያስፈልገዋል። ረድፍ በፍጹም አይሰረዝም — በምትኩ የሚከፈልባቸውን ደረጃዎች ያጥፉ።",
  "admin.monetisation.markets.guide.next": "ሻጮች ሊገዙ የሚችሉትን ደረጃዎች እና ጥቅሞቻቸውን ይመልከቱ።",
  "admin.monetisation.levels.guide.what":
    "ማስታወቂያ ሊኖረው የሚችለው ደረጃዎች — መደበኛ፣ የተለየ፣ ፕሪሚየም እና እርስዎ የሚጨምሩት ማንኛውም። ደረጃ ማስታወቂያ ምን ያህል እንደሚቆይ፣ ስንት ፎቶ እንደሚይዝ፣ የት እንደሚቀመጥ እና ምልክት እንደሚኖረው ይወስናል። ልዩ ጥቅሞቹን እና ዋጋዎቹን ለማስቀመጥ ደረጃውን ይክፈቱ።",
  "admin.monetisation.levels.guide.col.name": "ሻጮች በየቋንቋው የሚያዩት ስም።",
  "admin.monetisation.levels.guide.col.price":
    "የደረጃው የአሁን ዋጋ፦ አጠቃላይ ዋጋው፣ እና በሥራ ላይ ያሉ ልዩ ዋጋዎች ብዛት። «እስካሁን ዋጋ የለም» ማለት ሻጮች ሊገዙት አይችሉም ማለት ነው።",
  "admin.monetisation.levels.guide.col.key":
    "የደረጃው በስርዓቱ ውስጥ ያለው ቋሚ መለያ፤ አንዴ ከተቀመጠ በኋላ በፍጹም አይቀየርም።",
  "admin.monetisation.levels.guide.col.days": "ደረጃው በነባሪነት ስንት ቀን እንደሚቆይ።",
  "admin.monetisation.levels.guide.col.photos": "በዚህ ደረጃ ያለ ማስታወቂያ ስንት ፎቶ ሊይዝ እንደሚችል።",
  "admin.monetisation.levels.guide.col.placement":
    "በዚህ ደረጃ ያሉ ማስታወቂያዎች የት እንደሚታዩ፦ መደበኛ፣ የጎላ ወይም በመጀመሪያ።",
  "admin.monetisation.levels.guide.col.badge": "በዚህ ደረጃ ያሉ ማስታወቂያዎች ምልክት እንደሚኖራቸው።",
  "admin.monetisation.levels.guide.col.cities": "ደረጃ የከተማ ገደብ የለውም፤ ተደራሽነቱ ያስቀምጠዋል።",
  "admin.monetisation.levels.guide.col.regions": "ደረጃ የክልል ገደብ የለውም፤ ተደራሽነቱ ያስቀምጠዋል።",
  "admin.monetisation.levels.guide.col.countries": "ደረጃ የሀገር ገደብ የለውም፤ ተደራሽነቱ ያስቀምጠዋል።",
  "admin.monetisation.levels.guide.col.enabled":
    "ሻጮች ይህን ደረጃ አሁንም ማግኘት ይችሉ እንደሆነ፤ ጠፍቶ ከሆነ በየትም ቦታ አይታይም።",
  "admin.monetisation.levels.guide.col.selfServe": "ሻጭ ይህን ደረጃ ያለ ሠራተኞች ብቻውን መግዛት ይችል እንደሆነ።",
  "admin.monetisation.levels.guide.col.extends": "ይህን ደረጃ መግዛት የማስታወቂያውን ቆይታም ያራዝም እንደሆነ።",
  "admin.monetisation.levels.guide.col.sort": "ሻጮች በሚያዩት ቅደም ተከተል ውስጥ የደረጃው ቦታ።",
  "admin.monetisation.levels.guide.col.createdBy": "ይህን ደረጃ የጨመረው ማን ነው።",
  "admin.monetisation.levels.guide.col.updatedBy": "ይህን ደረጃ በመጨረሻ የቀየረው ማን ነው።",
  "admin.monetisation.levels.guide.col.updated": "ይህ ደረጃ በመጨረሻ የተቀየረበት ጊዜ።",
  "admin.monetisation.levels.guide.how":
    "«ደረጃ ጨምር» በመለያው፣ በስሞቹ እና በጥቅሞቹ ደረጃ ይፈጥራል። «አርትዕ» ከመለያው በስተቀር ሁሉንም ይቀይራል። ደረጃ ይጠፋል እንጂ በፍጹም አይወገድም፤ ስለዚህ ያለው ማስታወቂያዎች ታሪካቸውን ይጠብቃሉ። ለዚህ ደረጃ ልዩ ጥቅሞችን እና ዋጋዎችን ለመጨመር ረድፉን ይክፈቱ።",
  "admin.monetisation.levels.guide.next": "የተደራሽነት ምርቶችን ያስቀምጡ — ማስታወቂያ የት እንደሚታይ።",
  "admin.monetisation.reach.guide.what":
    "የተደራሽነት ምርቶች — ማስታወቂያ እስከ የት እንደሚታይ፦ ከተማው፣ መላው ሀገር ወይም ዓለም አቀፍ። ተደራሽነት ቆይታ ብቻ አለው፤ ጥቅሞቹ ከማስታወቂያው ደረጃ ይመጣሉ። ዋጋዎቹን ለማስቀመጥ ተደራሽነቱን ይክፈቱ።",
  "admin.monetisation.reach.guide.col.name": "ሻጮች በየቋንቋው የሚያዩት ስም።",
  "admin.monetisation.reach.guide.col.price":
    "የተደራሽነቱ የአሁን ዋጋ፦ አጠቃላይ ዋጋው፣ እና በሥራ ላይ ያሉ ልዩ ዋጋዎች ብዛት። «እስካሁን ዋጋ የለም» ማለት ሻጮች ሊገዙት አይችሉም ማለት ነው።",
  "admin.monetisation.reach.guide.col.key":
    "የተደራሽነቱ በስርዓቱ ውስጥ ያለው ቋሚ መለያ፤ አንዴ ከተቀመጠ በኋላ በፍጹም አይቀየርም።",
  "admin.monetisation.reach.guide.col.days": "ተደራሽነቱ ስንት ቀን እንደሚቆይ።",
  "admin.monetisation.reach.guide.col.enabled":
    "ሻጮች ይህን ተደራሽነት አሁንም ማግኘት ይችሉ እንደሆነ፤ ጠፍቶ ከሆነ በየትም ቦታ አይታይም።",
  "admin.monetisation.reach.guide.col.selfServe": "ሻጭ ይህን ተደራሽነት ያለ ሠራተኞች ብቻውን መግዛት ይችል እንደሆነ።",
  "admin.monetisation.reach.guide.col.extends": "ይህን ተደራሽነት መግዛት የማስታወቂያውን ቆይታም ያራዝም እንደሆነ።",
  "admin.monetisation.reach.guide.col.sort": "ሻጮች በሚያዩት ቅደም ተከተል ውስጥ የተደራሽነቱ ቦታ።",
  "admin.monetisation.reach.guide.col.createdBy": "ይህን ተደራሽነት የጨመረው ማን ነው።",
  "admin.monetisation.reach.guide.col.updatedBy": "ይህን ተደራሽነት በመጨረሻ የቀየረው ማን ነው።",
  "admin.monetisation.reach.guide.col.updated": "ይህ ተደራሽነት በመጨረሻ የተቀየረበት ጊዜ።",
  "admin.monetisation.reach.guide.col.photos": "ተደራሽነት የፎቶ ገደብ የለውም፤ ደረጃው ያስቀምጠዋል።",
  "admin.monetisation.reach.guide.col.placement": "ተደራሽነት አቀማመጥ የለውም፤ ደረጃው ያስቀምጠዋል።",
  "admin.monetisation.reach.guide.col.badge": "ተደራሽነት ምልክት የለውም፤ ደረጃው ያስቀምጠዋል።",
  "admin.monetisation.reach.guide.col.cities":
    "በዚህ ተደራሽነት ያለ ማስታወቂያ ስንት ከተሞች ሊሸፍን እንደሚችል፤ ባዶ ማለት ገደብ የለም።",
  "admin.monetisation.reach.guide.col.regions":
    "በዚህ ተደራሽነት ያለ ማስታወቂያ ስንት ክልሎች ሊሸፍን እንደሚችል፤ ባዶ ማለት ገደብ የለም።",
  "admin.monetisation.reach.guide.col.countries":
    "በዚህ ተደራሽነት ያለ ማስታወቂያ ስንት ሀገራት ሊሸፍን እንደሚችል፤ ባዶ ማለት ገደብ የለም።",
  "admin.monetisation.reach.guide.how":
    "«ተደራሽነት ጨምር» በመለያው፣ በስሞቹ እና በቀናቱ ተደራሽነት ይፈጥራል፤ በተደራሽነት ላይ ጥቅሞች አይፈቀዱም። «አርትዕ» ከመለያው በስተቀር ሁሉንም ይቀይራል። ተደራሽነት ይጠፋል እንጂ በፍጹም አይወገድም። ዋጋዎቹን ለመጨመር ረድፉን ይክፈቱ።",
  "admin.monetisation.reach.guide.next": "የሚከፈልባቸው ደረጃዎች በበሩበት በእያንዳንዱ ገበያ ለእያንዳንዱ ምርት ዋጋ ይስጡ።",
  "admin.monetisation.levelOverrides.guide.what":
    "የዚህ ደረጃ ጥቅሞች ለአንድ ዋና ምድብ፣ ለአንድ ሀገር ወይም ለሁለቱም። ባዶ ክፍል የደረጃውን የራሱን እሴት ይጠብቃል። ንዑስ ምድብ የዋና ምድቡን ረድፍ ይከተላል።",
  "admin.monetisation.levelOverrides.guide.col.scope":
    "ይህ ረድፍ የሚመለከተው፦ አንድ ገበያ፣ አንድ ምድብ ወይም ሁለቱንም።",
  "admin.monetisation.levelOverrides.guide.col.days":
    "ደረጃው እዚህ ስንት ቀን እንደሚቆይ፤ ባዶ ከሆነ የደረጃውን ነባሪ ይጠብቃል።",
  "admin.monetisation.levelOverrides.guide.col.photos":
    "ማስታወቂያ እዚህ ስንት ፎቶ ሊይዝ እንደሚችል፤ ባዶ ከሆነ የደረጃውን ነባሪ ይጠብቃል።",
  "admin.monetisation.levelOverrides.guide.col.placement":
    "ማስታወቂያዎች እዚህ የት እንደሚታዩ፤ ባዶ ከሆነ የደረጃውን አቀማመጥ ይጠብቃል።",
  "admin.monetisation.levelOverrides.guide.col.badge":
    "ማስታወቂያዎች እዚህ ምልክቱን እንደሚኖራቸው፤ ባዶ ከሆነ የደረጃውን ቅንብር ይጠብቃል።",
  "admin.monetisation.levelOverrides.guide.col.createdBy": "ይህን ረድፍ የጨመረው ማን ነው።",
  "admin.monetisation.levelOverrides.guide.col.updatedBy": "ይህን ረድፍ በመጨረሻ የቀየረው ማን ነው።",
  "admin.monetisation.levelOverrides.guide.col.updated": "ይህ ረድፍ በመጨረሻ የተቀየረበት ጊዜ።",
  "admin.monetisation.levelOverrides.guide.how":
    "«ልዩ ጥቅሞች ጨምር» ገበያውን እና ምድቡን መርጦ ቢያንስ አንድ ክፍል ያስቀምጣል። «አርትዕ» ክፍሎቹን ይቀይራል። «አጥፋ» (ቀይ) ረድፉን ያስወግዳል እና ማስታወቂያዎች ወደ ደረጃው የራሱ ጥቅሞች ይመለሳሉ። ረድፎች ሲደራረቡ ሁለቱንም የሚጠቅሰው ረድፍ ያሸንፋል፣ ከዚያ የገበያው፣ ከዚያ የምድቡ።",
  "admin.monetisation.levelOverrides.guide.next": "የዚህን ደረጃ ዋጋዎች ይጨምሩ።",
  "admin.monetisation.productPrices.guide.what":
    "ይህ ምርት በገበያ እና በምድብ፣ ለተወሰነ ጊዜ ምን ያህል እንደሚያስከፍል። ሻጮች በክሬዲት ይከፍላሉ፤ የገንዘቡ መጠን ለኋላ ክፍያ ተጠብቆ ይቀመጣል። ትክክለኛ ዋጋ ከሌለ ሻጭ በዚያ ገበያ ይህን ምርት መግዛት አይችልም።",
  "admin.monetisation.productPrices.guide.col.scope":
    "ይህ ዋጋ የሚሸፍነው ገበያ እና ምድብ፤ «እያንዳንዱ ገበያ» እና «እያንዳንዱ ምድብ» መጠባበቂያዎቹ ናቸው።",
  "admin.monetisation.productPrices.guide.col.amount": "የገንዘብ ዋጋው፣ ወይም 0 ሲሆን ነጻ።",
  "admin.monetisation.productPrices.guide.col.creditCost": "ሻጭ በዚህ ምርት ላይ ስንት ክሬዲት እንደሚያወጣ።",
  "admin.monetisation.productPrices.guide.col.from": "ይህ ዋጋ የሚጀምርበት ቀን።",
  "admin.monetisation.productPrices.guide.col.to":
    "ይህ ዋጋ የሚያበቃበት ቀን፤ «ክፍት» ማለት መጨረሻ አልተቀመጠም ማለት ነው።",
  "admin.monetisation.productPrices.guide.col.used":
    "ሻጮች ይህን ዋጋ ስንት ጊዜ እንደከፈሉ፤ ጥቅም ላይ የዋለ ዋጋ ከእንግዲህ ሊስተካከል አይችልም።",
  "admin.monetisation.productPrices.guide.col.createdBy": "ይህን ዋጋ የጨመረው ማን ነው።",
  "admin.monetisation.productPrices.guide.col.updatedBy": "ይህን ዋጋ በመጨረሻ የቀየረው ማን ነው።",
  "admin.monetisation.productPrices.guide.col.updated": "ይህ ዋጋ በመጨረሻ የተቀየረበት ጊዜ።",
  "admin.monetisation.productPrices.guide.how":
    "«ዋጋ ጨምር» ገበያውን፣ ምድቡን እና ጊዜውን ይመርጣል፤ የአንድ ወሰን ሁለት ዋጋዎች በጊዜ በፍጹም አይደራረቡም። ዋጋው ጥቅም ላይ ሳይውል እና ንቁ እያለ «አርትዕ» ይቻላል። «አብቃ» (ቀይ) ንቁ ዋጋን ዛሬ ይዘጋል — ረድፉ እንደ መዝገብ ይቆያል። እዚህ ምንም አይሰላም፦ ሻጭ የሚከፍለው በጣም የተለየው ትክክለኛ ረድፍ ነው።",
  "admin.monetisation.productPrices.guide.next": "የነጻውን ዕቅድ የመለጠፍ ገደቦች ይመልከቱ።",
  "admin.rates.guide.what":
    "ማስታወቂያ ወይም ገበያ ለሚጠቀምበት ለእያንዳንዱ ገንዘብ አንድ ረድፍ። እያንዳንዱ ረድፍ አገልግሎቱ የሰጠውን ተመን፣ ካለ በእጅ የተቀመጠውን ተመን እና በተለያዩ ገንዘቦች ያሉ ዋጋዎችን ለማነጻጸር አሁን በሥራ ላይ ያለውን ተመን ያሳያል።",
  "admin.rates.guide.col.currency": "የገንዘቡ ኮድ።",
  "admin.rates.guide.col.service":
    "ከተመን አገልግሎቱ የመጣው የቅርብ ጊዜ ተመን፦ ለአንድ የማመሳከሪያ ገንዘብ አሃድ የዚህ ገንዘብ መጠን። አገልግሎቱ ምንም ካልሰጠ ባዶ ነው።",
  "admin.rates.guide.col.day": "የአገልግሎቱ ተመን ቀን።",
  "admin.rates.guide.col.hand":
    "ሠራተኞች በእጅ ያስቀመጡት ተመን ከማስታወሻው ጋር። እስኪወገድ ድረስ በአገልግሎቱ ተመን ምትክ ጥቅም ላይ ይውላል።",
  "admin.rates.guide.col.applied":
    "ዋጋዎችን ለማነጻጸር አሁን በሥራ ላይ ያለው ተመን። ተመኑ በበቂ መጠን ሲለወጥ መርሐግብር የተያዘለት ሥራ በእጅ ከተቀመጠው ተመን፣ ይህ ከሌለ ከአገልግሎቱ ተመን ይቀዳዋል።",
  "admin.rates.guide.how":
    "«በእጅ አስቀምጥ» ለአንድ ገንዘብ የራስዎን ተመን ከኦዲት መዝገብ ማስታወሻ ጋር ይሰጣል፤ አገልግሎቱ ለአንድ ገንዘብ ተመን ከሌለው ወይም ተመኑ የተሳሳተ ከሆነ ይጠቀሙበት። «አስወግድ» በእጅ የተቀመጠውን ተመን ያነሳል፣ ከዚያም የአገልግሎቱ ተመን እንደገና ጥቅም ላይ ይውላል። ሁለቱም የማረጋገጫ ኮድዎን ይጠይቃሉ።",
  "admin.rates.guide.next": "የምንዛሪ ተመን ማዘመን ለመጨረሻ ጊዜ መቼ እንደሠራ ለማየት «የጣቢያ አሠራር»ን ይመልከቱ።",
  "admin.search.languages.guide.what": "የጣቢያው ቋንቋዎች፣ እና ፍለጋ በእያንዳንዱ ሊያገኛቸው የሚችላቸው ማስታወቂያዎች ብዛት።",
  "admin.search.languages.guide.col.language": "ቋንቋው፣ በራሱ ስም።",
  "admin.search.languages.guide.col.public": "ጎብኚዎች ቋንቋውን መምረጥ ይችሉ እንደሆነ።",
  "admin.search.languages.guide.col.held":
    "በዚህ ቋንቋ የሚደረግ ፍለጋ በራሳቸው ቃላት ወይም በትርጉም የሚያገኛቸው ማስታወቂያዎች።",
  "admin.search.languages.guide.col.ready": "ወደ ቋንቋው የተረጋገጠ ትርጉም ያላቸው ማስታወቂያዎች።",
  "admin.search.languages.guide.col.waiting": "ለትርጉም የተሰለፉ ወይም አሁን በመተርጎም ላይ ያሉ ማስታወቂያዎች።",
  "admin.search.languages.guide.how":
    "በረድፉ ምናሌ ያለው «ማስታወቂያዎችን አዘጋጅ» ገና ትርጉም የሌላቸውን ማስታወቂያዎች፣ አዲሶቹን በቅድሚያና በየተራ በከፊል ያሰልፋል። ቋንቋ ለሕዝብ ከተከፈተ በኋላ ይጠቀሙበት። ሁለተኛ ማረጋገጫዎን ይጠይቃል፤ የሚወጣውን ወጪ የትርጉም አገልግሎቱ ማብሪያና በጀት ይወስናሉ።",
  "admin.search.languages.guide.next": "ሰዎች ለአንድ ነገር የሚጠቀሙባቸውን ሌሎች ስሞች ይጨምሩ።",
  "admin.search.names.guide.what": "አንድን ነገር የሚሰይሙ ጥንድ ቃላት፣ በአንድ ወይም በሁለት ቋንቋ።",
  "admin.search.names.guide.col.term": "የነገሩ አንድ ስም።",
  "admin.search.names.guide.col.other": "ሌላው ስሙ። አንዱን የሚፈልግ ሌላውንም ያገኛል።",
  "admin.search.names.guide.how":
    "«ሁለት ስሞችን ጨምር» ጥንዱን ያስቀምጣል፤ እያንዳንዱ ስም አንድ ቃል ነው። ጥንድን ለመለወጥ በረድፉ ምናሌ «አስወግድ»ን ይጠቀሙና ትክክለኛውን ይጨምሩ። ሁለቱም ሁለተኛ ማረጋገጫዎን ይጠይቃሉ፤ በኦዲት መዝገብም ይቀመጣሉ።",
  "admin.search.names.guide.next": "ፍለጋ እንደ አንድ የሚያነባቸውን ፊደላት ይመልከቱ።",
  "admin.search.letters.guide.what": "ሰዎች አንዱን በሌላው ምትክ የሚጽፏቸው ፊደላት፤ ስለዚህ ፍለጋ እንደ አንድ ያነባቸዋል።",
  "admin.search.letters.guide.col.from": "ሰዎች እንደሚጽፉት ፊደሉ።",
  "admin.search.letters.guide.col.to": "ፍለጋ በእሱ ምትክ የሚያነበው ፊደል።",
  "admin.search.letters.guide.col.script": "ፊደሉ የሚገኝበት የአጻጻፍ ዓይነት።",
  "admin.search.letters.guide.col.note": "ፊደሉ እዚህ የገባበት ምክንያት።",
  "admin.search.letters.guide.how":
    "«ፊደል ጨምር» አዲስ ረድፍ ያስቀምጣል፤ «ለውጥ» እና «አስወግድ» በእያንዳንዱ ረድፍ ምናሌ ላይ አሉ። እያንዳንዱ ለውጥ ጣቢያው የእያንዳንዱን ማስታወቂያ ቃላት ከበስተጀርባ እንደገና እንዲያነብ ያደርጋል፤ ስለዚህ ብዙ ፊደላትን በተከታታይ ይለውጡ። እያንዳንዱ ለውጥ ሁለተኛ ማረጋገጫዎን ይጠይቃል፤ በኦዲት መዝገብም ይቀመጣል።",
  "admin.search.letters.guide.next": "ፍለጋ የሚሠራባቸውን ቁጥሮች ይመልከቱ።",
  "admin.search.numbers.guide.what": "ፍለጋ፣ ቆጠራዎቹ እና የሰዎች የተቀመጡ ዝርዝሮች የሚሠሩባቸው ቁጥሮች።",
  "admin.search.numbers.guide.col.name": "ቁጥሩ የሚወስነው ነገር፣ በቀላል ቃላት።",
  "admin.search.numbers.guide.col.value": "አሁን በሥራ ላይ ያለው ዋጋ።",
  "admin.search.numbers.guide.col.range": "ቁጥሩ ሊሆን የሚችለው ዝቅተኛና ከፍተኛ።",
  "admin.search.numbers.guide.how":
    "በረድፉ ምናሌ ያለው «ለውጥ» አዲስ ዋጋ ያስቀምጣል፤ ወዲያውኑም ይሠራበታል። አንድ ቁጥር በአንድ ጊዜ ይለውጡ፤ ከሚቀጥለው በፊት ጥቂት ፍለጋዎችን ይመልከቱ። እያንዳንዱ ለውጥ ሁለተኛ ማረጋገጫዎን ይጠይቃል፤ በኦዲት መዝገብም ይቀመጣል።",
  "admin.search.numbers.guide.next": "ማን ምን እንደለወጠ በ«ኦዲት እና ደህንነት» ይመልከቱ።",
  // P-1c turn (b) (D315) — the pages people use, in reading order of the site.
  "adPage.guide.what":
    "ይህ አንድ ማስታወቂያ ነው። ፎቶዎቹ፣ ዋጋው፣ ዝርዝሮቹ እና ቦታው የሻጩ የራሱ ቃላት ናቸው፤ ethio.com ማስታወቂያዎችን ይፈትሻል ነገር ግን ዕቃውን ለእርስዎ ማየት አይችልም።",
  "adPage.guide.part.photos": "ፎቶን በትልቁ ለማየት ይንኩት። ለቀጣዩ ያንሸራትቱ።",
  "adPage.guide.part.title": "ስሙ እና የሚጠየቀው ዋጋ። «ድርድር ይቻላል» የተባለ ዋጋ ሊወያይበት ይችላል።",
  "adPage.guide.part.facts": "ዋና ዋናዎቹ እውነታዎች፣ ከዚያም ሻጩ የሰጠው እያንዳንዱ ዝርዝር።",
  "adPage.guide.part.description": "ሻጩ የጻፈው፣ በራሱ ቃላት።",
  "adPage.guide.part.seller":
    "ማን እንደለጠፈው እና ከመቼ ጀምሮ። እንዴት እንደሚያገኟቸው ለማየት ይግቡ፤ ማስታወቂያው በጽሑፉ ውስጥ ስልክ ቁጥር አያሳይም።",
  "adPage.guide.part.location": "ዕቃው የሚገኝበት ወይም አገልግሎቱ የሚሸፍነው ቦታ።",
  "adPage.guide.part.save": "«አስቀምጥ» ማስታወቂያውን በተቀመጡ ገጽዎ ላይ ያቆየዋል። «አጋራ» አገናኙን ይልካል።",
  "adPage.guide.part.report":
    "አንድ ነገር ትክክል ካልሆነ — ማጭበርበር፣ የተሳሳተ ምድብ፣ የተሸጠ ዕቃ — ያመልክቱ፤ እያንዳንዱን ሪፖርት እንመለከታለን።",
  "adPage.guide.how":
    "በሕዝብ ቦታ ይገናኙ። ከመክፈልዎ በፊት ዕቃውን ይመልከቱ። ላላዩት ዕቃ ገንዘብ አስቀድመው በፍጹም አይላኩ፣ እንዲያዝልዎም ቅድመ ክፍያ በፍጹም አይክፈሉ። ሻጩ መጀመሪያ እንዲከፍሉ ካስገደደዎ ማስታወቂያውን ያመልክቱ። የባንክ ወይም የካርድ መረጃዎን በመልእክት በፍጹም አያጋሩ።",
  "adPage.guide.next": "የሚሸጡት ነገር አለዎት? የራስዎን ማስታወቂያ ይለጥፉ",
  "feed.guide.what": "በአቅራቢያዎ ያሉ ማስታወቂያዎች፣ አዳዲሶቹ መጀመሪያ። ቦታዎ ጥቂት ሲኖረው ከሰፊው አካባቢ የመጡ ማስታወቂያዎች ይከተላሉ።",
  "feed.guide.part.heading": "እየተመለከቱ ያሉት ቦታ፤ በምናሌው ውስጥ ይቀይሩት።",
  "feed.guide.part.favourite": "ኮከቡ ይህን ምድብ የመነሻ ገጽዎ ያደርገዋል።",
  "feed.guide.part.sections": "እያንዳንዱ ክፍል ማስታወቂያዎቹ የመጡበትን አካባቢ ይጠቅሳል።",
  "feed.guide.part.card": "የአንድ ማስታወቂያ ፎቶ፣ ዋጋ እና ቦታ። ሪባን የተሸጠን ወይም የጎላ ማስታወቂያን ያመለክታል።",
  "feed.guide.part.more": "«ተጨማሪ አሳይ» ቀጣዮቹን ማስታወቂያዎች ይጭናል።",
  "feed.guide.how":
    "ማስታወቂያውን ሙሉ ለማየት ይክፈቱት። በደህንነት ይግዙ፦ በሕዝብ ቦታ ይገናኙ፣ ዕቃውን መጀመሪያ ይመልከቱ፣ አስቀድመው በፍጹም አይክፈሉ፤ ትክክል ያልመሰለዎትን ማስታወቂያ ከራሱ ገጽ ያመልክቱ።",
  "feed.guide.next": "አንድ ነገር ይሽጡ፦ ማስታወቂያ ይለጥፉ",
  "sellerPage.guide.what": "የአንድ ሻጭ እያንዳንዱ ንቁ ማስታወቂያ።",
  "sellerPage.guide.part.seller": "የሻጩ ስም እና አባል ከሆኑ ምን ያህል ጊዜ እንደሆነ።",
  "sellerPage.guide.part.ads": "ማስታወቂያዎቻቸው፣ አዳዲሶቹ መጀመሪያ።",
  "sellerPage.guide.how":
    "ሻጩን ከዚያ ለማግኘት ማስታወቂያውን ይክፈቱ። እያንዳንዱን ዕቃ በራሱ ይመዝኑ፦ በሕዝብ ቦታ ይገናኙ እና ከመክፈልዎ በፊት ይመልከቱት።",
  "sellerPage.guide.next": "ሁሉንም ማስታወቂያዎች ይመልከቱ",
  "auth.guide.what": "ማስታወቂያዎችን ለማስቀመጥ፣ ሻጮችን ለማግኘት እና የራስዎን ለመለጠፍ ይግቡ።",
  "auth.guide.part.email": "የሚገቡበት አድራሻ፤ ማረጋገጫዎችን እዚህ እንልካለን።",
  "auth.guide.part.password": "ቢያንስ የታየው ርዝመት፤ የበርካታ ቃላት ሐረግ ጠንካራ እና ለማስታወስ ቀላል ነው።",
  "auth.guide.part.toggle": "አዲስ ነዎት? ወደ «መለያ ፍጠር» ይቀይሩ፤ አንድ ደቂቃ ይወስዳል።",
  "auth.guide.part.forgot": "«የይለፍ ቃል ረሳሁ» አዲስ ለማስቀመጥ አገናኝ ይልካል።",
  "auth.guide.part.google": "«በGoogle ይቀጥሉ» ያለ የይለፍ ቃል ያስገባዎታል።",
  "auth.guide.how": "ኢሜይልዎን እና የይለፍ ቃልዎን ያስገቡ፣ ከዚያ «ቀጥል»። ከገቡ በኋላ ወደነበሩበት ይመለሳሉ።",
  "auth.guide.next": "ሳይገቡ ይመልከቱ",
  "account.guide.what": "ሻጮች እና ገዢዎች እንደሚያዩት መገለጫዎ፣ እና ማስታወቂያዎችዎ በአጭሩ።",
  "account.guide.part.profile": "ስምዎ፣ የሻጭ ስምዎ እና አባል የሆኑበት ቀን።",
  "account.guide.part.standing": "በአካውንትዎ ላይ ያለ ማንኛውም ገደብ፣ እና እንዴት ይግባኝ እንደሚሉ።",
  "account.guide.part.channels": "ገዢዎች እርስዎን የሚያገኙባቸው መንገዶች፤ እያንዳንዱ በማስታወቂያዎችዎ ላይ ይታያል ወይም ይደበቃል።",
  "account.guide.part.counts": "ስንት ማስታወቂያዎች ንቁ፣ በመጠባበቅ ላይ ወይም ያበቁ እንዳሉዎት።",
  "account.guide.part.legal": "የተስማሙባቸው ውሎች እና መቼ።",
  "account.guide.how": "«መገለጫ አርትዕ» ስሙን እና መንገዶቹን ይቀይራል፤ ማስታወቂያዎችዎ ይከተላሉ።",
  "account.guide.next": "የመግቢያዎን እና የደህንነትዎን ይቀይሩ",
  "saved.guide.what": "ያስቀመጧቸው ማስታወቂያዎች፣ አዳዲሶቹ መጀመሪያ።",
  "saved.guide.part.item": "ማስታወቂያውን እንደገና ለመክፈት ይንኩ።",
  "saved.guide.part.note": "ዋጋው ከተቀየረ ያስቀመጡበት ቀን ዋጋ ከታች ይታያል፤ ማስታወሻዎን የሚያዩት እርስዎ ብቻ ነዎት።",
  "saved.guide.part.remove": "«አስወግድ» ከዚህ ዝርዝር ያወጣዋል፤ ማስታወቂያው ንቁ ሆኖ ይቆያል።",
  "saved.guide.part.unavailable": "ግራጫ የሆነ ማስታወቂያ ተሸጧል ወይም ተወግዷል።",
  "saved.guide.how": "ማስታወቂያን ለማስቀመጥ በላዩ ያለውን ልብ ይንኩ።",
  "saved.guide.next": "ተጨማሪ ማስታወቂያዎችን ያግኙ",
  "savedSearches.guide.what": "እንደገና እንዳይጽፏቸው ያስቀመጧቸው ፍለጋዎች።",
  "savedSearches.guide.part.row": "ማስታወቂያዎቹን ለማየት አንዱን ይንኩ። ቁጥሩ ስንት አዲስ እንዳለ ይናገራል።",
  "savedSearches.guide.part.tell": "ስለ አዲስ ማስታወቂያዎች ለመስማት ያብሩት፤ በቀን ቢበዛ አንድ ጊዜ።",
  "savedSearches.guide.part.change": "የፍለጋን ስም በማንኛውም ጊዜ ይቀይሩ ወይም ይሰርዙት።",
  "savedSearches.guide.how": "ይፈልጉ ወይም ዝርዝሩን ያጣሩ፣ ከዚያ «ይህን ፍለጋ አስቀምጥ» ይጫኑ።",
  "savedSearches.guide.next": "ያስቀመጧቸውን ማስታወቂያዎች ይመልከቱ",
  "notifications.guide.what": "ስለ ማስታወቂያዎችዎና ይግባኞችዎ የደረሱ ማሳወቂያዎች፣ አዳዲሶቹ መጀመሪያ።",
  "notifications.guide.part.item": "እያንዳንዱ መስመር የሆነውን ይናገራል፤ ማስታወቂያውን ለመክፈት ርዕሱን ይንኩ።",
  "notifications.guide.part.unseen": "ነጥብ ያላዩትን ማሳወቂያ ያመለክታል።",
  "notifications.guide.part.settingsLink": "ከዝርዝሩ በታች፣ ወደዚህ ክፍል የማሳወቂያ ቅንብሮች የሚወስድ አገናኝ።",
  "notifications.guide.how": "ይህን ገጽ መክፈት ሁሉንም ማሳወቂያዎች እንደታዩ ያደርጋል።",
  "notifications.guide.next": "የእኔ ማስታወቂያዎችን ክፈት",
  "settings.guide.what": "እንዴት እንደሚገቡ እና መለያዎን ደህንነቱ እንደተጠበቀ እንደሚያቆዩ።",
  "settings.guide.part.identity": "በመለያዎ ላይ ያለው ኢሜይል እና ስም።",
  "settings.guide.part.signIn": "የይለፍ ቃል፦ የይለፍ ቃልዎን ይጨምሩ ወይም ያስወግዱ። የተገናኘ መለያ ይታያል፤ ሊያስወግዱትም ይችላሉ።",
  "settings.guide.part.mfa": "በገቡ ቁጥር ከስልክዎ የሚመጣ ኮድ — ለሻጮች በጥብቅ ይመከራል።",
  "settings.guide.part.security": "የት እንደገቡ፤ የጠፋ መሣሪያን ከዚህ ያስወጡ።",
  "settings.guide.part.device": "የዚህ መሣሪያ ቋንቋ እና ቅንብሮች።",
  "settings.guide.how": "እያንዳንዱ ለውጥ መጀመሪያ የይለፍ ቃልዎን ወይም ኮድዎን ይጠይቃል።",
  "settings.guide.next": "ወደ መለያዎ ይመለሱ",
  "sellerSettings.guide.what": "የሻጭ ማዕከልዎ ቅንብሮች።",
  "sellerSettings.guide.part.page": "በሻጭ ማዕከል ውስጥ ሊያስተካክሉት ለሚችሉት እያንዳንዱ ነገር አንድ ክፍል።",
  "sellerSettings.guide.part.notifications": "የትኞቹ ማሳወቂያዎች እንደሚደርሱዎት፣ እና በምን መንገድ።",
  "sellerSettings.guide.part.away": "በሌሉበት ጊዜ ማስታወቂያዎችዎን ይደብቁ ወይም መልስ ይተዉ።",
  "sellerSettings.guide.part.savedReplies": "ለገዢዎች የተለመዱ ጥያቄዎች የሚያስቀምጧቸው አጫጭር መልሶች።",
  "sellerSettings.guide.how": "ማብሪያ ሲቀይሩት ወዲያውኑ ይቀመጣል፤ የተቀመጠ መልስ በ«አስቀምጥ» ቁልፉ ይቀመጣል።",
  "sellerSettings.guide.next": "ማሳወቂያዎችን ክፈት",
  "myListings.guide.what": "የለጠፉት እያንዳንዱ ማስታወቂያ እና እያንዳንዱ የት እንደደረሰ።",
  "myListings.guide.col.photo": "የሽፋን ፎቶው።",
  "myListings.guide.col.title": "የማስታወቂያው ስም።",
  "myListings.guide.col.price": "የሚጠየቀው ዋጋ።",
  "myListings.guide.col.state": "ረቂቅ፣ ፍተሻ በመጠባበቅ ላይ፣ ንቁ፣ ያበቃ ወይም የተወገደ።",
  "myListings.guide.col.posted": "ንቁ የሆነበት ጊዜ።",
  "myListings.guide.col.expires": "የሚያበቃበት ጊዜ፤ ከገጹ ያድሱት።",
  "myListings.guide.how":
    "ለማርትዕ፣ ለማደስ፣ «ተሸጧል» ለማለት ወይም ለመሰረዝ ማስታወቂያውን ይክፈቱ። እያንዳንዱ ገበያ የተወሰኑ መደበኛ ማስታወቂያዎችን ያለ ክፍያ ንቁ እንዲያቆዩ ይፈቅዳል።",
  "myListings.guide.next": "አዲስ ማስታወቂያ ይለጥፉ",
  "myListing.guide.what": "ከማስታወቂያዎችዎ አንዱ፦ ሁኔታው፣ ቀናቱ እና በእሱ ምን ማድረግ እንደሚችሉ።",
  "myListing.guide.part.actions": "አርትዕ፣ ረቂቅ ይቀጥሉ፣ ይቅዱ፣ ይሰርዙ ወይም የሕዝብ ገጹን ይክፈቱ።",
  "myListing.guide.part.state": "ማስታወቂያው የት እንደደረሰ እና ማን ሊያየው እንደሚችል።",
  "myListing.guide.part.dates": "የተለጠፈበት፣ የታደሰበት፣ የሚያበቃበት እና የተሸጠበት ቀናት።",
  "myListing.guide.part.problem": "ፍተሻው አንድ ነገር ካገኘ እዚህ ከሚቀየረው ጋር ይጠቀሳል።",
  "myListing.guide.part.history": "እያንዳንዱ ለውጥ እና ፍተሻ፣ አዳዲሶቹ መጀመሪያ።",
  "myListing.guide.how": "የተስተካከለ ንቁ ማስታወቂያ ለውጡ ከመታየቱ በፊት እንደገና ይፈተሻል።",
  "myListing.guide.next": "ወደ የእኔ ማስታወቂያዎች ይመለሱ",
  "post.guide.what": "በስምንት አጫጭር ደረጃዎች ማስታወቂያ ይለጥፉ። ረቂቅዎ በራሱ ይቀመጣል፤ በማንኛውም ጊዜ ይመለሱ።",
  "post.guide.part.category": "ገዢዎች የት እንደሚፈልጉት ይምረጡ።",
  "post.guide.part.photos": "ግልጽ ፎቶዎች፣ ዕቅድዎ እስከሚያሳየው ቁጥር ድረስ፤ የመጀመሪያው ሽፋኑ ነው።",
  "post.guide.part.specifications": "የዚህ ምድብ እውነታዎች — መጠን፣ ብራንድ፣ ዓመት።",
  "post.guide.part.details":
    "በራስዎ ቃላት ርዕስ እና መግለጫ። ስልክ ቁጥሮችን ከጽሑፉ ውጭ ያድርጉ፤ ገዢዎች በመገናኛ ደረጃው በኩል ያገኙዎታል።",
  "post.guide.part.price": "ዋጋ፣ ወይም ነጻ፣ ወይም ምድቡ በሚፈቅድበት ድርድር።",
  "post.guide.part.place": "ዕቃው የሚገኝበት ከተማ፤ ፒን በአቅራቢያ ያሉ ገዢዎችን ይረዳል።",
  "post.guide.part.contact": "የሻጭ ስምዎ እና ገዢዎች እርስዎን የሚያገኙባቸው መንገዶች።",
  "post.guide.part.review": "ሁሉንም ይፈትሹ፣ ከዚያ ያስገቡ፤ ማስታወቂያው ከፈጣን ፍተሻ በኋላ ንቁ ይሆናል።",
  "post.guide.how":
    "«ቀጣይ» ሲጫኑ እያንዳንዱ ደረጃ ይቀመጣል። በጽሑፉ ውስጥ ያለ ስልክ ቁጥር፣ በጣም ብዙ ፎቶዎች ወይም ከዕቅድዎ ውጭ ያለ ቦታ ምን እንደሚቀየር በሚገልጽ ማስታወሻ አይፈቀድም።",
  "post.guide.next": "ማስታወቂያዎችዎን እና ሁኔታቸውን ይመልከቱ",
  "post.edit.guide.what": "ንቁ ማስታወቂያን ይቀይሩ። ለውጡ እስኪፈተሽ ድረስ ማስታወቂያው እንደነበረ ይታያል።",
  "post.edit.guide.how":
    "ማንኛውንም ደረጃ ይቀይሩ፣ ከዚያ ከ«ግምገማ» ያስቀምጡ። የተቀየረ ጽሑፍ፣ ፎቶ ወይም ዋጋ ከመታየቱ በፊት እንደገና ይፈተሻል።",
  "post.edit.guide.next": "ወደ የእኔ ማስታወቂያዎች ይመለሱ",
  "admin.ai.features.guide.what":
    "ጣቢያው የሚጠቀምበት እያንዳንዱ የውጭ የሰው ሰራሽ አስተውሎት አገልግሎት — የፎቶ ምርመራ፣ የመጻፍ እገዛ፣ የሻጭ ስም ፍተሻ፣ የምድብ ምስሎች እና አዶዎች፣ የማሽን ትርጉም፣ ዳራ ማስወገድ — ከማብሪያው፣ ከወርሃዊ በጀቱ እና በዚህ ወር ካስወጣው ጋር።",
  "admin.ai.features.guide.col.feature": "አገልግሎቱ እና ከሥሩ ምን እንደሚሠራ እና የትኛው አቅራቢ እንደሚመልስ።",
  "admin.ai.features.guide.col.state":
    "በርቷል፣ ወይም ጠፍቷል ከምክንያቱ ጋር፦ በሠራተኞች ጠፍቷል፣ ወይም ወርሃዊ በጀቱ ተደርሷል። በበጀት የጠፋ አገልግሎት በሚቀጥለው ወር ወይም በጀቱ ሲጨመር ይመለሳል።",
  "admin.ai.features.guide.col.spend":
    "ይህ አገልግሎት በዚህ ወር ከበጀቱ አንጻር ምን ያህል እንዳስወጣ፤ በጀቱ 80 % ሲደርስ እና ሲሞላ ማስጠንቀቂያ ይታያል።",
  "admin.ai.features.guide.col.calls": "በዚህ ወር እና ዛሬ ስንት ጥሪዎች፤ ለማሽን ትርጉም ፊደላቱም ጭምር።",
  "admin.ai.features.guide.col.price":
    "አንድ ጥሪ ምን ያህል እንደሚያስከፍል — ወይም ለማሽን ትርጉም አንድ ሚሊዮን ፊደላት። ሠራተኞች ያስቀምጡታል፤ የአቅራቢው ሂሳብ የመጨረሻው አኃዝ ነው።",
  "admin.ai.features.guide.col.updated": "ማብሪያው፣ በጀቱ ወይም ዋጋው በመጨረሻ የተቀየረበት ቀን።",
  "admin.ai.features.guide.how":
    "«አርትዕ» ማብሪያውን፣ በጀቱን በዶላር (ባዶ ማለት በጀት የለም ማለት ነው) እና ዋጋውን ይቀይራል፤ የማረጋገጫ ኮድዎን ይጠይቃል። በጀቱ ሲሞላ አገልግሎት ራሱን ያጠፋል። የፎቶ ምርመራ ጠፍቶ እያለ የአዲስ ማስታወቂያ ፎቶዎች ለሠራተኞች ይያዛሉ፤ ማስታወቂያውን ማጽደቅ እነሱንም ያጸድቃል፤ በቀጥታ ያለ ማስታወቂያ አዲስ ፎቶ መውሰድ አይችልም። ወጪው ከበጀቱ በላይ እያለ አገልግሎት ሊበራ አይችልም — መጀመሪያ በጀቱን ይጨምሩ።",
  "admin.ai.features.guide.next": "የቅርብ ጊዜ ጥሪዎችን እና እያንዳንዱ እንዴት እንዳበቃ ይመልከቱ።",
  "admin.ai.log.guide.what":
    "ያለፉት 90 ቀናት እያንዳንዱ የሰው ሰራሽ አስተውሎት ጥሪ፣ አዲሱ መጀመሪያ — የትኛው አገልግሎት እንደጠየቀ፣ የትኛው ሞዴል እንደመለሰ እና እንዴት እንዳበቃ። የተላኩ ጥያቄዎች፣ ፎቶዎች እና መልሶች በፍጹም አይቀመጡም።",
  "admin.ai.log.guide.col.time": "ጥሪው የተደረገበት ጊዜ።",
  "admin.ai.log.guide.col.feature": "ጥሪውን ያደረገው አገልግሎት።",
  "admin.ai.log.guide.col.model": "የመለሰው የአቅራቢው ሞዴል።",
  "admin.ai.log.guide.col.outcome":
    "ተመልሷል፣ ወይም ለምን እንዳልተመለሰ፦ ጠፍቷል፣ ከበጀት በላይ፣ አይገኝም፣ ጊዜው አልፏል፣ የአቅራቢ ስህተት ወይም የማይጠቅም መልስ።",
  "admin.ai.log.guide.col.latency": "አቅራቢው ለመመለስ የፈጀበት ጊዜ፣ በሚሊሰከንድ።",
  "admin.ai.log.guide.col.person":
    "ጥሪው ለማን እንደነበር — የሰው ስም፣ ለጣቢያው የራሱ ሥራዎች «ሥርዓት»፣ ወይም የሰዎችን ስም ማየት ካልተፈቀደልዎ «የተደበቀ»።",
  "admin.ai.log.guide.how":
    "ከመሣሪያ አሞሌው በአገልግሎት ወይም በውጤት ያጣሩ። እዚህ ምንም ሊቀየር አይችልም፤ ከ90 ቀን በላይ ያረጁ ረድፎች በራሳቸው ይወገዳሉ። በተከታታይ ብዙ የከሸፉ ጥሪዎች አቅራቢውን ወይም የጠፋ አገልግሎትን ያመለክታሉ — ከላይ ያለውን ሠንጠረዥ ይመልከቱ።",
  "admin.ai.log.guide.next": "የበጀት ማስጠንቀቂያዎች እና መጥፋቶች በኦዲት መዝገብም ይጻፋሉ።",
  "admin.attributes.guide.what":
    "ማስታወቂያ ሊይዛቸው የሚችላቸው እውነታዎች ቤተ መጻሕፍት — መጠን፣ የምርት ስም፣ ዓመት፣ ሁኔታ። እያንዳንዱ ባህሪ አንድ ጊዜ ይገለጻል እና ለሚጠይቁት ምድቦች ይያያዛል፤ ስለዚህ በእነዚያ ምድቦች ያለ እያንዳንዱ ማስታወቂያ ተመሳሳይ ጥያቄ ይጠይቃል።",
  "admin.attributes.guide.col.name":
    "ሻጮች እንደሚያዩት ጥያቄው፣ ከሥሩ ቋሚ ቁልፉ። «ከ… የተወረሰ» ወላጅ ምድብ የሚያወርሰውን ጥያቄ ያመለክታል።",
  "admin.attributes.guide.col.type":
    "የመልሱ ዓይነት፦ ጽሑፍ፣ ቁጥር፣ አንድ ምርጫ፣ ብዙ ምርጫ፣ አዎ ወይም አይደለም፣ ቀን ወይም ክልል።",
  "admin.attributes.guide.col.options":
    "የምርጫ ጥያቄ ስንት መልሶችን እንደሚያቀርብ፤ ለሌሎች ዓይነቶች ሰረዝ። ለማንበብ ረድፉን ይክፈቱ።",
  "admin.attributes.guide.col.coverage": "ከአማራጮቹ ስንቱ የአማርኛ መለያ እንዳላቸው፤ አንዳንዶቹ እስኪሟሉ ድረስ ብርቱካናማ።",
  "admin.attributes.guide.col.usage": "ይህን ጥያቄ የሚጠይቁት ምድቦች።",
  "admin.attributes.guide.how":
    "«አዲስ ባህሪ» ጥያቄ ይገልጻል፤ «አርትዕ» ቃላቱን፣ እገዛውን እና አማራጮቹን ይቀይራል — የጽሑፍ ጥያቄ የጣቢያውን አስቀድመው የተቀመጡ ፍተሻዎች ብቻ ይወስዳል። «ወደ ምድብ መድብ» ያያይዘዋል፤ «ከምድብ አስወግድ» ይለየዋል። አንድ ምድብ አሁንም እየተጠቀመበት እያለ «ሰርዝ» (ቀይ) አይፈቀድም። «አዋህድ» ሁለት ባህሪያትን ወደ አንድ ያጣምራል። «ባህርያትን አስገባ» እና «ባህርያትን ላክ» ቤተ መጻሕፍቱን እንደ ፋይል ያጓጉዛሉ፤ «ላክ» ያጣሩበትን ምድብ ይከተላል። ሻጮች ከእንግዲህ መምረጥ የሌለባቸው አማራጭ ይጠፋል እንጂ አይሰረዝም።",
  "admin.attributes.guide.next": "ጥያቄዎችን ለምድብ ያያይዙ እና በካርዶቹ ላይ የትኞቹ እንደሚታዩ ይምረጡ።",
  "admin.categories.guide.what":
    "ሰዎች የሚያስሱበት እና የሚለጥፉበት ዛፍ፦ ዋና ምድቦች፣ ንዑስ ምድቦቻቸው እና ሲያስፈልግ አጠቃላይ ምድብ። ሻጮች የሚለጥፉት ከሥሩ ምንም በሌለው ምድብ ውስጥ ብቻ ነው።",
  "admin.categories.guide.col.name":
    "የምድቡ አዶ እና የእንግሊዝኛ ስም፣ ከአድራሻ ስሌጉ ጋር፤ በዛፉ ውስጥ ባለው ጥልቀት ልክ ወደ ውስጥ ገብቷል።",
  "admin.categories.guide.col.parent":
    "ከሥሩ የሚቀመጥበት ምድብ፤ «በተጨማሪ በ» የሚታይባቸውን ሌሎች ቦታዎች ይጠቅሳል። ዋና ምድብ ወላጅ የለውም።",
  "admin.categories.guide.col.status": "ንቁ፣ መርሐ የተያዘለት (ከወደፊት ቀን ጀምሮ የሚታይ) ወይም የተቋረጠ።",
  "admin.categories.guide.col.flags":
    "አጠቃላይ፤ ማስታወቂያዎችን ይቀበል፣ ዋጋ ይጠይቅ ወይም የመታያ ጊዜ ይኑረው እንደሆነ፤ ለጎደለ ምስል ወይም አዶ እና ከሁለት በታች ለሆኑ የካርድ ባህሪያት ብርቱካናማ ማስጠንቀቂያዎች።",
  "admin.categories.guide.col.order": "በእኩዮቹ መካከል ያለው ቦታ።",
  "admin.categories.guide.col.listings": "ስንት ማስታወቂያዎችን እንደያዘ።",
  "admin.categories.guide.col.exclusions": "በስንት ሀገሮች ውስጥ እንደተደበቀ።",
  "admin.categories.guide.how":
    "«ምድብ ፍጠር» አንድ አንጓ ይጨምራል። ረድፉ አርታዒውን ይከፍታል፦ «አርትዕ» ስሙን፣ አዶውን፣ የማስታወቂያ ቆይታውን እና ማስታወቂያ መቀበሉን እና ዋጋ መጠየቁን ይቀይራል፤ «ታይነት» የሚታይባቸውን ቀናት ያስቀምጣል፤ «ምስል» ምስሉን ያመነጫል እና ይቀበላል፤ «ጠቋሚ ጨምር» በሌላ ወላጅ ሥርም ያሳየዋል፤ «አገሮች» በተመረጡ ሀገሮች ውስጥ ይደብቀዋል፤ «ባህሪያት» ማስታወቂያዎቹ የሚጠይቋቸውን ጥያቄዎች ይመርጣል። «ወደ ላይ አንቀሳቅስ» እና «ወደ ታች አንቀሳቅስ» እኩዮችን ይደረድራሉ። «ጡረታ አውጣ» ምድብን ከአገልግሎት ያወጣል — በቀጥታ ያሉ ማስታወቂያዎች ካሉት የት እንደሚሄዱ ይመርጣሉ፤ «እንደገና አንቃ» ይመልሰዋል፤ «ሰርዝ» (ቀይ) የተቋረጠን ብቻ ያስወግዳል። «የጎደሉትን አመንጭ» የታዩት ረድፎች የሚጎድሏቸውን ምስሎች ከሰው ሰራሽ አስተውሎት ይጠይቃል፤ «ምድቦችን አስገባ» እና «ምድቦችን ላክ» ዛፉን እንደ ፋይል ያጓጉዛሉ። ለውጦች የማረጋገጫ ኮድዎን ይጠይቃሉ።",
  "admin.categories.guide.next": "ምድቦች የሚጠይቋቸውን ጥያቄዎች ይግለጹ።",
  "admin.countries.guide.what":
    "ጣቢያው ሊያገለግላቸው የሚችላቸው እያንዳንዱ ሀገር፣ ክፍት ወይም ዝግ። ረድፍ መለኪያዎቹን እና ገንዘቡን፣ የራሱን የዋና ምድቦች ቅደም ተከተል እና እዚያ ያሉ ሰዎች መለጠፍ እና ማሰስ ይችሉ እንደሆነ ያስቀምጣል።",
  "admin.countries.guide.col.name": "የሀገሩ የእንግሊዝኛ ስም እና ባለ ሁለት ፊደል ኮዱ።",
  "admin.countries.guide.col.status":
    "ክፍት — ሰዎች እዚህ መለጠፍ እና ማሰስ ይችላሉ — ወይም ዝግ፣ አስተዳዳሪ እስኪከፍተው ድረስ አይቀርብም።",
  "admin.countries.guide.col.places": "እዚህ ያሉ ንቁ ቦታዎች፣ በመዝገብ ላይ ካሉት ቦታዎች ሁሉ።",
  "admin.countries.guide.col.units": "ሜትሪክ ወይም ኢምፔሪያል፣ እና ማስታወቂያዎች የሚተመኑበት ገንዘብ።",
  "admin.countries.guide.col.rail": "ይህ ገበያ ለራሱ ስንት ዋና ምድቦችን እንደሚደረድር፤ 0 ዓለም አቀፉን ቅደም ተከተል ይከተላል።",
  "admin.countries.guide.col.roles": "ስንት የሠራተኞች ሚና ፈቃዶች በዚህ ሀገር እንደተገደቡ።",
  "admin.countries.guide.col.market": "የገበያው ሁኔታ እና ከዝግጁነት ፍተሻዎቹ ስንቱ እንዳለፉ።",
  "admin.countries.guide.col.updated": "ረድፉ በመጨረሻ የተቀየረበት ጊዜ።",
  "admin.countries.guide.how":
    "«አርትዕ» ስሙን፣ መለኪያዎቹን እና ገንዘቡን ያስቀምጣል፤ «የዋና ምድቦች ቅደም ተከተል» የዚህን ገበያ የዋና ምድቦች ቅደም ተከተል ያስቀምጣል። «ይህን ገበያ ክፈት» እና «ይህን ገበያ ዝጋ» ገበያውን ይቀያይራሉ — መክፈት መልህቅ ቦታውንም ያነቃል፤ ሁለቱም የማረጋገጫ ኮድዎን ይጠይቃሉ። በእሱ የተገደቡ የሠራተኞች ሚናዎች ያሉትን ሀገር መዝጋት እንዲያረጋግጡ ይጠይቃል፤ ፈቃዶቹ ይጠበቃሉ። ሀገሮች የገበያዎችን ፋይል በማስገባት ይጨመራሉ፣ በፍጹም አንድ በአንድ አይደለም፤ «አገሮችን አውርድ» ያንን ፋይል ይሰጥዎታል።",
  "admin.countries.guide.next": "ሀገሩን ከመክፈትዎ በፊት ቦታዎቹን ይገንቡ እና ያንቁ።",
  "admin.listings.guide.what":
    "ከረቂቆች በስተቀር በጣቢያው ላይ ያለ እያንዳንዱ ማስታወቂያ — በቀጥታ፣ በመጠባበቅ ላይ፣ ያበቃ ወይም የተወገደ — አዲሱ መጀመሪያ። ታሪኩን ለማየት እና እርምጃ ለመውሰድ ማስታወቂያውን ይክፈቱ።",
  "admin.listings.guide.col.title":
    "የማስታወቂያው ስም፤ ከሥሩ ያለ መስመር ፎቶ ከማስታወቂያው ጋር ላይስማማ ሲችል ያስጠነቅቃል። የማስታወቂያውን ገጽ ለመድረስ ይክፈቱት።",
  "admin.listings.guide.col.seller": "የሻጩ የሕዝብ ስም — እንደ ንግድ ሲለጥፉ የንግዱ ስም — እና ማየት ሲፈቀድልዎ ኢሜይላቸው።",
  "admin.listings.guide.col.place": "ማስታወቂያው ያለበት ከተማ እና ሀገሩ።",
  "admin.listings.guide.col.category": "የተለጠፈበት ምድብ።",
  "admin.listings.guide.col.price": "የሚጠየቀው ዋጋ ከመለኪያው ጋር።",
  "admin.listings.guide.col.status":
    "በቀጥታ፣ የተቀነሰ ተደራሽነት፣ ግምገማ በመጠበቅ ላይ፣ የተያዘ፣ ጊዜው ያለፈ፣ የተሸጠ፣ ውድቅ የተደረገ፣ የተዘጋ ወይም የተወገደ፤ ማስታወቂያው ሲኖረው ደረጃው፤ ማስታወቂያዎችን ሲገመግሙ ክፍት ሪፖርቶቹ።",
  "admin.listings.guide.col.posted": "መጀመሪያ በቀጥታ የወጣበት ጊዜ።",
  "admin.listings.guide.col.expires": "የሚያበቃበት ጊዜ።",
  "admin.listings.guide.how":
    "ክኒኖቹ በ«ሁሉም»፣ «በቀጥታ»፣ «በመጠባበቅ ላይ ያሉ»፣ «ያበቁ» እና «የተወገዱ» መካከል ይቀያይራሉ፤ በርዕስ ቃላት ወይም በማስታወቂያ መለያ ይፈልጉ፤ በሀገር፣ በምድብ፣ በሻጭ፣ በቀን እና በደረጃ ያጣሩ። የረድፉ ምናሌ «ክፈት»፣ «ለግምገማ መልስ»፣ «ወደነበረበት መልስ»፣ «ደረጃ አስቀምጥ»፣ «እንደ ሻጩ ይመልከቱ» እና «አስወግድ» (ቀይ) ያቀርባል፤ እያንዳንዱ እርምጃ ምክንያት፣ ለሻጩ ማስታወሻ እና የማረጋገጫ ኮድዎን ይጠይቃል፣ ሻጩም ይነገረዋል። ብዙ ማስታወቂያዎችን በአንድ ላይ ለማስወገድ ወይም ለመመለስ ምልክት ያድርጉባቸው። ማስታወቂያ ማረም እና ፎቶ ማስወገድ በማስታወቂያው ገጽ ላይ ይደረጋሉ። «ቅንብሮች» ሻጮች ጊዜው ያለፈ ማስታወቂያ ማደስ ይችሉ እንደሆነ እና ለስንት ቀን ያስቀምጣል። የራስዎ ማስታወቂያዎች እዚህ ሊንቀሳቀሱ ወይም ሊታረሙ አይችሉም።",
  "admin.listings.guide.next": "ማጽደቅ የሚጠብቁትን ማስታወቂያዎች ይገምግሙ።",
  "admin.locations.guide.what":
    "ሰዎች የሚለጥፉበት እና የሚያስሱበት እያንዳንዱ ቦታ — ክልሎች፣ ከተሞች እና ክፍለ ከተሞች ከሀገራቸው ሥር። የቦታ መንገድ በጣቢያው ላይ ያለው ቋሚ አድራሻው ነው።",
  "admin.locations.guide.col.name": "የቦታው የእንግሊዝኛ ስም እና ደረጃው።",
  "admin.locations.guide.col.path": "የሚገኝበት፦ ሀገር፣ ክልል፣ ከተማ።",
  "admin.locations.guide.col.status": "ገባሪ ወይም የተቋረጠ። አዲስ ቦታ እስኪያገብሩት ድረስ ተቋርጦ ይወለዳል።",
  "admin.locations.guide.col.counts": "እዚህ የተለጠፉ ማስታወቂያዎች · የሻጭ ሽፋን ረድፎች · እዚህ ነባሪ የሆኑ መገለጫዎች።",
  "admin.locations.guide.col.order": "በእኩዮቹ መካከል ያለው ቦታ።",
  "admin.locations.guide.col.aliases": "ስንት ሌሎች ስሞች እና አጻጻፎች ይህን ቦታ በፍለጋ እንደሚያገኙ።",
  "admin.locations.guide.col.iso": "ሲኖረው የISO 3166-2 ኮዱ።",
  "admin.locations.guide.how":
    "«ቦታ ጨምር» በተመረጠ ቦታ ውስጥ ልጅ ይጨምራል — ተቋርጦ ይወለዳል፤ «አስተካክል» ስሙን፣ ተለዋጭ ስሞቹን፣ ኮዱን እና መሃሉን ይቀይራል፤ «አግብር» እና «አቋርጥ» ይቀያይሩታል — ቦታ የሚገበረው ከወላጁ በኋላ ብቻ ነው፤ «አንቀሳቅስ» በሌላ ወላጅ ሥር ያስቀምጠዋል፤ «የአጎራባቾችን ቅደም ተከተል ቀይር» ቅደም ተከተሉን ይቀይራል። «አጥፋ» (ቀይ) ቋሚ ነው፣ የቦታውን አድራሻ እንዲተይቡ ይጠይቃል፣ እና አንድ ነገር አሁንም እየጠቆመው እያለ — ልጆች፣ ማስታወቂያዎች፣ የሽፋን ረድፎች ወይም መገለጫዎች — አይፈቀድም። «ቦታዎችን አስገባ» እና «ቦታዎችን አውርድ» የገበያዎችን እና የቦታዎችን ፋይሎች ያጓጉዛሉ፣ ባጣሩበት ሀገር ተገድበው። ማንቀሳቀስ እና ማጥፋት የማረጋገጫ ኮድዎን ይጠይቃሉ።",
  "admin.locations.guide.next": "ቦታዎቹ ገባሪ ከሆኑ በኋላ ሀገሩን ይክፈቱ።",
  "admin.screening.guide.what": "ውሳኔ የሚጠብቁ ማስታወቂያዎች፣ አሮጌው መጀመሪያ። እስኪያጸድቁት ድረስ ማንም ገዢ ማስታወቂያ አያይም።",
  "admin.screening.guide.col.title": "የማስታወቂያው ስም፤ ከሥሩ ያለ መስመር ፎቶ ከማስታወቂያው ጋር ላይስማማ ሲችል ያስጠነቅቃል።",
  "admin.screening.guide.col.category": "ሻጩ የመረጠው ምድብ።",
  "admin.screening.guide.col.place": "ማስታወቂያው ያለበት ከተማ።",
  "admin.screening.guide.col.sent": "ሻጩ ለግምገማ የላከበት ጊዜ።",
  "admin.screening.guide.how":
    "«ገዢዎች እንደሚያዩት ይመልከቱ» ማስታወቂያውን ገዢዎች እንደሚያዩት፣ ከሻጩ የሕዝብ ስም እና የመገናኛ መንገዶች ጋር ያሳያል፤ «ቁጥሩን አሳይ» ቁጥር ይገልጣል እና የኦዲት ረድፍ ይጽፋል። «አጽድቅ» ማስታወቂያውን ያትማል፤ «ውድቅ አድርግ» (ቀይ) ይከለክለዋል፤ ሁለቱም እንዲያረጋግጡ እና የማረጋገጫ ኮድዎን ይጠይቃሉ። ብዙ ማስታወቂያዎችን በአንድ ላይ ለመወሰን ምልክት ያድርጉባቸው። ከቅድመ እይታው «አርትዕ» ማስታወቂያውን በአዋቂው ውስጥ ይከፍታል፤ «ተጠናቋል» ወደ ቅድመ እይታው ይመልስዎታል። ከወረፋው በታች ለግምገማ የተያዙ ፎቶዎች፣ ለግምገማ የተያዙ የሻጭ ስሞች እና በቀጥታ ባሉ ማስታወቂያዎች ላይ የተደረጉ የፎቶ ለውጦች ይገኛሉ።",
  "admin.screening.guide.next": "ሰው ሰራሽ አስተውሎቱ የያዛቸውን የሻጭ ስሞች ይወስኑ።",
  "admin.screening.names.guide.what":
    "የሰው ሰራሽ አስተውሎት ፍተሻ ታዋቂ ኩባንያን፣ የምርት ስምን ወይም ሰውን ሊመስሉ ይችላሉ ያላቸው የሻጭ ስሞች። የተያዘ ስም እስኪወስኑ ድረስ ከገዢዎች ይደበቃል፤ ፍተሻው ሊፈትሸው ያልቻለው ስም ይታያል።",
  "admin.screening.names.guide.col.name":
    "ስሙ እና ፍተሻው ይመስለዋል ያለው። «ስሙ ተደብቋል» ማለት የሰዎችን ስም ማየት አልተፈቀደልዎም ማለት ነው።",
  "admin.screening.names.guide.col.since": "ስሙ የተያዘበት ጊዜ።",
  "admin.screening.names.guide.col.attempts": "ፍተሻው በዚህ ስም ላይ ስንት ጊዜ እንደሮጠ።",
  "admin.screening.names.guide.col.owner": "ስሙ የሚገኝበት መለያ፤ የተጠቃሚ ገጹን ይከፍታል።",
  "admin.screening.names.guide.how":
    "«ይህን ስም ፍቀድ» ለገዢዎች እንደገና ያሳየዋል፣ በኦዲት መዝገብ ከሚቀመጥ አማራጭ ምክንያት ጋር፤ የማረጋገጫ ኮድዎን ይጠይቃል። «ስሙን ቀይር» የባለቤቱን የተጠቃሚ ገጽ ይከፍታል፣ የመገለጫ አርታዒው ስሙን የሚቀይርበት። ዝርዝሩ ከተጫነ በኋላ ስሙ ከተቀየረ ምንም አይጻፍም — እንደገና ይጫኑ። ከላይ ያለው መስመር ድጋሚ ፍተሻው በመጨረሻ መቼ እንደሮጠ ይናገራል እና ሲቆም እንዲቀጥሉት ያስችልዎታል።",
  "admin.screening.names.guide.next": "ስሙን ለመቀየር የሻጩን መለያ ያግኙ።",
  "admin.audit.guide.what":
    "እያንዳንዱ የሠራተኞች እርምጃ እና የደህንነት ክንውን፣ አዲሱ መጀመሪያ — ማን ምን እንዳደረገ፣ በየትኛው መዝገብ ላይ እና መቼ። ከላይ ያሉት አኃዞች እና የ14 ቀን ገበታ ተመሳሳይ ረድፎችን ይቆጥራሉ።",
  "admin.audit.guide.col.time": "የተከሰተበት ጊዜ።",
  "admin.audit.guide.col.actor": "ማን እንዳደረገው፤ ለጣቢያው የራሱ ሥራዎች «ሥርዓት»።",
  "admin.audit.guide.col.action": "ምን እንደተደረገ፣ ሥርዓቱ እንደሚጠራው።",
  "admin.audit.guide.col.entity": "የነካው የመዝገብ ዓይነት እና የመለያው መጀመሪያ።",
  "admin.audit.guide.col.meta":
    "ከእሱ ጋር የተመዘገቡት ዝርዝሮች — ከዚህ በፊት እና በኋላ ያሉ እሴቶች፣ ምክንያት፣ ቁጥር። እያንዳንዱን ጥንድ ለማንበብ ረድፍ ይክፈቱ።",
  "admin.audit.guide.how":
    "ይፈልጉ፣ በእርምጃ፣ በአካል ዓይነት እና በቀናት ያጣሩ፣ እና ገጽ በገጽ ይመልከቱ። እዚህ ምንም ሊቀየር ወይም ሊሰረዝ አይችልም።",
  "admin.audit.guide.next": "ማን የትኛውን ሚና እንደያዘ ይመልከቱ።",
  "impersonation.listings.guide.what":
    "እየተመለከቱት ያለው መለያ ማስታወቂያዎች፣ ለንባብ ብቻ። ውሂባቸውን ያያሉ፤ እንደ እነሱ እየሠሩ አይደለም፣ እና እዚህ ምንም አይቀይረውም።",
  "impersonation.listings.guide.col.title": "የማስታወቂያው ስም።",
  "impersonation.listings.guide.col.status":
    "ማስታወቂያው ያለበት ሁኔታ፦ ረቂቅ፣ በመጠባበቅ ላይ፣ በቀጥታ፣ ያበቃ ወይም የተወገደ።",
  "impersonation.listings.guide.col.price": "የሚጠየቀው ዋጋ።",
  "impersonation.listings.guide.col.created": "ሻጩ የፈጠረበት ጊዜ።",
  "impersonation.listings.guide.how":
    "ክፍለ ጊዜው ከ15 ደቂቃ በኋላ በራሱ ያበቃል፣ ወይም በ«አሁን አቁም»። መጀመሪያውና መጨረሻው ከሁለቱም ስሞች ጋር በኦዲት መዝገብ ይጻፋሉ።",
  "impersonation.listings.guide.next": "ወደ ሰውዬው መለያ ይመለሱ።",
  "admin.roles.guide.what":
    "የሠራተኞች ሚናዎች እና እያንዳንዱ ምን ማድረግ እንደሚችል። የሥርዓት ሚና በጣቢያው የተወሰነ ነው፤ ብጁ ሚና እርስዎ የሚቀርጹት ነው።",
  "admin.roles.guide.col.name": "የሚናው ቋሚ ቁልፍ።",
  "admin.roles.guide.col.display": "ሠራተኞች የሚያዩት ስም።",
  "admin.roles.guide.col.kind": "የሥርዓት — በጣቢያው የተወሰነ — ወይም ብጁ።",
  "admin.roles.guide.col.members": "ስንት ሰዎች እንደያዙት።",
  "admin.roles.guide.col.permissions": "ስንት ፈቃዶችን እንደሚሰጥ።",
  "admin.roles.guide.how":
    "«ሚና ፍጠር» ብጁ ሚና ይጨምራል፤ የማረጋገጫ ኮድዎን ይጠይቃል። ፈቃዶቹን ለመስጠት ወይም ለመንሳት፣ አባላቱን ለማየት ወይም ለመሰረዝ ረድፍ ይክፈቱ — አባላት ያሉት ሚና ሊሰረዝ አይችልም፣ የሥርዓት ሚናም ሊቀየር አይችልም። አንዳንድ ፈቃዶች ለሥርዓት ሚናዎች የተያዙ ናቸው እና ለብጁ ሚና ሊሰጡ አይችሉም። «አባላትን ተመልከት» የተጠቃሚዎችን ዝርዝር በሚናው ተጣርቶ ይከፍታል።",
  "admin.roles.guide.next": "ከተጠቃሚ ገጻቸው ለሰው ሚና ይስጡ።",
  "admin.translations.data.guide.what":
    "በዚህ ቋንቋ የምድቦች፣ የቦታዎች፣ የባህሪያት እና የመልስ አማራጮች ስሞች። የጸደቀ ትርጉም የሌለው ስም እንግሊዝኛውን ያሳያል።",
  "admin.translations.data.guide.col.entity": "የሚሰየመው ነገር፣ ከሥሩ ቁልፉ።",
  "admin.translations.data.guide.col.type": "ምድብ፣ ቦታ፣ ባህሪ ወይም የመልስ አማራጭ።",
  "admin.translations.data.guide.col.source": "የእንግሊዝኛው ስም።",
  "admin.translations.data.guide.col.value": "ትርጉሙ፣ ወይም እስካሁን ከሌለ ሰረዝ።",
  "admin.translations.data.guide.col.status":
    "ያልተተረጎመ፣ በማሽን፣ የተስተካከለ ወይም የጸደቀ። የጸደቀ ስም ብቻ ጣቢያው ላይ ይደርሳል።",
  "admin.translations.data.guide.how":
    "«አርትዕ» ረድፍን ለመጻፍ፣ በሰው ሰራሽ አስተውሎት ለመተርጎም፣ ለማጽደቅ ወይም ለማጽዳት ይከፍታል። የጅምላ ትርጉም እያንዳንዱን ያልተተረጎመ ረድፍ ይተረጉማል፤ «ሁሉንም የተገመገሙ አጽድቅ» እያንዳንዱን በማሽን ወይም የተስተካከለ ረድፍ ያጸድቃል፤ እያንዳንዱ የማረጋገጫ ኮድዎን ይጠይቃል። እነዚህ ስሞች መለኪያ ብቻ ናቸው — ቋንቋው ለሕዝብ መውጣት ይችል እንደሆነ አይወስኑም።",
  "admin.translations.data.guide.next": "ቋንቋውን ለሠራተኞች ወይም ለሕዝብ ያብሩ።",
  "admin.translations.languages.guide.what":
    "ጣቢያው ሊናገረው የሚችለው እያንዳንዱ ቋንቋ፣ ምን ያህሉ እንደተተረጎመ እና የት እንደሚታይ ጋር።",
  "admin.translations.languages.guide.col.language":
    "ቋንቋው በራሱ ፊደል፣ ኮዱ፣ እና ሲመለከተው «መሠረት» ወይም «ከቀኝ ወደ ግራ»።",
  "admin.translations.languages.guide.col.nameEn": "የእንግሊዝኛ ስሙ።",
  "admin.translations.languages.guide.col.coverage":
    "ከመሠረቱ ቋንቋ ጠቅላላ ውስጥ የጸደቁ የበይነገጽ ሐረጎች። ይህ ቋንቋው ለሕዝብ መውጣት ይችል እንደሆነ ይወስናል።",
  "admin.translations.languages.guide.col.coverageData":
    "የጸደቁ የውሂብ ስሞች — ምድቦች፣ ቦታዎች፣ ባህሪያት — ከሁሉም ውስጥ። መለኪያ ብቻ።",
  "admin.translations.languages.guide.col.admin":
    "በርቶ ከሆነ ቋንቋውን በሠራተኞች መሣሪያዎች እና ቅድመ እይታዎች ያሳያል፤ መሠረቱ ቋንቋ ሁልጊዜ በርቷል።",
  "admin.translations.languages.guide.col.public":
    "በርቶ ከሆነ ቋንቋውን ለጎብኚዎች ያቀርባል። እያንዳንዱ የበይነገጽ ሐረግ እስኪጸድቅ ድረስ ጠፍቶ ይቆያል።",
  "admin.translations.languages.guide.col.ai":
    "AI የቋንቋውን ጽሑፎች ማጽደቅ ይችል እንደሆነ፣ እና የቅርብ ጊዜውን ሙከራ ሁኔታና ውጤት ያሳያል። ማብሪያው የAI ማጽደቅን የሚያበራው ሙከራ ከተሳካ በኋላ ብቻ ነው፤ «ሙከራ ጀምር» ገጹ ክፍት ሆኖ እስከቆየ ድረስ AI ቋሚ ናሙናን ክፍል በክፍል እንዲተረጉምና እንዲገመግም ያደርጋል።",
  "admin.translations.languages.guide.how":
    "«ሐረጎችን ክፈት» ወደ ቋንቋው ትርጉሞች ይወስድዎታል። «ቋንቋ ጨምር» አንድ ይጨምራል፤ «ቁልፎችን አመሳስል» የመተግበሪያውን አዳዲስ ሐረጎች ያስገባል፤ «ወደ ላይ አንቀሳቅስ» እና «ወደ ታች አንቀሳቅስ» ረድፎቹን ይደረድራሉ፤ «ሰርዝ» (ቀይ) ለመሠረቱ ቋንቋ እና ቋንቋው ለሕዝብ እያለ አይፈቀድም — መጀመሪያ ከሕዝብ ያውርዱት። እያንዳንዱ ለውጥ የማረጋገጫ ኮድዎን ይጠይቃል።",
  "admin.translations.languages.guide.next": "የሕግ ጽሑፎች በሕግ ገጹ ላይ የራሳቸው የእንግሊዝኛ እና የአማርኛ ይዘቶች አሏቸው።",
  "admin.translations.strings.guide.what":
    "መተግበሪያው የሚያሳየው እያንዳንዱ ቃል — ምናሌዎች፣ አዝራሮች፣ መልእክቶች — በዚህ ቋንቋ፣ በአንድ ጊዜ አንድ ቁልፍ። የጸደቀ ሐረግ ጣቢያው ላይ ይደርሳል፤ ያልተተረጎመ ወደ እንግሊዝኛ ይመለሳል።",
  "admin.translations.strings.guide.col.key": "የሐረጉ በመተግበሪያው ውስጥ ያለው ቋሚ ቁልፍ።",
  "admin.translations.strings.guide.col.source": "የእንግሊዝኛው ጽሑፍ።",
  "admin.translations.strings.guide.col.value": "ትርጉሙ፣ ወይም እስካሁን ከሌለ ሰረዝ።",
  "admin.translations.strings.guide.col.status":
    "ያልተተረጎመ፣ በማሽን፣ የተስተካከለ ወይም የጸደቀ፤ እንግሊዝኛው የያዘው ቦታ ያዥ ሲጎድል የተመለከተ (ቀይ)።",
  "admin.translations.strings.guide.col.provenance":
    "ማን ወይም ምን እንደጻፈው — ሰው ወይም ማሽኑ — እና ማን እንዳጸደቀው።",
  "admin.translations.strings.guide.how":
    "«አርትዕ» ረድፍን ለመጻፍ፣ በሰው ሰራሽ አስተውሎት ለመተርጎም፣ ለማጽደቅ፣ ለማጽዳት ወይም ታሪኩን ለማንበብ ይከፍታል። የተመለከተ ሐረግ ቦታ ያዦቹ እስኪመለሱ ድረስ ሊጸድቅ አይችልም። የጅምላ ትርጉም እያንዳንዱን ያልተተረጎመ ረድፍ ይተረጉማል፤ «ሁሉንም የተገመገሙ አጽድቅ» እያንዳንዱን በማሽን ወይም የተስተካከለ ረድፍ ያጸድቃል፤ «CSV ላክ»፣ «XLIFF ላክ» እና «ፋይል አስገባ» ሐረጎቹን እንደ ፋይል ያጓጉዛሉ። እያንዳንዱ ለውጥ የማረጋገጫ ኮድዎን ይጠይቃል። የ«ዳታ» ክኒን ወደ ምድቦች፣ ቦታዎች እና አማራጮች ስሞች ይቀይራል።",
  "admin.translations.strings.guide.next": "ይህን ለማብራት ወደ ቋንቋዎቹ ይመለሱ።",
  "admin.users.guide.what": "መለያ ያለው እያንዳንዱ ሰው — ሁኔታቸው፣ ሚናዎቻቸው እና መቼ እንደተቀላቀሉ። ለሰውዬው ገጽ ረድፍ ይክፈቱ።",
  "admin.users.guide.col.name": "የሰውዬው የሚታይ ስም።",
  "admin.users.guide.col.email": "የሚገቡበት ኢሜይላቸው።",
  "admin.users.guide.col.country": "የመኖሪያ ሀገራቸው ኮድ።",
  "admin.users.guide.col.status": "ንቁ፣ ወይም የተቋረጠ — የተቋረጠ መለያ በእያንዳንዱ በር ይከለከላል እና ይወጣል።",
  "admin.users.guide.col.roles": "የያዟቸው የሠራተኞች ሚናዎች፣ ካሉ።",
  "admin.users.guide.col.joined": "መለያው የተፈጠረበት ጊዜ።",
  "admin.users.guide.how":
    "ይፈልጉ፣ በሁኔታ እና በሚና ያጣሩ፣ እና ገጽ በገጽ ይመልከቱ። ረድፉ የሰውዬውን ገጽ ይከፍታል፣ ሠራተኞች ሁኔታውን በምክንያት የሚቀይሩበት፣ ሚናዎችን የሚሰጡበት ወይም የሚያነሱበት፣ መገለጫውን የሚያርሙበት እና ለንባብ ብቻ የ«እንደ ተጠቃሚው ይመልከቱ» ክፍለ ጊዜ የሚጀምሩበት — እያንዳንዱ የማረጋገጫ ኮድዎን ይጠይቃል። ራስዎን ወይም ዋና አስተዳዳሪን ማቋረጥ አይችሉም።",
  "admin.users.guide.next": "እያንዳንዱ ሚና ምን እንደሚፈቅድ ይመልከቱ።",
  "admin.errors.guide.what":
    "ጣቢያው ራሱ የመዘገባቸው ስህተቶች፣ በሰዎች አሳሾች እና በሰርቨሩ ላይ፣ ለመረጡት የጊዜ ክልል፦ በየቀኑ በዓይነት ስንት እንደሆኑ፣ በብዛት የተከሰቱበት ቦታ፣ እና የተመሳሳይ ስህተቶች ቡድኖች።",
  "admin.errors.guide.col.day": "ቀኑ፣ በUTC የተቆጠረ።",
  "admin.errors.guide.col.notice": "ለሰው የታዩ የስህተት ማሳወቂያዎች፦ ሰርቨሩ ሊመልሰው ያልቻለ ንባብ።",
  "admin.errors.guide.col.crash": "የተበላሹ እና የስህተት ገጹን ያሳዩ ገጾች።",
  "admin.errors.guide.col.unhandled": "በገጽ ኮድ ውስጥ ምንም ያልያዛቸው ስህተቶች።",
  "admin.errors.guide.col.route": "በስህተት ያልተሳኩ የሰርቨር ጥያቄዎች።",
  "admin.errors.guide.col.upstream": "መልስ መስጠት ያልቻሉ ከጣቢያው ውጭ ያሉ አገልግሎቶች፣ ለምሳሌ መግቢያ።",
  "admin.errors.guide.col.render": "ሰርቨሩ ሊያቀርባቸው ያልቻላቸው ገጾች።",
  "admin.errors.guide.col.total": "ሁሉም ዓይነቶች በአንድ ላይ።",
  "admin.errors.guide.col.page": "የገጹ አድራሻ፣ ያለ መጠይቁ።",
  "admin.errors.guide.col.count": "የሪፖርቶች ብዛት።",
  "admin.errors.guide.col.browser": "አሳሹ እና ስሪቱ፤ ሪፖርቱ ካልገለጸ «ያልታወቀ»።",
  "admin.errors.guide.col.appVersion":
    "ሪፖርቱን የላከው የጣቢያው ስሪት፤ የጣቢያው ግንባታዎች ስሪታቸውን እስኪይዙ ድረስ «ያልታወቀ»።",
  "admin.errors.guide.col.kind": "ምን ዓይነት ስህተት እንደነበረ።",
  "admin.errors.guide.col.message": "የስህተቱ መልእክት በጋራ ቅርጹ፣ ተመሳሳይ ስህተቶች በአንድ ቡድን እንዲሰበሰቡ።",
  "admin.errors.guide.col.code": "የስህተቱ ኮድ ወይም ሁኔታ፣ ካለው።",
  "admin.errors.guide.col.place": "በጣቢያው ኮድ ውስጥ የጀመረበት ቦታ፦ ፋይል እና መስመር።",
  "admin.errors.guide.col.firstSeen": "በጊዜ ክልሉ ውስጥ የመጀመሪያው ሪፖርት።",
  "admin.errors.guide.col.lastSeen": "በጊዜ ክልሉ ውስጥ የቅርብ ጊዜው ሪፖርት።",
  "admin.errors.guide.how":
    "የጊዜ ክልሉን እና ዓይነት ይምረጡ፣ ከዚያ በውስጡ ያለውን እያንዳንዱን ሪፖርት ለማንበብ ቡድን ይክፈቱ። እዚህ ምንም ሊቀየር ወይም ሊሰረዝ አይችልም፤ ሪፖርቶች ከ12 ወራት በኋላ ይሰረዛሉ።",
  "admin.errors.guide.next": "በዚያው ጊዜ አካባቢ ሠራተኞች ምን እንደቀየሩ ይመልከቱ።",
  "admin.errors.reports.guide.what": "በአንድ የተመሳሳይ ስህተቶች ቡድን ውስጥ ያለ እያንዳንዱ ሪፖርት፣ አዲሱ መጀመሪያ።",
  "admin.errors.reports.guide.col.when": "ሪፖርቱ የደረሰበት ጊዜ።",
  "admin.errors.reports.guide.col.message": "የስህተቱ መልእክት፣ ከመቀመጡ በፊት የጸዳ።",
  "admin.errors.reports.guide.col.page": "የገጹ አድራሻ፣ ያለ መጠይቁ።",
  "admin.errors.reports.guide.col.browser": "አሳሹ እና ስሪቱ፤ ሪፖርቱ ካልገለጸ «ያልታወቀ»።",
  "admin.errors.reports.guide.col.device": "ስልክ፣ ታብሌት ወይም ኮምፒውተር፣ ከአሳሹ የራሱ መግለጫ የተነበበ።",
  "admin.errors.reports.guide.col.language": "ገጹ የታየበት ቋንቋ።",
  "admin.errors.reports.guide.col.signedIn": "ሰውየው ገብቶ እንደነበረ። ማን እንደነበረ አይመዘገብም።",
  "admin.errors.reports.guide.col.appVersion":
    "ሪፖርቱን የላከው የጣቢያው ስሪት፤ የጣቢያው ግንባታዎች ስሪታቸውን እስኪይዙ ድረስ «ያልታወቀ»።",
  "admin.errors.reports.guide.how":
    "በ«ቀጣይ» እና «ቀዳሚ» ገጽ በገጽ ይመልከቱ። ሪፖርት ስም፣ ኢሜይል ወይም አድራሻ አይይዝም፤ እዚህ ምንም ሊቀየር አይችልም።",
  "admin.errors.reports.guide.next": "ወደ ሁሉም የስህተት ቡድኖች ይመለሱ።",
  // Lovable L5 (ruling 2) — the scheduled jobs table of Admin › Operations.
  "admin.operations.jobs.guide.what":
    "ጣቢያው በራሱ ደጋግሞ የሚሠራው እያንዳንዱ መደበኛ ሥራ — ማጽዳቶች፣ የሻጭ ስም ፍተሻዎች፣ የማስታወቂያ ጊዜ ማብቂያ — በጊዜው መሆኑን እና የመጨረሻው ዙሩ እንዴት እንዳበቃ ጨምሮ።",
  "admin.operations.jobs.guide.col.job": "ሥራው የሚሠራው ነገር።",
  "admin.operations.jobs.guide.col.state":
    "«በጊዜው»፤ አንድ ዙር ሲዘገይ «ዘግይቷል»፤ ዙር ተጀምሮ ጣቢያው ገና ካልመለሰ «ተልኳል፤ መልስ አልተገኘም»፤ ወይም «ቆሟል» ከጊዜው እና ከምክንያቱ ጋር።",
  "admin.operations.jobs.guide.col.last":
    "የመጨረሻው ዙር እንዴት እና መቼ እንዳበቃ። «ገና አልተሠራም» ማለት ሥራው አንድም ጊዜ አልተሠራም ማለት ነው።",
  "admin.operations.jobs.guide.col.action": "«ቀጥል»፣ በቆመ ሥራ ላይ፣ አገልግሎቶቹን ማስተዳደር ለሚችሉ ሠራተኞች።",
  "admin.operations.jobs.guide.how":
    "እዚህ ሥራ አይጨመርም፣ አይወገድምም፤ ሥራዎቹ የጣቢያው አካል ናቸው። የሰው ሰራሽ አስተውሎትን የሚጠቀም ሥራ አቅራቢው ሲመልሰው ራሱን ያቆማል — ክሬዲቱ ሲያልቅ፣ ጥያቄውን ሳይቀበል ሲቀር ወይም እንድንቀንስ ሲጠይቅ። «ቀጥል» ሥራው በሚቀጥለው ዙሩ እንደገና እንዲሠራ ያደርጋል፤ የማረጋገጫ ኮድዎን ይጠይቃል። «ዘግይቷል» እና «ተልኳል፤ መልስ አልተገኘም» እዚህ አይስተካከሉም፤ በጣቢያው ራሱ ላይ ያለ ችግርን ያመለክታሉ።",
  "admin.operations.jobs.guide.next": "የእያንዳንዱን የሰው ሰራሽ አስተውሎት አገልግሎት ማብሪያ፣ በጀት እና ወጪ ይመልከቱ።",
  "admin.safety.overview.failed.guide.what": "የመጨረሻ ሙከራቸው ያልተሳካ የራስ-ሰር ምርመራ ሥራዎች፣ አዳዲሶቹ መጀመሪያ።",
  "admin.safety.overview.failed.guide.col.stage": "ሥራው ያልተሳካበት የምርመራ ደረጃ።",
  "admin.safety.overview.failed.guide.col.failure": "የተመዘገበው ምክንያት፤ ወይም “ምክንያት አልተመዘገበም”።",
  "admin.safety.overview.failed.guide.col.tries": "ሥራው ስንት ጊዜ እንደተሞከረ።",
  "admin.safety.overview.failed.guide.col.at": "የመጨረሻው ሙከራ ያልተሳካበት ጊዜ።",
  "admin.safety.overview.failed.guide.how":
    "ያልተሳኩትን ያንብቡ፤ የሚታዩትን አምዶችም ይምረጡ። በዚህ ሰንጠረዥ ላይ የሚቀየር ነገር የለም።",
  "admin.safety.overview.failed.guide.next": "ሌሎቹን ገጾች ለማየት “ሰው ሰራሽ አስተውሎት እና ደህንነት”ን ይክፈቱ።",
  "admin.safety.dials.guide.what":
    "የመላው ድረ-ገጹ የራስ-ሰር ምርመራ ቅንብሮች፤ እንዲሁም የእያንዳንዱ ገበያ የራሱ ወይም ከድረ-ገጹ የወረሰው እሴት።",
  "admin.safety.dials.guide.col.dial": "የቅንብሩ ስምና የሚቆጣጠረው ነገር።",
  "admin.safety.dials.guide.col.market": "መላው ድረ-ገጽ፣ የገበያው የራሱ እሴት፣ ወይም መላውን ድረ-ገጽ የሚከተል ገበያ።",
  "admin.safety.dials.guide.col.value":
    "ገደቦቹ ቋሚ ያልሆኑ ቅንብር “አልተቀመጠም” ይላል፤ እሴትም ገደብም አያሳይም። ገደቦቹ ቋሚ የሆኑ ቅንብር እሴቱንና ገደቦቹን ያሳያል፤ ማብሪያ “በርቷል” ወይም “ጠፍቷል” ይላል፤ ቁጥሮቹ የማይጋሩ የግል ቅንብር ደግሞ “ተቀምጧል” ወይም “አልተቀመጠም” ይላል።",
  "admin.safety.dials.guide.col.sealed":
    "“ቋሚ” ማለት ገደቦቹ ቋሚ ሆነዋል ማለት ነው፤ “ገና አልተቀመጠም” ማለት ፈቃድ ያለው ሰው የመላው ድረ-ገጹን ቅንብር አንድ ጊዜ ቋሚ ማድረግ ይችላል ማለት ነው።",
  "admin.safety.dials.guide.how":
    "ፈቃድ ያለው ሰው ገደቦቹ ቋሚ የሆኑ የቁጥር ቅንብርን ምክንያት በመጻፍና ማንነቱን በማረጋገጥ ማስተካከል ይችላል። ገደቦቹ ቋሚ ያልሆኑ የቁጥር ቅንብር በመላው ድረ-ገጽ ረድፍ ላይ ብቻ “ገደቦቹን ቋሚ አድርግ” አለው፤ መሞላት ያለባቸው ባዶ መስኮችም አሉት። ማብሪያ የሚበራውና የሚጠፋው በ“አስቸኳይ ማቆም” ገጽ ላይ ነው፤ እዚህ መቀየር አይቻልም።",
  "admin.safety.dials.guide.next": "ወደ “ሰው ሰራሽ አስተውሎት እና ደህንነት” አጠቃላይ እይታ ይመለሱ።",
  "admin.safety.policy.guide.what": "እያንዳንዱ የራስ-ሰር ምርመራ ፖሊሲ ኮድ፦ ስሙ፣ ዓይነቱ፣ ገበያው እና ንቁ መሆኑ።",
  "admin.safety.policy.guide.col.code": "ኮዱ ለሠራተኞች የሚታይበት ስም እና የማይቀየር መለያው።",
  "admin.safety.policy.guide.col.kind":
    "ከባድ፦ ማስታወቂያው ሰው እስኪወስን ድረስ ይያዛል፣ የሻጩ ማስታወቂያ መለጠፍም ለጊዜው ይቆማል። ደንብ፦ ማስታወቂያው ውድቅ ይደረጋል፣ ሻጩ ይግባኝ ማለት ይችላል፣ እንደ ጥሰትም ይቆጠራል። ሊስተካከል የሚችል፦ ማስታወቂያው ማስተካከያ ያስፈልገዋል፣ ሻጩ በ“አስተካክል” ያርመዋል፣ ፈጽሞ እንደ ጥሰት አይቆጠርም።",
  "admin.safety.policy.guide.col.market": "ሁሉም ገበያዎች፣ ወይም ኮዱ የሚመለከተው አንድ ገበያ።",
  "admin.safety.policy.guide.col.active": "ንቁ፣ ወይም ከአገልግሎት የወጣ እና በመዝገብ የተያዘ።",
  "admin.safety.policy.guide.how":
    "“ኮድ ጨምር” አዲስ መለያ ይፈጥራል፤ ያለ ኮድ የሚቀየረው በ“አርትዕ” ነው፣ በ“ኮድ ጨምር” ፈጽሞ አይተካም። ኮድን ከአገልግሎት ለማውጣት “ንቁ”ን ያጥፉ፣ ለመመለስ ያብሩት፤ ምንም አይሰረዝም። የአቅራቢ እገዳ ሁልጊዜ ከባድ፣ ንቁ እና ለሁሉም ገበያዎች ሆኖ ይቆያል። እያንዳንዱ ለውጥ ምክንያት እና ማንነትዎን ማረጋገጥ ይጠይቃል።",
  "admin.safety.policy.guide.next": "የሰው ሰራሽ አስተውሎት እና ደህንነት አጠቃላይ እይታ ገጽን ይክፈቱ።",
  "admin.safety.words.guide.what":
    "ማስታወቂያን ሁልጊዜ ወደ ሁለተኛው ዳኛ የሚልኩ ቃላት፦ እያንዳንዱ ቃል፣ ገበያው፣ ሁኔታው እና የተጨመረበት ጊዜ።",
  "admin.safety.words.guide.col.word": "ቃሉ እንደተቀመጠው፦ የጸዳና በትንንሽ ፊደላት።",
  "admin.safety.words.guide.col.market": "ሁሉም ገበያዎች፣ ወይም ቃሉ የሚመለከተው አንድ ገበያ።",
  "admin.safety.words.guide.col.state": "ንቁ፣ ወይም ከአገልግሎት የወጣ ከቀኑ ጋር፣ በመዝገብ ተይዞ።",
  "admin.safety.words.guide.col.typed": "ቃሉ መጀመሪያ የተጨመረበት ቀን።",
  "admin.safety.words.guide.how":
    "“ቃል ጨምር” አዲስ ቃል ለሁሉም ገበያዎች ወይም ለአንድ ገበያ ያስቀምጣል። በረድፉ ምናሌ ላይ “ቃሉን ከአገልግሎት አስወጣ” ንቁ ቃልን ያቆማል፤ “መልስ” ከአገልግሎት የወጣን ቃል ይመልሳል፤ ምንም አይሰረዝም። እያንዳንዱ ለውጥ ምክንያት ይጠይቃል፣ የማረጋገጫ ኮድዎንም ያስገባሉ። ምክንያቱ በኦዲት መዝገብ ይቀመጣል፤ ቃሉን መያዝ የለበትም።",
  "admin.safety.words.guide.next": "የሰው ሰራሽ አስተውሎት እና ደህንነት አጠቃላይ እይታ ገጽን ይክፈቱ።",
  "admin.safety.languages.guide.what":
    "የእያንዳንዱ ቋንቋና ገበያ የሙከራ ስብስብና የጥቃት ስብስብ፦ ቋሚ የሆነው፣ ረቂቁ፣ የተጠየቀ ወይም በመካሄድ ላይ ያለ ሂደት፣ እና የቅርብ ጊዜው ሂደት።",
  "admin.safety.languages.guide.col.language": "ስብስቦቹ የተጻፉበት ቋንቋ።",
  "admin.safety.languages.guide.col.market": "ስብስቦቹ በፖሊሲው የሚዳኙበት ገበያ።",
  "admin.safety.languages.guide.col.testBoth":
    "የሚረጋገጠው የቅርብ ጊዜው የሙከራ ሂደትና የቅርብ ጊዜው የጥቃት ሂደት ሁለቱም ሲያልፉ ብቻ ነው፤ ከዚያም ቋሚ የሆኑ ንጥሎች በሚጠበቀው መልስ፣ የረቂቁ መጠን፣ የተጠየቀ ወይም በመካሄድ ላይ ያለ ሂደት፣ እና የቅርብ ጊዜው የሙከራ ሂደት ከውጤቱና ከዳኞቹ ጋር።",
  "admin.safety.languages.guide.col.attack":
    "ቋሚ የሆኑ የጥቃት ንጥሎች በሚጠበቀው መልስ፣ የረቂቁ መጠን፣ የተጠየቀ ወይም በመካሄድ ላይ ያለ ሂደት፣ እና የቅርብ ጊዜው የጥቃት ሂደት ከውጤቱና ከዳኞቹ ጋር።",
  "admin.safety.languages.guide.how":
    "“ስብስብ ጀምር” የንጥሎችን ፋይል ወደ አዲስ ስብስብ ረቂቅ ያስገባል። በረድፉ ምናሌ ላይ “ንጥሎችን አስገባ” ወደ ረቂቁ ይጨምራል፣ “ቋሚ አድርግ” ረቂቁን ንቁ ስብስብ ያደርገዋል፣ “አስኪድ” ደግሞ የንቁው ስብስብ ሂደት እንዲካሄድ ይጠይቃል። እያንዳንዱ ምክንያት እና ማንነትዎን ማረጋገጥ ይጠይቃል። ሂደት የገበያው ሁለቱም የማለፊያ ነጥቦች በ“ቅንብሮች” ገጽ ላይ ቋሚ እንዲሆኑና ሁለቱ የሙከራ አገልግሎቶች እንዲበሩ ይፈልጋል።",
  "admin.safety.languages.guide.next": "የእያንዳንዱን ቋንቋ የቅርብ ጊዜ ውጤቶች ለማነጻጸር “ጥራት”ን ይክፈቱ።",
  "admin.safety.quality.guide.what": "የእያንዳንዱ ቋንቋና ገበያ የቅርብ ጊዜ የተጠናቀቁ የሙከራና የጥቃት ሂደቶች።",
  "admin.safety.quality.guide.col.language": "ስብስቦቹ የተጻፉበት ቋንቋ።",
  "admin.safety.quality.guide.col.market": "ሂደቶቹ በፖሊሲው የተዳኙበት ገበያ።",
  "admin.safety.quality.guide.col.test":
    "የቅርብ ጊዜው የሙከራ ሂደት፦ አልፏል ወይም አላለፈም፣ ከሁሉም ንጥሎች ትክክለኛ መልሶቹ ከድርሻቸው ጋር፣ እና ያለቀበት ጊዜ፤ ወይም “ገና ሂደት የለም”።",
  "admin.safety.quality.guide.col.attack":
    "የቅርብ ጊዜው የጥቃት ሂደት፦ አልፏል ወይም አላለፈም፣ ትክክለኛ መልሶቹ ከድርሻቸው ጋር፣ መያዝ ከነበረባቸው ንጥሎች ስንቱ እንደተያዙ፣ እና ያለቀበት ጊዜ፤ ወይም “ገና ሂደት የለም”።",
  "admin.safety.quality.guide.how":
    "ውጤቶቹን ያንብቡ፤ የሚታዩትን አምዶችም ይምረጡ። በዚህ ሰንጠረዥ ላይ የሚቀየር ነገር የለም፤ ስብስቦች የሚገቡት፣ ቋሚ የሚደረጉትና የሚካሄዱት በ“ሞዴሎችና ቋንቋዎች” ላይ ነው።",
  "admin.safety.quality.guide.next": "ስብስብ ለማስገባት፣ ቋሚ ለማድረግ ወይም ለማስኬድ “ሞዴሎችና ቋንቋዎች”ን ይክፈቱ።",
  "accountNotifications.guide.what":
    "ስለ አካውንትዎ የደረሱ ማሳወቂያዎች፣ አዳዲሶቹ መጀመሪያ። ስለ ማስታወቂያዎችዎ የሚደርሱ ማሳወቂያዎች በሻጭ ማዕከል ውስጥ ናቸው።",
  "accountNotifications.guide.part.item": "እያንዳንዱ መስመር የሆነውን ይናገራል።",
  "accountNotifications.guide.part.unseen": "ነጥብ ያላዩትን ማሳወቂያ ያመለክታል።",
  "accountNotifications.guide.part.settingsLink": "ከዝርዝሩ በታች፣ ወደዚህ ክፍል የማሳወቂያ ቅንብሮች የሚወስድ አገናኝ።",
  "accountNotifications.guide.how": "ይህን ገጽ መክፈት እዚህ ያሉትን ማሳወቂያዎች ሁሉ እንደታዩ ያደርጋል።",
  "accountNotifications.guide.next": "የእኔ ቅንብሮችን ክፈት",
  "admin.notices.channels.guide.what":
    "ማሳወቂያ የሚላክበት እያንዳንዱ መንገድ፣ ለመላው ድረ-ገጽ፦ ማብሪያው፣ እና ስንት ማሳወቂያዎች በመጠባበቅ ላይ እንዳሉ ወይም እንዳልተሳኩ።",
  "admin.notices.channels.guide.col.channel": "ማሳወቂያው የሚላክበት መንገድ፣ ለምሳሌ ኢሜይል።",
  "admin.notices.channels.guide.col.enabled":
    "በርቷል፦ ማሳወቂያዎች በዚህ መንገድ ይላካሉ። ጠፍቷል፦ እያንዳንዱ ማሳወቂያ የሚለው ምንም ቢሆን በዚህ መንገድ ምንም አይላክም።",
  "admin.notices.channels.guide.col.queued": "በዚህ መንገድ ለመላክ በመጠባበቅ ላይ ያሉ ማሳወቂያዎች።",
  "admin.notices.channels.guide.col.failed": "ባለፉት 24 ሰዓታት በዚህ መንገድ ሊላኩ ያልቻሉ ማሳወቂያዎች።",
  "admin.notices.channels.guide.how":
    "የመንገዱን ማብሪያ ያብሩ ወይም ያጥፉ። እያንዳንዱ ለውጥ ባለ ሁለት ደረጃ ማረጋገጫዎን ይጠይቃል፣ በኦዲት መዝገብም ይቀመጣል። እዚህ ምንም አይጨመርም፣ አይወገድም።",
  "admin.notices.channels.guide.next": "ወደ ማሳወቂያዎቹ ይሂዱና የእያንዳንዱን ማብሪያዎች ያዘጋጁ።",
  "admin.notices.kinds.guide.what":
    "ድረ-ገጹ የሚልከው እያንዳንዱ ማሳወቂያ፦ ቡድኑ፣ የሚታይበት ፓነል፣ ቅድሚያው፣ ለመላው ድረ-ገጽ ያለው ማብሪያ እና ለእያንዳንዱ መንገድ ያለው ማብሪያ።",
  "admin.notices.kinds.guide.col.kind": "ማሳወቂያው ለሰው የሚነግረው ነገር።",
  "admin.notices.kinds.guide.col.group": "ማሳወቂያው የሚገኝበት ቡድን። ማጣሪያዎች በእሱ ይለያሉ።",
  "admin.notices.kinds.guide.col.panel": "የማሳወቂያዎች ገጹ የሚዘረዝረው ፓነል፦ አካውንት፣ የሻጭ ማዕከል ወይም አስተዳደር።",
  "admin.notices.kinds.guide.col.priority": "አስቸኳይ፣ አስፈላጊ ወይም መደበኛ።",
  "admin.notices.kinds.guide.col.site":
    "በርቷል፦ ማሳወቂያው ይላካል። ጠፍቷል፦ ለማንም አይላክም። ሁልጊዜ በርቷል፦ ይህ ማሳወቂያ ሊጠፋ አይችልም።",
  "admin.notices.kinds.guide.col.channels":
    "ማሳወቂያው ሊላክበት ለሚችል ለእያንዳንዱ መንገድ አንድ ማብሪያ። ለመላው ድረ-ገጽ የጠፋ መንገድ ምንም አይልክም።",
  "admin.notices.kinds.guide.how":
    "ቅድሚያ ይምረጡ ወይም ማብሪያ ይቀይሩ። እያንዳንዱ ለውጥ ባለ ሁለት ደረጃ ማረጋገጫዎን ይጠይቃል፣ በኦዲት መዝገብም ይቀመጣል። አንድ ቡድን ብቻ ለማሳየት ማጣሪያዎችን ይጠቀሙ። እዚህ ምንም አይጨመርም፣ አይወገድም።",
  "admin.notices.kinds.guide.next": "የሠራተኞችን ማሳወቂያዎች ለማንበብ ማሳወቂያዎችን ይክፈቱ።",
  "accountMessages.guide.what": "ከሻጮች ጋር ያደረጓቸው ውይይቶች፣ አዲሱ መልእክት መጀመሪያ።",
  "accountMessages.guide.part.row": "እያንዳንዱ ረድፍ ማስታወቂያውን፣ የሻጩን ስም እና ያላነበቧቸውን መልእክቶች ብዛት ያሳያል።",
  "accountMessages.guide.part.conversation":
    "ለማንበብ እና ለመጻፍ ረድፉን ይክፈቱ። ከላይ ያለው ማስታወሻ ደህንነትዎን እንዴት እንደሚጠብቁ ይነግርዎታል።",
  "accountMessages.guide.part.archived": "«ማህደር» ወደ ጎን ያስቀመጧቸውን ውይይቶች ያሳያል።",
  "accountMessages.guide.how": "ከመልእክቶቹ በታች ባለው ሳጥን ውስጥ ይጻፉ እና «ይላኩ»ን ይጫኑ።",
  "accountMessages.guide.next": "ሁሉንም ማስታወቂያዎች ይመልከቱ።",
  "sellerMessages.guide.what": "ስለ ማስታወቂያዎችዎ ከገዢዎች ጋር ያደረጓቸው ውይይቶች፣ አዲሱ መልእክት መጀመሪያ።",
  "sellerMessages.guide.part.row": "እያንዳንዱ ረድፍ ማስታወቂያውን፣ የገዢውን ስም እና ያላነበቧቸውን መልእክቶች ብዛት ያሳያል።",
  "sellerMessages.guide.part.conversation":
    "ለማንበብ እና ለመመለስ ረድፉን ይክፈቱ። ከላይ ያለው ማስታወሻ ደህንነትዎን እንዴት እንደሚጠብቁ ይነግርዎታል።",
  "sellerMessages.guide.part.archived": "«ማህደር» ወደ ጎን ያስቀመጧቸውን ውይይቶች ያሳያል።",
  "sellerMessages.guide.part.questions":
    "«ጥያቄዎች» ገዢዎች ከማስታወቂያዎችዎ ስር በይፋ የጠየቁትን ያሳያል። እያንዳንዱ ጥያቄ እዚያ መልስዎን ይጠብቃል።",
  "sellerMessages.guide.how": "ከመልእክቶቹ በታች ባለው ሳጥን ውስጥ ይጻፉ እና «ይላኩ»ን ይጫኑ።",
  "sellerMessages.guide.next": "«የእኔ ማስታወቂያዎች»ን ይክፈቱ።",
  "prim.guide.what": "ይህ ምንድን ነው",
  "prim.guide.columns": "እያንዳንዱ ዓምድ",
  "prim.guide.parts": "እያንዳንዱ ክፍል",
  "prim.guide.how": "እንዴት እንደሚጨመር፣ እንደሚቀየር ወይም እንደሚወገድ",
  "prim.guide.next": "ቀጥሎ ምን ይደረግ",
  "admin.inbox.support.guide.what": "ሰዎች ለአንድ ክፍል የላኳቸው የእገዛ ጥያቄዎች፣ አዲሱ መልእክት ቀድሞ።",
  "admin.inbox.support.guide.how":
    "ጥያቄን ይክፈቱ፣ ይውሰዱት፤ ከዚያ ለሰውየው ይመልሱ ወይም ለሠራተኞች ብቻ ማስታወሻ ይተዉ። ሲያልቅ በማስታወሻ ይዝጉት።",
  "admin.inbox.support.guide.next": "ሪፖርቶቹን ይመልከቱ።",
  "admin.inbox.support.guide.col.subject": "የጥያቄው ርዕሰ ጉዳይ፣ ሲኖረው ከAI ማጠቃለያ ጋር።",
  "admin.inbox.support.guide.col.kind": "ጥያቄው ስለ ምን እንደሆነ።",
  "admin.inbox.support.guide.col.state": "አዲስ፣ የተያዘ፣ የሰውየውን መልስ የሚጠብቅ፣ የተመለሰ ወይም የተዘጋ።",
  "admin.inbox.support.guide.col.language": "ሰውየው የጻፈበት ቋንቋ።",
  "admin.inbox.support.guide.col.owner": "ጥያቄውን የያዘው ሠራተኛ፣ ወይም «እስካሁን ማንም»።",
  "admin.inbox.support.guide.col.due": "መልስ መሰጠት ያለበት ጊዜ፤ ጊዜው ካለፈ «ዘግይቷል»።",
  "admin.inbox.support.guide.col.last": "የመጨረሻው መልእክት የተጻፈበት ጊዜ።",
  "admin.inbox.support.guide.col.topic": "ሰውየው ሲጽፍ የነበረበት የእገዛ ርዕስ።",
  "admin.inbox.reports.guide.what":
    "ተደጋጋሚ ጥሰቶች፣ ሪፖርት የተደረጉ መልእክቶችና ከ18 ዓመት በታች ሊሆኑ የሚችሉ ሰዎች፤ እያንዳንዱ የሰው ውሳኔ ይጠብቃል።",
  "admin.inbox.reports.guide.how": "ሪፖርቱን ይክፈቱ፣ ስለ ምን እንደሆነ ያንብቡ፣ ውሳኔ ይምረጡና ምክንያትዎን ይስጡ።",
  "admin.inbox.reports.guide.next": "የAI ውሳኔዎችን ያረጋግጡ።",
  "admin.inbox.reports.guide.col.person": "ሪፖርቱ የሚመለከተው ሰው፤ ይግባኝ ሲጠብቅ «ይግባኝ»።",
  "admin.inbox.reports.guide.col.kind": "ተደጋጋሚ ጥሰቶች፣ ሪፖርት የተደረገ መልእክት ወይም ከ18 ዓመት በታች።",
  "admin.inbox.reports.guide.col.reason": "የሪፖርት አድራጊው ምክንያት፣ ወይም የተጣሰው ደንብ።",
  "admin.inbox.reports.guide.col.state": "ሰው የሚጠብቅ፣ በመመርመር ላይ ያለ ወይም የተዘጋ።",
  "admin.inbox.reports.guide.col.due": "ውሳኔ መሰጠት ያለበት ጊዜ፤ ጊዜው ካለፈ «ዘግይቷል»።",
  "admin.inbox.decisions.people.guide.what": "AI ራሱ ስለ አንድ ሰው የወሰነው።",
  "admin.inbox.decisions.people.guide.how":
    "ውሳኔውን ያንብቡ። «ትክክለኛ ውሳኔ»ን ይምረጡ፤ ወይም «ስህተት ነው፣ ሻረው»ን መርጠው ምክንያትዎን ይስጡ።",
  "admin.inbox.decisions.people.guide.next": "ሪፖርቶቹን ይመልከቱ።",
  "admin.inbox.decisions.people.guide.col.person": "ውሳኔው የሚመለከተው ሰው።",
  "admin.inbox.decisions.people.guide.col.decision": "የተወሰነው፣ ከ18 ዓመት በታች ለሚል ውሳኔ ከተጠቀሱት ቃላት ጋር።",
  "admin.inbox.decisions.people.guide.col.reason": "AI የጠቀሰው ደንብ ወይም ምክንያት።",
  "admin.inbox.decisions.people.guide.col.at": "የተወሰነበት ጊዜ።",
  "admin.inbox.decisions.people.guide.col.checked": "ገና ያልተረጋገጠ፣ ወይም የሰው ማረጋገጫ ከማስታወሻው ጋር።",
  "admin.inbox.decisions.people.guide.col.model": "የወሰነው ሞዴል።",
  "admin.inbox.decisions.people.guide.col.version": "የተጠቀመባቸው ደንቦች ስሪት።",
  "admin.inbox.decisions.messages.guide.what":
    "AI ራሱ የደበቃቸው ወይም ያደረሳቸው መልእክቶች። ዝርዝሩ የመልእክት ጽሑፍ አይይዝም።",
  "admin.inbox.decisions.messages.guide.how":
    "መልእክቱን በውይይቱ በኩል ያንብቡ፤ ከዚያ «ትክክለኛ ውሳኔ»ን ይምረጡ፣ ወይም «ስህተት ነው፣ ሻረው»ን መርጠው ምክንያትዎን ይስጡ።",
  "admin.inbox.decisions.messages.guide.next": "ውይይቶቹን ይክፈቱ።",
  "admin.inbox.decisions.messages.guide.col.decision": "የተደበቀ ወይም የደረሰ።",
  "admin.inbox.decisions.messages.guide.col.rule": "AI የጠቀሰው ደንብ።",
  "admin.inbox.decisions.messages.guide.col.language": "የመልእክቱ ቋንቋ።",
  "admin.inbox.decisions.messages.guide.col.at": "የተወሰነበት ጊዜ።",
  "admin.inbox.decisions.messages.guide.col.read": "የመልእክቱን ውይይት ይከፍታል፤ ምክንያት ይጠይቃል።",
  "admin.inbox.decisions.messages.guide.col.checked": "ገና ያልተረጋገጠ፣ ወይም የሰው ማረጋገጫ ከማስታወሻው ጋር።",
  "admin.inbox.decisions.messages.guide.col.model": "የወሰነው ሞዴል።",
  "admin.inbox.decisions.messages.guide.col.version": "የተጠቀመባቸው ደንቦች ስሪት።",
  "admin.inbox.conversations.guide.what": "ማን ለማን ስለ የትኛው ማስታወቂያ እንደሚጽፍ። ዝርዝሩ ጽሑፍ አይይዝም።",
  "admin.inbox.conversations.guide.how":
    "«አንብበው»ን ይምረጡ፣ ለምን እንደሆነ ይግለጹ፣ ሲጠየቁ ለሁለተኛ ጊዜ ይግቡ። እያንዳንዱ መክፈት ይመዘገባል።",
  "admin.inbox.conversations.guide.next": "ሪፖርቶቹን ይመልከቱ።",
  "admin.inbox.conversations.guide.col.buyer": "የገዢው ህዝባዊ ስም።",
  "admin.inbox.conversations.guide.col.seller": "የሻጩ ህዝባዊ ስም።",
  "admin.inbox.conversations.guide.col.ad": "ውይይቱ የሚመለከተው ማስታወቂያ።",
  "admin.inbox.conversations.guide.col.messages": "ስንት መልእክቶች እንደያዘ።",
  "admin.inbox.conversations.guide.col.hidden": "ከእነሱ ውስጥ ስንቱ እንደተደበቁ።",
  "admin.inbox.conversations.guide.col.last": "የመጨረሻው መልእክት የተጻፈበት ጊዜ፤ ሲሆኑ «ያበቃ» እና «የታገደ»።",
  "admin.inbox.conversations.guide.col.open": "ምክንያትዎን ይጠይቃል፤ ከዚያ ጽሑፉን ያሳያል።",
  "admin.inbox.answers.guide.what": "የእገዛ መልሶች፣ ለእያንዳንዱ ቋንቋ አንድ ረድፍ፣ ከርዕሶቻቸው ጋር።",
  "admin.inbox.answers.guide.how":
    "«መልሶች» ወይም «ርዕሶች» ይምረጡ። የእያንዳንዱን መልስ ጽሑፍ በየቋንቋው፣ ቦታውን ግን ለቋንቋዎቹ ሁሉ አንድ ጊዜ ያስቀምጡ። ርዕስን ከመሰረዝ ይልቅ ያጥፉት።",
  "admin.inbox.answers.guide.next": "የእገዛ ጥያቄዎቹን ይመልሱ።",
  "admin.inbox.answers.guide.col.question": "ሰዎች እንደሚያነቡት ጥያቄው።",
  "admin.inbox.answers.guide.col.language": "የዚህ መልስ ቋንቋ።",
  "admin.inbox.answers.guide.col.answer": "ሰዎች የሚያነቡት የእገዛ መልስ።",
  "admin.inbox.answers.guide.col.on": "ሲታይና የAI ረዳቱ ሊሰጠው ሲችል «በርቷል»።",
  "admin.inbox.answers.guide.col.approved": "ይህን ጽሑፍ ማን እንዳጸደቀውና መቼ።",
  "admin.inbox.answers.guide.col.topic": "ርዕሱ፤ መልሱ ርዕስ ከሌለው ለሠራተኞች ብቻ።",
  "admin.inbox.answers.guide.col.order": "መልሱ በርዕሱ ውስጥ ያለው ቅደም ተከተል።",
  "admin.inbox.answers.guide.col.markets": "መልሱ የሚታይባቸው ገበያዎች፣ ወይም ሁሉም ገበያዎች።",
  "admin.inbox.topics.guide.what": "የእገዛ መልሶችን የሚያሰባስቡ ርዕሶች።",
  "admin.inbox.topics.guide.how":
    "ስሞቹን፣ ዓይነቱን፣ ቅደም ተከተሉንና ገበያዎቹን ይጨምሩ ወይም ይለውጡ። የጣቢያው ዋና ቋንቋ ግዴታ ነው። ርዕስ እንዳይታይ ያጥፉት።",
  "admin.inbox.topics.guide.next": "የእገዛ መልሶቹን ያስተዳድሩ።",
  "admin.inbox.topics.guide.col.name": "የርዕሱ ስም በአንባቢው ቋንቋ፣ ከሌለ በዋናው ቋንቋ።",
  "admin.inbox.topics.guide.col.kind": "ይህ ርዕስ የሚከፍተው የእገዛ ጥያቄ ዓይነት።",
  "admin.inbox.topics.guide.col.answers": "በርዕሱ ውስጥ ያሉ መልሶች ብዛት።",
  "admin.inbox.topics.guide.col.markets": "ርዕሱ የሚታይበት ቦታ፣ ወይም ሁሉም ገበያዎች።",
  "admin.inbox.topics.guide.col.order": "ትንሹ ቁጥር ይቀድማል።",
  "admin.inbox.topics.guide.col.on": "የበሩ ርዕሶች በእገዛ ገጽ ላይ ይታያሉ።",
  "admin.channels.guide.what": "ቻናሎቻችን፣ ፍተሻዎቻቸውና የመጨረሻዎቹ ሰባት ቀናት ልጥፎች።",
  "admin.channels.guide.how":
    "ቻናሉን እንደጠፋ ያስቀምጡ፣ ይፈትሹት፣ ከትክክለኛ ፍተሻ በኋላ በ24 ሰዓታት ውስጥ ያብሩት። «ልጥፎች» የቻናሉን ታሪክ ይከፍታል።",
  "admin.channels.guide.next": "የተያዙትን መዝገቦች ያንብቡ።",
  "admin.channels.guide.col.name": "የቻናሉ ይፋዊ ስም ያለ @።",
  "admin.channels.guide.col.market": "ማስታወቂያዎቹ የሚለጠፉለት ገበያ።",
  "admin.channels.guide.col.category": "አንድ ምድብ፣ ወይም ሁሉም ምድቦች።",
  "admin.channels.guide.col.place": "አንድ ቦታ፣ ወይም መላው ገበያ።",
  "admin.channels.guide.col.language": "የልጥፎቹ ቋንቋ።",
  "admin.channels.guide.col.on": "መለጠፍ በርቶ እንደሆነ።",
  "admin.channels.guide.col.checked": "ይህ ስም ለመጨረሻ ጊዜ በትክክል የተፈተሸበት ጊዜ።",
  "admin.channels.guide.col.posted": "ባለፉት ሰባት ቀናት የተለጠፉ።",
  "admin.channels.guide.col.marked": "ባለፉት ሰባት ቀናት «ተሽጧል» የተባሉ ልጥፎች።",
  "admin.channels.guide.col.removed": "ባለፉት ሰባት ቀናት የተወገዱ ልጥፎች።",
  "admin.channels.guide.col.failed": "ባለፉት ሰባት ቀናት ያልተሳኩ ልጥፎች።",
  "admin.channels.guide.col.failure": "የመጨረሻው ስህተት፣ ሲታወቅ በቃላት።",
  "admin.channels.posts.guide.what": "የዚህ ቻናል ልጥፎች፣ አዲሱ ቀድሞ።",
  "admin.channels.posts.guide.how": "ማስታወቂያውን ለማየት ይክፈቱት። «ቀዳሚ» እና «ቀጣይ» አንድ ገጽ በአንድ ጊዜ ያነባሉ።",
  "admin.channels.posts.guide.next": "ወደ ቻናሎቹ ይመለሱ።",
  "admin.channels.posts.guide.col.ad": "ማስታወቂያው፤ ከሌለ ማገናኛ የለም።",
  "admin.channels.posts.guide.col.state": "ይህ ልጥፍ የደረሰበት ሁኔታ።",
  "admin.channels.posts.guide.col.failure": "ያልተሳካበት ምክንያት፣ ሲታወቅ።",
  "admin.channels.posts.guide.col.at": "የልጥፉ መዝገብ የተፈጠረበት ጊዜ።",
  "admin.inbox.holds.guide.what": "ሠራተኞች እንዳይጠፉ የያዟቸው መዝገቦች።",
  "admin.inbox.holds.guide.how":
    "«አሁን የተያዙ» ወይም «የተለቀቁ» ይምረጡ። «ልቀቅ» ምክንያት ይጠይቃል። መዝገብ የሚያዘው በውይይቱ፣ በጥያቄው ወይም በሰውየው በራሱ ገጽ ላይ ነው።",
  "admin.inbox.holds.guide.next": "ሪፖርቶቹን ያንብቡ።",
  "admin.inbox.holds.guide.col.kind": "የተያዘው መዝገብ፤ አሁንም ካለ ከማገናኛው ጋር።",
  "admin.inbox.holds.guide.col.reason": "መዝገቡ የተያዘበት ምክንያት፤ ሠራተኞች ብቻ ያነቡታል።",
  "admin.inbox.holds.guide.col.by": "መዝገቡን የያዘው ሰው።",
  "admin.inbox.holds.guide.col.at": "የተያዘበት ጊዜ።",
  "admin.inbox.holds.guide.col.released": "ከተለቀቀ የተለቀቀበት ጊዜ።",
  "admin.inbox.holds.guide.col.releaseReason": "የተለቀቀበት ምክንያት።",
  "contact.guide.what": "የእገዛ መልሶች በርዕስ፣ እና እኛን የሚያገኙበት መንገድ።",
  "contact.guide.part.search": "ፍለጋው በእገዛ መልሶች ውስጥ ያሉ ቃላትን ያገኛል።",
  "contact.guide.part.topics": "ርዕስ ይምረጡ፣ ከዚያ መልስ ይክፈቱ።",
  "contact.guide.part.contact": "መልስዎን አላገኙም? «ያግኙን»ን ይጫኑ።",
  "contact.guide.how": "ገብተው ከሆነ ጥያቄዎችዎና መልሶቻችን በ«ጥያቄዎቼ» ውስጥ ናቸው።",
  "contact.guide.next": "ሁሉንም ማስታወቂያዎች ይመልከቱ",
  "contact.ask.guide.what": "ስለ ጥያቄ ወይም ችግር ያግኙን።",
  "contact.ask.guide.part.topic": "የመጡበት የእገዛ ርዕስ። መቀየሪያው እገዛን ይከፍታል፤ የጻፉትም ይቆያል።",
  "contact.ask.guide.part.form": "ርዕስና መልእክትዎን ይጻፉ፣ ከዚያ ይላኩ።",
  "contact.ask.guide.part.suggestions": "ለሚጽፉት ሊስማሙ የሚችሉ የእገዛ መልሶች። ለማንበብ አንዱን ይክፈቱ።",
  "contact.ask.guide.how": "አካውንት ካለዎት መልሳችን በ«ጥያቄዎቼ» ውስጥ ይመጣል፤ ከሌለዎት በኢሜይል።",
  "contact.ask.guide.next": "እገዛን ይክፈቱ",
  "accountRequests.guide.what": "ለእኛ የጻፉት፣ እና እኛ የመለስነው።",
  "accountRequests.guide.part.row": "ጥያቄው፣ ያለበት ሁኔታ፣ እና ያልተነበበ መልስ ሲኖር ቁጥሩ።",
  "accountRequests.guide.part.request": "መልእክቶችዎና መልሶቻችን፣ በቅደም ተከተል።",
  "accountRequests.guide.part.write": "ጥያቄው ክፍት እስከሆነ ድረስ ከመልእክቶቹ በታች ባለው ሳጥን እንደገና ይጻፉ።",
  "accountRequests.guide.how": "የተዘጋ ጥያቄ እንደተዘጋ ይቆያል፤ አዲስ ይጻፉ።",
  "accountRequests.guide.next": "አዲስ ጥያቄ ይጻፉ",
  "admin.inbox.drafts.guide.what": "AI ያዘጋጃቸው፣ ሠራተኞች የሚገመግሟቸው መልሶች።",
  "admin.inbox.drafts.guide.how": "አንድ ረድፍ ይክፈቱ፣ ጥያቄውንና መልሱን ያንብቡ፣ ከዚያ ትክክል፣ ስህተት ወይም ጎጂ ይበሉ።",
  "admin.inbox.drafts.guide.next": "የእገዛ ጥያቄዎቹን ይመልሱ።",
  "admin.inbox.drafts.guide.col.question": "ሰውየው ወይም ሠራተኛው የጠየቀው።",
  "admin.inbox.drafts.guide.col.answer": "AI የጻፈው።",
  "admin.inbox.drafts.guide.col.language": "የጥያቄው ቋንቋ።",
  "admin.inbox.drafts.guide.col.market": "የተጠየቀበት ገበያ።",
  "admin.inbox.drafts.guide.col.used": "ሠራተኛ እንዳለ ወይም አርሞ እንደላከው።",
  "admin.inbox.drafts.guide.col.mark": "ሠራተኛ ስለ እርሱ ያለው።",
  "admin.inbox.drafts.levels.guide.what": "AI በእገዛ ጥያቄ ላይ ምን ማድረግ እንደሚችል፣ በገበያ።",
  "admin.inbox.drafts.levels.guide.how": "ደረጃ ይቀይሩ፣ ወይም ለአንድ ገበያ የራሱን ይስጡ።",
  "admin.inbox.drafts.levels.guide.next": "ረቂቅ መልሶቹን ይገምግሙ።",
  "admin.inbox.drafts.levels.guide.col.market": "ሁሉም ገበያ፣ ወይም የራሱ ደረጃ ያለው አንዱ።",
  "admin.inbox.drafts.levels.guide.col.level": "ሠራተኞች የወሰኑት ደረጃ።",
  "admin.inbox.drafts.levels.guide.col.runs": "አሁን የሚሠራው፤ ብቻውን መመለስ በቂ መልሶች እስኪገመገሙ ይጠብቃል።",
  "admin.inbox.suggested.guide.what": "ሠራተኞች ለሰዎች ከመለሱት የተጠቆሙ መልሶች።",
  "admin.inbox.suggested.guide.how": "አንዱን የእገዛ መልስ ወይም ማስታወሻ ያድርጉት፣ ወይም ይተዉት።",
  "admin.inbox.suggested.guide.next": "የእገዛ መልሶቹን ይያዙ።",
  "admin.inbox.suggested.guide.col.question": "ሰዎች የጠየቁት ጥያቄ።",
  "admin.inbox.suggested.guide.col.answer": "የተጠቆመው መልስ።",
  "admin.inbox.suggested.guide.col.times": "ስንት ሰዎች እንደጠየቁ።",
  "admin.inbox.suggested.guide.col.market": "የተጠየቀበት ቦታ፣ ወይም ሁሉም ገበያ።",
  "admin.inbox.suggested.guide.col.first": "መጀመሪያ የተጠየቀበት ቀን።",
  "admin.inbox.suggested.guide.col.last": "መጨረሻ የተጠየቀበት ቀን።",
  "admin.inbox.notes.guide.what": "መልስ ሲጽፍ AI ብቻ የሚያነባቸው እውነታዎች።",
  "admin.inbox.notes.guide.how": "ማስታወሻ ያክሉ፣ ይቀይሩት፣ ያጥፉት ወይም ይሰርዙት።",
  "admin.inbox.notes.guide.next": "ረቂቅ መልሶቹን ይገምግሙ።",
  "admin.inbox.notes.guide.col.text": "እውነታው፣ በቀላል ቃላት።",
  "admin.inbox.notes.guide.col.markets": "የሚመለከታቸው ገበያዎች፣ ወይም ሁሉም።",
  "admin.inbox.notes.guide.col.on": "AI ሲያነበው በርቷል።",
  "admin.inbox.notes.guide.col.set": "መጨረሻ የተቀመጠበት ጊዜ።",
};
