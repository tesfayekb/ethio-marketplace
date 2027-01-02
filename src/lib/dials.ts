/**
 * Foundations turn 8 (DEC-237) — THE DIAL REGISTRY. Every rate dial is defined
 * here once: its action (the counter's name), its limit (a fallback and, where
 * the deploy may override it, the env name) and its window in SECONDS. Sites
 * spend a dial through `spend`/`peek` (src/server/dials.ts) or declare it on the
 * route's `rate`; each site keeps its own answer. Pure data, no imports: the
 * client may read it (the writing helper's tries). A new dial is one line here.
 *
 * Windows: consume_rate_limit buckets by the window's epoch, so "3600 seconds"
 * counts in the same bucket as "1 hour" — an entry's seconds equal the text it
 * replaced (10 years = 315576000, 7 days = 604800, a day = 86400, an hour = 3600).
 */
export type Dial = {
  action: string;
  limit: { fallback: number; env?: string };
  windowSeconds: number;
  countedBy?: "door";
};

export const DIALS = {
  /** src/routes/api/upload/photo.ts — declared, beforeParse, per seller. */
  uploadHour: {
    action: "upload",
    limit: { fallback: 60, env: "RATE_LIMIT_UPLOAD_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/upload/photo.ts — declared, D158's daily limit. */
  uploadDay: {
    action: "upload:day",
    limit: { fallback: 200, env: "RATE_LIMIT_UPLOAD_PER_DAY" },
    windowSeconds: 86400,
  },
  /** src/routes/api/listings/photos.$id.ts — declared, per seller. */
  photoRemoveHour: {
    action: "photo-remove",
    limit: { fallback: 30, env: "RATE_LIMIT_PHOTO_REMOVE_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/listings/photos.$id.ts — declared, per seller. */
  photoRemoveDay: {
    action: "photo-remove:day",
    limit: { fallback: 100, env: "RATE_LIMIT_PHOTO_REMOVE_PER_DAY" },
    windowSeconds: 86400,
  },
  /** src/routes/api/listings/screen.ts — declared, per seller: the start of an ad's judgement after an edit. */
  screenStart: {
    action: "screen-start",
    limit: { fallback: 30, env: "RATE_LIMIT_SCREEN_START_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/listings/assist.ts — declared, beforeParse. */
  assistHour: {
    action: "assist",
    limit: { fallback: 30, env: "RATE_LIMIT_ASSIST_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/listings/assist.ts — declared, beforeParse. */
  assistDay: {
    action: "assist:day",
    limit: { fallback: 60, env: "RATE_LIMIT_ASSIST_PER_DAY" },
    windowSeconds: 86400,
  },
  /** src/routes/api/listings/assist.ts (peek + spend, per listing) and the screen's tries. */
  assistListing: { action: "assist:listing", limit: { fallback: 5 }, windowSeconds: 315576000 },
  /** src/server/ad-view.ts — per address, hashed (src/server/visitor-key.ts). */
  listingViewAddress: {
    action: "listing-view:address",
    limit: { fallback: 600, env: "RATE_LIMIT_LISTING_VIEW_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/server/ad-view.ts — one counted view per session and ad. */
  listingViewSession: {
    action: "listing-view:session",
    limit: { fallback: 1 },
    windowSeconds: 86400,
  },
  /** src/server/ad-view.ts — per address and ad (turn 23 estimate). */
  listingViewAddressAd: {
    action: "listing-view:address-ad",
    limit: { fallback: 30, env: "RATE_LIMIT_LISTING_VIEW_PER_ADDRESS_AD" },
    windowSeconds: 3600,
  },
  /** src/server/ad-share.ts — per address, hashed. */
  listingShareAddress: {
    action: "listing-share:address",
    limit: { fallback: 120, env: "RATE_LIMIT_LISTING_SHARE_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/server/ad-photo.ts — per visitor: the pass, else the hashed address. */
  listingPhotoAddress: {
    action: "listing-photo:address",
    limit: { fallback: 600, env: "RATE_LIMIT_LISTING_PHOTO_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/server/ad-page.ts — per visitor: the pass, else the hashed address. */
  listingReadAddress: {
    action: "listing-read:address",
    limit: { fallback: 600, env: "RATE_LIMIT_LISTING_READ_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/media/photo-links.ts — anonymous callers, hashed address. */
  photoLinksAddress: {
    action: "photo-links:address",
    limit: { fallback: 600, env: "RATE_LIMIT_PHOTO_LINKS_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/geo/{reverse,search,outline}.ts — per signed-in seller. */
  geocode: { action: "geocode", limit: { fallback: 60 }, windowSeconds: 3600 },
  /** src/routes/api/upload/photo.ts — drafts only, per seller. */
  uploadDraftWeek: {
    action: "upload:draft-week",
    limit: { fallback: 50, env: "DRAFT_UPLOADS_PER_WEEK_WITHOUT_AD" },
    windowSeconds: 604800,
  },
  /** src/routes/api/upload/photo.ts — the site's paid screens, key "site". */
  uploadScreen: {
    action: "upload:screen",
    limit: { fallback: 2000, env: "PHOTO_SCREENS_PER_DAY_SITE" },
    windowSeconds: 86400,
  },
  /** src/routes/api/error-reports.ts — declared, beforeParse, hashed address (DEC-474 Part F). */
  errorReportAddress: {
    action: "error-report:address",
    limit: { fallback: 60, env: "RATE_LIMIT_ERROR_REPORT_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** src/routes/api/map/tiles.ts — fallback lines, hashed address. */
  mapFallback: { action: "map:fallback", limit: { fallback: 60 }, windowSeconds: 3600 },
  /** src/routes/api/listings/background.ts — per seller. */
  backgroundDay: {
    action: "background:day",
    limit: { fallback: 10, env: "RATE_LIMIT_BACKGROUND_PER_DAY" },
    windowSeconds: 86400,
  },
  /** src/routes/api/listings/background.ts — per listing, a ledger (D159). */
  backgroundListing: {
    action: "background:listing",
    limit: { fallback: 2 },
    windowSeconds: 315576000,
  },
  /** src/routes/api/listings/identity.ts — equal to the live rate_dials row (INC-442). */
  identityImitation: {
    action: "identity:imitation",
    limit: { fallback: 20 },
    windowSeconds: 86400,
  },
  /** src/server/catalog-find.server.ts — the limit handed to catalog_search; the door
      counts it under its own action and window (consume_catalog_find_rate, 1 hour). */
  catalogFind: {
    action: "catalog_find",
    limit: { fallback: 300 },
    windowSeconds: 3600,
    countedBy: "door",
  },
  /** Stage 5 (C5A) — src/routes/api/feed.ts: a request with any find parameter, hashed address. */
  findAddress: {
    action: "find:address",
    limit: { fallback: 240, env: "RATE_LIMIT_FIND_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** Stage 5 (C5A) — the feed's count route: the panel counts as the buyer changes a filter, hashed address. */
  findCountAddress: {
    action: "find-count:address",
    limit: { fallback: 600, env: "RATE_LIMIT_FIND_COUNT_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** Stage 5 (C5C) — src/routes/api/feed.cards.ts: the cards of ads a device remembers, hashed address. */
  findCardsAddress: {
    action: "find-cards:address",
    limit: { fallback: 120, env: "RATE_LIMIT_FIND_CARDS_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** Stage 5 (C5B) — src/routes/api/search.ts: one search or one more page of it, hashed address. */
  searchAddress: {
    action: "search:address",
    limit: { fallback: 600, env: "RATE_LIMIT_SEARCH_PER_HOUR" },
    windowSeconds: 3600,
  },
  /**
   * Stage 5 (C5W, INC-2010) — the matches read while a buyer types: src/routes/api/search.ts with
   * `for=typing`, hashed address, and the category finder's own count under a key of its own
   * (src/server/catalog-find.server.ts). Many buyers share one carrier's address, and typing never
   * spends the search's own dial.
   */
  suggestAddress: {
    action: "suggest:address",
    limit: { fallback: 1200, env: "RATE_LIMIT_SUGGEST_PER_HOUR" },
    windowSeconds: 3600,
  },
  /**
   * Stage 5 (R5T, DEC-880) — src/routes/api/robot-check.ts: one pass asked for, per network address,
   * before the parse. A person asks for one pass a day; the dial bounds the passes a script behind
   * one address can collect in an hour.
   */
  robotCheckAddress: {
    action: "robot-check:address",
    limit: { fallback: 60, env: "RATE_LIMIT_ROBOT_CHECK_PER_HOUR" },
    windowSeconds: 3600,
  },
  /** The staff file doors (src/server/imports/route.ts): budgetModes per family, user id. */
  importCategories: { action: "import:categories", limit: { fallback: 30 }, windowSeconds: 60 },
  importAttributes: { action: "import:attributes", limit: { fallback: 30 }, windowSeconds: 60 },
  importLocations: { action: "import:locations", limit: { fallback: 30 }, windowSeconds: 60 },
  importTranslations: {
    action: "import:translations",
    limit: { fallback: 30 },
    windowSeconds: 60,
  },
  /** INC-951 3c (D1 M6) — src/server/imports/route.ts: every family's commit, before any door.
      Twin: the database's import_commit rate_dials row (M6c) gates the commit doors at the same
      limit, for direct calls; change one, change the other. */
  importCommit: { action: "import:commit", limit: { fallback: 120 }, windowSeconds: 3600 },
  /** INC-951 3c (D1 M6) — src/server/imports/route.ts: every family's undo, before any door.
      Twin: the database's import_undo rate_dials row (M6c) gates the undo doors at the same
      limit, for direct calls; change one, change the other. */
  importUndo: { action: "import:undo", limit: { fallback: 120 }, windowSeconds: 3600 },
  /** INC-951 3b (D1 M5a) — src/routes/api/translate.ts: one per machine-translate press, before the AI call. */
  machineTranslatePress: {
    action: "machine-translate:press",
    limit: { fallback: 20 },
    windowSeconds: 3600,
  },
  /**
   * Lane CTA — src/routes/api/translate.ts: one per "translate again" press (at most
   * TRANSLATE_AGAIN_MAX_ITEMS texts), before the AI call. 120 presses of 100 texts are the writers'
   * hourly 12,000 (staffMachineTranslation), so a whole language finishes within the hour's ceiling
   * and no hour asks the models for more texts than machineTranslatePress already allows.
   */
  machineTranslateAgain: {
    action: "machine-translate:again",
    limit: { fallback: 120 },
    windowSeconds: 3600,
  },
  /**
   * Stage 3 a2 — src/routes/api/public/unsubscribe.ts: switching mail off from links, per network
   * address, beforeParse. Equal in size to the rate_dials row `mail_unsubscribe` (30 in 3600
   * seconds); the route counts it, no door does; change one, change the other.
   */
  mailUnsubscribe: { action: "mail:unsubscribe", limit: { fallback: 30 }, windowSeconds: 3600 },
  /**
   * cursor-stage3-x2 (contract 5) — src/routes/api/public/contact.ts, both after the parse: the
   * contact intake per network address (declared on the route) and, signed out, per typed address
   * (spent by the handler). The route counts them; no door does.
   */
  contactNetwork: { action: "contact:network", limit: { fallback: 3 }, windowSeconds: 3600 },
  contactAddress: { action: "contact:address", limit: { fallback: 3 }, windowSeconds: 3600 },
  /**
   * cursor-stage3-x3 (contract 12) — src/routes/api/public/contact.confirm.ts: one confirm press,
   * per network address, declared on the route.
   */
  contactConfirm: { action: "contact:confirm", limit: { fallback: 10 }, windowSeconds: 3600 },
  /**
   * cursor-stage3-x3 (contract 2) — src/routes/api/public/telegram.ts: one call from one chat,
   * hashed, after the webhook's secret matched; over it the call is taken and nothing is done.
   */
  telegramChat: { action: "telegram:chat", limit: { fallback: 20 }, windowSeconds: 60 },
  /** INC-951 3b (D1 M5a) — counted by the doors (rate_gate), equal to their rate_dials rows. */
  /** listing photo allow/review, admin edit and move — one decision every 6 seconds for an hour. */
  /** INC-951 3c (D1 M6a) — staff settings and catalogue saves, one every 6 seconds for an hour. */
  staffConfig: {
    action: "staff_config",
    limit: { fallback: 600 },
    windowSeconds: 3600,
    countedBy: "door",
  },
  staffModeration: {
    action: "staff_moderation",
    limit: { fallback: 600 },
    windowSeconds: 3600,
    countedBy: "door",
  },
  /** admin_save_translation, admin_save_entity_translation, admin_set_translation_status,
      admin_set_entity_translation_status — per-key saves and reviews. */
  staffTranslation: {
    action: "staff_translation",
    limit: { fallback: 2000 },
    windowSeconds: 3600,
    countedBy: "door",
  },
  /** the machine writers, per key: TRANSLATE_MAX_ITEMS (600) × machineTranslatePress (20). */
  staffMachineTranslation: {
    action: "staff_machine_translation",
    limit: { fallback: 12000 },
    windowSeconds: 3600,
    countedBy: "door",
  },
  /** INC-951 3a (D1 M4) — counted by the doors (rate_gate), equal to their rate_dials rows. */
  /** accept_legal — a person accepts the few documents in force, once each. */
  legalAccept: {
    action: "legal_accept",
    limit: { fallback: 60 },
    windowSeconds: 3600,
    countedBy: "door",
  },
  /** remove_listing_photo — equal to photoRemoveDay; the door is the last line. */
  photoRemoveDoor: {
    action: "photo_remove",
    limit: { fallback: 100 },
    windowSeconds: 86400,
    countedBy: "door",
  },
  /** begin_impersonation — 15-minute sessions, one at a time; far beyond a support shift. */
  impersonation: {
    action: "impersonation",
    limit: { fallback: 30 },
    windowSeconds: 86400,
    countedBy: "door",
  },
  /** admin_export_legal_acceptances — every page (each one audited). */
  legalExport: {
    action: "legal_export",
    limit: { fallback: 60 },
    windowSeconds: 3600,
    countedBy: "door",
  },
} as const satisfies Record<string, Dial>;
