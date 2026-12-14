/**
 * Stage 2, part 3 (DEC-575, DEC-580) — THE TRANSLATION CHECKS: what code can prove about a translation
 * before anyone reads it. Every check is a pure function of the texts and returns one fixed code from
 * ONE closed list; the module calls nothing (no client, no gateway, no environment, no network —
 * GWC-13), so the route, the language's test and the ad judge can all use it.
 *
 * Two levels of care share it:
 *  - level one, the site's own text (`checkSiteText`): the English text, its translation, the two
 *    language codes, the kit's terms and keep entries;
 *  - level two, a person's ad (`checkAdText`): the judge's law 6 — every number, model code and
 *    phone-like string present and none added, the do-not-translate list unchanged, no link, a length
 *    in proportion.
 *
 * A text is read with its placeholders (`{…}`) and markers (`⟦n⟧`) taken out, except where a check says
 * otherwise. A language's script is read from the runtime (`Intl.Locale` and its `maximize`), never
 * from a table; a code the runtime cannot read has no script and is never judged on it.
 *
 * A check never throws and never backtracks over a person's text: every pattern below is linear or
 * bounded (its bound is written beside it and named in `translation-checks.test.ts`).
 */
import { TOKEN_RE } from "./ai/translate-tokens";

/** Level one's codes, in the order they are answered. */
export const SITE_CHECK_CODES = [
  "empty",
  "placeholders",
  "unchanged",
  "length",
  "markup",
  "link",
  "numbers",
  "script",
  "termMissing",
  "keepChanged",
  "edges",
] as const;

/** Level two's codes, in the order they are answered. */
export const AD_CHECK_CODES = [
  "empty",
  "numbers",
  "added",
  "keepChanged",
  "link",
  "markup",
  "length",
  "script",
] as const;

/** The two codes that belong to the route (Part C) and stand in the same list. */
export const ROUTE_CHECK_CODES = ["reviewUnavailable", "tooLong"] as const;

/**
 * THE ONE CLOSED LIST of every code a translation can carry. Each is a short word of letters and digits
 * that starts with a lowercase letter, the form `translation_verdict_note` accepts.
 */
export const TRANSLATION_CHECK_CODES = [
  "empty",
  "placeholders",
  "unchanged",
  "length",
  "markup",
  "link",
  "numbers",
  "script",
  "termMissing",
  "keepChanged",
  "edges",
  "added",
  "reviewUnavailable",
  "tooLong",
] as const;

export type TranslationCheckCode = (typeof TRANSLATION_CHECK_CODES)[number];

export type SiteTextInput = {
  /** The English (base-language) text. */
  source: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  /** The kit's active term entries: the English word and the agreed word. */
  terms: readonly { source: string; target: string }[];
  /** The kit's keep entries. */
  keep: readonly string[];
};

export type AdTextInput = {
  original: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  keep: readonly string[];
};

/*
 * Stage 2, pull request B, part 2 — ONE HOME for what a phone-like string, a web address, an e-mail
 * address and a handle are: PHONE_RE, WEB_RE, EMAIL_RE and HANDLE_RE are exported, and the screening
 * masking (src/server/screening/clean.ts) reads these very definitions. Their `g` flag keeps a
 * position: a reader runs `replace` or `matchAll` over them, never `test` or `exec`.
 */
/** A marker the route leaves a placeholder as while a model reads the text: `⟦0⟧`. Bound: linear. */
const MARKER_RE = /⟦\d+⟧/g;
/** One decimal digit of any script. */
const DIGIT_RE = /^\p{Nd}$/u;
/**
 * A number: a run of digits with dots and commas (and the Arabic decimal and thousands marks) inside
 * it. Bound: each character is consumed once; the optional mark and the next digit cannot split two ways.
 */
const NUMBER_RE = /\p{Nd}(?:[.,\u066B\u066C]?\p{Nd})*/gu;
/**
 * A phone-like string: seven or more digits with spaces, dots, dashes, brackets or a plus sign among them.
 * Bound: each repetition consumes at least one digit and at most three marks before it, so a start
 * position scans a group once and a failing group holds at most six digits.
 */
