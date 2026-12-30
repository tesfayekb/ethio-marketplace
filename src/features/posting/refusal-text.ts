import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import {
  rateUntilOf,
  readRefusal,
  refusalText,
  splitRefusal,
  type Refusal,
  type RefusalFamily,
} from "@/lib/refusal";

/**
 * U6-C1a — THE DOORS' VOCABULARY, IN WORDS (D1 + F4).
 *
 * The routes and doors answer in a fixed machine vocabulary (`required`,
 * `coverageExceedsPlan:city`, `not_a_photo`, …). Nothing user-visible may be a
 * literal string, and nothing may be a raw reason code shown to a seller, so
 * every reason is mapped to a `post.refusal.*` / `post.photo.refusal.*` key
 * here — in ONE place, so a new reason is a one-line addition and an unmapped
 * reason degrades to a translated fallback rather than leaking the code.
 */

/** `coverageExceedsPlan:city` and `tooLong:120` carry a detail after the colon. */
function base(reason: string): string {
  return splitRefusal(reason).key;
}

const DRAFT_REASONS = {
  required: "post.refusal.required",
  badValue: "post.refusal.badValue",
  badShape: "post.refusal.badShape",
  tooLong: "post.refusal.tooLong",
  mustBeEmpty: "post.refusal.mustBeEmpty",
  unknownKey: "post.refusal.unknownKey",
  unknownCurrency: "post.refusal.unknownCurrency",
  unknownPlace: "post.refusal.unknownPlace",
  periodLocked: "post.refusal.periodLocked",
  // DEC-079 / D31 — the basis law's own vocabulary.
  periodFollowsBasis: "post.refusal.periodFollowsBasis",
  modeFollowsBasis: "post.refusal.modeFollowsBasis",
  commissionNotOffered: "post.refusal.commissionNotOffered",
  priceBasisAmbiguous: "post.refusal.priceBasisAmbiguous",
  // INC-301 — a commission outside 0.01–100 %, and an empty one.
  commissionRange: "post.refusal.commissionRange",
  commissionRequired: "post.refusal.commissionRequired",
  // INC-309 — an unmapped door exception, in words; never the raw field name.
  doorError: "post.refusal.doorError",
  categoryNotPostable: "post.refusal.categoryNotPostable",
  residencyUnknown: "post.refusal.residencyUnknown",
  // P-2 (a) M-1b (D305) — the seller's free baseline ads in the market are all in use.
  noFreeSlot: "post.refusal.noFreeSlot",
  coverageExceedsPlan: "post.refusal.coverageExceedsReach",
  rateLimited: "post.refusal.rateLimited",
  postingHeld: "post.refusal.postingHeld",
  // Cursor bundle C2a — staff paused posting for now (`paused:posting`).
  paused: "post.refusal.postingPaused",
  messagesRequired: "post.refusal.messagesRequired",
  notYourListing: "post.refusal.notYourListing",
  // U6-C1b — the attribute validator's own vocabulary (`validate_listing_attributes`).
  badType: "post.refusal.badType",
  badPreset: "post.refusal.badPreset",
  badDecimals: "post.refusal.badDecimals",
  outOfBounds: "post.refusal.outOfBounds",
  badMulti: "post.refusal.badMulti",
  dependentMissing: "post.refusal.dependentMissing",
  inactiveOption: "post.refusal.inactiveOption",
  otherNeedsText: "post.refusal.otherNeedsText",
  // Part D — phone-like runs in free text and in the location details.
  contactInText: "post.refusal.contactInText",
  contactInNote: "post.refusal.contactInNote",
  unknownOption: "post.refusal.unknownOption",
  unknownAttribute: "post.refusal.unknownAttribute",
  notPositive: "post.refusal.notPositive",
  // U6-C2a — the price step (4) and the place step (6): their own vocabulary.
  priceNotAllowed: "post.refusal.priceNotAllowed",
  posterExpiryTooSoon: "post.refusal.posterExpiryTooSoon",
  posterExpiryTooLate: "post.refusal.posterExpiryTooLate",
  // W6 — multipleMarkets retired 2026-09-29; every place is a city (INC-337).
  cityRequired: "post.refusal.cityRequired",
  providerUnavailable: "post.refusal.providerUnavailable",
  // U6-C2b — step 7's own vocabulary (`save_posting_identity`,
  // `listing_contact_refusals`): the identity door answers here.
  aliasReserved: "post.refusal.aliasReserved",
  aliasTaken: "post.refusal.aliasTaken",
  // Bundle 3 step 18 — one reason and one message per seller-name rule.
  aliasShape: "post.refusal.aliasShape",
  aliasEthio: "post.refusal.aliasEthio",
  aliasRole: "post.refusal.aliasRole",
  aliasClaim: "post.refusal.aliasClaim",
  aliasTooSoon: "post.refusal.aliasTooSoon",
  businessEthio: "post.refusal.businessEthio",
  businessReserved: "post.refusal.businessReserved",
  businessClaim: "post.refusal.businessClaim",
  badLength: "post.refusal.badLength",
  badHandle: "post.refusal.badHandle",
  showNeedsValue: "post.refusal.showNeedsValue",
  preferredNotShown: "post.refusal.preferredNotShown",
  unknownCountry: "post.refusal.unknownCountry",
  countryAlreadyConfirmed: "post.refusal.countryAlreadyConfirmed",
  // Walk fixes 4 and 5 — the Latin line is the refusal; a country change inside
  // the 30-day window carries the next allowed date as its detail.
  aliasLatinOnly: "post.who.aliasLatinOnly",
  countryTooSoon: "post.refusal.countryTooSoon",
  // U6-C1-R2 — the writing budget and the alias imitation check.
  assistBudgetSpent: "post.refusal.assistBudgetSpent",
  // D158 — the writing help switched off by staff or by its budget.
  featureOff: "post.refusal.featureOff",
  aliasImitatesBrand: "post.refusal.aliasImitatesBrand",
  // U6-C1-R3a-2 — D18 fact BOUNDS, mirrored client-side only: the chosen model
  // says the year cannot be below its floor. The door answers `outOfBounds`.
  belowModelYear: "post.refusal.belowModelYear",
  aboveModelYear: "post.refusal.aboveModelYear",
  optionNotAllowed: "post.refusal.optionNotAllowed",
  // INC-1280 (10a-2) — `set_listing_pin`'s codes (D21).
  badLatitude: "post.refusal.badPinPlace",
  badLongitude: "post.refusal.badPinPlace",
  badZoom: "post.refusal.badPinPlace",
  badPrecision: "post.pin.chooseShow",
  directionsTooLong: "post.refusal.directionsTooLong",
  streetTooLong: "post.refusal.streetTooLong",
  pinNotEditable: "post.refusal.pinNotEditable",
  // INC-1468 — the pin door refuses a typed place line on an ad that is not a draft. No screen sends one (the Edit's
  // lines ride its own Save), so it reads as the family's own "not saved".
  notEditable: "post.refusal.unknown",
  // INC-1280 — `publish_listing` (D22) and `submit_listing`.
  illegalTransition: "post.refusal.alreadySubmitted",
  notADraft: "post.refusal.alreadySubmitted",
  listingNotPlaced: "post.refusal.listingNotPlaced",
  listingNotFound: "post.refusal.listingNotFound",
  // INC-1280 — `set_listing_photos_soon` and `get_posting_schema`.
  photosSoonNotEditable: "post.refusal.photosSoonNotEditable",
  categoryNotFound: "post.refusal.categoryClosed",
  categoryInactive: "post.refusal.categoryClosed",
  // LWM — the draft check judges an ad by the countries of its own places.
  categoryNotInMarket: "post.refusal.notHere",
  questionNotInMarket: "post.refusal.notHere",
  optionNotInMarket: "post.refusal.notHere",
} as const satisfies Record<string, MessageKey>;

