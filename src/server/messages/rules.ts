/**
 * Stage 3 b1 (DEC-681, contract 7) — THE RULES of a message: the fixed checks a text passes before
 * the store (`message_store`) is asked to keep it. One module for every text a person sends in a
 * conversation; the send route (send.ts) is its only caller.
 *
 * `checkMessage(text)` trims the text and normalises its line ends, then refuses, in this order:
 *
 * - `badValue` — empty, longer than the working limit, or carrying a character a message never
 *   holds (a control character other than a line break or a tab, a lone surrogate, U+FFFE/U+FFFF);
 * - `linkNotAllowed` — a link to anywhere but an ethio.com page (links.ts);
 * - `cardNumber` — 13 to 19 digits, with spaces or dashes between groups, that pass the Luhn check;
 * - `bankAccount` — an IBAN, by its country's length and its check digits;
 * - `secretCode` — a word of the closed list below within three words of a run of 4 to 8 digits or
 *   of a token of six or more letters and digits mixed (a password or a sign-in code offered).
 *
 * A phone number is not refused (DEC-681 refuses links, not contact details); while a strike lasts it
 * is hidden instead (`hideContact`, below). The rules read a text; they judge nothing about its
 * sender. Pure: no I/O, no clock, no environment.
 */
import { ownValue } from "@/lib/own-key";
import { MARKS } from "@/server/screening/clean";
import { EMAIL_RE, PHONE_RE } from "@/server/translation-checks";

import { findLinks, foreignLinks } from "./links";

/**
 * The working length, in characters, of a message. The database holds the value as
 * `message_body_limit()` (the one the store enforces); this is its twin for the check that runs
 * before the store, and `scripts/conformance/messages-store.test.ts` (CF-MSG-4) fails when the two
 * differ.
 */
export const MESSAGE_BODY_LIMIT = 1000;

export type MessageRuleCode =
  | "badValue"
  | "linkNotAllowed"
  | "cardNumber"
  | "bankAccount"
  | "secretCode";

export type MessageCheck = { ok: true; text: string } | { ok: false; code: MessageRuleCode };

/**
 * THE SECRET-CODE WORDS (ruling 1, item 3; premise (8)): a constant, never a user-facing string.
 * English words match case-insensitively and whole; Amharic words match as written. A phrase is a
 * run of whole words, so `one-time code` matches `one time code` and `One-Time Code` alike.
 */
export const SECRET_WORDS_EN: readonly string[] = [
  "password",
  "passcode",
  "pin",
  "otp",
  "code",
  "verification code",
  "one-time code",
  "login code",
];

export const SECRET_WORDS_AM: readonly string[] = ["የይለፍ ቃል", "ኮድ", "የማረጋገጫ ኮድ", "ፒን", "ኦቲፒ"];

/** How many words may stand between a secret-code word and the digits or token it is read with. */
const SECRET_REACH = 3;

/**
 * Each IBAN country's total length (the registry's table). Reviewed (K4): these are the
 * registry's own country codes, a standard's data, not a market's; the table is read only through
 * `ownValue`, the code coming from a person's text. Exported for its census alone
 * (scripts/conformance/iban-registry.test.ts holds a pinned copy of the registry and fails when
 * this table differs from it by a country or a length, INC-1671).
 */
export const IBAN_LENGTHS: Readonly<Record<string, number>> = {
  AD: 24,
  AE: 23,
  AL: 28,
  AT: 20,
  AZ: 28,
  BA: 20,
  BE: 16,
  BG: 22,
  BH: 22,
  BI: 27,
  BR: 29,
  BY: 28,
  CH: 21,
  CR: 22,
  CY: 28,
  CZ: 24,
  DE: 22,
  DJ: 27,
  DK: 18,
  DO: 28,
  EE: 20,
  EG: 29,
  ES: 24,
  FI: 18,
  FK: 18,
  FO: 18,
  FR: 27,
  GB: 22,
  GE: 22,
  GI: 23,
  GL: 18,
  GR: 27,
  GT: 28,
  HN: 28,
  HR: 21,
  HU: 28,
  IE: 22,
  IL: 23,
  IQ: 23,
  IS: 26,
  IT: 27,
  JO: 30,
  KW: 30,
  KZ: 20,
  LB: 28,
  LC: 32,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  LY: 25,
  MC: 27,
  MD: 24,
  ME: 22,
  MK: 19,
  MN: 20,
  MR: 27,
  MT: 31,
  MU: 30,
  NI: 28,
  NL: 18,
  NO: 15,
  OM: 23,
  PK: 24,
  PL: 28,
  PS: 29,
  PT: 25,
  QA: 29,
  RO: 24,
  RS: 22,
  RU: 33,
  SA: 24,
  SC: 31,
  SD: 18,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
  SO: 23,
  ST: 25,
  SV: 28,
  TL: 23,
  TN: 24,
  TR: 26,
  UA: 29,
  VA: 22,
  VG: 24,
  XK: 20,
  YE: 30,
};

