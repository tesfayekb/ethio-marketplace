# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 47907928555 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/47907928555
- Commit: `f0dabd769d77bfe376c03ed5d053d10ead2c7a15`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-71e373da4deb… (0 read)
- Repeat: 58 of 58 tests repeated — specs directly changed 4/4, importers of a changed helper 0/0; budget 957 s
- Measured lane spread (DEC-375 b): mean 543 s, largest 645 s (lane 1, +19 %); within the 25 % limit
- Written (UTC): 2026-12-07T20:44:22.346Z
- Post-test warnings: 62
- Flaky (passed on retry, DEC-030, non-gating): 1
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `desktop-1280` · source `shard 5` · admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else — Error: expect(received).toBe(expected) // Object.is equality

## Flaky bodies (DEC-078)

### admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else

- Source: `shard 5`
- Project: `desktop-1280`

```text
Error: expect(received).toBe(expected) // Object.is equality

Expected: "{\"category\":{\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መሬት\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"}},\"location\":{\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ትግራይ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"}}}"
Received: "{\"category\":{\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መሬት\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"}},\"location\":{\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ትግራይ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"}},\"attribute\":{}}"
--- further error 1 ---
Error: expect(received).toBe(expected) // Object.is equality

Expected: "{\"category\":{\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መሬት\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"}},\"location\":{\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ትግራይ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"}}}"
Received: "{\"category\":{\"[account id]\":{\"name\":\"የሙያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ጋሪ እና የመኪና ወንበር\"},\"[account id]\":{\"name\":\"ከቤት ሆኖ መስራት\"},\"[account id]\":{\"name\":\"ውሾች\"},\"[account id]\":{\"name\":\"ሌሎች የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ዩኒፎርሞች\"},\"[account id]\":{\"name\":\"የሴቶች ልብስ\"},\"[account id]\":{\"name\":\"ዴስክቶፖች\"},\"[account id]\":{\"name\":\"ማዳበሪያ እና ኬሚካሎች\"},\"[account id]\":{\"name\":\"የመዝናኛ አገልግሎቶች\"},\"[account id]\":{\"name\":\"መጫወቻዎች እና ጨዋታዎች\"},\"[account id]\":{\"name\":\"ተራ ስልኮች\"},\"[account id]\":{\"name\":\"ሌሎች ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"የአጭር ጊዜ ኪራይ\"},\"[account id]\":{\"name\":\"የቤት እንስሳት እቃዎች\"},\"[account id]\":{\"name\":\"ፋርማሲ\"},\"[account id]\":{\"name\":\"የንግድ መሳሪያዎች\"},\"[account id]\":{\"name\":\"መመገቢያ እና መዝናኛዎች\"},\"[account id]\":{\"name\":\"የልጆች ልብስ\"},\"[account id]\":{\"name\":\"የከብት መኖ\"},\"[account id]\":{\"name\":\"ኤስዩቪዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ ቤቶች\"},\"[account id]\":{\"name\":\"ኩፔዎች\"},\"[account id]\":{\"name\":\"የቆዳ እንክብካቤ\"},\"[account id]\":{\"name\":\"ከጉዞ ጋር የተያያዙ አገልግሎቶች እና እቃዎች\"},\"[account id]\":{\"name\":\"የውጪ መዝናኛ\"},\"[account id]\":{\"name\":\"አገልግሎቶች\"},\"[account id]\":{\"name\":\"ኦዲዮ እና ጆሮ ማዳመጫዎች\"},\"[account id]\":{\"name\":\"የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"እንስሳት\"},\"[account id]\":{\"name\":\"ዓሳ እና አኳሪየም\"},\"[account id]\":{\"name\":\"ታብሌቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ እና የመብራት ቁሶች\"},\"[account id]\":{\"name\":\"ስራዎች\"},\"[account id]\":{\"name\":\"የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ትምህርት እና ስልጠና\"},\"[account id]\":{\"name\":\"ላፕቶፖች\"},\"[account id]\":{\"name\":\"ሶፍትዌር\"},\"[account id]\":{\"name\":\"የህጻናት የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ማረፊያ\"},\"[account id]\":{\"name\":\"ወፎች\"},\"[account id]\":{\"name\":\"ዘሮች እና ተክሎች\"},\"[account id]\":{\"name\":\"የስፖርት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጫማዎች\"},\"[account id]\":{\"name\":\"ኩሽና እና መመገቢያ\"},\"[account id]\":{\"name\":\"ሌሎች መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"የቤት እንስሳት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ፍሪላንስ እና ኮንትራት\"},\"[account id]\":{\"name\":\"የሙሉ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"ሌሎች ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ሪልቶር እና ተዛማጅ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ድመቶች\"},\"[account id]\":{\"name\":\"የኮምፒውተር መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጥገና እና የጥገና አገልግሎቶች\"},\"[account id]\":{\"name\":\"ከብቶች\"},\"[account id]\":{\"name\":\"አውቶሞቲቭ\"},\"[account id]\":{\"name\":\"ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"የስልክ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የተሰበሰበ ምርት\"},\"[account id]\":{\"name\":\"የጭነት መኪናዎች\"},\"[account id]\":{\"name\":\"ለሽያጭ አፓርታማዎች\"},\"[account id]\":{\"name\":\"አካላት እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"መሬት\"},\"[account id]\":{\"name\":\"ቢሮ ወይም የችርቻሮ ቦታ\"},\"[account id]\":{\"name\":\"የክፍል ጓደኛ እና የጋራ መኖሪያ\"},\"[account id]\":{\"name\":\"ሌሎች የግንባታ እቃዎችና መሳርያዎች\"},\"[account id]\":{\"name\":\"ሞተር ሳይክሎች\"},\"[account id]\":{\"name\":\"መዋቢያዎችና የግል እንክብካቤ ምርቶች\"},\"[account id]\":{\"name\":\"አትክልት እና የውጪ ቦታ\"},\"[account id]\":{\"name\":\"የፋይናንስ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ሜካፕ\"},\"[account id]\":{\"name\":\"ቲቪ፣ ቪዲዮ፣ ጨዋታዎች\"},\"[account id]\":{\"name\":\"የፈጠራ አገልግሎቶች\"},\"[account id]\":{\"name\":\"ለኪራይ አፓርታማዎች\"},\"[account id]\":{\"name\":\"ሽቶዎች\"},\"[account id]\":{\"name\":\"የቢሮ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የምግብ ቤት መሳሪያዎች\"},\"[account id]\":{\"name\":\"ጂም እና የአካል ብቃት\"},\"[account id]\":{\"name\":\"የፀጉር እንክብካቤ\"},\"[account id]\":{\"name\":\"ግብርና እና እርሻ\"},\"[account id]\":{\"name\":\"ሌሎች የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"መለዋወጫዎች\"},\"[account id]\":{\"name\":\"ትላልቅ የመጓጓዣ መኪናዎች\"},\"[account id]\":{\"name\":\"መካከለኛ ሴዳኖች\"},\"[account id]\":{\"name\":\"ለኪራይ ቤቶች\"},\"[account id]\":{\"name\":\"ሌሎች መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የማይንቀሳቀስ የቤት ንብረት\"},\"[account id]\":{\"name\":\"የቤት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ካሜራዎች እና ፎቶግራፍ\"},\"[account id]\":{\"name\":\"የሕክምና መሣሪያዎች አቅራቢዎች\"},\"[account id]\":{\"name\":\"የእርሻ መሳሪያዎች\"},\"[account id]\":{\"name\":\"የወንዶች ልብስ\"},\"[account id]\":{\"name\":\"ሴዳኖች\"},\"[account id]\":{\"name\":\"ሌሎች አገልግሎቶች\"},\"[account id]\":{\"name\":\"የኤሌክትሪክ ተሽከርካሪዎች\"},\"[account id]\":{\"name\":\"ሌሎች አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ትናንሽ ሴዳኖች\"},\"[account id]\":{\"name\":\"የዝግጅት ማደራጀት አገልግሎቶች\"},\"[account id]\":{\"name\":\"ወንዶች መላጨት ምርቶች\"},\"[account id]\":{\"name\":\"መለዋወጫዎች እና እቃዎች\"},\"[account id]\":{\"name\":\"የቤት ማስዋቢያ\"},\"[account id]\":{\"name\":\"ሌሎች ኤሌክትሮኒክስ\"},\"[account id]\":{\"name\":\"ትላልቅ ሴዳኖች\"},\"[account id]\":{\"name\":\"የኩላሊት እና የሆርሞን መድኃኒቶች\"},\"[account id]\":{\"name\":\"ሃችባኮች\"},\"[account id]\":{\"name\":\"ህጻናት እና ልጆች\"},\"[account id]\":{\"name\":\"ስፖርት እና መዝናኛ\"},\"[account id]\":{\"name\":\"ኮምፒውተሮች\"},\"[account id]\":{\"name\":\"ስራ ፈላጊዎች እና ሲቪዎች\"},\"[account id]\":{\"name\":\"ስማርት ስልኮች\"},\"[account id]\":{\"name\":\"የግል መጠቀሚያ መኪናዎች\"},\"[account id]\":{\"name\":\"መኪና እና መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የቅንጦት መኪናዎች\"},\"[account id]\":{\"name\":\"ቁሳቁሶችና መሳሪያዎች\"},\"[account id]\":{\"name\":\"አልባሳትና ሻንጣዎች\"},\"[account id]\":{\"name\":\"ስልኮች\"},\"[account id]\":{\"name\":\"የትርፍ ጊዜ ስራዎች\"},\"[account id]\":{\"name\":\"የመጻሕፍት መደብር እና የሙዚቃ ሱቆች\"},\"[account id]\":{\"name\":\"ሻንጣ እና የጉዞ መለዋወጫዎች\"},\"[account id]\":{\"name\":\"የጉዞ እና ማረፊያ አገልግሎቶች\"},\"[account id]\":{\"name\":\"የህጻናት ልብስ\"},\"[account id]\":{\"name\":\"የልምምድ ስራዎች\"},\"[account id]\":{\"name\":\"የቤት እቃዎች\"},\"[account id]\":{\"name\":\"ኮንክሪት እና ሜሶነሪ\"},\"[account id]\":{\"name\":\"የግንባታ መሳሪያዎች\"}},\"location\":{\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"ሲዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ሀዋሳ\"},\"[account id]\":{\"name\":\"ጎንደር\"},\"[account id]\":{\"name\":\"ኢትዮጵያ\"},\"[account id]\":{\"name\":\"መቀለ\"},\"[account id]\":{\"name\":\"አማራ\"},\"[account id]\":{\"name\":\"አሜሪካ\"},\"[account id]\":{\"name\":\"ትግራይ\"},\"[account id]\":{\"name\":\"አዲስ አበባ\"},\"[account id]\":{\"name\":\"አዳማ\"},\"[account id]\":{\"name\":\"ድሬ ዳዋ\"},\"[account id]\":{\"name\":\"ጅማ\"},\"[account id]\":{\"name\":\"ኦሮሚያ\"},\"[account id]\":{\"name\":\"ባህር ዳር\"},\"[account id]\":{\"name\":\"ቢሾፍቱ\"}},\"attribute\":{}}"

  709 |
  710 |     // 3. ROUND-TRIP INVARIANT — nothing else moved.
> 711 |     expect(await readBundle()).toBe(bundleBefore);
      |                                ^
  712 |     expect(await readExports(token)).toEqual(exportsBefore);
  713 |   });
  714 | });
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/admin-translations-data.spec.ts:711:32
```