const PHOTO_REASONS = {
  certificationRequired: "legal.certify.photosWait",
  acceptanceRequired: "legal.certify.photosWait",
  nudity: "post.photo.refusal.nudity",
  violence: "post.photo.refusal.violence",
  weapon: "post.photo.refusal.weapon",
  drugs: "post.photo.refusal.drugs",
  hate_symbol: "post.photo.refusal.hate_symbol",
  personal_document: "post.photo.refusal.personal_document",
  contact_in_image: "post.photo.refusal.contact_in_image",
  stock_watermark: "post.photo.refusal.stock_watermark",
  not_a_photo: "post.photo.refusal.not_a_photo",
  providerUnavailable: "post.photo.refusal.providerUnavailable",
  unsupportedFormat: "post.photo.refusal.unsupportedFormat",
  corruptImage: "post.photo.refusal.corruptImage",
  tooLarge: "post.photo.refusal.tooLarge",
  stripFailed: "post.photo.refusal.stripFailed",
  tooManyPhotos: "post.photo.refusal.tooManyPhotos",
  rateLimited: "post.photo.refusal.rateLimited",
  notYourListing: "post.photo.refusal.notYourListing",
  listingNotOpenForPhotos: "post.photo.refusal.listingNotOpenForPhotos",
  // D154 B2 — the photo an edit replaces was removed meanwhile.
  photoGone: "post.photo.refusal.photoGone",
  // Bundle 16 turn S2 (D185) — many photos on drafts and no ad submitted in 7 days.
  publishFirst: "post.photo.refusal.publishFirst",
  // INC-1280 (D17) — the ad's level is not offered, so it has no photo cap.
  levelNotAvailable: "post.refusal.levelNotAvailable",
} as const satisfies Record<string, MessageKey>;

