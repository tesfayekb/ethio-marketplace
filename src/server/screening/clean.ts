import { cleanUntrusted } from "@/lib/untrusted-text";
import { EMAIL_RE, HANDLE_RE, PHONE_RE, WEB_RE } from "@/server/translation-checks";

/**
 * Cursor stage 2, pull request B, part 2 (Part D) — WHAT A MODEL MAY READ OF A PERSON'S TEXT.
 *
 * Two pure steps, in this order, before any judge reads a word of a seller's:
 *
 *  1  THE CLEANING (`cleanForJudge`), after `cleanUntrusted`: Unicode NFKC (a full-width `＠` or digit
 *     reads as its plain form); a run of four or more single letters, each separated from the next by
 *     one space, dot, hyphen, underscore or asterisk, is joined; in a word whose other letters are
 *     Latin, a Cyrillic or Greek letter that looks like a Latin one is replaced by it, from the one
 *     closed table below.
 *  2  THE MASKING (`maskContacts`, DEC-443): each web link, e-mail address, phone-like string and
 *     handle becomes its mark, `[link]`, `[email]`, `[phone]` or `[handle]`.
 *
 * `forJudge` is both: the one way a seller's text becomes judge material. The four patterns are the
 * translation checks' own (src/server/translation-checks.ts: one home for what each one is); the
 * messenger address with no scheme (`t.me/…`, `wa.me/…`) is the one pattern added here.
 *
 * No function here throws, and every pattern over a person's text is linear or bounded; the bound is
 * written beside it and named in SJC-9. This file is one of the RULES MODULES: a change to its text
 * with the rules constant unchanged fails the rules record (scripts/conformance/screening-rules.test.ts).
 */

/** The four marks. They hold no digit, no `@` and no scheme, so no later step reads them as a contact. */
export const MARKS = {
  phone: "[phone]",
  email: "[email]",
  link: "[link]",
  handle: "[handle]",
} as const;

/**
 * A messenger address with no scheme: `t.me/…` or `wa.me/…`, not inside a longer word or domain.
 * Bound: the address is at most 2048 characters after the slash; the look-behind is one character.
 */
export const MESSENGER_RE = /(?<![\p{L}\p{Nd}.])(?:t|wa)\.me\/\S{1,2048}/giu;

/**
 * Four or more single letters, each joined to the next by one separator, standing alone as a word.
 * Bound: a run is at most 41 letters (the repetition's ceiling is 40), each repetition consumes two
 * characters, and a failing run gives back at most 40 steps, so a start position scans a constant
 * amount; a longer run is joined in pieces of 41.
 */
const SPREAD_RE = /(?<![\p{L}\p{Nd}])\p{L}(?:[ .\-_*]\p{L}){3,40}(?![\p{L}\p{Nd}])/gu;
const SEPARATOR_RE = /[ .\-_*]/g;

/** A word of letters and digits. Bound: linear, one pass. */
const WORD_RE = /[\p{L}\p{Nd}]+/gu;
const LATIN_RE = /^\p{Script=Latin}$/u;
const LETTER_RE = /^\p{L}$/u;

/**
 * THE ONE CLOSED TABLE: a Cyrillic or Greek letter that looks like a Latin one, and the Latin letter
 * it stands for. A letter outside the table is never replaced.
 */
