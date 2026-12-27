import { beforeEach, describe, expect, it, vi } from "vitest";

import type { JobRun } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x2 (contracts 5, 7 and 11) — THE CASES' AND THE AGE RULE'S MINUTE WORK: its three
 * steps in order, one line of counts, and a failed step failing the run.
 */
const state = vi.hoisted(() => ({
  steps: [] as string[],
  failing: "" as string,
  lines: [] as string[],
}));
const step =
  <T>(name: string, counts: T) =>
  async (): Promise<T> => {
    state.steps.push(name);
    if (state.failing === name) throw new Error(`${name} failed`);
    return counts;
  };
vi.mock("@/server/age/age-run", () => ({
  ageCheckWork: step("age", { read: 1, found: 2, checks: 3, appeals: 4 }),
}));
vi.mock("@/server/desk/assistant", () => ({
  deskAssistWork: step("desk", { sorted: 5, answered: 6, failed: 7 }),
}));
vi.mock("@/server/desk/writer", () => ({
  deskWriteWork: step("write", { written: 10, handed: 11, failed: 12 }),
}));
vi.mock("@/server/desk/case-mail", () => ({
  caseReplyMailWork: step("mail", { sent: 8, unsent: 9 }),
}));
vi.mock("@/server/log", () => ({
  log: { info: (line: string) => state.lines.push(line) },
}));

const { caseMinuteWork } = await import("@/server/jobs/case-minute");
const run: JobRun = { admin: {} } as never;

beforeEach(() => {
  state.steps = [];
  state.failing = "";
  state.lines = [];
});

describe("CMW — the cases' minute work", () => {
  it("CMW-1 runs the age rule, the desk assistant and the reply mails in order, and logs counts only", async () => {
    await caseMinuteWork(run);
    expect(state.steps).toEqual(["age", "desk", "mail", "write"]);
    expect(state.lines).toEqual([
      "[case-minute] words read 1 found 2 checks 3 appeals 4; cases sorted 5 answered 6 failed 7; replies sent 8 unsent 9; drafts written 10 handed 11 failed 12",
    ]);
  });

  it("CMW-2 a step that fails fails the run, and nothing after it runs", async () => {
    state.failing = "desk";
    await expect(caseMinuteWork(run)).rejects.toThrow("desk failed");
    expect(state.steps).toEqual(["age", "desk"]);
    expect(state.lines).toEqual([]);
  });
});