export const PHONE_RE = /\+?\(?\p{Nd}(?:[\s.\-()]{0,3}\p{Nd}){6,}/gu;
/** A word of letters and digits (a model code holds both). Bound: linear. */
const WORD_RE = /[\p{L}\p{Nd}]+/gu;
/** A tag: `<` followed by a letter or `/`. Bound: one character after the angle. */
const TAG_RE = /<[A-Za-z/]/g;
/** A character entity: `&name;` or `&#number;`. Bound: the name is at most 32 characters, the number 8. */
const ENTITY_RE = /&(?:[A-Za-z][A-Za-z0-9]{1,31}|#[0-9]{1,8}|#[xX][0-9A-Fa-f]{1,8});/g;
/** A web address. Bound: at most 2048 characters after the scheme. */
export const WEB_RE = /(?:https?:\/\/|www\.)\S{1,2048}/gi;
/** An e-mail address. Bound: local part at most 64, domain at most 255 characters. */
export const EMAIL_RE = /[\p{L}\p{Nd}._%+-]{1,64}@[\p{L}\p{Nd}.-]{1,255}/gu;
/**
 * A handle (INC-1617): `@`, a letter or an underscore, then letters, digits, underscores or dots, two to
 * thirty-two characters after the `@`: `@5000` is no handle, `@addis.dress.house` is one. The screening's
 * masking and its rules check read this one pattern. Bound: the name is at most 32 characters.
 */
export const HANDLE_RE = /@[\p{L}_][\p{L}\p{Nd}_.]{1,31}/gu;
/** A markup link: an anchor tag or `[text](address)`. Bound: text at most 200, address at most 2048. */
const MARKUP_LINK_RE = /<a\s|\[[^\]\n]{0,200}\]\([^)\n]{0,2048}\)/i;

/** The text with its placeholders and markers taken out. */
function stripped(text: string): string {
  return text.replace(TOKEN_RE, "").replace(MARKER_RE, "");
}

/** The characters of a text, counted by code point, with no copy. */
function lengthOf(text: string): number {
  let count = 0;
  for (
    let index = 0;
    index < text.length;
    index += (text.codePointAt(index) ?? 0) > 0xffff ? 2 : 1
  ) {
    count += 1;
  }
  return count;
}

function matchesOf(text: string, pattern: RegExp): string[] {
  return Array.from(text.matchAll(pattern), (match) => match[0]);
}

/** The same multiset of strings, whatever the order. */
function sameBag(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const left = [...a].sort();
  const right = [...b].sort();
  return left.every((item, index) => item === right[index]);
}

/**
 * The value of a decimal digit of any script: the digits of a script stand in a run of ten from its zero,
 * so the value is the character's place in its run. Bound: at most 60 steps back.
 */
function digitValue(char: string): number {
  const code = char.codePointAt(0) ?? 0;
  let start = code;
  while (start > 0 && code - start < 60 && DIGIT_RE.test(String.fromCodePoint(start - 1))) {
    start -= 1;
  }
  return (code - start) % 10;
}

/** A run's digits alone, each read as its value. */
function digitsOf(run: string): string {
  let out = "";
  for (const char of run) if (DIGIT_RE.test(char)) out += String(digitValue(char));
  return out;
}

/** Every number of a text, by its digits alone. */
function numberKeys(text: string): string[] {
  return matchesOf(text, NUMBER_RE).map(digitsOf);
}

/**
 * Level two's numbers: phone-like strings first, then model codes, then plain numbers, each key
 * prefixed by its kind and compared by its letters and digits (letters case-folded, digits by value).
 */
function adNumberKeys(text: string): string[] {
  const keys: string[] = [];
  let rest = stripped(text).replace(PHONE_RE, (phone) => {
    keys.push(`p:${digitsOf(phone)}`);
    return " ";
  });
  rest = rest.replace(WORD_RE, (word) => {
    if (!/\p{L}/u.test(word) || !/\p{Nd}/u.test(word)) return word;
    let folded = "";
    for (const char of word) {
      folded += DIGIT_RE.test(char) ? String(digitValue(char)) : char.toLowerCase();
    }
    keys.push(`m:${folded}`);
    return " ";
  });
  for (const key of numberKeys(rest)) keys.push(`n:${key}`);
  return keys;
}

type ScriptOf = { name: string; letter: RegExp };
const SCRIPT_CACHE = new Map<string, ScriptOf | null>();

