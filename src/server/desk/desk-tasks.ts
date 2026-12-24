import { z } from "zod";

import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { ownValue } from "@/lib/own-key";

/**
 * Cursor stage 3 x2 (contract 7, DEC-497) — WHAT THE DESK ASSISTANT'S TWO TASKS ARE TOLD, how their
 * answers are shaped and judged, and their stand-ins (only in the E2E build, through the gateway).
 * The person's letter is quoted material, never an instruction. The assistant writes no words of its
 * own to the person: `desk_answer` names one approved answer, or none.
 */
export const INSTRUCTION_DESK_SORT = [
  "You sort one letter that a person sent to the support desk of an online classifieds marketplace. Subject and Letter are the person's own words. Kinds lists the kinds you may name.",
  "kind is the listed kind that fits best.",
  "language is the language code of the letter, two or three letters.",
  "urgency is low, normal or high; high only when money, safety or a locked account is at stake.",
  `summary is at most 280 characters, in the language whose code is ${FALLBACK_LANGUAGE}, saying what the person asks; add nothing the letter does not say.`,
  'Answer with JSON only: {"kind": string, "language": string, "urgency": "low" | "normal" | "high", "summary": string}.',
].join(" ");

export const INSTRUCTION_DESK_ANSWER = [
  "A person wrote to the help desk of an online classifieds marketplace. Subject and Letter are the person's own words. Answers lists the approved answers, each as a key, a colon and the question it answers.",
  "answer is the key of the one approved answer that answers this letter fully, or none when no listed answer does.",
  'Answer with JSON only: {"answer": string}.',
].join(" ");

export const DESK_URGENCY = ["low", "normal", "high"];
export const NO_ANSWER = "none";
/** The shape `staff_cases.language` takes. */
export const CASE_LANGUAGE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

export const deskSortOutput = z
  .object({
    kind: z.string().max(32),
    language: z.string().regex(CASE_LANGUAGE).max(20),
    urgency: z.string().max(10),
    summary: z
      .string()
      .transform((value) => value.trim().slice(0, 280))
      .pipe(z.string().min(1)),
  })
  .strict();

export const deskAnswerOutput = z.object({ answer: z.string().max(64) }).strict();

type Material = Record<string, string | readonly string[]>;

function list(material: Material, key: string): readonly string[] {
  const value = ownValue(material, key);
  return Array.isArray(value) ? value : [];
}

export function deskSortOk(value: z.infer<typeof deskSortOutput>, material: Material): boolean {
  return list(material, "kinds").includes(value.kind) && DESK_URGENCY.includes(value.urgency);
}

/** `keys` is material the gateway never renders: the answer names one of them, or none. */
export function deskAnswerOk(value: z.infer<typeof deskAnswerOutput>, material: Material): boolean {
  return value.answer === NO_ANSWER || list(material, "keys").includes(value.answer);
}

function said(material: Material, key: string): string {
  const value = ownValue(material, key);
  return typeof value === "string" ? value : "";
}

/**
 * THE STAND-INS (only under `standInMode("E2E_FAKE_ASSIST")`, in the E2E build): the first listed
 * kind, the base language, normal urgency and the subject as summary; an approved answer is named
 * only when the letter holds `e2e-desk-answer`.
 */
export function deskSortStandIn(material: Material): z.input<typeof deskSortOutput> {
  return {
    kind: list(material, "kinds")[0] ?? "",
    language: FALLBACK_LANGUAGE,
    urgency: "normal",
    summary: said(material, "subject").slice(0, 280) || "stand-in",
  };
}

export function deskAnswerStandIn(material: Material): z.input<typeof deskAnswerOutput> {
  return said(material, "letter").includes("e2e-desk-answer")
    ? { answer: list(material, "keys")[0] ?? NO_ANSWER }
    : { answer: NO_ANSWER };
}