Context:

```text
          - listitem [ref=e328]:
            - generic [ref=e329]: About
          - listitem [ref=e330]:
            - generic [ref=e331]: Contact
      - navigation "Help" [ref=e332]:
        - heading "Help" [level=2] [ref=e333]
        - list [ref=e334]:
          - listitem [ref=e335]:
            - generic [ref=e336]: Safety
      - navigation "Legal" [ref=e337]:
        - heading "Legal" [level=2] [ref=e338]
        - list [ref=e339]:
          - listitem [ref=e340]:
            - link "Terms" [ref=e341] [cursor=pointer]:
              - /url: /terms
          - listitem [ref=e342]:
            - link "Privacy" [ref=e343] [cursor=pointer]:
              - /url: /privacy
    - paragraph [ref=e345]: © 2026 ethio.com — All rights reserved.
```
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (20 of 20 results files read, 20 of 20 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

70 line(s), 28 message(s): 1 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `flag read-back admin_list_translations: permissionDenied` | 8 | smoke, shard 2 |
| `categories badHeader` (quiet) | 4 | shard 12 |
| `categories wrongFile` (quiet) | 4 | shard 12 |
| `definitions badHeader` (quiet) | 4 | shard 8, shard 12 |
| `definitions wrongFile` (quiet) | 4 | shard 8, shard 12 |
| `categories file too large` (quiet) | 2 | shard 12 |
| `categories nulByte` (quiet) | 2 | shard 12 |
| `categories unknownColumn` (quiet) | 2 | shard 12 |
| `countries badHeader` (quiet) | 2 | shard 12 |
| `countries nulByte` (quiet) | 2 | shard 12 |
| `countries tooManyRows` (quiet) | 2 | shard 12 |
| `countries unknownColumn` (quiet) | 2 | shard 12 |
| `countries wrongFile` (quiet) | 2 | shard 12 |
| `definitions nulByte` (quiet) | 2 | shard 12 |
| `definitions tooManyRows` (quiet) | 2 | shard 12 |
| `definitions unknownColumn` (quiet) | 2 | shard 12 |
| `links unknownColumn` (quiet) | 2 | shard 12 |
| `locations badHeader` (quiet) | 2 | shard 12 |
| `locations file too large` (quiet) | 2 | shard 12 |
| `locations nulByte` (quiet) | 2 | shard 12 |
| `locations unknownColumn` (quiet) | 2 | shard 12 |
| `locations wrongFile` (quiet) | 2 | shard 12 |
| `strings badHeader` (quiet) | 2 | shard 12 |
| `strings emptyFile` (quiet) | 2 | shard 12 |
| `strings nulByte` (quiet) | 2 | shard 12 |
| `strings tooManyRows` (quiet) | 2 | shard 12 |
| `strings unknownColumn` (quiet) | 2 | shard 12 |
| `strings wrongFile` (quiet) | 2 | shard 12 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### flag read-back admin_list_translations: permissionDenied

- Count: 8 · Sources: smoke, shard 2
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): TR-30 pseudo-localization fills zxa with stretched machine rows that can never b ×4 · TR-44 the catalog downloads as XLIFF: its file names the language pair and holds ×4 · TR-48 the route's verdicts through the app: approved by the checks, held on a co ×4 · TR-49 a language's test and its switch through the app: a manager's test of a sc ×4