/**
 * Bundle 13 turn 12 (D155b / D159) — the background tool's own refusals; every
 * other reason (a closed ad, another seller's ad, a photo gone, the dial) reads
 * as the upload route's.
 */
const BACKGROUND_REASONS = {
  featureOff: "post.photos.background.off",
  providerUnavailable: "post.photos.background.failed",
  backgroundSpent: "post.photos.background.spent",
  notCover: "post.photos.background.notCover",
} as const satisfies Record<string, MessageKey>;

/**
 * DEC-339 — posting's words, as the families the one reader takes
 * (`src/lib/refusal.ts`): an unknown reason reads as the family's own generic.
 */
export const DRAFT_REFUSALS = {
  words: DRAFT_REASONS,
  // L22 — the dial's reset instant, said as when (`refusalText`).
  when: {
    rateLimited: "post.refusal.rateLimitedWhen",
    postingHeld: "post.refusal.postingHeldWhen",
  },
  generic: "post.refusal.unknown",
} as const satisfies DoorFamily<{
  doors:
    | "submit_listing"
    | "publish_listing"
    | "change_home_country"
    | "save_posting_identity"
    | "check_seller_alias"
    | "save_seller_place"
    | "clear_seller_place"
    | "set_listing_pin"
    | "set_listing_photos_soon"
    | "get_posting_schema"
    | "my_listing_private";
  generic: {
    tooManyTries: "met only in a market whose automatic switch is on; its words come with the Stage 2 screens (cursor stage 2 A4)";
    unknownDial: "met only in a market whose automatic switch is on; its words come with the Stage 2 screens (cursor stage 2 A4)";
  };
  also: {
    required: "returned";
    badShape: "returned";
    tooLong: "returned";
    mustBeEmpty: "returned";
    unknownKey: "returned";
    unknownCurrency: "returned";
    unknownPlace: "returned";
    periodLocked: "returned";
    periodFollowsBasis: "returned";
    modeFollowsBasis: "returned";
    commissionNotOffered: "returned";
    priceBasisAmbiguous: "returned";
    commissionRange: "returned";
    commissionRequired: "returned";
    doorError: "route";
    residencyUnknown: "returned";
    noFreeSlot: "returned";
    coverageExceedsPlan: "returned";
    messagesRequired: "returned";
    badType: "returned";
    badPreset: "returned";
    badDecimals: "returned";
    outOfBounds: "returned";
    badMulti: "returned";
    dependentMissing: "returned";
    inactiveOption: "returned";
    otherNeedsText: "returned";
    contactInText: "returned";
    unknownOption: "returned";
    unknownAttribute: "returned";
    notPositive: "returned";
    priceNotAllowed: "returned";
    posterExpiryTooSoon: "returned";
    posterExpiryTooLate: "returned";
    cityRequired: "returned";
    providerUnavailable: "route";
    aliasReserved: "returned";
    aliasTaken: "returned";
    aliasShape: "returned";
    aliasEthio: "returned";
    aliasRole: "returned";
    aliasClaim: "returned";
    aliasTooSoon: "returned";
    businessEthio: "returned";
    businessReserved: "returned";
    businessClaim: "returned";
    badLength: "returned";
    badHandle: "returned";
    showNeedsValue: "returned";
    preferredNotShown: "returned";
    unknownCountry: "returned";
    countryAlreadyConfirmed: "returned";
    aliasLatinOnly: "formGate";
    countryTooSoon: "returned";
    assistBudgetSpent: "route";
    featureOff: "route";
    aliasImitatesBrand: "route";
    belowModelYear: "formGate";
    aboveModelYear: "formGate";
    optionNotAllowed: "returned";
    questionNotInMarket: "returned";
    optionNotInMarket: "returned";
  };
}>;

export const PHOTO_REFUSALS = {
  words: PHOTO_REASONS,
  when: { rateLimited: "post.photo.refusal.rateLimitedWhen" },
  generic: "post.photo.refusal.unknown",
} as const satisfies DoorFamily<{
  doors:
    | "remove_listing_photo"
    | "move_listing_photo"
    | "set_cover_photo"
    | "my_listing_certification";
  also: {
    certificationRequired: "route";
    acceptanceRequired: "route";
    nudity: "route";
    violence: "route";
    weapon: "route";
    drugs: "route";
    hate_symbol: "route";
    personal_document: "route";
    contact_in_image: "route";
    stock_watermark: "route";
    not_a_photo: "route";
    providerUnavailable: "route";
    unsupportedFormat: "route";
    corruptImage: "route";
    tooLarge: "route";
    stripFailed: "route";
    tooManyPhotos: "route";
    listingNotOpenForPhotos: "route";
    publishFirst: "route";
    levelNotAvailable: "route";
  };
  generic: {
    badValue: "met only when the ad's photos changed while the step was open: the step sends a place inside its own list";
  };
}>;

