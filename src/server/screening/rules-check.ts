import type { JudgePart } from "./claim-shape";
import { MARKS, cleanForJudge, holdsEmail, holdsHandle, holdsLink } from "./clean";
import { ANSWER_MAX, DESCRIPTION_MAX, TITLE_MAX } from "./judge-fields";

/**
 * Cursor stage 2, pull request B, part 2 (Part D) — THE RULES CHECK: what code can decide with no
 * model is decided once, before any judge is asked.
 *
 * It answers `{codes, forced_second}` and nothing else.
 *
 *  - `contact_in_text`, with the box it was found in and the MARK as its evidence (never the detail
 *    itself, so no verdict stores a seller's contact): an e-mail address, a web link (a scheme,
 *    `www.`, or an address at `t.me/` or `wa.me/`) or a handle (INC-1617: every handle the masking
 *    hides) in the title, the description or a written answer — and only when the claim's list for
 *    the job holds that code (a retired code is a rule switched off).
 *  - `forced_second` is true when any photo of the material carries a check label of the upload check,
 *    or when the title, the description or a written answer holds a word of the claim's word list for
 *    the job as a whole word (no letter, mark or digit just before or after it), compared in the cleaned,
 *    lower-cased form of the text. A word forces the second judge to read the ad; it adds no code and
 *    refuses nothing by itself, and it is never written into any answer, evidence or log.
 *
 * It repeats no rule a posting door already enforces before the ad reaches the pipeline (a phone-like
 * run, an empty or over-long text, the posting limit). A contact detail spelled out in words is the
 * judges' to report: `contact_in_text` is on their list. The street and directions lines are not
 * read here: the doors' rule covers them.
 *
 * Pure, never throws, linear in the texts and the list: the texts are cleaned first (cut to the fields' limits), and each
 * pattern is bounded (clean.ts, the translation checks). This file is one of the RULES MODULES
 * (scripts/conformance/screening-rules.test.ts).
 */

export const CONTACT_CODE = "contact_in_text";

export type RulesCode = {
  code: typeof CONTACT_CODE;
  box: "title" | "description" | "answers";
  evidence: typeof MARKS.email | typeof MARKS.link | typeof MARKS.handle;
};

export type RulesAnswer = { codes: RulesCode[]; forced_second: boolean };

/** The texts a contact rule reads, by box, each cleaned as a judge would be given it (not yet masked). */
function boxes(
  judge: JudgePart,
): readonly (readonly ["title" | "description" | "answers", string])[] {
  return [
    ["title", cleanForJudge(judge.title, TITLE_MAX)],
    ["description", cleanForJudge(judge.description, DESCRIPTION_MAX, { lines: true })],
    ["answers", judge.answers.map(([, value]) => cleanForJudge(value, ANSWER_MAX)).join("\n")],
  ];
}

/** A letter, a mark or a decimal digit: what makes a longer word around a listed one. */
const WORD_CHAR_RE = /^[\p{L}\p{M}\p{Nd}]$/u;

function isWordChar(char: string | undefined): boolean {
  return char !== undefined && WORD_CHAR_RE.test(char);
}

/** Whether a cleaned, lower-cased text holds `word` with no word character just before or after it. */
function holdsWord(text: string, word: string): boolean {
  if (word === "") return false;
  let from = 0;
  for (;;) {
    const at = text.indexOf(word, from);
    if (at === -1) return false;
    // two code units back reach the whole code point before the match, a surrogate pair included
    const before = Array.from(text.slice(Math.max(0, at - 2), at)).pop();
    const after = text.codePointAt(at + word.length);
    if (!isWordChar(before) && (after === undefined || !isWordChar(String.fromCodePoint(after)))) {
      return true;
    }
    from = at + 1;
  }
}

/**
 * The rules check for one ad. `listed` is the claim's list of codes for the job (the codes that have a
 * meaning and are active for the ad's market); `words` is the claim's word list for the job's rules
 * version (the active words of its market and of every market), each as `screening_word_ok` accepts it; a word is
 * cleaned here as the texts are, both sides compared in one form.
 */
export function rulesCheck(
  judge: JudgePart,
  listed: readonly string[],
  words: readonly string[],
): RulesAnswer {
  const codes: RulesCode[] = [];
  const texts = boxes(judge);
  if (listed.includes(CONTACT_CODE)) {
    for (const [box, text] of texts) {
      if (holdsEmail(text)) codes.push({ code: CONTACT_CODE, box, evidence: MARKS.email });
      if (holdsLink(text)) codes.push({ code: CONTACT_CODE, box, evidence: MARKS.link });
      if (holdsHandle(text)) codes.push({ code: CONTACT_CODE, box, evidence: MARKS.handle });
    }
  }
  const lowered = texts.map(([, text]) => text.toLowerCase());
  // INC-1536: each listed word goes through the same cleaning as the texts, so a word the cleaning would rewrite (a run
  // of spaces, spaced or dotted single letters, a look-alike letter in a Latin word) is compared in the form it takes.
  const forms = words.map((word) => cleanForJudge(word, DESCRIPTION_MAX).toLowerCase());
  const wordForced = forms.some((word) => lowered.some((text) => holdsWord(text, word)));
  return {
    codes,
    forced_second:
      wordForced || judge.photos.some((photo) => photo.check !== null && photo.check !== ""),
  };
}