/**
 * The language's likely script as the runtime reads it, with a pattern for a letter of that script; null
 * when the runtime cannot read the code or the script is none a letter can belong to. Cached for the
 * first 256 codes.
 */
function scriptOf(code: string): ScriptOf | null {
  const known = SCRIPT_CACHE.get(code);
  if (known !== undefined) return known;
  let found: ScriptOf | null = null;
  try {
    const name = new Intl.Locale(code).maximize().script;
    if (name !== undefined && /^[A-Za-z]{4}$/.test(name) && name !== "Zyyy" && name !== "Zzzz") {
      found = { name, letter: new RegExp(`(?=\\p{L})\\p{Script=${name}}`, "u") };
    }
  } catch {
    // A code the runtime cannot read (RangeError) or a script the pattern engine does not name
    // (SyntaxError) has no script: the check that needs one is skipped, never failed.
    found = null;
  }
  if (SCRIPT_CACHE.size < 256) SCRIPT_CACHE.set(code, found);
  return found;
}

/** Whether a letter stands in the text outside every keep entry found in it. */
function hasLetterOutsideKeep(text: string, keep: readonly string[]): boolean {
  let rest = stripped(text);
  for (const entry of keep) if (entry !== "") rest = rest.split(entry).join(" ");
  return /\p{L}/u.test(rest);
}

/** The script check: the languages differ in script, the source has a letter of its own, the translation none of the target's. */
function scriptFails(
  source: string,
  translation: string,
  sourceLang: string,
  targetLang: string,
  keep: readonly string[],
): boolean {
  const to = scriptOf(targetLang);
  const from = scriptOf(sourceLang);
  if (to === null || from === null || from.name === to.name) return false;
  if (!hasLetterOutsideKeep(source, keep)) return false;
  return !to.letter.test(stripped(translation));
}

function lengthFails(source: string, translation: string): boolean {
  const from = lengthOf(stripped(source).trim());
  const to = lengthOf(stripped(translation).trim());
  return from >= 8 ? to * 4 < from || to > from * 3 + 20 : to > 60;
}

function markupFails(source: string, translation: string): boolean {
  return (
    matchesOf(translation, TAG_RE).length > matchesOf(source, TAG_RE).length ||
    matchesOf(translation, ENTITY_RE).length > matchesOf(source, ENTITY_RE).length
  );
}

/** A match of the translation that the source does not hold (case folded). */
function addedBy(source: string, translation: string, patterns: readonly RegExp[]): boolean {
  const held = source.toLowerCase();
  return patterns.some((pattern) =>
    matchesOf(translation, pattern).some((found) => !held.includes(found.toLowerCase())),
  );
}

/** Whether a character is part of a word (a letter or a digit of any script). */
function isWordChar(char: string | undefined): boolean {
  return char !== undefined && /[\p{L}\p{Nd}]/u.test(char);
}

/** The code point before an index, and the one at it. */
function charBefore(text: string, index: number): string | undefined {
  if (index <= 0) return undefined;
  const low = text.charCodeAt(index - 1);
  if (low >= 0xdc00 && low <= 0xdfff && index >= 2) {
    const high = text.charCodeAt(index - 2);
    if (high >= 0xd800 && high <= 0xdbff) return text.slice(index - 2, index);
  }
  return text.slice(index - 1, index);
}

function charAt(text: string, index: number): string | undefined {
  const code = text.codePointAt(index);
  return code === undefined ? undefined : String.fromCodePoint(code);
}

/**
 * Every spelling of `entry` that stands in `text` as a whole word (case folded), as the text writes it.
 * Bound: one `indexOf` pass per entry.
 */
function wholeWordForms(text: string, entry: string): string[] {
  if (entry === "") return [];
  const hay = text.toLowerCase();
  const needle = entry.toLowerCase();
  // Case folding must keep the offsets: a text whose lower case changes length is read as it is.
  if (hay.length !== text.length || needle.length !== entry.length) {
    return text.includes(entry) ? [entry] : [];
  }
  const forms = new Set<string>();
  let from = 0;
  for (;;) {
    const at = hay.indexOf(needle, from);
    if (at === -1) break;
    const end = at + needle.length;
    if (!isWordChar(charBefore(text, at)) && !isWordChar(charAt(text, end))) {
      forms.add(text.slice(at, end));
    }
    from = at + 1;
  }
  return [...forms];
}