export const LOOKALIKES: ReadonlyMap<string, string> = new Map([
  // Cyrillic, lower case
  ["а", "a"],
  ["в", "b"],
  ["е", "e"],
  ["к", "k"],
  ["м", "m"],
  ["н", "h"],
  ["о", "o"],
  ["р", "p"],
  ["с", "c"],
  ["т", "t"],
  ["у", "y"],
  ["х", "x"],
  ["і", "i"],
  ["ј", "j"],
  ["ѕ", "s"],
  ["ԁ", "d"],
  ["ԛ", "q"],
  ["ԝ", "w"],
  ["һ", "h"],
  // Cyrillic, upper case
  ["А", "A"],
  ["В", "B"],
  ["Е", "E"],
  ["К", "K"],
  ["М", "M"],
  ["Н", "H"],
  ["О", "O"],
  ["Р", "P"],
  ["С", "C"],
  ["Т", "T"],
  ["У", "Y"],
  ["Х", "X"],
  ["І", "I"],
  ["Ј", "J"],
  ["Ѕ", "S"],
  // Greek, lower case
  ["ο", "o"],
  ["ν", "v"],
  ["ι", "i"],
  ["α", "a"],
  ["ρ", "p"],
  ["τ", "t"],
  ["υ", "u"],
  ["κ", "k"],
  ["χ", "x"],
  // Greek, upper case
  ["Α", "A"],
  ["Β", "B"],
  ["Ε", "E"],
  ["Ζ", "Z"],
  ["Η", "H"],
  ["Ι", "I"],
  ["Κ", "K"],
  ["Μ", "M"],
  ["Ν", "N"],
  ["Ο", "O"],
  ["Ρ", "P"],
  ["Τ", "T"],
  ["Υ", "Y"],
  ["Χ", "X"],
]);

/** A word with its lookalike letters replaced, only when every other letter of it is Latin. */
function foldWord(word: string): string {
  let latin = 0;
  for (const char of word) {
    if (!LETTER_RE.test(char)) continue;
    if (LATIN_RE.test(char)) latin += 1;
    else if (!LOOKALIKES.has(char)) return word;
  }
  if (latin === 0) return word;
  let out = "";
  for (const char of word) out += LOOKALIKES.get(char) ?? char;
  return out;
}

/** Runs of single letters joined; lookalike letters inside a Latin word replaced. Pure, linear. */
function joined(text: string): string {
  return text.replace(SPREAD_RE, (run) => run.replace(SEPARATOR_RE, "")).replace(WORD_RE, foldWord);
}

/**
 * A person's text as a judge may be given it before masking: `cleanUntrusted` first (invisible
 * characters, folded white space, cut to `max`), then NFKC, then the joining and the lookalikes.
 */
export function cleanForJudge(value: unknown, max: number, options?: { lines?: boolean }): string {
  return joined(cleanUntrusted(value, max, options).normalize("NFKC"));
}

/**
 * The text with its links, e-mail addresses and phone-like strings replaced by their marks: what the
 * masking holds before it reads a handle, so an at sign inside a link or an address is no handle.
 */
function withoutOtherContacts(text: string): string {
  return text
    .replace(WEB_RE, MARKS.link)
    .replace(MESSENGER_RE, MARKS.link)
    .replace(EMAIL_RE, MARKS.email)
    .replace(PHONE_RE, MARKS.phone);
}

/** Each link, e-mail address, phone-like string and handle replaced by its mark. */
export function maskContacts(text: string): string {
  return withoutOtherContacts(text).replace(HANDLE_RE, MARKS.handle);
}

/** The one way a seller's text becomes judge material: cleaned, then masked. */
export function forJudge(value: unknown, max: number, options?: { lines?: boolean }): string {
  return maskContacts(cleanForJudge(value, max, options));
}

/** Whether a cleaned text holds an e-mail address. A `match` over a global pattern keeps no position. */
export function holdsEmail(text: string): boolean {
  return text.match(EMAIL_RE) !== null;
}

/** Whether a cleaned text holds a web link: a scheme, `www.`, or an address at `t.me/` or `wa.me/`. */
export function holdsLink(text: string): boolean {
  return text.match(WEB_RE) !== null || text.match(MESSENGER_RE) !== null;
}

/**
 * Whether a cleaned text holds a handle the masking hides (INC-1617): read as the masking reads it,
 * after the links, the e-mail addresses and the phone-like strings are marked, so an at sign inside
 * a link or an address is no handle.
 */
export function holdsHandle(text: string): boolean {
  return withoutOtherContacts(text).match(HANDLE_RE) !== null;
}
