/**
 * P-1c (D313) — THE GUIDE LAYER: every admin block's Guide texts, `<block>.guide.what`,
 * `.guide.col.<columnKey>`, `.guide.how` and `.guide.next`, read by BlockGuide
 * (src/components/shell/block-guide-sheet.tsx) from the block's key prefix. The layer loads on
 * the first open of a Guide, never with a route (DEC-258's gate, by `layers`); CF-GUIDE-1
 * (scripts/conformance/admin-guides.ts) judges that every admin block has every key here and
 * that no `.guide.` key sits anywhere else.
 * P-1c turn (b) (D315) — and every page's Guide texts (PageGuide, page-guide.tsx):
 * `<page>.guide.what`, `.guide.part.<key>` per part, `.guide.how`, `.guide.next`; the edit
 * wizard's parts are the posting wizard's (`post.guide.part.*`, by partsPrefix).
 */
export const enGuide = {
  "admin.safety.agePhrases.guide.what":
    "First-person age and school-year phrases used when reading a text. A phrase alone decides nothing.",
  "admin.safety.agePhrases.guide.col.form":
    "The phrase, with the number place when it names an age.",
  "admin.safety.agePhrases.guide.col.language": "The language of this phrase.",
  "admin.safety.agePhrases.guide.col.kind": "An age or a school year.",
  "admin.safety.agePhrases.guide.col.market": "One market or every market.",
  "admin.safety.agePhrases.guide.col.on": "Whether the phrase is used now.",
  "admin.safety.agePhrases.guide.how":
    "Add a phrase or change every field through its editor, then save.",
  "admin.safety.agePhrases.guide.next": "Return to the safety overview.",

  "sellerShop.guide.what": "Your shop and the people who answer buyers for it.",
  "sellerShop.guide.part.open":
    "Open a shop under your seller name when shops are available in your market.",
  "sellerShop.guide.part.join":
    "Get a one-use code and give it to a shop owner to join their shop.",
  "sellerShop.guide.part.people": "The owner adds people, changes their roles and removes them.",
  "sellerShop.guide.part.activity": "The owner sees what happened and who changed it.",
  "sellerShop.guide.how":
    "Check a person’s code before adding them. Confirm before removing someone or closing the shop.",
  "sellerShop.guide.next": "Open the shared messages and choose who has each conversation.",

  "admin.safety.readings.guide.what": "Screening decisions read again by a person, oldest first.",
  "admin.safety.readings.guide.how":
    "Choose unmarked or marked readings. Open a row’s actions to mark it right or wrong with a reason.",
  "admin.safety.readings.guide.next": "Read the decision log.",
  "admin.safety.readings.guide.col.ad": "The ad’s title, linked only when you may open it.",
  "admin.safety.readings.guide.col.market": "The market the ad belongs to.",
  "admin.safety.readings.guide.col.pass": "Rules, first, second, appeal or a person’s pass.",
  "admin.safety.readings.guide.col.decision": "The recorded decision, or No decision.",
  "admin.safety.readings.guide.col.codes": "Screening codes, boxes and evidence, shown as text.",
  "admin.safety.readings.guide.col.reason": "Refusal, disagreement or a sample.",
  "admin.safety.readings.guide.col.applied": "When the verdict was applied, or None.",
  "admin.safety.readings.guide.col.mark":
    "Right or wrong, with the marker and date; Not yet marked otherwise.",
  "admin.safety.readings.guide.col.risk":
    "Risk only when the read carries it; None when no value was recorded.",

  "admin.safety.log.guide.what":
    "Recorded screening verdicts, newest first; one ad’s verdicts run first to last.",
  "admin.safety.log.guide.how":
    "Filter by decision and days. Open Its verdicts from Exceptions to read one ad’s history.",
  "admin.safety.log.guide.next": "Read the Exceptions lists.",
  "admin.safety.log.guide.col.when": "When the verdict was recorded.",
  "admin.safety.log.guide.col.ad": "The ad’s id, with Open ad when you may open it.",
  "admin.safety.log.guide.col.pass": "Rules, first, second, appeal or a person’s pass.",
  "admin.safety.log.guide.col.decision": "The recorded decision, or No decision.",
  "admin.safety.log.guide.col.codes": "The screening codes, boxes and evidence, shown as text.",
  "admin.safety.log.guide.col.language": "The detected language’s name, or Not detected.",
  "admin.safety.log.guide.col.blocked": "Whether the provider blocked the answer.",
  "admin.safety.log.guide.col.rules": "The rules version, or None.",
  "admin.safety.log.guide.col.model": "The model’s name, or None.",
  "admin.safety.log.guide.col.outcome": "Applied, Shadow or Not applied.",
  "admin.safety.log.guide.col.risk":
    "The recorded risk, only when the read includes it; None when no value was recorded.",

  "admin.safety.exceptions.held.guide.what": "Ads held for a person, oldest first.",
  "admin.safety.exceptions.held.guide.col.ad": "The ad and whether it was held as severe.",
  "admin.safety.exceptions.held.guide.col.market": "The market the ad belongs to.",
  "admin.safety.exceptions.held.guide.col.at": "When the ad began waiting for a decision.",
  "admin.safety.exceptions.held.guide.col.codes":
    "The screening codes, boxes and evidence, shown as text.",
  "admin.safety.exceptions.held.guide.how":
    "Open a row’s menu to release or refuse the ad, giving a reason and confirming your second factor.",
  "admin.safety.exceptions.held.guide.next": "Read the safety Overview.",
  "admin.safety.exceptions.appeals.guide.what": "Appeals waiting for a person, oldest first.",
  "admin.safety.exceptions.appeals.guide.col.ad":
    "The appeal level and the person’s sentence, shown as text.",
  "admin.safety.exceptions.appeals.guide.col.market": "The market the appealed ad belongs to.",
  "admin.safety.exceptions.appeals.guide.col.at": "When the person asked for this appeal.",
  "admin.safety.exceptions.appeals.guide.col.codes":
    "The screening codes, boxes and evidence, shown as text.",
  "admin.safety.exceptions.appeals.guide.how":
    "Open a row’s menu to uphold or overturn the refusal, giving a reason and confirming your second factor.",
  "admin.safety.exceptions.appeals.guide.next": "Read the safety Overview.",
  "admin.safety.exceptions.waiting.guide.what":
    "Messages and questions waiting for a person, oldest first.",
  "admin.safety.exceptions.waiting.guide.col.item":
    "What waits and why. A message's words are read in its conversation.",
  "admin.safety.exceptions.waiting.guide.col.market": "The market the item belongs to.",
  "admin.safety.exceptions.waiting.guide.col.at": "When the item began waiting for a decision.",
  "admin.safety.exceptions.waiting.guide.col.codes": "The screening codes, shown as text.",
  "admin.safety.exceptions.waiting.guide.how":
    "Open a row’s menu to release or refuse the item, giving a reason and confirming your second factor.",
  "admin.safety.exceptions.waiting.guide.next": "Read the safety Overview.",

  "admin.screening.guide.col.seller":
    "The seller's public name — a business's name when they post as one — and their e-mail when you may see it.",
  "admin.monetisation.markets.guide.what":
    "One row per country, plus a default row for any country without its own. Each row sets what sellers there get for free and whether paid levels are switched on.",
  "admin.monetisation.markets.guide.col.market":
    "The country this row applies to; the default row covers every country without its own.",
  "admin.monetisation.markets.guide.col.freeAds":
    "How many Regular ads a seller in this market may have live at no cost.",
  "admin.monetisation.markets.guide.col.includedReach":
    "The reach every ad in this market gets without paying.",
  "admin.monetisation.markets.guide.col.paidLevels":
    "Whether sellers here can buy a higher level; off means every level is set at no cost.",
  "admin.monetisation.markets.guide.col.launch":
    "The credits and the days of the free bundle every seller receives when paid levels are switched on.",
  "admin.monetisation.markets.guide.col.since":
    "The day paid levels were switched on here; blank while they are off.",
  "admin.monetisation.markets.guide.col.createdBy": "Who added this row.",
  "admin.monetisation.markets.guide.col.updatedBy": "Who last changed this row.",
  "admin.monetisation.markets.guide.col.updated": "When this row last changed.",
  "admin.monetisation.markets.guide.how":
    "Add market opens a row for a country that has none; the default row cannot be removed. Edit changes a row; switching paid levels on needs a launch bundle (credits and days). A row is never deleted — switch paid levels off instead.",
  "admin.monetisation.markets.guide.next": "Check the levels sellers can buy and their perks.",
  "admin.monetisation.levels.guide.what":
    "The levels an ad can have — Regular, Featured, Premium and any you add. A level sets how long an ad runs, how many photos it may carry, where it is placed and whether it wears a badge. Open a level to set its specific perks and its prices.",
  "admin.monetisation.levels.guide.col.name": "The name sellers see, in each language.",
  "admin.monetisation.levels.guide.col.price":
    'The level\'s price now: its standard price and how many specific prices are in force. "No price yet" means sellers cannot buy it.',
  "admin.monetisation.levels.guide.col.key":
    "The level's fixed identity in the system; it never changes once saved.",
  "admin.monetisation.levels.guide.col.days": "How many days the level runs by default.",
  "admin.monetisation.levels.guide.col.photos": "How many photos an ad at this level may carry.",
  "admin.monetisation.levels.guide.col.placement":
    "Where ads at this level appear: standard, boosted or at the top.",
  "admin.monetisation.levels.guide.col.badge": "Whether ads at this level wear a badge.",
  "admin.monetisation.levels.guide.col.cities": "A level has no city limit; the reach sets it.",
  "admin.monetisation.levels.guide.col.regions": "A level has no region limit; the reach sets it.",
  "admin.monetisation.levels.guide.col.countries":
    "A level has no country limit; the reach sets it.",
  "admin.monetisation.levels.guide.col.enabled":
    "Whether sellers can still get this level; off hides it everywhere.",
  "admin.monetisation.levels.guide.col.selfServe":
    "Whether a seller can buy this level alone, without staff.",
  "admin.monetisation.levels.guide.col.extends":
    "Whether buying this level also extends the ad's lifetime.",
  "admin.monetisation.levels.guide.col.sort": "The level's place in the order sellers see.",
  "admin.monetisation.levels.guide.col.createdBy": "Who added this level.",
  "admin.monetisation.levels.guide.col.updatedBy": "Who last changed this level.",
  "admin.monetisation.levels.guide.col.updated": "When this level last changed.",
  "admin.monetisation.levels.guide.how":
    "Add level creates a level with its key, names and perks. Edit changes everything but the key. A level is switched off, never removed, so ads that have it keep their history. Open a row to add specific perks and prices for this level.",
  "admin.monetisation.levels.guide.next": "Set the reach products — where an ad is seen.",
  "admin.monetisation.reach.guide.what":
    "The reach products — how far an ad is seen: its city, the whole country or worldwide. A reach only has a duration; its perks come from the ad's level. Open a reach to set its prices.",
  "admin.monetisation.reach.guide.col.name": "The name sellers see, in each language.",
  "admin.monetisation.reach.guide.col.price":
    'The reach\'s price now: its standard price and how many specific prices are in force. "No price yet" means sellers cannot buy it.',
  "admin.monetisation.reach.guide.col.key":
    "The reach's fixed identity in the system; it never changes once saved.",
  "admin.monetisation.reach.guide.col.days": "How many days the reach runs.",
  "admin.monetisation.reach.guide.col.enabled":
    "Whether sellers can still get this reach; off hides it everywhere.",
  "admin.monetisation.reach.guide.col.selfServe":
    "Whether a seller can buy this reach alone, without staff.",
  "admin.monetisation.reach.guide.col.extends":
    "Whether buying this reach also extends the ad's lifetime.",
  "admin.monetisation.reach.guide.col.sort": "The reach's place in the order sellers see.",
  "admin.monetisation.reach.guide.col.createdBy": "Who added this reach.",
  "admin.monetisation.reach.guide.col.updatedBy": "Who last changed this reach.",
  "admin.monetisation.reach.guide.col.updated": "When this reach last changed.",
  "admin.monetisation.reach.guide.col.photos": "A reach has no photo limit; the level sets it.",
  "admin.monetisation.reach.guide.col.placement": "A reach has no placement; the level sets it.",
  "admin.monetisation.reach.guide.col.badge": "A reach has no badge; the level sets it.",
  "admin.monetisation.reach.guide.col.cities":
    "How many cities an ad with this reach may cover; blank means no limit.",
  "admin.monetisation.reach.guide.col.regions":
    "How many regions an ad with this reach may cover; blank means no limit.",
  "admin.monetisation.reach.guide.col.countries":
    "How many countries an ad with this reach may cover; blank means no limit.",
  "admin.monetisation.reach.guide.how":
    "Add reach creates a reach with its key, names and days; perks are refused on a reach. Edit changes everything but the key. A reach is switched off, never removed. Open a row to add its prices.",
  "admin.monetisation.reach.guide.next":
    "Give every product a price in each market where paid levels are on.",
  "admin.monetisation.levelOverrides.guide.what":
    "This level's perks for one main category, one country, or both. A blank cell keeps the level's own value. A subcategory follows its main category's row.",
  "admin.monetisation.levelOverrides.guide.col.scope":
    "Where this row applies: one market, one category, or both.",
  "admin.monetisation.levelOverrides.guide.col.days":
    "How many days the level runs here; blank keeps the level's default.",
  "admin.monetisation.levelOverrides.guide.col.photos":
    "How many photos an ad may carry here; blank keeps the level's default.",
  "admin.monetisation.levelOverrides.guide.col.placement":
    "Where ads appear here; blank keeps the level's placement.",
  "admin.monetisation.levelOverrides.guide.col.badge":
    "Whether ads wear the badge here; blank keeps the level's setting.",
  "admin.monetisation.levelOverrides.guide.col.createdBy": "Who added this row.",
  "admin.monetisation.levelOverrides.guide.col.updatedBy": "Who last changed this row.",
  "admin.monetisation.levelOverrides.guide.col.updated": "When this row last changed.",
  "admin.monetisation.levelOverrides.guide.how":
    "Add specific perks picks the market and the category and sets at least one cell. Edit changes the cells. Clear (red) removes the row and ads fall back to the level's own perks. When rows overlap, the row naming both wins, then the market's, then the category's.",
  "admin.monetisation.levelOverrides.guide.next": "Add this level's prices.",
  "admin.monetisation.productPrices.guide.what":
    "What this product costs, by market and category, for a window of time. Sellers pay in credits; the money amount is kept for checkout later. Without a valid price a seller cannot buy this product in that market.",
  "admin.monetisation.productPrices.guide.col.scope":
    "The market and the category this price covers; Every market and Every category are the fallbacks.",
  "admin.monetisation.productPrices.guide.col.amount": "The money price, or Free at 0.",
  "admin.monetisation.productPrices.guide.col.creditCost":
    "How many credits a seller spends on this product.",
  "admin.monetisation.productPrices.guide.col.from": "The day this price starts.",
  "admin.monetisation.productPrices.guide.col.to":
    "The day this price ends; Open-ended means no end is set.",
  "admin.monetisation.productPrices.guide.col.used":
    "How many times sellers have paid this price; a used price can no longer be edited.",
  "admin.monetisation.productPrices.guide.col.createdBy": "Who added this price.",
  "admin.monetisation.productPrices.guide.col.updatedBy": "Who last changed this price.",
  "admin.monetisation.productPrices.guide.col.updated": "When this price last changed.",
  "admin.monetisation.productPrices.guide.how":
    "Add price picks the market, the category and the window; two prices of one scope never overlap in time. Edit is possible while the price is unused and live. End (red) closes a live price today — the row stays as a record. Nothing here is computed: the most specific valid row is the one a seller pays.",
  "admin.monetisation.productPrices.guide.next": "Check the free plan's posting caps.",
  "admin.rates.guide.what":
    "One row per currency that an ad or a market uses. Each row shows the rate the service gave, a rate set by hand if there is one, and the rate now used to compare prices across currencies.",
  "admin.rates.guide.col.currency": "The currency's code.",
  "admin.rates.guide.col.service":
    "The newest rate from the rate service: units of this currency for one unit of the reference currency. Blank when the service has given none.",
  "admin.rates.guide.col.day": "The day of the service's rate.",
  "admin.rates.guide.col.hand":
    "A rate staff set by hand, with its note. It is used instead of the service's rate until it is removed.",
  "admin.rates.guide.col.applied":
    "The rate now used to compare prices. A scheduled job copies it from the hand rate, or else from the service's rate, when that rate has moved enough to matter.",
  "admin.rates.guide.how":
    "Set by hand gives a currency a rate of your own, with a note for the audit log; use it when the service has no rate for a currency or its rate is wrong. Remove takes the hand rate away, and the service's rate is used again. Both ask for your second factor.",
  "admin.rates.guide.next": "Check Operations to see when the exchange rate update last ran.",
  "admin.search.languages.guide.what":
    "The languages of the site, and how many ads a search can find in each.",
  "admin.search.languages.guide.col.language": "The language, by its own name.",
  "admin.search.languages.guide.col.public": "Whether visitors can choose the language.",
  "admin.search.languages.guide.col.held":
    "Ads a search in this language finds by their own words or a translation.",
  "admin.search.languages.guide.col.ready": "Ads with a checked translation into the language.",
  "admin.search.languages.guide.col.waiting":
    "Ads queued for translation, or being translated now.",
  "admin.search.languages.guide.how":
    "Prepare ads, on a row's menu, queues the ads that have no translation yet, the newest first and a part at a time. Use it after a language goes public. It asks for your second factor, and the translation feature's switch and budget decide what is spent.",
  "admin.search.languages.guide.next": "Add the other names people use for one thing.",
  "admin.search.words.guide.what":
    "What people call the things of a category, so a search for the everyday word finds it.",
  "admin.search.words.guide.col.word": "The word as people type it.",
  "admin.search.words.guide.col.category": "The category it leads to.",
  "admin.search.words.guide.col.fit": "Whether it means this category, or may mean another too.",
  "admin.search.words.guide.col.language": "The word's language.",
  "admin.search.words.guide.col.market": "The one country where it means this, or every country.",
  "admin.search.words.guide.how":
    "Upload the curator's file. You see what it does before anything is saved.",
  "admin.search.words.guide.next": "See the other names a search reads.",
  "admin.search.names.guide.what": "Pairs of words that name one thing, in one language or two.",
  "admin.search.names.guide.col.term": "One name of the thing.",
  "admin.search.names.guide.col.other": "Its other name. A search for either finds the other.",
  "admin.search.names.guide.how":
    "Add two names saves a pair; each name is one word. To change a pair, use Remove on its row's menu and add the right one. Both ask for your second factor and are kept in the audit log.",
  "admin.search.names.guide.next": "Check the letters a search reads as one.",
  "admin.search.letters.guide.what":
    "Letters that people write in place of one another, so a search reads them as one.",
  "admin.search.letters.guide.col.from": "The letter as people type it.",
  "admin.search.letters.guide.col.to": "The letter a search reads in its place.",
  "admin.search.letters.guide.col.script": "The writing system the letter belongs to.",
  "admin.search.letters.guide.col.note": "Why the letter is here.",
  "admin.search.letters.guide.how":
    "Add a letter saves a new row; Change and Remove are on each row's menu. Every change makes the site read each ad's words again in the background, so change several letters one after another. Each change asks for your second factor and is kept in the audit log.",
  "admin.search.letters.guide.next": "Look at the numbers a search works by.",
  "admin.search.numbers.guide.what":
    "The numbers a search, its counts and people’s saved lists work by.",
  "admin.search.numbers.guide.col.name": "What the number decides, in plain words.",
  "admin.search.numbers.guide.col.value": "The value used now.",
  "admin.search.numbers.guide.col.range": "The least and the most the number may be.",
  "admin.search.numbers.guide.how":
    "Change, on a row's menu, sets a new value; it is used at once. Change one number at a time and look at a few searches before the next. Each change asks for your second factor and is kept in the audit log.",
  "admin.search.numbers.guide.next": "See who changed what in Audit and Security.",
  // P-1c turn (b) (D315) — the pages people use, in reading order of the site.
  "adPage.guide.what":
    "One ad, in the seller's own words: photos, price, details and place. ethio.com checks ads but cannot see the item for you.",
  "adPage.guide.part.photos": "Tap a photo to see it large. Swipe for the next one.",
  "adPage.guide.part.title":
    "The name and the asking price. A price marked negotiable can be discussed.",
  "adPage.guide.part.facts": "The main facts, then every detail the seller gave.",
  "adPage.guide.part.description": "What the seller wrote, in their words.",
  "adPage.guide.part.seller":
    "Who posted it and since when. Sign in to see how to reach them; the ad does not show a phone number in the text.",
  "adPage.guide.part.location": "The place the item is in or the service covers.",
  "adPage.guide.part.save": "Save keeps the ad on your Saved page. Share sends its link.",
  "adPage.guide.part.report":
    "If something is wrong — a scam, a wrong category, a sold item — report it; we look at every report.",
  "adPage.guide.how":
    "Meet in a public place and see the item before you pay. Never pay ahead or leave a deposit. Report a seller who pushes you to pay first. Never share bank or card details in a message.",
  "adPage.guide.next": "Have something to sell? Post your own ad",
  "feed.guide.what":
    "Ads near you, newest first. When your place has few, ads from the wider area follow.",
  "feed.guide.part.heading": "The place you are browsing; change it in the menu.",
  "feed.guide.part.favourite": "The star makes this category your start page.",
  "feed.guide.part.sections": "Each band names the area its ads come from.",
  "feed.guide.part.card":
    "The photo, price and place of one ad. A ribbon marks a sold or a highlighted ad.",
  "feed.guide.part.more": "Show more loads the next ads.",
  "feed.guide.how":
    "Open an ad to see it whole. Buy safely: meet in public, see the item first, never pay ahead. Report a wrong-looking ad from its page.",
  "feed.guide.next": "Sell something: post an ad",
  "sellerPage.guide.what": "Every live ad from one seller.",
  "sellerPage.guide.part.seller": "The seller's name and how long they have been a member.",
  "sellerPage.guide.part.ads": "Their ads, newest first.",
  "sellerPage.guide.how":
    "Open an ad to contact the seller from there. Judge each item on its own: meet in public and see it before paying.",
  "sellerPage.guide.next": "Browse all listings",
  "auth.guide.what": "Sign in to save ads, contact sellers and post your own.",
  "auth.guide.part.email": "The address you sign in with; we send confirmations here.",
  "auth.guide.part.password":
    "At least the length shown; a phrase of several words is strong and easy to remember.",
  "auth.guide.part.toggle": "New here? Switch to Create account; it takes a minute.",
  "auth.guide.part.forgot": "Forgot password sends a link to set a new one.",
  "auth.guide.part.google": "Continue with Google signs you in without a password.",
  "auth.guide.how":
    "Enter your e-mail and password, then Continue. After signing in you return to where you were.",
  "auth.guide.next": "Browse without signing in",
  "account.guide.what": "Your profile as sellers and buyers see it, and your listings at a glance.",
  "account.guide.part.profile": "Your name, seller name and member date.",
  "account.guide.part.standing": "Any limit on your account, and how to appeal.",
  "account.guide.part.channels":
    "The ways buyers can reach you; each is shown or hidden on your ads.",
  "account.guide.part.counts": "How many ads you have live, waiting or ended.",
  "account.guide.part.legal": "The terms you agreed to and when.",
  "account.guide.how": "Edit profile changes the name and channels; your ads follow.",
  "account.guide.next": "Change your sign-in and security",
  "saved.guide.what": "The ads you saved, newest first.",
  "saved.guide.part.item": "Tap to open the ad again.",
  "saved.guide.part.note":
    "The price of the day you saved it stands under a changed one; your note is for you alone.",
  "saved.guide.part.remove": "Remove takes it off this list; the ad stays live.",
  "saved.guide.part.unavailable": "A greyed ad was sold or taken down.",
  "saved.guide.how": "Tap the heart on an ad to save it.",
  "saved.guide.next": "Find more ads",
  "savedSearches.guide.what": "The searches you keep, so you need not write them again.",
  "savedSearches.guide.part.row": "Tap one to open its ads. A number says how many are new.",
  "savedSearches.guide.part.tell": "Turn this on to hear about new ads, once a day at most.",
  "savedSearches.guide.part.change": "Rename or delete a search at any time.",
  "savedSearches.guide.how": "Search or filter a list, then press Save this search.",
  "savedSearches.guide.next": "See your saved ads",
  "compare.guide.what": "Up to 4 ads of one category, side by side.",
  "compare.guide.part.heads":
    "Each ad's photo and name stay on top. On a phone, swipe to see the others.",
  "compare.guide.part.differences": "Turn this on to hide the rows where the ads say the same.",
  "compare.guide.part.share": "Send this comparison to someone, so you can choose together.",
  "compare.guide.how": "Open a category, press Compare, choose the ads, then press Compare again.",
  "compare.guide.next": "See all listings",
  "notifications.guide.what": "Notices about your ads and appeals, newest first.",
  "notifications.guide.part.item": "Each line says what happened; tap the ad's title to open it.",
  "notifications.guide.part.unseen": "A dot marks a notice you had not seen.",
  "notifications.guide.part.settingsLink":
    "Under the list, a link to this panel's notification settings.",
  "notifications.guide.how": "Opening this page marks every notice seen.",
  "notifications.guide.next": "Open My listings",
  "accountNotifications.guide.what":
    "Notices about your account, newest first. Notices about your ads are in Seller Centre.",
  "accountNotifications.guide.part.item": "Each line says what happened.",
  "accountNotifications.guide.part.unseen": "A dot marks a notice you had not seen.",
  "accountNotifications.guide.part.settingsLink":
    "Under the list, a link to this panel's notification settings.",
  "accountNotifications.guide.how": "Opening this page marks every notice here seen.",
  "accountNotifications.guide.next": "Open My settings",
  "settings.guide.what": "How you sign in and keep your account safe.",
  "settings.guide.part.identity": "The e-mail and name on your account.",
  "settings.guide.part.signIn":
    "Password: add or remove your password. A linked account is shown and can be removed.",
  "settings.guide.part.mfa":
    "A code from your phone each time you sign in — strongly advised for sellers.",
  "settings.guide.part.security": "Where you are signed in; sign out of a lost device here.",
  "settings.guide.part.device": "The language and settings of this device.",
  "settings.guide.how": "Each change asks for your password or code first.",
  "settings.guide.next": "Back to your account",
  "sellerSettings.guide.what": "The settings of your Seller Centre.",
  "sellerSettings.guide.part.page": "One section for each thing you can set in Seller Centre.",
  "sellerSettings.guide.part.notifications": "Which notifications reach you, and how.",
  "sellerSettings.guide.part.away": "Hide your ads, or leave an answer, while you are away.",
  "sellerSettings.guide.part.savedReplies": "Short answers you keep for buyers' common questions.",
  "sellerSettings.guide.how":
    "A switch saves as soon as you change it; a saved reply saves with its Save button.",
  "sellerSettings.guide.next": "Open Notifications",
  "myListings.guide.what": "Every ad you posted and where each one stands.",
  "myListings.guide.col.photo": "The cover photo.",
  "myListings.guide.col.title": "The ad's name.",
  "myListings.guide.col.price": "The asking price.",
  "myListings.guide.col.state": "Draft, waiting for a check, live, ended or taken down.",
  "myListings.guide.col.posted": "When it went live.",
  "myListings.guide.col.expires": "When it ends; renew it from its page.",
  "myListings.guide.how":
    "Open an ad to edit, renew, mark sold or delete it. Each market lets you keep a number of Regular ads live at no cost.",
  "myListings.guide.next": "Post a new ad",
  "myListing.guide.what": "One of your ads: its state, dates and what you can do with it.",
  "myListing.guide.part.actions": "Edit, continue a draft, copy, delete or open the public page.",
  "myListing.guide.part.state": "Where the ad stands and who can see it.",
  "myListing.guide.part.dates": "Posted, renewed, ends and sold dates.",
  "myListing.guide.part.problem":
    "If the check found something, it is named here with what to change.",
  "myListing.guide.part.history": "Every change and check, newest first.",
  "myListing.guide.how": "An edited live ad is checked again before the change shows.",
  "myListing.guide.next": "Back to My listings",
  "post.guide.what":
    "Post an ad in eight short steps. Your draft saves itself; come back any time.",
  "post.guide.part.category": "Choose where buyers will look for it.",
  "post.guide.part.photos":
    "Clear photos, up to the number your plan shows; the first one is the cover.",
  "post.guide.part.specifications": "The facts for this category — size, brand, year.",
  "post.guide.part.details":
    "A title and description in your words. Leave phone numbers out of the text; buyers reach you through the contact step.",
  "post.guide.part.price": "A price, or free, or negotiable where the category allows.",
  "post.guide.part.place": "The city the item is in; a pin helps buyers nearby.",
  "post.guide.part.contact": "Your seller name and the ways buyers may reach you.",
  "post.guide.part.review": "Check everything, then submit; the ad goes live after a quick check.",
  "post.guide.how":
    "Each step saves on Next. A phone number in the text, too many photos or a place beyond your plan is refused, with a note on what to change.",
  "post.guide.next": "See your ads and their state",
  "post.edit.guide.what":
    "Change a live ad. The ad stays visible as it was until the change is checked.",
  "post.edit.guide.how":
    "Change any step, then save from Review. A changed text, photo or price is checked again before it shows.",
  "post.edit.guide.next": "Back to My listings",
  // P-1c turn (c) (ruling 1) — the sixteen remaining admin blocks, in the consoles' order.
  "admin.ai.features.guide.what":
    "Every outside AI service the site uses — photo checking, writing help, the seller-name check, category pictures and icons, machine translation, background removal — with its switch, its monthly budget and what it has cost this month.",
  "admin.ai.features.guide.col.feature":
    "The service and, under it, what it does and which provider answers.",
  "admin.ai.features.guide.col.state":
    "On, or Off with the reason: switched off by staff, or its monthly budget reached. A feature off by budget comes back next month or when the budget is raised.",
  "admin.ai.features.guide.col.spend":
    "What this feature has cost this month against its budget; a warning shows at 80 % of the budget and when it is reached.",
  "admin.ai.features.guide.col.calls":
    "How many calls this month and today; for machine translation, the characters too.",
  "admin.ai.features.guide.col.price":
    "What one call costs — or, for machine translation, a million characters. Staff set it; the provider's bill is the final figure.",
  "admin.ai.features.guide.col.updated": "The day the switch, budget or price last changed.",
  "admin.ai.features.guide.how":
    "Edit changes the switch, the budget in dollars (empty means no budget) and the price; it asks for your second factor. At its budget a feature switches itself off. While photo checking is off, a new ad's photos are held for staff and approving the ad approves them; a live ad cannot take new photos. A feature cannot be switched on while its spend is over its budget — raise the budget first.",
  "admin.ai.features.guide.next": "See the recent calls and how each one ended.",
  "admin.ai.log.guide.what":
    "Every AI call of the last 90 days, newest first — which service asked, which model answered and how it ended. Prompts, photos and answers are never kept.",
  "admin.ai.log.guide.col.time": "When the call was made.",
  "admin.ai.log.guide.col.feature": "The service that made the call.",
  "admin.ai.log.guide.col.model": "The provider's model that answered.",
  "admin.ai.log.guide.col.outcome":
    "Answered, or why not: switched off, over budget, unavailable, timed out, a provider error or an unusable answer.",
  "admin.ai.log.guide.col.latency": "How long the provider took to answer, in milliseconds.",
  "admin.ai.log.guide.col.person":
    "Who the call was for — a person's name, System for the site's own jobs, or Hidden when you may not see people's names.",
  "admin.ai.log.guide.how":
    "Filter by service or outcome from the toolbar. Nothing here can be changed; rows older than 90 days are removed on their own. Many failed calls in a row point to the provider or to a switched-off service — check the table above.",
  "admin.ai.log.guide.next": "Budget alerts and switch-offs are also written in the audit log.",
  "admin.attributes.guide.what":
    "The library of facts an ad can carry — size, brand, year, condition. Each attribute is defined once and attached to the categories that ask it, so every ad in those categories asks the same question.",
  "admin.attributes.guide.col.name":
    "The question as sellers see it, with its fixed key under it. Inherited from … marks a question a parent category passes down.",
  "admin.attributes.guide.col.type":
    "The kind of answer: text, a number, one choice, several choices, yes or no, a date or a range.",
  "admin.attributes.guide.col.options":
    "How many answers a choice question offers; a dash for other types. Open the row to read them.",
  "admin.attributes.guide.col.coverage":
    "How many of the options have an Amharic label; amber while some are missing.",
  "admin.attributes.guide.col.usage": "The categories that ask this question.",
  "admin.attributes.guide.how":
    "New attribute defines a question; Edit changes its words, help and options — a text question takes only the site's preset checks. Assign to category attaches it; Remove from category detaches it. Delete (red) is refused while any category still uses it. Merge joins two attributes into one. Import and Export carry the library as a file; Export follows the category you filtered to. An option sellers should no longer pick is switched off, not deleted.",
  "admin.attributes.guide.next":
    "Attach questions to a category and choose which show on its cards.",
  "admin.categories.guide.what":
    "The tree people browse and post into: main categories, their subcategories and, where needed, a catch-all. Sellers post only into a category with nothing under it.",
  "admin.categories.guide.col.name":
    "The category's icon and English name, with its address slug; indented by its depth in the tree.",
  "admin.categories.guide.col.parent":
    "The category it sits under; Also in names other places it is shown. A main category has none.",
  "admin.categories.guide.col.status": "Active, Scheduled (shown from a future day) or Retired.",
  "admin.categories.guide.col.flags":
    "Catch-all; whether it accepts ads, asks a price or has a show window; amber warnings for a missing picture or icon and for fewer than two card attributes.",
  "admin.categories.guide.col.order": "Its place among its siblings.",
  "admin.categories.guide.col.listings": "How many ads it holds.",
  "admin.categories.guide.col.exclusions": "The countries that list it.",
  "admin.categories.guide.how":
    "Create category adds a node. The row opens the editor: Edit changes its name, icon, listing lifetime and whether it accepts ads and asks a price; Visibility sets the days it is shown; Image generates and accepts its picture; Add pointer shows it under another parent too; Countries hides it in chosen countries; Attributes picks the questions its ads ask. Move up and down reorder siblings. Retire takes a category out of use — if it holds live ads you choose where they go; Reactivate brings it back; Delete (red) removes a retired one only. Generate missing asks the AI for the pictures the shown rows lack; Import and Export carry the tree as a file. Changes ask for your second factor.",
  "admin.categories.guide.next": "Define the questions categories ask.",
  "admin.countries.guide.what":
    "Every country the site can serve, open or closed. A row sets its units and currency, its own order of main categories and whether people there can post and browse.",
  "admin.countries.guide.col.name": "The country's English name and its two-letter code.",
  "admin.countries.guide.col.status":
    "Open — people can post and browse here — or Closed, not offered until an admin opens it.",
  "admin.countries.guide.col.places": "Active places here, out of all the places on record.",
  "admin.countries.guide.col.units": "Metric or imperial, and the currency ads are priced in.",
  "admin.countries.guide.col.rail":
    "How many main categories this market orders for itself; 0 follows the global order.",
  "admin.countries.guide.col.roles": "How many staff role grants are limited to this country.",
  "admin.countries.guide.col.market":
    "The market's status and how many of its readiness checks pass.",
  "admin.countries.guide.col.updated": "When the row last changed.",
  "admin.countries.guide.how":
    "Edit sets the name, the units and the currency; Rail order sets this market's order of main categories. Open and Close switch the market — opening it also activates its anchor place; both ask for your second factor. Closing a country with staff roles limited to it asks you to confirm; the grants are kept. Countries are added by importing the markets file, never one by one; Download countries gives you that file.",
  "admin.countries.guide.next": "Build and activate the country's places before opening it.",
  "admin.listings.guide.what":
    "Every ad on the site except drafts — live, waiting, ended or removed — newest first. Open an ad to see its history and act on it.",
  "admin.listings.guide.col.title":
    "The ad's name; a line under it warns when a photo may not fit the ad. Open it to reach the ad's page.",
  "admin.listings.guide.col.seller":
    "The seller's public name — a business's name when they post as one — and their e-mail when you may see it.",
  "admin.listings.guide.col.place": "The city the ad is in and its country.",
  "admin.listings.guide.col.category": "The category it was posted in.",
  "admin.listings.guide.col.price": "The asking price with its unit.",
  "admin.listings.guide.col.status":
    "Live, Reduced reach, Waiting for review, Held, Expired, Sold, Rejected, Closed or Removed; the ad's level when it has one; its open reports, when you review ads.",
  "admin.listings.guide.col.posted": "When it first went live.",
  "admin.listings.guide.col.expires": "When it ends.",
  "admin.listings.guide.how":
    "The pills switch between All, Live, Waiting, Ended and Removed; search by a title's words or an ad's id; filter by country, category, seller, date and level. The row's menu offers Open, Send back to review, Restore, Set level, View as seller and Remove (red); each move asks for a reason, a note for the seller and your second factor, and the seller is told. Tick several ads to remove or restore them together. Editing an ad and removing a photo happen on the ad's page. Settings sets whether sellers may renew an expired ad and for how many days. Your own ads cannot be moved or edited here.",
  "admin.listings.guide.next": "Review the ads waiting for approval.",
  "admin.locations.guide.what":
    "Every place people can post and browse in — regions, cities and sub-cities under their country. A place's path is its fixed address on the site.",
  "admin.locations.guide.col.name": "The place's English name and its level.",
  "admin.locations.guide.col.path": "Where it sits: country, region, city.",
  "admin.locations.guide.col.status":
    "Active or Retired. A new place is born retired until you activate it.",
  "admin.locations.guide.col.counts":
    "Listings posted here · seller coverage rows · profiles defaulting here.",
  "admin.locations.guide.col.order": "Its place among its siblings.",
  "admin.locations.guide.col.aliases":
    "How many other names and spellings find this place in search.",
  "admin.locations.guide.col.iso": "Its ISO 3166-2 code, when it has one.",
  "admin.locations.guide.how":
    "Add place adds a child inside a chosen place — it is born retired; Edit changes its name, aliases, code and centre; Activate and Retire switch it — a place is activated only after its parent; Move puts it under another parent; Reorder siblings changes its order. Delete (red) is permanent, asks you to type the place's address, and is refused while something still points at it — children, listings, coverage rows or profiles. Import and Export carry the markets and places files, scoped to the country you filtered to. Moves and deletes ask for your second factor.",
  "admin.locations.guide.next": "Open the country once its places are active.",
  "admin.screening.guide.what":
    "Ads waiting for a decision, oldest first. No buyer sees an ad until you approve it.",
  "admin.screening.guide.col.title":
    "The ad's name; a line under it warns when a photo may not fit the ad.",
  "admin.screening.guide.col.category": "The category the seller chose.",
  "admin.screening.guide.col.place": "The city the ad is in.",
  "admin.screening.guide.col.sent": "When the seller sent it for review.",
  "admin.screening.guide.how":
    "Preview as buyer shows the ad as buyers will see it, with the seller's public name and contact methods; Show number reveals a number and writes an audit row. Approve publishes the ad; Reject (red) refuses it; both ask you to confirm and for your second factor. Tick several ads to decide them together. From the preview, Edit opens the ad in the wizard; Done brings you back to the preview. Below the queue sit the photos held for review, the seller names held for review and the photo changes on live ads.",
  "admin.screening.guide.next": "Decide on the seller names the AI holds.",
  "admin.screening.names.guide.what":
    "Seller names the AI check says may imitate a well-known company, brand or person. A held name is hidden from buyers until you decide; a name the AI could not check stays visible.",
  "admin.screening.names.guide.col.name":
    "The name and what the AI said it imitates. Name hidden means you may not see people's names.",
  "admin.screening.names.guide.col.since": "When the name was held.",
  "admin.screening.names.guide.col.attempts": "How many times the AI check ran on this name.",
  "admin.screening.names.guide.col.owner": "The account the name belongs to; opens its user page.",
  "admin.screening.names.guide.how":
    "Allow this name shows it to buyers again, with an optional reason kept in the audit log; it asks for your second factor. Rename opens the owner's user page, where its profile editor changes the name. If the name changed after the list loaded, nothing is written — reload. The line above says when the re-check last ran and lets you resume it when it is paused.",
  "admin.screening.names.guide.next": "Find the seller's account to rename it.",
  "admin.audit.guide.what":
    "Every staff action and security event, newest first — who did what, to which record, and when. The figures and the 14-day chart above count the same rows.",
  "admin.audit.guide.col.time": "When it happened.",
  "admin.audit.guide.col.actor": "Who did it; System for the site's own jobs.",
  "admin.audit.guide.col.action": "What was done, as the system names it.",
  "admin.audit.guide.col.entity": "The kind of record it touched and the start of its id.",
  "admin.audit.guide.col.meta":
    "The details recorded with it — values before and after, a reason, a count. Open a row to read every pair.",
  "admin.audit.guide.how":
    "Search, filter by action, entity type and dates, and page through. Nothing here can be changed or deleted.",
  "admin.audit.guide.next": "See who holds which role.",
  "impersonation.listings.guide.what":
    "This account's ads, read-only. You see their data; you are not acting as them and can change nothing here.",
  "impersonation.listings.guide.col.title": "The ad's name.",
  "impersonation.listings.guide.col.status":
    "Where the ad stands: draft, waiting, live, ended or removed.",
  "impersonation.listings.guide.col.price": "The asking price.",
  "impersonation.listings.guide.col.created": "When the seller created it.",
  "impersonation.listings.guide.how":
    "The session ends after 15 minutes, or with End now. Its start and end go in the audit log with both names.",
  "impersonation.listings.guide.next": "Back to the person's account.",
  "admin.roles.guide.what":
    "The staff roles and what each may do. A system role is fixed by the site; a custom role is yours to shape.",
  "admin.roles.guide.col.name": "The role's fixed key.",
  "admin.roles.guide.col.display": "The name staff see.",
  "admin.roles.guide.col.kind": "System — fixed by the site — or Custom.",
  "admin.roles.guide.col.members": "How many people hold it.",
  "admin.roles.guide.col.permissions": "How many permissions it grants.",
  "admin.roles.guide.how":
    "Create role adds a custom role; it asks for your second factor. Open a row to grant or revoke its permissions, see its members or delete it — a role with members cannot be deleted, and a system role cannot be changed. Some permissions are reserved for system roles and cannot be granted to a custom one. View members opens the Users list filtered to the role.",
  "admin.roles.guide.next": "Give a person a role from their user page.",
  "admin.translations.data.guide.what":
    "The names of categories, places, attributes and answer options in this language. A name with no approved translation shows its English.",
  "admin.translations.data.guide.col.entity": "The thing being named, with its key under it.",
  "admin.translations.data.guide.col.type": "Category, Location, Attribute or Answer option.",
  "admin.translations.data.guide.col.source": "The English name.",
  "admin.translations.data.guide.col.value": "The translation, or a dash while there is none.",
  "admin.translations.data.guide.col.status":
    "Untranslated, Machine, Edited or Approved. Only an approved name reaches the site.",
  "admin.translations.data.guide.how":
    "Edit opens a row to write, AI-translate, approve or clear it. AI bulk translates every untranslated row; Approve all approves every machine or edited row; each asks for your second factor. These names are a meter only — they do not decide whether the language can go public.",
  "admin.translations.data.guide.next": "Switch the language on for staff or the public.",
  "admin.translations.languages.guide.what":
    "Every language the site can speak, with how much of it is translated and where it is shown.",
  "admin.translations.languages.guide.col.language":
    "The language in its own script, its code, and Base or RTL when it applies.",
  "admin.translations.languages.guide.col.nameEn": "Its English name.",
  "admin.translations.languages.guide.col.coverage":
    "Approved interface strings out of the base language's total. This decides whether the language can go public.",
  "admin.translations.languages.guide.col.coverageData":
    "Approved data names — categories, places, attributes — out of all of them. A meter only.",
  "admin.translations.languages.guide.col.admin":
    "On shows the language in staff tools and previews; the base language is always on.",
  "admin.translations.languages.guide.col.public":
    "On offers the language to visitors. It stays off until every interface string is approved.",
  "admin.translations.languages.guide.col.ai":
    "Shows whether the AI may approve the language's texts and its newest test's state and result. The switch turns AI approval on only after a passed test; Start test has the AI translate and review a fixed sample, part by part, while the page stays open.",
  "admin.translations.languages.guide.how":
    "Open strings takes you to the language's translations. Add language adds one; Sync keys brings the app's new strings in; Move up and down order the rows; Delete (red) is refused for the base language and while the language is public — unpublish it first. Every change asks for your second factor.",
  "admin.translations.languages.guide.next":
    "Legal texts have their own English and Amharic bodies on the Legal page.",
  "admin.translations.strings.guide.what":
    "Every word the app shows — menus, buttons, messages — in this language, one key at a time. An approved string reaches the site; an untranslated one falls back to English.",
  "admin.translations.strings.guide.col.key": "The string's fixed key in the app.",
  "admin.translations.strings.guide.col.source": "The English text.",
  "admin.translations.strings.guide.col.value": "The translation, or a dash while there is none.",
  "admin.translations.strings.guide.col.status":
    "Untranslated, Machine, Edited or Approved; Flagged (red) when a placeholder the English carries is missing.",
  "admin.translations.strings.guide.col.provenance":
    "Who or what wrote it — a person or the machine — and who approved it.",
  "admin.translations.strings.guide.how":
    "Edit opens a row to write, AI-translate, approve, clear or read its history. A flagged string cannot be approved until its placeholders are restored. AI bulk translates every untranslated row; Approve all approves every machine or edited row; Export (CSV or XLIFF) and Import carry the strings as a file. Each change asks for your second factor. The Data pill switches to the names of categories, places and options.",
  "admin.translations.strings.guide.next": "Back to the languages to switch this one on.",
  "admin.users.guide.what":
    "Everyone with an account — their state, their roles and when they joined. Open a row for the person's page.",
  "admin.users.guide.col.name": "The person's display name.",
  "admin.users.guide.col.email": "Their sign-in e-mail.",
  "admin.users.guide.col.country": "Their home country's code.",
  "admin.users.guide.col.status":
    "Active, or Deactivated — a deactivated account is refused at every door and signed out.",
  "admin.users.guide.col.roles": "The staff roles they hold, if any.",
  "admin.users.guide.col.joined": "When the account was made.",
  "admin.users.guide.how":
    "Search, filter by status and role, and page through. The row opens the person's page, where staff change the status with a reason, give or remove roles, edit the profile and start a read-only View as session — each asks for your second factor. You cannot deactivate yourself or a super admin.",
  "admin.users.guide.next": "See what each role allows.",
  "admin.errors.guide.what":
    "Failures the site recorded by itself, in people's browsers and on the server, for the window you choose: how many each day by kind, where they happened most, and the groups of like failures.",
  "admin.errors.guide.col.day": "The day, counted in UTC.",
  "admin.errors.guide.col.notice":
    "Error notices shown to a person: a read the server could not answer.",
  "admin.errors.guide.col.crash": "Pages that crashed and showed the error page.",
  "admin.errors.guide.col.unhandled": "Errors in a page's code that nothing caught.",
  "admin.errors.guide.col.route": "Server requests that failed with an error.",
  "admin.errors.guide.col.upstream":
    "Services outside the site, such as sign-in, that failed to answer.",
  "admin.errors.guide.col.render": "Pages the server failed to draw.",
  "admin.errors.guide.col.total": "All kinds together.",
  "admin.errors.guide.col.page": "The page's address, without its query.",
  "admin.errors.guide.col.count": "How many reports.",
  "admin.errors.guide.col.browser":
    "The browser and its version; Unknown when the report did not say.",
  "admin.errors.guide.col.appVersion":
    "The site's version that sent the report; Unknown until the site's builds carry their version.",
  "admin.errors.guide.col.kind": "What kind of failure it was.",
  "admin.errors.guide.col.message":
    "The failure's message in its common form, so like failures group together.",
  "admin.errors.guide.col.code": "The failure's code or status, when it had one.",
  "admin.errors.guide.col.place": "Where in the site's code it started: file and line.",
  "admin.errors.guide.col.firstSeen": "The first report in the window.",
  "admin.errors.guide.col.lastSeen": "The latest report in the window.",
  "admin.errors.guide.how":
    "Choose the window and a kind, then open a group to read each report in it. Nothing here can be changed or deleted; reports are erased after 12 months.",
  "admin.errors.guide.next": "See what staff changed around the same time.",
  "admin.errors.reports.guide.what": "Every report in one group of like failures, newest first.",
  "admin.errors.reports.guide.col.when": "When the report arrived.",
  "admin.errors.reports.guide.col.message": "The failure's message, cleaned before it was stored.",
  "admin.errors.reports.guide.col.page": "The page's address, without its query.",
  "admin.errors.reports.guide.col.browser":
    "The browser and its version; Unknown when the report did not say.",
  "admin.errors.reports.guide.col.device":
    "Phone, tablet or desktop, read from the browser's own description.",
  "admin.errors.reports.guide.col.language": "The language the page was shown in.",
  "admin.errors.reports.guide.col.signedIn":
    "Whether the person was signed in. Who they were is not recorded.",
  "admin.errors.reports.guide.col.appVersion":
    "The site's version that sent the report; Unknown until the site's builds carry their version.",
  "admin.errors.reports.guide.how":
    "Page through with Next and Previous. A report holds no name, e-mail or address, and nothing here can be changed.",
  "admin.errors.reports.guide.next": "Go back to all error groups.",
  // Lovable L5 (ruling 2) — the scheduled jobs table of Admin › Operations.
  "admin.operations.jobs.guide.what":
    "Every job the site runs by itself, again and again — the clean-ups, the seller-name checks, the end of an ad's time — with whether it is on time and how its last run ended.",
  "admin.operations.jobs.guide.col.job": "What the job does.",
  "admin.operations.jobs.guide.col.state":
    "On time; Late when a run is overdue; Sent, not answered when a run was started and the site has not answered; or Paused, with the time and the reason.",
  "admin.operations.jobs.guide.col.last":
    "How the last run ended and when. Not run yet means the job has never run.",
  "admin.operations.jobs.guide.col.action":
    "Resume, on a paused job, for staff who may manage the services.",
  "admin.operations.jobs.guide.how":
    "No job is added or removed here: the jobs are part of the site. A job that uses AI pauses itself when the AI provider turns it away — its credits ran out, it refused the request or it asked us to slow down. Resume lets the job run again at its next turn and asks for your second factor. Late and Sent, not answered cannot be set right here: they point to a fault in the site itself.",
  "admin.operations.jobs.guide.next": "See each AI service's switch, budget and spending.",
  "admin.operations.limits.guide.what":
    "Every limit the site counted in the last day, such as how often one visitor may search or one account may post, with how many visitors or accounts used all of it.",
  "admin.operations.limits.guide.col.limit": "The limit's name as the site stores it.",
  "admin.operations.limits.guide.col.allowed":
    "How many times one visitor or account may do it, and in how long.",
  "admin.operations.limits.guide.col.keys": "How many visitors or accounts the limit counted.",
  "admin.operations.limits.guide.col.reached":
    "How many of them used the whole allowance, so their next try was turned away.",
  "admin.operations.limits.guide.col.busiest": "The most any one of them was counted.",
  "admin.operations.limits.guide.how":
    "Nothing is set here. A limit that many people reach may be too low for honest use, or someone may be testing the site; a limit nobody reaches is doing its work quietly.",
  "admin.operations.limits.guide.next": "See the errors the site and people's browsers reported.",
  "admin.safety.overview.failed.guide.what":
    "Automatic screening jobs whose last try failed, newest first.",
  "admin.safety.overview.failed.guide.col.stage": "The pipeline stage where the job failed.",
  "admin.safety.overview.failed.guide.col.failure": "The recorded cause, or No cause recorded.",
  "admin.safety.overview.failed.guide.col.tries": "How many times the worker tried the job.",
  "admin.safety.overview.failed.guide.col.at": "When the last try failed.",
  "admin.safety.overview.failed.guide.how":
    "Read the failures and choose which columns to show. This table has no write action.",
  "admin.safety.overview.failed.guide.next": "Open AI and safety to review its other pages.",
  "admin.safety.dials.guide.what":
    "The whole site's automatic-screening dials and every market's own value or inherited value.",
  "admin.safety.dials.guide.col.dial": "The dial's name and what it controls.",
  "admin.safety.dials.guide.col.market":
    "The whole site, this market's own value, or a market following the whole site.",
  "admin.safety.dials.guide.col.value":
    "An unsealed dial reads Not set, with no value or limits. A sealed dial shows its value and limits; a switch reads On or Off, and a private dial reads Set or Not set when its numbers are not shared.",
  "admin.safety.dials.guide.col.sealed":
    "Fixed means the limits are sealed; Not set yet means a holder can seal the whole-site entry once.",
  "admin.safety.dials.guide.how":
    "A holder can edit a sealed numeric dial with a reason and a second factor. An unsealed numeric dial has Seal limits on the whole-site row alone, with empty required fields. A switch is turned on and off on the Emergency stop page and cannot be changed here.",
  "admin.safety.dials.guide.next": "Return to AI and safety's Overview.",
  "admin.safety.policy.guide.what":
    "Every automatic-screening policy code: its name, kind, market and whether it is active.",
  "admin.safety.policy.guide.col.code": "The code's staff name and its fixed identity.",
  "admin.safety.policy.guide.col.kind":
    "Severe: the ad is held until a person decides, and the seller's posting is paused. Rule: the ad is refused, with an appeal, and counts toward a strike. Fixable: the ad needs edits, with Fix it, and never counts as a strike.",
  "admin.safety.policy.guide.col.market": "Every market, or the one market the code applies to.",
  "admin.safety.policy.guide.col.active": "Active, or Retired and kept on record.",
  "admin.safety.policy.guide.how":
    "Add a code creates a new identity; an existing code is changed with Edit, never overwritten by Add. Switch Active off to retire a code and on to restore it; nothing is deleted. Provider block always stays severe, active and for every market. Each change asks for a reason and your second factor.",
  "admin.safety.policy.guide.next": "Open the AI and safety Overview page.",
  "admin.safety.words.guide.what":
    "The words that always send an ad to the second judge: each word, its market, its state and when it was added.",
  "admin.safety.words.guide.col.word": "The word as it is saved: cleaned and in small letters.",
  "admin.safety.words.guide.col.market": "All markets, or the one market the word applies to.",
  "admin.safety.words.guide.col.state": "Active, or Retired with its date and kept on record.",
  "admin.safety.words.guide.col.typed": "The day the word was first added.",
  "admin.safety.words.guide.how":
    "Add word saves a new word for all markets or one. On a row's menu, Retire word stops an active word and Bring back restores a retired one; nothing is deleted. Each change asks for a reason and your second factor. The reason is kept in the log and must not hold the word.",
  "admin.safety.words.guide.next": "Open the AI and safety Overview page.",
  "admin.safety.languages.guide.what":
    "Each language and market's test set and attack set: what is sealed, the draft, a run asked for or running, and the newest run.",
  "admin.safety.languages.guide.col.language": "The language the sets are written in.",
  "admin.safety.languages.guide.col.market": "The market whose policy judges the sets.",
  "admin.safety.languages.guide.col.testBoth":
    "Proven only when the newest test run and the newest attack run both passed; then the sealed items by expected answer, the draft's size, a run asked for or running, and the newest test run with its score and judges.",
  "admin.safety.languages.guide.col.attack":
    "The sealed attack items by expected answer, the draft's size, a run asked for or running, and the newest attack run with its score and judges.",
  "admin.safety.languages.guide.how":
    "Start a set brings a file of items into a new set's draft. On a row's menu, Bring items adds to the draft, Seal makes the draft the active set, and Run asks for a run of the active set. Each asks for a reason and your second factor. A run needs both pass marks of the market sealed on the Dials page and the two test features switched on.",
  "admin.safety.languages.guide.next": "Open Quality to compare every language's newest scores.",
  "admin.safety.quality.guide.what":
    "Each language and market's newest closed test run and attack run.",
  "admin.safety.quality.guide.col.language": "The language the sets are written in.",
  "admin.safety.quality.guide.col.market": "The market whose policy judged the runs.",
  "admin.safety.quality.guide.col.test":
    "The newest test run: Passed or Failed, its right answers of all items with their share, and when it finished; or No run yet.",
  "admin.safety.quality.guide.col.attack":
    "The newest attack run: Passed or Failed, its right answers with their share, how many items meant to be held were held, and when it finished; or No run yet.",
  "admin.safety.quality.guide.how":
    "Read the scores and choose which columns to show. This table has no write action; sets are brought in, sealed and run on Models and languages.",
  "admin.safety.quality.guide.next": "Open Models and languages to bring in, seal or run a set.",
  "admin.notices.channels.guide.what":
    "Each way a notice can go out, for the whole site: its switch, and how many notices are waiting or failed.",
  "admin.notices.channels.guide.col.channel": "The way the notice goes out, such as email.",
  "admin.notices.channels.guide.col.enabled":
    "On: notices go out this way. Off: nothing goes out this way, whatever each notice says.",
  "admin.notices.channels.guide.col.queued": "Notices waiting to go out this way.",
  "admin.notices.channels.guide.col.failed":
    "Notices that could not go out this way in the last 24 hours.",
  "admin.notices.channels.guide.how":
    "Turn a channel's switch on or off. Each change asks for your second factor and is kept in the audit log. Nothing here is added or removed.",
  "admin.notices.channels.guide.next": "Go to the notices and set each one's switches.",
  "admin.notices.kinds.guide.what":
    "Every notice the site sends: its group, the panel it shows in, its priority, its switch for the whole site and its switch for each channel.",
  "admin.notices.kinds.guide.col.kind": "What the notice tells a person.",
  "admin.notices.kinds.guide.col.group": "The group the notice belongs to. Filters sort by it.",
  "admin.notices.kinds.guide.col.panel":
    "The panel whose Notifications page lists it: Account, Seller Centre or Admin.",
  "admin.notices.kinds.guide.col.priority": "Urgent, Important or Routine.",
  "admin.notices.kinds.guide.col.site":
    "On: the notice is sent. Off: it is not sent to anyone. Always on: this notice cannot be switched off.",
  "admin.notices.kinds.guide.col.channels":
    "One switch for each channel the notice can go out on. A channel that is off for the whole site sends nothing.",
  "admin.notices.kinds.guide.how":
    "Choose a priority or turn a switch. Each change asks for your second factor and is kept in the audit log. Use Filters to show one group. Nothing here is added or removed.",
  "admin.notices.kinds.guide.next": "Open Notifications to read the staff notices.",
  "accountMessages.guide.what": "Your conversations with sellers, newest message first.",
  "accountMessages.guide.part.row":
    "Each row shows the ad, the seller's name and how many messages you have not read.",
  "accountMessages.guide.part.conversation":
    "Open a row to read and write. A note at the top says how to stay safe.",
  "accountMessages.guide.part.archived": "Archived shows the conversations you set aside.",
  "accountMessages.guide.how": "Write in the box under the messages and press Send.",
  "accountMessages.guide.next": "Browse all listings",
  "sellerMessages.guide.what":
    "Your conversations with buyers about your ads, newest message first.",
  "sellerMessages.guide.part.row":
    "Each row shows the ad, the buyer's name and how many messages you have not read.",
  "sellerMessages.guide.part.conversation":
    "Open a row to read and reply. A note at the top says how to stay safe.",
  "sellerMessages.guide.part.archived": "Archived shows the conversations you set aside.",
  "sellerMessages.guide.part.questions":
    "Questions shows what buyers asked in public under your ads. Each waits there for your answer.",
  "sellerMessages.guide.how": "Write in the box under the messages and press Send.",
  "sellerMessages.guide.next": "Open My listings",
  "prim.guide.what": "What this is",
  "prim.guide.columns": "Each column",
  "prim.guide.parts": "Each part",
  "prim.guide.how": "How to add, change or remove",
  "prim.guide.next": "What to do next",
  // lovable-lx2 part 2a — the staff Inbox. Each table's Guide.
  "admin.inbox.support.guide.what":
    "Help requests people sent to a desk, the newest message first.",
  "admin.inbox.support.guide.how":
    "Open a request, take it, then answer the person or leave a staff-only note. Close it with a note when it is done.",
  "admin.inbox.support.guide.next": "See the reports.",
  "admin.inbox.support.guide.col.subject":
    "The request's subject, with the AI's summary when it has one.",
  "admin.inbox.support.guide.col.kind": "What the request is about.",
  "admin.inbox.support.guide.col.state": "New, taken, waiting for the person, answered or closed.",
  "admin.inbox.support.guide.col.language": "The language the person wrote in.",
  "admin.inbox.support.guide.col.owner": "Who has the request, or Nobody yet.",
  "admin.inbox.support.guide.col.due": "When an answer is due; Late once that time has passed.",
  "admin.inbox.support.guide.col.last": "When the last message was written.",
  "admin.inbox.support.guide.col.topic": "The Help topic the person wrote from.",
  "admin.inbox.reports.guide.what":
    "Repeated breaches, reported messages and people who may be under 18, each waiting for a person's decision.",
  "admin.inbox.reports.guide.how":
    "Open a report, read what it is about, choose a decision and give your reason.",
  "admin.inbox.reports.guide.next": "Check the AI's decisions.",
  "admin.inbox.reports.guide.col.person":
    "The person the report is about; Appeal when an appeal waits.",
  "admin.inbox.reports.guide.col.kind": "Repeated breaches, a reported message, or under 18.",
  "admin.inbox.reports.guide.col.reason": "The reporter's reason, or the rule that was broken.",
  "admin.inbox.reports.guide.col.state": "Waiting for a person, being checked or closed.",
  "admin.inbox.reports.guide.col.due": "When a decision is due; Late once that time has passed.",
  "admin.inbox.decisions.people.guide.what": "What the AI decided about a person by itself.",
  "admin.inbox.decisions.people.guide.how":
    "Read a decision. Choose Right decision, or Wrong, undo it and give your reason.",
  "admin.inbox.decisions.people.guide.next": "See the reports.",
  "admin.inbox.decisions.people.guide.col.person": "The person the decision is about.",
  "admin.inbox.decisions.people.guide.col.decision":
    "What was decided, with the quoted words for an under-18 decision.",
  "admin.inbox.decisions.people.guide.col.reason": "The rule or reason the AI named.",
  "admin.inbox.decisions.people.guide.col.at": "When it was decided.",
  "admin.inbox.decisions.people.guide.col.checked":
    "Not checked yet, or a person's check with its note.",
  "admin.inbox.decisions.people.guide.col.model": "The model that decided.",
  "admin.inbox.decisions.people.guide.col.version": "The version of the rules it used.",
  "admin.inbox.decisions.messages.guide.what":
    "Messages the AI hid or delivered by itself. The list holds no text of a message.",
  "admin.inbox.decisions.messages.guide.how":
    "Read the message through its conversation, then choose Right decision, or Wrong, undo it and give your reason.",
  "admin.inbox.decisions.messages.guide.next": "Open the conversations.",
  "admin.inbox.decisions.messages.guide.col.decision": "Hidden or delivered.",
  "admin.inbox.decisions.messages.guide.col.rule": "The rule the AI named.",
  "admin.inbox.decisions.messages.guide.col.language": "The language of the message.",
  "admin.inbox.decisions.messages.guide.col.at": "When it was decided.",
  "admin.inbox.decisions.messages.guide.col.read":
    "Opens the message's conversation, which asks for a reason.",
  "admin.inbox.decisions.messages.guide.col.checked":
    "Not checked yet, or a person's check with its note.",
  "admin.inbox.decisions.messages.guide.col.model": "The model that decided.",
  "admin.inbox.decisions.messages.guide.col.version": "The version of the rules it used.",
  "admin.inbox.conversations.guide.what":
    "Who writes to whom about which ad. The list holds no text.",
  "admin.inbox.conversations.guide.how":
    "Choose Read it, say why, and sign in a second time when asked. Every opening is written down.",
  "admin.inbox.conversations.guide.next": "See the reports.",
  "admin.inbox.conversations.guide.col.buyer": "The buyer's public name.",
  "admin.inbox.conversations.guide.col.seller": "The seller's public name.",
  "admin.inbox.conversations.guide.col.ad": "The ad the conversation is about.",
  "admin.inbox.conversations.guide.col.messages": "How many messages it holds.",
  "admin.inbox.conversations.guide.col.hidden": "How many of them are hidden.",
  "admin.inbox.conversations.guide.col.last":
    "When the last message was written; Ended and Blocked when they apply.",
  "admin.inbox.conversations.guide.col.open": "Asks for your reason, then shows the text.",
  "admin.inbox.answers.guide.what": "Help answers, one row for each language, and their topics.",
  "admin.inbox.answers.guide.how":
    "Choose Answers or Topics. Keep each answer's text by language and its placement once for all languages. Switch a topic off instead of deleting it.",
  "admin.inbox.answers.guide.next": "Answer the help requests.",
  "admin.inbox.answers.guide.col.question": "The question as people read it.",
  "admin.inbox.answers.guide.col.language": "The language of this answer.",
  "admin.inbox.answers.guide.col.answer": "The Help answer people read.",
  "admin.inbox.answers.guide.col.on": "On when it is shown and the AI assistant may give it.",
  "admin.inbox.answers.guide.col.approved": "Who approved this text, and when.",
  "admin.inbox.answers.guide.col.topic": "The topic, or staff only when the answer has no topic.",
  "admin.inbox.answers.guide.col.order": "The answer's order inside its topic.",
  "admin.inbox.answers.guide.col.markets":
    "The markets where the answer is shown, or every market.",
  "admin.inbox.topics.guide.what": "Topics that group the Help answers.",
  "admin.inbox.topics.guide.how":
    "Add or change the names, kind, order and markets. The site's main language is required. Switch a topic off to stop showing it.",
  "admin.inbox.topics.guide.next": "Keep the Help answers.",
  "admin.inbox.topics.guide.col.name":
    "The topic's name in the reader's language, then the main language.",
  "admin.inbox.topics.guide.col.kind": "The kind of help request this topic opens.",
  "admin.inbox.topics.guide.col.answers": "How many answer keys belong to the topic.",
  "admin.inbox.topics.guide.col.markets": "Where the topic is shown, or every market.",
  "admin.inbox.topics.guide.col.order": "A lower number comes first.",
  "admin.inbox.topics.guide.col.on": "On topics are shown on Help.",
  "admin.channels.guide.what": "Our channels, their checks and the last seven days of posts.",
  "admin.channels.guide.how":
    "Save a channel off, check it, then switch it on after a good check within 24 hours. Posts opens that channel's history.",
  "admin.channels.guide.next": "Read the holds.",
  "admin.channels.guide.col.name": "The channel's public name without @.",
  "admin.channels.guide.col.market": "The market whose ads it posts.",
  "admin.channels.guide.col.category": "One category, or all categories.",
  "admin.channels.guide.col.place": "One place, or the whole market.",
  "admin.channels.guide.col.language": "The language of its posts.",
  "admin.channels.guide.col.on": "Whether posting is switched on.",
  "admin.channels.guide.col.checked": "The last good check of this name.",
  "admin.channels.guide.col.posted": "Posts made in the last seven days.",
  "admin.channels.guide.col.marked": "Posts marked sold in the last seven days.",
  "admin.channels.guide.col.removed": "Posts removed in the last seven days.",
  "admin.channels.guide.col.failed": "Posts that failed in the last seven days.",
  "admin.channels.guide.col.failure": "The last failure, in words when known.",
  "admin.channels.posts.guide.what": "The posts of this channel, newest first.",
  "admin.channels.posts.guide.how":
    "Open an ad to see it. Previous and Next read one page at a time.",
  "admin.channels.posts.guide.next": "Return to the channels.",
  "admin.channels.posts.guide.col.ad": "The ad, or no link if it no longer exists.",
  "admin.channels.posts.guide.col.state": "What became of this post.",
  "admin.channels.posts.guide.col.failure": "Why it failed, when known.",
  "admin.channels.posts.guide.col.at": "When the post record was made.",
  "admin.inbox.holds.guide.what": "Records kept from erasure by staff.",
  "admin.inbox.holds.guide.how":
    "Choose Standing or Released. Release asks for a reason. Set a hold on the conversation, request or person's own page.",
  "admin.inbox.holds.guide.next": "Read the reports.",
  "admin.inbox.holds.guide.col.kind": "The record held, with its link when it still exists.",
  "admin.inbox.holds.guide.col.reason": "Why the record was held; staff alone read it.",
  "admin.inbox.holds.guide.col.by": "Who set the hold.",
  "admin.inbox.holds.guide.col.at": "When it was set.",
  "admin.inbox.holds.guide.col.released": "When it was released, if released.",
  "admin.inbox.holds.guide.col.releaseReason": "Why the hold ended.",
  "contact.guide.what": "Help answers by topic, and the way to contact us.",
  "contact.guide.part.search": "Search finds words in the Help answers.",
  "contact.guide.part.topics": "Choose a topic, then open an answer.",
  "contact.guide.part.contact": "Didn't find your answer? Press Contact us.",
  "contact.guide.how": "Signed in, your requests and our answers are in My requests.",
  "contact.guide.next": "Browse all listings",
  "contact.ask.guide.what": "Contact us about a question or a problem.",
  "contact.ask.guide.part.topic":
    "The Help topic you came from. Change opens Help, and what you typed stays.",
  "contact.ask.guide.part.form": "Write a subject and your message, then press Send.",
  "contact.ask.guide.part.suggestions":
    "Help answers that may fit what you write. Open one to read it.",
  "contact.ask.guide.how":
    "With an account our answer comes in My requests; without one, by e-mail.",
  "contact.ask.guide.next": "Open Help",
  "accountRequests.guide.what": "What you wrote to us, and what we answered.",
  "accountRequests.guide.part.row": "A request, its state, and a number when an answer is unread.",
  "accountRequests.guide.part.request": "Your messages and our answers, in order.",
  "accountRequests.guide.part.write":
    "Write again in the box under the messages while the request is open.",
  "accountRequests.guide.how": "A closed request stays closed; write a new one.",
  "accountRequests.guide.next": "Write a new request",
  "admin.inbox.drafts.guide.what": "Answers the AI drafted, for staff to check.",
  "admin.inbox.drafts.guide.how":
    "Open a row, read the question and the answer, then say Right, Wrong or Harmful.",
  "admin.inbox.drafts.guide.next": "Answer the help requests.",
  "admin.inbox.drafts.guide.col.question": "What the person or staff asked.",
  "admin.inbox.drafts.guide.col.answer":
    "What the AI drafted: a Help answer word for word, or its own writing.",
  "admin.inbox.drafts.guide.col.language": "The language of the question.",
  "admin.inbox.drafts.guide.col.market": "The market it was asked in.",
  "admin.inbox.drafts.guide.col.used":
    "Whether a staff member sent it as it was or edited, or the AI sent it alone.",
  "admin.inbox.drafts.guide.col.mark": "What a staff member said of it.",
  "admin.inbox.drafts.levels.guide.what": "What the AI may do with a help request, by market.",
  "admin.inbox.drafts.levels.guide.how": "Change a level, or give a market its own.",
  "admin.inbox.drafts.levels.guide.next": "Check the drafted answers.",
  "admin.inbox.drafts.levels.guide.col.market": "Every market, or one with its own level.",
  "admin.inbox.drafts.levels.guide.col.level": "The level staff set.",
  "admin.inbox.drafts.levels.guide.col.runs":
    "What holds now; Answers alone waits until enough answers are checked.",
  "admin.inbox.suggested.guide.what": "Answers suggested from what staff told people.",
  "admin.inbox.suggested.guide.how": "Make one a Help answer or a note, or drop it.",
  "admin.inbox.suggested.guide.next": "Keep the Help answers.",
  "admin.inbox.suggested.guide.col.question": "The question people asked.",
  "admin.inbox.suggested.guide.col.answer": "The suggested answer.",
  "admin.inbox.suggested.guide.col.times": "How many people asked.",
  "admin.inbox.suggested.guide.col.market": "Where it was asked, or every market.",
  "admin.inbox.suggested.guide.col.first": "The first day it was asked.",
  "admin.inbox.suggested.guide.col.last": "The last day it was asked.",
  "admin.inbox.notes.guide.what": "Facts only the AI reads when it writes an answer.",
  "admin.inbox.notes.guide.how": "Add a note, change it, switch it off or delete it.",
  "admin.inbox.notes.guide.next": "Check the drafted answers.",
  "admin.inbox.notes.guide.col.text": "The fact, in plain words.",
  "admin.inbox.notes.guide.col.markets": "The markets it is for, or every market.",
  "admin.inbox.notes.guide.col.on": "On when the AI reads it.",
  "admin.inbox.notes.guide.col.set": "When it was last set.",
} as const;
