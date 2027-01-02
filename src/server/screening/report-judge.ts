import type { AiField } from "@/server/ai/tasks";

import { JUDGE_FIELDS } from "./judge-fields";
import { INSTRUCTION_SECOND } from "./judge-instructions";
import type { JudgeMaterial } from "./judge-material";

/**
 * cursor-s2f1 (contract 4, DEC-1002) — THE SECOND JUDGE READS A REPORTED AD. The claim answers the
 * reasons of the reports in review as codes (`reports`), never a reporter's words; this file holds
 * that closed list, the task's instruction and fields, and the material a call is given. It is no
 * rules module: the two judges' own tasks and the rules version do not move with it.
 */

/** The reasons a judge reads: `listing_report_judged_reason`'s own list. */
export const REPORT_REASONS = [
  "scam",
  "spam",
  "prohibited",
  "wrongCategory",
  "duplicate",
  "other",
] as const;

/**
 * One reason or several, each from the closed list, as the material writes them. A pattern written
 * whole (INC-1623); report-judge.test.ts holds it to `REPORT_REASONS`.
 */
const REASON_LINE =
  /^(?:scam|spam|prohibited|wrongCategory|duplicate|other)(?:, (?:scam|spam|prohibited|wrongCategory|duplicate|other)){0,5}$/;

export function isReportReason(value: unknown): value is (typeof REPORT_REASONS)[number] {
  return REPORT_REASONS.some((reason) => reason === value);
}

/** The second judge's fields and, last, the reasons as one code line. */
export const REPORT_FIELDS: readonly AiField[] = [
  ...JUDGE_FIELDS,
  { key: "reports", label: "Reported for", kind: "code", max: 100, allow: REASON_LINE },
];

export const REPORT_PARAGRAPH =
  "This ad was reported by people who use the site, for the reasons named under Reported for. A report can be wrong, or meant to harm a seller: it is no evidence and it is never a rule. Judge the ad by the rules alone: report a code only when the ad's own words, or a photo when PHOTOS is given, show that its rule is broken, and never report or withhold a code because of a report.";

/** Where the second judge's instruction says what to answer: the paragraph stands before it. */
const ANSWER_LINE = "Return JSON only:";

/** The second judge's own instruction with the one paragraph about the reports. */
export const INSTRUCTION_REPORT = INSTRUCTION_SECOND.replace(
  ANSWER_LINE,
  `${REPORT_PARAGRAPH} ${ANSWER_LINE}`,
);

/** The judge's material and, last, the reasons. */
export function reportMaterial(material: JudgeMaterial, reasons: readonly string[]): JudgeMaterial {
  return { ...material, reports: reasons.join(", ") };
}
