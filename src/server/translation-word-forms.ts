/**
 * Lane CTA — THE WORD-FORM RULE of the term check. The site's code check asks for an agreed word letter
 * for letter (`termMissing`, src/server/translation-checks.ts). In the Ethiopic syllabary a grammatical
 * ending changes the word's LAST letter to another vowel order of the same consonant: one row of eight
 * code points. So the pipeline first asks here which agreed words already stand in the translation in a
 * form their script writes, and hands the letter check only the others.
 *
 * The rule is a script's, never a language's: a word of any other script is left to the letter check.
 * It lives apart from the checks module because that module's text is one of the screening rules' own
 * (scripts/conformance/screening-rules.test.ts): a change there starts every language's proof again, and
 * no ad is judged by a term list. Pure: no client, no gateway, no environment.
 */

/**
 * The syllables of the Ethiopic block written in rows of eight from a multiple of eight, one consonant
 * a row. The range ends before U+1358: the three syllables there are three consonants in one row, so
 * they are read letter for letter.
 */
const ETHIOPIC_FIRST = 0x1200;
const ETHIOPIC_LAST = 0x1357;
/** The longest ending a word may carry before the next word, and the widest gap between two words. */
const ENDING_MAX = 6;
const GAP_MAX = 8;
const LETTER_RE = /^\p{L}$/u;
const SPACE_RE = /^\s$/;

function isSyllable(letter: string): boolean {
  const code = letter.codePointAt(0) ?? 0;
  return code >= ETHIOPIC_FIRST && code <= ETHIOPIC_LAST;
}

function sameLetter(a: string | undefined, b: string): boolean {
  return a !== undefined && (a === b || a.toLowerCase() === b.toLowerCase());
}

/** Whether two letters are one consonant in any vowel order: the same row of eight. */
function sameRow(a: string | undefined, b: string): boolean {
  if (a === undefined || !isSyllable(b)) return false;
  return Math.floor((a.codePointAt(0) ?? 0) / 8) === Math.floor((b.codePointAt(0) ?? 0) / 8);
}

/** How many characters from `at` on are of one kind. */
function runLength(text: readonly string[], at: number, kind: RegExp): number {
  let end = at;
  while (end < text.length && kind.test(text[end] ?? "")) end += 1;
  return end - at;
}

/**
 * Whether the entry's words stand from `start` on, each in a form its script writes. The letters are
 * compared one by one and no pattern is built from an entry (INC-1623). One pass: a letter is never a
 * space, so an ending and a gap each have one length.
 */
function standsAt(text: readonly string[], start: number, words: readonly string[][]): boolean {
  let at = start;
  for (const [index, letters] of words.entries()) {
    const last = letters.length - 1;
    for (const [place, letter] of letters.entries()) {
      const found = text[at];
      if (!sameLetter(found, letter) && !(place === last && sameRow(found, letter))) return false;
      at += 1;
    }
    if (index === words.length - 1) return true;
    if (isSyllable(letters[last] ?? "")) {
      const ending = runLength(text, at, LETTER_RE);
      if (ending > ENDING_MAX) return false;
      at += ending;
    }
    const gap = runLength(text, at, SPACE_RE);
    if (gap < 1 || gap > GAP_MAX) return false;
    at += gap;
  }
  return false;
}

/** Whether an entry stands in a text in a written form; never for an entry with no word that ends in a syllable. */
function standsInAForm(text: readonly string[], entry: string): boolean {
  const words = entry
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "")
    .map((word) => Array.from(word));
  if (!words.some((letters) => isSyllable(letters.at(-1) ?? ""))) return false;
  return text.some((_, start) => standsAt(text, start, words));
}

/** The terms the letter check must still judge: those whose agreed word stands in no written form. */
export function termsLeftToJudge<Term extends { target: string }>(
  translation: string,
  terms: readonly Term[],
): Term[] {
  const text = Array.from(translation);
  return terms.filter((term) => !standsInAForm(text, term.target));
}
