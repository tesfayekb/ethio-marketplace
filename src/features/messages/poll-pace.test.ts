import { describe, expect, it } from "vitest";

import { POLL_STEPS_MS, QUIET_READS_PER_STEP, pollPace } from "./poll-pace";

describe("the poll's pace (LPOLL, INC-1790)", () => {
  it("PPC-1 the first step holds for the first quiet reads, then each slower step, and the last one stays", () => {
    expect(pollPace(0)).toBe(POLL_STEPS_MS[0]);
    expect(pollPace(QUIET_READS_PER_STEP - 1)).toBe(POLL_STEPS_MS[0]);
    expect(pollPace(QUIET_READS_PER_STEP)).toBe(POLL_STEPS_MS[1]);
    expect(pollPace(2 * QUIET_READS_PER_STEP - 1)).toBe(POLL_STEPS_MS[1]);
    expect(pollPace(2 * QUIET_READS_PER_STEP)).toBe(POLL_STEPS_MS[2]);
    expect(pollPace(1_000_000)).toBe(POLL_STEPS_MS[2]);
  });

  it("PPC-2 the steps only slow down, and a value that is no count reads as none", () => {
    expect([...POLL_STEPS_MS]).toEqual([...POLL_STEPS_MS].sort((a, b) => a - b));
    expect(new Set(POLL_STEPS_MS).size).toBe(POLL_STEPS_MS.length);
    for (const odd of [-1, Number.NaN, Number.POSITIVE_INFINITY, 0.5])
      expect(pollPace(odd)).toBe(POLL_STEPS_MS[0]);
  });
});