const BACKGROUND_REFUSALS = {
  words: { ...PHOTO_REASONS, ...BACKGROUND_REASONS },
  generic: "post.photo.refusal.unknown",
} as const satisfies DoorFamily<{
  doors: never;
  also: {
    certificationRequired: "route";
    acceptanceRequired: "route";
    nudity: "route";
    violence: "route";
    weapon: "route";
    drugs: "route";
    hate_symbol: "route";
    personal_document: "route";
    contact_in_image: "route";
    stock_watermark: "route";
    not_a_photo: "route";
    providerUnavailable: "route";
    unsupportedFormat: "route";
    corruptImage: "route";
    tooLarge: "route";
    stripFailed: "route";
    tooManyPhotos: "route";
    notYourListing: "route";
    listingNotOpenForPhotos: "route";
    photoGone: "route";
    publishFirst: "route";
    levelNotAvailable: "route";
    featureOff: "route";
    backgroundSpent: "route";
    notCover: "route";
  };
}>;

/** A background-route refusal, in the seller's language. */
export function backgroundRefusalKey(reason: string): MessageKey {
  return readRefusal(reason, BACKGROUND_REFUSALS).key;
}

/** A draft-route refusal, in the seller's language. */
export function draftRefusalKey(reason: string): MessageKey {
  return readRefusal(reason, DRAFT_REFUSALS).key;
}

/**
 * F1-5a — A REFUSAL THAT IS THE DIAL'S: a door's error (the shell's `rateLimited`, or the
 * message of a call that never became an envelope), read in the draft family's words by the
 * one reader. The wizard's own reads (the schema door) ask it, never the message's text.
 */
export function isRateRefusal(refusal: unknown): boolean {
  return readRefusal(refusal, DRAFT_REFUSALS).key === DRAFT_REASONS["rateLimited"];
}

/**
 * The dial's sentence in a family's words: its when words for an instant still to come, in the
 * reader's language; else its plain words.
 */
export function rateLine(
  family: RefusalFamily,
  until: string | undefined,
  t: (key: MessageKey) => string,
  language: string,
): string {
  const read = readRefusal(until === undefined ? "rateLimited" : `rateLimited:${until}`, family);
  return refusalText(read, t, undefined, language);
}

/** A draft-route refusal's words: the dial's with its when, every other as `draftRefusalKey`. */
export function draftRefusalText(
  refusal: Refusal | string,
  t: (key: MessageKey) => string,
  language: string,
): string {
  const reason = typeof refusal === "string" ? refusal : refusal.reason;
  const key = draftRefusalKey(reason);
  if (key === DRAFT_REASONS["postingHeld"])
    return refusalText(readRefusal(refusal, DRAFT_REFUSALS), t, undefined, language);
  return key === DRAFT_REASONS["rateLimited"]
    ? rateLine(DRAFT_REFUSALS, rateUntilOf(refusal), t, language)
    : t(key);
}

/** The draft dial's sentence for an answer that kept only its instant (the pin's lines). */
export function draftRateText(
  until: string | undefined,
  t: (key: MessageKey) => string,
  language: string,
): string {
  return rateLine(DRAFT_REFUSALS, until, t, language);
}

/** The photo dial's sentence: its when words for an instant still to come, else its plain words. */
export function photoRateText(
  until: string | undefined,
  t: (key: MessageKey) => string,
  language: string,
): string {
  return rateLine(PHOTO_REFUSALS, until, t, language);
}

/** An upload-route refusal, in the seller's language. */
export function photoRefusalKey(reason: string): MessageKey {
  return readRefusal(reason, PHOTO_REFUSALS).key;
}

/**
 * INC-301 — THE ONE FIELD-AWARE PAIR: an empty commission (`price_bp` ·
 * `required`) reads "Enter your commission percentage", not the generic line.
 * Every other field keeps the generic `required`.
 */
export function fieldAwareRefusal(refusal: Refusal | null): Refusal | null {
  if (refusal !== null && refusal.field === "price_bp" && base(refusal.reason) === "required") {
    return { ...refusal, reason: "commissionRequired" };
  }
  return refusal;
}

/** The first refusal naming a field, so a message can sit under its control. */
export function refusalFor(refusals: Refusal[], field: string): Refusal | null {
  return refusals.find((entry) => entry.field === field) ?? null;
}

export { fill } from "@/lib/refusal";
