/**
 * Cursor stage 3 x2 (contract 11, DEC-725, DEC-726; ruling 1 point 5) — THE WORD CHECK, one pure
 * function. It reads no table and names no phrase and no language: the phrases are the rows it is
 * handed (`age_words_next`, for the text's language and the case's country), and the adult age is
 * the number it is handed.
 *
 *   (a) the text and each form are folded alike before they are compared: NFKC, lower case, the
 *       typographic apostrophes read as the plain one, each run of spaces one space;
 *   (b) a form that ENDS in {n} matches only where the sentence ends after the number: the end of
 *       the text, a line break, or, after any spaces, a sentence mark of any script, a closing
 *       bracket or quote, or an emoji. A separator between two digits belongs to the number; a dash
 *       and a percent sign are no sentence end. A form with words after {n} needs no such rule;
 *   (c) an `age` form counts only when its number is under the adult age.
 *
 * A number never touches another digit, and a form's Latin edge never touches a Latin letter; a
 * letter of another script may stand against the number (a prefix joined to it).
 */
export type AgePhrase = { kind: "age" | "school"; form: string };

const NUMBER = "{n}";
const LATIN = /\p{Script=Latin}/u;
/** What may follow a number that ends a sentence, after any spaces. U+1361 is a word space, no mark. */
const SENTENCE_END = new RegExp(
  "(?=$|[\\r\\n]| ?(?:(?!\\u1361)\\p{Terminal_Punctuation}|\\u2026|\\p{Pe}|\\p{Pf}|[\"'](?!\\p{L})|\\p{Extended_Pictographic}|\\p{Regional_Indicator}))",
  "u",
);
/** A separator that joins the number to more digits: 5.5, 1,000, 15:30, 3/4. */
const NOT_JOINED_AFTER = new RegExp("(?![.,:/'\\u066B\\u066C]\\p{Nd})", "u");
/** Before a number that opens a form: no digit, and no digit joined by a separator or a dash. */
const NOT_JOINED_BEFORE = new RegExp(
  "(?<!\\p{Nd})(?<!\\p{Nd}[.,:/'\\u066B\\u066C])(?<!\\p{Nd} ?\\p{Pd} ?)",
  "u",
);

export function foldWords(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u2018\u2019\u201B\u02BC\u2032]/g, "'")
    .replace(/[^\S\r\n]+/g, " ");
}

function escaped(part: string): string {
  return part.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}

/** A form's Latin edge: no Latin letter or digit before it, no Latin letter after it. */
const LATIN_BEFORE = new RegExp("(?<![\\p{Script=Latin}\\p{Nd}])", "u");
const LATIN_AFTER = new RegExp("(?!\\p{Script=Latin})", "u");
/** The number of a form: one to three digits that touch no other digit; its one group. */
const NUMBER_GROUP = new RegExp("(?<![0-9])([0-9]{1,3})(?![0-9])", "u");
/** Nothing: a part a form does not have. */
const NOTHING = new RegExp("", "u");

/**
 * One form as a pattern over folded text; the number, when the form has one, is its one group. Every
 * part that enters the pattern is another pattern's source or the form's own text escaped whole.
 */
function patternOf(form: string): RegExp | null {
  const folded = foldWords(form).trim();
  if (folded === "") return null;
  const at = folded.indexOf(NUMBER);
  const first = folded[0] ?? "";
  const last = folded[folded.length - 1] ?? "";
  const open = at === 0 ? NOT_JOINED_BEFORE : LATIN.test(first) ? LATIN_BEFORE : NOTHING;
  const ends = at !== -1 && at + NUMBER.length === folded.length;
  const joined = ends ? NOT_JOINED_AFTER : NOTHING;
  const close = ends ? SENTENCE_END : LATIN.test(last) ? LATIN_AFTER : NOTHING;
  const before = at === -1 ? folded : folded.slice(0, at);
  const after = at === -1 ? "" : folded.slice(at + NUMBER.length);
  const number = at === -1 ? NOTHING : NUMBER_GROUP;
  return new RegExp(
    `${open.source}${escaped(before)}${number.source}${escaped(after)}${joined.source}${close.source}`,
    "gu",
  );
}

/** Whether the words hold one of the phrases, said of an age under `minAge` or of being at school. */
export function statesOwnAge(
  words: string,
  phrases: readonly AgePhrase[],
  minAge: number,
): boolean {
  const text = foldWords(words);
  return phrases.some((phrase) => {
    const pattern = patternOf(phrase.form);
    if (pattern === null) return false;
    for (const match of text.matchAll(pattern)) {
      if (phrase.kind === "school") return true;
      const age = match[1];
      if (age !== undefined && Number(age) < minAge) return true;
    }
    return false;
  });
}