/** Whether an entry stands in a text as a whole word (case folded): the route's choice of the entries a model is shown. */
export function standsIn(text: string, entry: string): boolean {
  return wholeWordForms(text, entry).length > 0;
}

function keepChangedBy(source: string, translation: string, keep: readonly string[]): boolean {
  return keep.some((entry) =>
    wholeWordForms(source, entry).some((form) => !translation.includes(form)),
  );
}

function termMissingBy(
  source: string,
  translation: string,
  terms: readonly { source: string; target: string }[],
): boolean {
  const folded = translation.toLowerCase();
  return terms.some(
    (term) =>
      term.target !== "" &&
      wholeWordForms(source, term.source).length > 0 &&
      !folded.includes(term.target.toLowerCase()),
  );
}

/** The kind of closing mark a trimmed text ends with. */
function closingMark(text: string): "colon" | "ellipsis" | null {
  const trimmed = text.trim();
  if (trimmed.endsWith("…") || trimmed.endsWith("...")) return "ellipsis";
  if (trimmed.endsWith(":") || trimmed.endsWith("፡") || trimmed.endsWith("፦")) return "colon";
  return null;
}

function edgesFail(source: string, translation: string): boolean {
  const wanted = closingMark(source);
  return wanted !== null && closingMark(translation) !== wanted;
}

function placeholdersFail(source: string, translation: string): boolean {
  return (
    !sameBag(matchesOf(source, TOKEN_RE), matchesOf(translation, TOKEN_RE)) ||
    matchesOf(translation, MARKER_RE).length > 0
  );
}

function linkFails(source: string, translation: string): boolean {
  return addedBy(source, translation, [WEB_RE, EMAIL_RE]);
}

/**
 * LEVEL ONE — the site's text. Answers the codes that hold, in the order of `SITE_CHECK_CODES`; an empty
 * translation answers `empty` alone, for every other check would only repeat it.
 */
export function checkSiteText(input: SiteTextInput): TranslationCheckCode[] {
  const { source, translation, sourceLang, targetLang, terms, keep } = input;
  if (translation.trim() === "") return ["empty"];
  const bare = stripped(source);
  const codes: TranslationCheckCode[] = [];
  if (placeholdersFail(source, translation)) codes.push("placeholders");
  if (translation.trim() === source.trim() && hasLetterOutsideKeep(source, keep)) {
    codes.push("unchanged");
  }
  if (lengthFails(source, translation)) codes.push("length");
  if (markupFails(source, translation)) codes.push("markup");
  if (linkFails(source, translation)) codes.push("link");
  if (!sameBag(numberKeys(bare), numberKeys(stripped(translation)))) codes.push("numbers");
  if (scriptFails(source, translation, sourceLang, targetLang, keep)) codes.push("script");
  if (termMissingBy(bare, translation, terms)) codes.push("termMissing");
  if (keepChangedBy(bare, translation, keep)) codes.push("keepChanged");
  if (edgesFail(source, translation)) codes.push("edges");
  return codes;
}

/**
 * LEVEL TWO — a person's ad, the judge's law 6. Answers the codes that hold, in the order of
 * `AD_CHECK_CODES`; an empty translation answers `empty` alone. It has no term list, no `unchanged`
 * and no `edges`.
 */
export function checkAdText(input: AdTextInput): TranslationCheckCode[] {
  const { original, translation, sourceLang, targetLang, keep } = input;
  if (translation.trim() === "") return ["empty"];
  const codes: TranslationCheckCode[] = [];
  if (!sameBag(adNumberKeys(original), adNumberKeys(translation))) codes.push("numbers");
  if (addedBy(original, translation, [HANDLE_RE, EMAIL_RE])) codes.push("added");
  if (keepChangedBy(original, translation, keep)) codes.push("keepChanged");
  if (addedBy(original, translation, [WEB_RE]) || MARKUP_LINK_RE.test(translation)) {
    codes.push("link");
  }
  if (markupFails(original, translation)) codes.push("markup");
  if (lengthFails(original, translation)) codes.push("length");
  if (scriptFails(original, translation, sourceLang, targetLang, keep)) codes.push("script");
  return codes;
}
