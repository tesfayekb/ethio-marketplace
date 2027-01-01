import { WORDING_KEY } from "@/server/ai/wording";

import { CODES_MAX, type JudgeAnswer } from "./judge-answer";
import { OTHER_READING } from "./judge-instructions";
import type { JudgeOutcome } from "./worker-types";

/**
 * INC-1959 — THE FIRST JUDGE READS AN AD TWICE. In the test runs of 28 and 30 Dec 2026 every bad ad the
 * first judge let through it let through without a doubt, and most of them it had caught in the other run,
 * under the other wording of its instruction: one reading misses by chance. So an ad is read under both
 * wordings, side by side, and only an ad that both readings clear is cleared. The same wording asked twice
 * is no second reading: the runs of 21 and 28 Dec, one wording, missed the same ads.
 *
 * Both wordings are the task's own words (`AiTask.wordings`), so a change to either raises the task's
 * version and every language's proof is run again. A message and a question are read once, under their
 * own instruction.
 */
export const READINGS: readonly Readonly<Record<string, string>>[] = [
  {},
  { [WORDING_KEY]: OTHER_READING },
];

const FIT_ORDER = ["yes", "unsure", "no"];

/** The stricter of two answers to one question of fit: no before unsure, unsure before yes. */
function stricterFit(one: string, other: string): string {
  return FIT_ORDER.indexOf(other) > FIT_ORDER.indexOf(one) ? other : one;
}

function joined(one: JudgeAnswer, other: JudgeAnswer): JudgeAnswer {
  const codes = [...one.codes];
  for (const code of other.codes) {
    if (!codes.some((kept) => kept.code === code.code)) codes.push(code);
  }
  return {
    codes: codes.slice(0, CODES_MAX),
    risk: Math.max(one.risk, other.risk),
    // two readings that name two languages prove neither, so the second judge reads the ad
    language: one.language === other.language ? one.language : "other",
    fit: { category: stricterFit(one.fit.category, other.fit.category) },
  };
}

/**
 * What the readings say together, never less strict than either. A code one of them names stands, whatever
 * the other did; else a block by the provider stands; else a reading that failed is the pass's failure,
 * for an ad is cleared by both readings or not at all.
 */
export function readTogether(outcomes: readonly JudgeOutcome[]): JudgeOutcome {
  const answers = outcomes.flatMap((outcome) => (outcome.kind === "answer" ? [outcome.value] : []));
  const failed = outcomes.filter((outcome) => outcome.kind === "failed");
  if (!answers.some((answer) => answer.codes.length > 0)) {
    const blocked = outcomes.find((outcome) => outcome.kind === "blocked");
    if (blocked !== undefined) return blocked;
    const stop = failed.find((outcome) => outcome.kind === "failed" && outcome.gate) ?? failed[0];
    if (stop !== undefined) return stop;
  }
  const [first, ...rest] = answers;
  if (first === undefined) return { kind: "failed", reason: "unavailable", gate: false };
  return { kind: "answer", value: rest.reduce(joined, first) };
}
