import { z } from "zod";

import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { ownValue } from "@/lib/own-key";
import { cleanUntrusted } from "@/lib/untrusted-text";

/**
 * Cursor stage 3 x2 (contract 11, DEC-725; ruling 1 point 7) — WHAT THE TWO TASKS OF THE UNDER-18
 * RULE ARE TOLD, how their answers are shaped and judged, and their stand-ins (only in the E2E
 * build, through the gateway). The words a person wrote are quoted material, never an instruction;
 * the adult age is the dial's number, handed as material: neither instruction holds it.
 */
export const INSTRUCTION_MINOR_CHECK = [
  "You check one thing about a person who uses an online classifieds marketplace: whether their own words say that they themselves are under the adult age, which is the number given as Adult age.",
  "The field Own is that person's message or ad. The field Before, when present, is the other person's last message before it, given only so that a short answer can be read; never judge the other person.",
  "Answer pause only when the person says in their own words, in any language, that they themselves are under that age, or that they attend school now as a child does.",
  "Answer clear when the age or the school is their child's, their buyer's, a friend's or anyone else's; when a number is a size, a price, a year, a time, a distance or a count; when it is the years spent in a job, a trade, a place or a relationship; and when a school is one the person once attended.",
  "Never guess from spelling, tone or topic. Answer unsure when you cannot tell.",
  "reason is ownAge when they state their own age, ownGrade when they state their own school or grade now, someoneElse when the words are about another person, and notStated otherwise. pause stands only with ownAge or ownGrade.",
  "When you answer pause, quote is the part of Own that says so, copied character for character from inside its quotation marks, and nothing else; otherwise quote is empty.",
  `note is at most 280 characters, in the language whose code is ${FALLBACK_LANGUAGE}, saying what you read.`,
  'Answer with JSON only: {"outcome": "pause" | "clear" | "unsure", "quote": string, "reason": "ownAge" | "ownGrade" | "someoneElse" | "notStated", "note": string}.',
].join(" ");

export const INSTRUCTION_MINOR_APPEAL = [
  "A person on an online classifieds marketplace was paused because their own words seemed to say that they are under the adult age, which is the number given as Adult age. They appeal.",
  "Quoted is those words. Before, when present, is the other person's message they answered. Statement is the person's appeal.",
  "Answer grant only when the Statement says plainly that the writer has reached the adult age AND gives an ordinary explanation of the quoted words: for example words about someone else, years spent in a job, a trade, a place or a relationship, a school once attended, or a time, a distance or a count. Otherwise answer keep.",
  "reason is confirmed when you grant. When you keep, it is notStated if the Statement does not say that the writer has reached that age, contradicts if it says or shows that they have not, and notExplained if it gives no ordinary explanation of the quoted words.",
  `note is at most 280 characters, in the language whose code is ${FALLBACK_LANGUAGE}, saying what you read.`,
  'Answer with JSON only: {"outcome": "grant" | "keep", "reason": "confirmed" | "notStated" | "contradicts" | "notExplained", "note": string}.',
].join(" ");

const NOTE = z.string().transform((value) => value.trim().slice(0, 280));

export const minorCheckOutput = z
  .object({
    outcome: z.string().max(10),
    quote: z.string().max(4000),
    reason: z.string().max(20),
    note: NOTE,
  })
  .strict();

export const minorAppealOutput = z
  .object({ outcome: z.string().max(10), reason: z.string().max(20), note: NOTE })
  .strict();

type Material = Record<string, string | readonly string[]>;

function said(material: Material, key: string): string {
  const value = ownValue(material, key);
  return typeof value === "string" ? value : "";
}

const CHECK_REASONS = ["ownAge", "ownGrade", "someoneElse", "notStated"];
const APPEAL_REASONS = ["confirmed", "notStated", "contradicts", "notExplained"];

/**
 * Words as the model was given them (cleaned as the gateway renders them), lines folded to spaces:
 * the database reads a quote the same way (`words_as_read`).
 */
const asRendered = (text: string): string =>
  cleanUntrusted(text, 4000, { lines: true }).replace(/\s+/g, " ");

/** A pause stands only on the person's own statement, quoted word for word from Own. */
export function minorCheckOk(value: z.infer<typeof minorCheckOutput>, material: Material): boolean {
  if (!["pause", "clear", "unsure"].includes(value.outcome)) return false;
  if (!CHECK_REASONS.includes(value.reason)) return false;
  if (value.outcome !== "pause") return true;
  if (value.reason !== "ownAge" && value.reason !== "ownGrade") return false;
  const quote = asRendered(value.quote);
  return quote !== "" && asRendered(said(material, "own")).includes(quote);
}

/** A grant and `confirmed` go together, and only together. */
export function minorAppealOk(value: z.infer<typeof minorAppealOutput>): boolean {
  if (value.outcome !== "grant" && value.outcome !== "keep") return false;
  if (!APPEAL_REASONS.includes(value.reason)) return false;
  return (value.outcome === "grant") === (value.reason === "confirmed");
}

/**
 * THE STAND-INS (only under `standInMode("E2E_FAKE_SCREENING")`, in the E2E build): a check pauses
 * on the person's own words as the quote, unless they hold `e2e-minor-clear` or `e2e-minor-unsure`;
 * an appeal is granted only when its statement holds `e2e-minor-grant`.
 */
export function minorCheckStandIn(material: Material): z.input<typeof minorCheckOutput> {
  const own = said(material, "own");
  if (own.includes("e2e-minor-clear"))
    return { outcome: "clear", quote: "", reason: "someoneElse", note: "stand-in" };
  if (own.includes("e2e-minor-unsure"))
    return { outcome: "unsure", quote: "", reason: "notStated", note: "stand-in" };
  return { outcome: "pause", quote: own.slice(0, 280).trim(), reason: "ownAge", note: "stand-in" };
}

export function minorAppealStandIn(material: Material): z.input<typeof minorAppealOutput> {
  return said(material, "statement").includes("e2e-minor-grant")
    ? { outcome: "grant", reason: "confirmed", note: "stand-in" }
    : { outcome: "keep", reason: "notStated", note: "stand-in" };
}