/** Digits in groups, a space or a dash between groups: the run a card number is read from. */
const DIGIT_CHAIN = /\d+(?:[ -]+\d+)*/gu;

/**
 * An IBAN's shape: two letters, two digits, then 11 to 30 letters and digits with a space or a
 * dash allowed before any of them, not glued to a word on either side.
 */
const IBAN_SHAPE = /(?<![A-Za-z0-9])[A-Za-z]{2}\d{2}(?:[ -]?[A-Za-z0-9]){11,30}(?![A-Za-z0-9])/gu;

/** A word: a run of letters, marks and digits (a hyphen or an apostrophe splits it). */
const WORD = /[\p{L}\p{M}\p{N}]+/gu;

const DIGITS_RUN = /^\p{Nd}{4,8}$/u;
const MIXED_TOKEN = /^[\p{L}\p{M}\p{Nd}]{6,}$/u;
const HAS_LETTER = /\p{L}/u;
const HAS_DIGIT = /\p{Nd}/u;

/** A character a message never holds: a control character (a line break and a tab excepted). */
function isForbiddenCode(code: number): boolean {
  if (code < 0x20) return code !== 0x0a && code !== 0x09;
  if (code >= 0x7f && code <= 0x9f) return true;
  if (code >= 0xd800 && code <= 0xdfff) return true; // a lone surrogate (a pair iterates whole)
  return code === 0xfffe || code === 0xffff;
}

function hasForbiddenCharacter(text: string): boolean {
  for (const char of text) {
    const code = char.codePointAt(0);
    if (code === undefined || isForbiddenCode(code)) return true;
  }
  return false;
}

function passesLuhn(digits: string): boolean {
  let sum = 0;
  let doubled = false;
  for (let at = digits.length - 1; at >= 0; at -= 1) {
    let digit = digits.charCodeAt(at) - 48;
    if (doubled) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubled = !doubled;
  }
  return sum % 10 === 0;
}

/** Whether `text` holds 13 to 19 digits, in whole groups, that pass the Luhn check. */
function hasCardNumber(text: string): boolean {
  for (const chain of text.matchAll(DIGIT_CHAIN)) {
    const groups = chain[0].split(/[ -]+/u);
    for (let first = 0; first < groups.length; first += 1) {
      let digits = "";
      for (let last = first; last < groups.length; last += 1) {
        digits += groups[last] ?? "";
        if (digits.length > 19) break;
        if (digits.length >= 13 && passesLuhn(digits)) return true;
      }
    }
  }
  return false;
}

/** The IBAN check: the first four characters moved to the end, letters as 10 to 35, mod 97 is 1. */
function ibanChecksumHolds(iban: string): boolean {
  const moved = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const char of moved) {
    const code = char.charCodeAt(0);
    if (code >= 48 && code <= 57) {
      remainder = (remainder * 10 + (code - 48)) % 97;
    } else {
      remainder = (remainder * 100 + (code - 55)) % 97;
    }
  }
  return remainder === 1;
}

/** Whether `text` holds an IBAN: a known country, its length, and the check digits. */
function hasBankAccount(text: string): boolean {
  for (const shape of text.matchAll(IBAN_SHAPE)) {
    const compact = shape[0].replace(/[ -]/gu, "").toUpperCase();
    const length = ownValue(IBAN_LENGTHS, compact.slice(0, 2));
    if (length === undefined || compact.length < length) continue;
    if (ibanChecksumHolds(compact.slice(0, length))) return true;
  }
  return false;
}

function wordsOf(text: string): string[] {
  return text.toLowerCase().match(WORD) ?? [];
}

const SECRET_PHRASES: readonly (readonly string[])[] = [...SECRET_WORDS_EN, ...SECRET_WORDS_AM].map(
  wordsOf,
);

/** Whether `word` is a run of 4 to 8 digits, or a token of 6+ letters and digits mixed. */
function isSecretShape(word: string): boolean {
  if (DIGITS_RUN.test(word)) return true;
  return MIXED_TOKEN.test(word) && HAS_LETTER.test(word) && HAS_DIGIT.test(word);
}

