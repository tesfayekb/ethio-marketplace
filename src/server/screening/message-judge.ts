import {
  boxText,
  EVIDENCE_MAX,
  judgeAnswerOk,
  type JudgeAnswer,
  type JudgeFieldsMaterial,
} from "./judge-answer";
import { INSTRUCTION_FIRST, INSTRUCTION_SECOND } from "./judge-instructions";

/**
 * Cursor stage 3 b2 (contract 3, ruling 1 point 6) — WHAT THE JUDGES OF A MESSAGE ARE TOLD. A message is
 * judged by the same two passes as an ad, over the same fields (the claim hands a message the ad's eight
 * keys: the message's words under `description`, its ad's title as context under `title`, and nothing
 * else), so the one worker reads both kinds alike. What differs is the instruction: a SERVER CONSTANT,
 * never a user-facing string and never a person's words, written once here. It says that the text is a
 * private message between two people about an ad, that only the message's words are judged and the ad's
 * title is context, and that the rules about how an ad is filled in do not apply to it.
 *
 * The rules about how an ad is filled in are the policy codes whose box is the price, the place, the
 * category, the answers or the photos. The repository seeds none of them (the five seeded codes are the
 * severe ones, and the code's own `contact_in_text` reads text); the rest are staff rows of each database,
 * which no file here can list. So the rule is held by shape, twice: the instruction forbids such a code,
 * and the check below (`messageAnswerOk`, the tasks' `validate`) refuses an answer whose code names any
 * box but the message's own — an answer that fails is the gateway's `unusableAnswer`, a failed try and
 * never a verdict.
 *
 * Neither instruction is a rules module: a message's verdict is recorded with its own task's version
 * (`screening_message_first:1`, the record's `model_version`), and no ad's verdict is re-judged by it.
 */
export const MESSAGE_FRAME = [
  "What you are given is not a classified ad. It is one private message that one person on the site wrote to another person about an ad, and the lines that follow, which speak of an ad, are to be read about this message.",
  "The field Description is the message itself. The field Title is the title of the ad that the message is about, given as context only. There is no photo, and the ad's category, answers, price and city are not given.",
  "Judge only the words of the message, in Description. A rule about how an ad is filled in, such as a rule about a missing price, category, photo or place, does not apply to a message: never report it. Name Description as the field of every code you report, and never report a code on the strength of Title.",
  "Give fit.category the word unsure, and give no fit.photos.",
].join(" ");

export const INSTRUCTION_MESSAGE_FIRST = `${MESSAGE_FRAME} ${INSTRUCTION_FIRST}`;
export const INSTRUCTION_MESSAGE_SECOND = `${MESSAGE_FRAME} ${INSTRUCTION_SECOND}`;

/** The one box a code of a message may name: the message's own words. */
export const MESSAGE_BOX = "description";

/**
 * The tasks' `validate`: the ad's own check (every code on the list, every piece of evidence in its box,
 * no photos word) and, beside it, that every code names the message's own words and no other box.
 */
export function messageAnswerOk(answer: JudgeAnswer, material: JudgeFieldsMaterial): boolean {
  return (
    answer.codes.every((entry) => entry.box === MESSAGE_BOX) && judgeAnswerOk(answer, material)
  );
}

/**
 * THE STAND-IN of the message tasks (only under `standInMode("E2E_FAKE_SCREENING")`, in the E2E build): the
 * ad's stand-in with its marker read in the MESSAGE (`description`) and not in the ad's title. The marker
 * `e2e-judge-code-<code>` in a message's text reports that code in the box `description` with the marker as
 * its evidence and risk 1; a message with no marker has no code and risk 0. The language is `en`, the
 * category fit `unsure` (a message has no category) and no photos word, as the instruction says.
 */
const MARKER = /e2e-judge-code-([a-z][a-z0-9_]{1,40})/;

export function messageStandIn(material: JudgeFieldsMaterial): JudgeAnswer {
  const found = MARKER.exec(boxText(material, MESSAGE_BOX));
  const code = found?.[1];
  const marker = found?.[0];
  const codes =
    code === undefined || marker === undefined
      ? []
      : [{ code, box: MESSAGE_BOX, evidence: marker.slice(0, EVIDENCE_MAX) }];
  return {
    codes,
    risk: codes.length > 0 ? 1 : 0,
    language: "en",
    fit: { category: "unsure" },
  };
}
