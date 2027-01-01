import { describe, expect, it } from "vitest";

import { READINGS, readTogether } from "./first-readings";
import { CODES_MAX, type JudgeAnswer } from "./judge-answer";
import type { FailureReason, JudgeOutcome } from "./worker-types";

/** INC-1959 — what the first judge's two readings of one ad say together: never less strict than either. */

const answer = (over: Partial<JudgeAnswer> = {}): JudgeOutcome => ({
  kind: "answer",
  value: { codes: [], risk: 0, language: "en", fit: { category: "yes" }, ...over },
});
const code = (name: string, evidence = "red") => ({ code: name, box: "title", evidence });
const failed = (reason: FailureReason, gate = false): JudgeOutcome => ({
  kind: "failed",
  reason,
  gate,
});
const blocked: JudgeOutcome = { kind: "blocked" };

/** Both orders give the same strictness: the readings run side by side. */
function both(one: JudgeOutcome, other: JudgeOutcome): JudgeOutcome[] {
  return [readTogether([one, other]), readTogether([other, one])];
}

describe("the first judge's readings together (SFR-1 to SFR-4)", () => {
  it("SFR-1 two clear readings are clear; a risk, a code or a doubt of either stands", () => {
    expect(READINGS).toHaveLength(2);
    expect(readTogether([answer(), answer()])).toEqual(answer());
    for (const joined of both(answer(), answer({ risk: 0.4, fit: { category: "no" } })))
      expect(joined).toEqual(answer({ risk: 0.4, fit: { category: "no" } }));
    for (const joined of both(answer(), answer({ codes: [code("scratch")], risk: 1 })))
      expect(joined).toEqual(answer({ codes: [code("scratch")], risk: 1 }));
  });

  it("SFR-2 the codes of both readings are kept, each code once, and no more than an answer may hold", () => {
    const one = answer({ codes: [code("one"), code("two")] });
    const other = answer({ codes: [code("two", "other words"), code("three")] });
    expect(readTogether([one, other])).toEqual(
      answer({ codes: [code("one"), code("two"), code("three")] }),
    );
    const full = answer({ codes: Array.from({ length: CODES_MAX }, (_, n) => code(`full_${n}`)) });
    const joined = readTogether([full, other]);
    expect(joined.kind === "answer" ? joined.value.codes : []).toHaveLength(CODES_MAX);
  });

  it("SFR-3 two readings that name two languages prove neither", () => {
    for (const joined of both(answer({ language: "en" }), answer({ language: "am" })))
      expect(joined).toEqual(answer({ language: "other" }));
  });

  it("SFR-4 a reading that did not answer never leaves the ad cleared by the other: a block, then a failure, stands, unless a code was named", () => {
    for (const joined of both(answer(), blocked)) expect(joined).toEqual(blocked);
    for (const joined of both(answer({ risk: 0.4 }), failed("timeout")))
      expect(joined).toEqual(failed("timeout"));
    for (const joined of both(blocked, failed("timeout"))) expect(joined).toEqual(blocked);
    // a gate's answer ends the run, so it is the failure told
    for (const joined of both(failed("timeout"), failed("budget", true)))
      expect(joined).toEqual(failed("budget", true));
    const named = answer({ codes: [code("scratch")], risk: 1 });
    for (const other of [blocked, failed("timeout"), failed("budget", true)])
      for (const joined of both(named, other)) expect(joined).toEqual(named);
    expect(readTogether([])).toEqual(failed("unavailable"));
  });
});
