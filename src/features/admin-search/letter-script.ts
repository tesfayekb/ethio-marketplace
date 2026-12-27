/**
 * L5B2 (Stage 5) — the script a letter belongs to, read from Unicode itself, so nobody types it and
 * no language is assumed. The names are the ones a rule's row holds (letters a to z, 3 to 20 long).
 */
const SCRIPTS: readonly (readonly [string, RegExp])[] = [
  ["latin", /^\p{Script=Latin}$/u],
  ["ethiopic", /^\p{Script=Ethiopic}$/u],
  ["arabic", /^\p{Script=Arabic}$/u],
  ["cyrillic", /^\p{Script=Cyrillic}$/u],
  ["greek", /^\p{Script=Greek}$/u],
  ["hebrew", /^\p{Script=Hebrew}$/u],
  ["armenian", /^\p{Script=Armenian}$/u],
  ["georgian", /^\p{Script=Georgian}$/u],
  ["devanagari", /^\p{Script=Devanagari}$/u],
  ["bengali", /^\p{Script=Bengali}$/u],
  ["gurmukhi", /^\p{Script=Gurmukhi}$/u],
  ["gujarati", /^\p{Script=Gujarati}$/u],
  ["tamil", /^\p{Script=Tamil}$/u],
  ["telugu", /^\p{Script=Telugu}$/u],
  ["kannada", /^\p{Script=Kannada}$/u],
  ["malayalam", /^\p{Script=Malayalam}$/u],
  ["sinhala", /^\p{Script=Sinhala}$/u],
  ["thai", /^\p{Script=Thai}$/u],
  ["lao", /^\p{Script=Lao}$/u],
  ["khmer", /^\p{Script=Khmer}$/u],
  ["myanmar", /^\p{Script=Myanmar}$/u],
  ["hangul", /^\p{Script=Hangul}$/u],
  ["hiragana", /^\p{Script=Hiragana}$/u],
  ["katakana", /^\p{Script=Katakana}$/u],
  ["han", /^\p{Script=Han}$/u],
  ["tifinagh", /^\p{Script=Tifinagh}$/u],
  ["nko", /^\p{Script=Nko}$/u],
  ["vai", /^\p{Script=Vai}$/u],
  ["adlam", /^\p{Script=Adlam}$/u],
];

/** The letter as the door keeps it: no space around it, the Unicode NFKC form, lower case. */
export function cleanLetter(typed: string): string {
  return typed.trim().normalize("NFKC").toLowerCase();
}

/** One letter of any script, as the door asks (`^[[:alpha:]]$`). */
export function isOneLetter(letter: string): boolean {
  return /^\p{L}$/u.test(letter);
}

export function scriptOf(letter: string): string {
  return SCRIPTS.find(([, letters]) => letters.test(letter))?.[0] ?? "other";
}