/** Whether a word of the closed list stands within three words of a secret-shaped word. */
function hasSecretCode(text: string): boolean {
  const words = wordsOf(text);
  for (let at = 0; at < words.length; at += 1) {
    for (const phrase of SECRET_PHRASES) {
      const end = at + phrase.length - 1;
      if (phrase.length === 0 || end >= words.length) continue;
      if (!phrase.every((word, offset) => words[at + offset] === word)) continue;
      const from = Math.max(0, at - SECRET_REACH);
      const to = Math.min(words.length - 1, end + SECRET_REACH);
      for (let near = from; near <= to; near += 1) {
        if (near >= at && near <= end) continue;
        const word = words[near];
        if (word !== undefined && isSecretShape(word)) return true;
      }
    }
  }
  return false;
}

/**
 * The text as the store will keep it, or the first rule it breaks. The text returned is trimmed
 * with its line ends normalised to `\n`; the route stores that text and nothing else.
 */
export function checkMessage(text: string): MessageCheck {
  const kept = text.replace(/\r\n?/gu, "\n").trim();
  if (kept === "" || hasForbiddenCharacter(kept) || [...kept].length > MESSAGE_BODY_LIMIT) {
    return { ok: false, code: "badValue" };
  }
  if (foreignLinks(kept).length > 0) return { ok: false, code: "linkNotAllowed" };
  const scanned = kept.normalize("NFKC");
  if (hasCardNumber(scanned)) return { ok: false, code: "cardNumber" };
  if (hasBankAccount(scanned)) return { ok: false, code: "bankAccount" };
  if (hasSecretCode(scanned)) return { ok: false, code: "secretCode" };
  return { ok: true, text: kept };
}

/**
 * An e-mail address or a phone number, as the screening's masking reads them (`EMAIL_RE`, `PHONE_RE`:
 * the translation checks' own patterns, one home for what each one is). One alternation, the address
 * first, so the digits inside an address go with it. Bounds: those two patterns'.
 */
const CONTACT = new RegExp(`${EMAIL_RE.source}|${PHONE_RE.source}`, "gu");

/**
 * The text cut at its links, in order: each part is a link or not. A link a message may hold is a page
 * of this site (`checkMessage` refuses any other), and its address carries digits (an ad's public id
 * is ten) that are no phone number. Spans found twice, or inside one another, are joined. The links
 * are read as `findLinks` gives them; one only a disguise lets it find (`ethio[.]com`) is not found
 * here verbatim, and its digits are hidden as any others (the safe side).
 */
function splitAtLinks(text: string): Array<{ text: string; link: boolean }> {
  const spans: Array<[number, number]> = [];
  for (const link of findLinks(text)) {
    if (link === "") continue;
    for (let from = text.indexOf(link); from !== -1; from = text.indexOf(link, from + link.length))
      spans.push([from, from + link.length]);
  }
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const parts: Array<{ text: string; link: boolean }> = [];
  let at = 0;
  for (const [from, to] of spans) {
    if (to <= at) continue;
    const start = Math.max(from, at);
    if (start > at) parts.push({ text: text.slice(at, start), link: false });
    parts.push({ text: text.slice(start, to), link: true });
    at = to;
  }
  if (at < text.length) parts.push({ text: text.slice(at), link: false });
  return parts;
}

/**
 * Whether a text carries a phone number or an e-mail address outside its links, read after Unicode NFKC
 * so a full-width digit or at sign is read as its plain form. A `match` over a global pattern keeps no
 * position between calls.
 */
export function holdsContact(text: string): boolean {
  return splitAtLinks(text.normalize("NFKC")).some(
    (part) => !part.link && part.text.match(CONTACT) !== null,
  );
}

/**
 * THE HIDING OF A CONTACT DETAIL (cursor-stage3-x1, contract 2, DEC-663): while a strike lasts, a phone
 * number or an e-mail address in a message is replaced by the screening's own fixed mark (`MARKS`,
 * `[phone]` and `[email]`: no digit, no at sign, so no later step reads a mark as a contact) and the
 * screen words the mark. A link to a page of this site is kept whole. A text that holds neither is
 * returned as it came, never re-folded; a text that holds one is returned in its NFKC form with each
 * replaced. The mark is a fixed point: hiding hidden text changes nothing, and `checkMessage` accepts
 * it. Whether a strike lasts is not this module's to say (contact-hold.ts reads it); the rules read a
 * text and judge nothing about its sender.
 */
export function hideContact(text: string): string {
  if (!holdsContact(text)) return text;
  return splitAtLinks(text.normalize("NFKC"))
    .map((part) =>
      part.link
        ? part.text
        : part.text.replace(CONTACT, (found) => (found.includes("@") ? MARKS.email : MARKS.phone)),
    )
    .join("");
}