```text
[WebServer] [req [account id]] [ssr-error] /api/translate flag read-back admin_list_translations: permissionDenied
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 146 of 146

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16, repeat · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2026-12-07T20:13:26.609Z | 6.6 min |
| email | 2026-12-07T20:18:20.606Z | 0.3 min |
| webkit | 2026-12-07T20:17:59.448Z | 14.2 min |
| shard 1 | 2026-12-07T20:13:23.881Z | 10.8 min |
| shard 2 | 2026-12-07T20:12:50.932Z | 9.1 min |
| shard 3 | 2026-12-07T20:13:37.789Z | 10.4 min |
| shard 4 | 2026-12-07T20:13:47.934Z | 10.2 min |
| shard 5 | 2026-12-07T20:12:40.542Z | 8.2 min |
| shard 6 | 2026-12-07T20:13:20.879Z | 9.6 min |
| shard 7 | 2026-12-07T20:25:49.968Z | 8.0 min |
| shard 8 | 2026-12-07T20:15:21.578Z | 9.3 min |
| shard 9 | 2026-12-07T20:13:18.214Z | 8.9 min |
| shard 10 | 2026-12-07T20:12:37.070Z | 7.9 min |
| shard 11 | 2026-12-07T20:13:27.301Z | 8.9 min |
| shard 12 | 2026-12-07T20:13:46.928Z | 10.6 min |
| shard 13 | 2026-12-07T20:14:18.519Z | 6.9 min |
| shard 14 | 2026-12-07T20:12:58.950Z | 8.1 min |
| shard 15 | 2026-12-07T20:15:33.856Z | 10.0 min |
| shard 16 | 2026-12-07T20:12:36.632Z | 8.0 min |
| repeat | 2026-12-07T20:16:07.191Z | 12.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `admin-services.spec.ts` | 114 | 13.4 min | smoke, shard 3, repeat |
| `shell.spec.ts` | 234 | 10.6 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 18 | 9.0 min | shard 3 |
| `failure-crawl-admin-system.spec.ts` | 22 | 8.5 min | shard 2 |
| `failure-crawl-admin-people.spec.ts` | 14 | 8.1 min | shard 6 |
| `failure-crawl-member-listings.spec.ts` | 10 | 8.1 min | shard 4 |
| `admin-roles.spec.ts` | 32 | 7.0 min | shard 8 |
| `admin-translations-console.spec.ts` | 48 | 6.9 min | smoke, shard 9 |
| `import-security.spec.ts` | 36 | 6.7 min | shard 12 |
| `admin-listings.spec.ts` | 82 | 6.5 min | webkit, shard 14 |
| `admin-screening.spec.ts` | 64 | 6.4 min | webkit, shard 15 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 11 |
| `dialogs.spec.ts` | 36 | 6.3 min | webkit, shard 16 |
| `admin-attributes-library.spec.ts` | 42 | 6.2 min | shard 5 |
| `admin-locations.spec.ts` | 46 | 6.1 min | shard 10 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 7 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.3 min | shard 12 |
| `feed-screens.spec.ts` | 42 | 5.2 min | webkit, shard 16 |
| `photo-pipeline.spec.ts` | 74 | 5.0 min | webkit, shard 6 |
| `post-wizard-specs.spec.ts` | 82 | 5.0 min | shard 15 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 10 |
| `admin-users.spec.ts` | 28 | 4.7 min | shard 8 |
| `admin-categories-console.spec.ts` | 34 | 4.6 min | shard 16 |
| `post-wizard-place.spec.ts` | 40 | 4.5 min | shard 13 |
| `admin-monetisation.spec.ts` | 34 | 4.5 min | smoke, shard 12 |
| `admin-attributes-links.spec.ts` | 34 | 4.5 min | shard 11 |
| `post-wizard-pricing.spec.ts` | 52 | 4.4 min | shard 1 |
| `admin-translations-governance.spec.ts` | 32 | 4.3 min | smoke, shard 2 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.3 min | shard 14 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 7 |
| `admin-attributes-editor.spec.ts` | 36 | 4.1 min | shard 9 |
| `my-listings-ad.spec.ts` | 38 | 3.9 min | shard 4 |
| `post-wizard-category.spec.ts` | 54 | 3.6 min | webkit, shard 6 |
| `choice-lists.spec.ts` | 96 | 3.5 min | shard 11 |
| `post-wizard-where.spec.ts` | 32 | 3.4 min | shard 5 |
| `mfa-stepup.spec.ts` | 28 | 3.4 min | webkit, shard 15 |
| `failure-crawl-public.spec.ts` | 28 | 3.2 min | shard 2 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 3.1 min | shard 4 |
| `post-wizard-resets.spec.ts` | 34 | 3.1 min | shard 9 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.0 min | shard 13 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 14 |
| `screening-pipeline.spec.ts` | 132 | 2.8 min | smoke, shard 2, repeat |
| `failure-crawl-member-account.spec.ts` | 16 | 2.7 min | shard 1 |
| `legal-certify.spec.ts` | 48 | 2.6 min | shard 12 |
| `admin-audit.spec.ts` | 18 | 2.6 min | shard 7 |
| `sage-ad-page.spec.ts` | 34 | 2.6 min | webkit, shard 14 |
| `admin-countries.spec.ts` | 20 | 2.6 min | smoke, shard 16 |
| `failure-crawl-member-public.spec.ts` | 14 | 2.5 min | shard 3 |
| `admin-attributes-import.spec.ts` | 40 | 2.5 min | shard 8 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 13 |
| `admin-translations-data.spec.ts` | 10 | 2.2 min | shard 5 |
| `sage-tiers.spec.ts` | 52 | 2.2 min | webkit, shard 3 |
| `admin-guides.spec.ts` | 14 | 2.1 min | shard 15 |
| `one-line-slots-admin.spec.ts` | 10 | 1.9 min | shard 9 |
| `admin-categories-home.spec.ts` | 10 | 1.9 min | shard 11 |
| `admin-categories-images.spec.ts` | 6 | 1.8 min | smoke, webkit, shard 6 |
| `screening-judge.spec.ts` | 60 | 1.7 min | shard 15, repeat |
| `admin-shell.spec.ts` | 12 | 1.7 min | shard 13 |
| `phone-frame.spec.ts` | 18 | 1.5 min | shard 8 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 3 |
| `press.spec.ts` | 22 | 1.3 min | shard 10 |
| `name-check-queue.spec.ts` | 8 | 1.2 min | smoke, shard 7 |
| `my-listings-promote.spec.ts` | 10 | 1.2 min | shard 5 |
| `sage-cards.spec.ts` | 40 | 1.1 min | webkit, shard 9 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `i18n-sign-in-language.spec.ts` | 12 | 1.1 min | shard 4 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 6 |
| `sage-shell.spec.ts` | 80 | 1.0 min | shard 6 |
| `staff-gate.spec.ts` | 6 | 1.0 min | shard 7 |
| `screening-readings.spec.ts` | 42 | 0.9 min | shard 7, repeat |
| `admin-screening-reject.spec.ts` | 10 | 0.9 min | shard 5 |
| `settings.spec.ts` | 16 | 0.9 min | shard 9 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 8 |
| `my-listings-levels.spec.ts` | 28 | 0.8 min | shard 11 |
| `user-guides.spec.ts` | 18 | 0.8 min | shard 14 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 10 |
| `app-worker.spec.ts` | 16 | 0.7 min | webkit, shard 14 |
| `post-wizard-finder.spec.ts` | 8 | 0.7 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 18 | 0.6 min | shard 13 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 1 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 11 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 14 |
| `posting-routes-dials.spec.ts` | 14 | 0.6 min | shard 12 |
| `legal-accept.spec.ts` | 12 | 0.6 min | shard 4 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 10 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 3 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 1 |
| `permissions-move.spec.ts` | 6 | 0.5 min | shard 16 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 12 |
| `my-listings-doors.spec.ts` | 28 | 0.5 min | shard 5 |
| `i18n-coverage.spec.ts` | 14 | 0.5 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 15 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 2 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 13 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 14 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 6 |
| `admin-errors.spec.ts` | 4 | 0.3 min | shard 15 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 7 |
| `a11y.spec.ts` | 4 | 0.3 min | smoke |
| `breadcrumbs.spec.ts` | 6 | 0.3 min | shard 2 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 1 |
| `submenu.spec.ts` | 14 | 0.3 min | smoke, shard 14 |
| `category-nav.spec.ts` | 10 | 0.3 min | shard 8 |
| `auth-signup.spec.ts` | 6 | 0.3 min | email |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 4 |
| `auth-signin-errors.spec.ts` | 6 | 0.3 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 11 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 3 |
| `security-headers.spec.ts` | 6 | 0.2 min | shard 16 |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 5 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 12 |
| `posting-routes-identity.spec.ts` | 4 | 0.2 min | shard 6 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 13 |
| `overlays.spec.ts` | 8 | 0.2 min | shard 5 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.2 min | shard 3 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 10 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 9 |
| `i18n-layers.spec.ts` | 6 | 0.2 min | shard 8 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 1 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 10 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 13 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 16 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 11 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 15 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 12 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 2 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 8 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 11 |
| `offline.spec.ts` | 2 | 0.1 min | shard 9 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 16 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 2 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 7 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 5 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 9 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 1 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 286.5 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 127.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 124.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 108.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 94.1 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 86.4 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 86.3 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 78.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 73.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 72.1 s |
| `failure-crawl-admin-system.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 70.5 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 68.2 s |
| `admin-translations-governance.spec.ts` › TR-30 pseudo-localization fills zxa with stretched machine rows that can never be published @global-state | desktop-1280 | 64.7 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-53 /admin/countries as staff: loads clean and says every failed read | mobile-360 | 64.0 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 63.4 s |
