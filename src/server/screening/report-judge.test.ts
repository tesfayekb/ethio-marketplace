import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { taskOf } from "@/server/ai/tasks";
import { render } from "@/server/ai/template";

import { INSTRUCTION_SECOND } from "./judge-instructions";
import { REPORT_PARAGRAPH, REPORT_REASONS, reportMaterial } from "./report-judge";

/** cursor-s2f1 (contract 4, DEC-1002) — the report's judge: its task, its reasons, what it is given. */

const CLAIM_SQL = "supabase/migrations/20270101153859_1bc7ee4a-e627-4330-9bb7-cb70aa096246.sql";

describe("the report's judge", () => {
  it("S2F1-U4 the reasons are the database's own list of the reasons a judge reads", () => {
    const sql = readFileSync(CLAIM_SQL, "utf8");
    const found = /SELECT p_reason IN \(([^)]*)\)/.exec(sql)?.[1] ?? "";
    expect([...found.matchAll(/'([A-Za-z]+)'/g)].map((match) => match[1])).toEqual([
      ...REPORT_REASONS,
    ]);
  });

  it("S2F1-U5 the task is the second judge's, its instruction the second judge's with one paragraph, its last field the reasons", () => {
    const task = taskOf("screening_report");
    const second = taskOf("screening_second");
    expect(task.instruction.replace(`${REPORT_PARAGRAPH} `, "")).toBe(INSTRUCTION_SECOND);
    expect(task.instruction).not.toBe(INSTRUCTION_SECOND);
    expect(task.fields.slice(0, -1)).toEqual(second.fields);
    expect(task.fields.at(-1)).toMatchObject({ key: "reports", kind: "code" });
    for (const key of ["feature", "model", "timeoutMs", "output", "images"] as const) {
      expect(task[key], key).toEqual(second[key]);
    }
    expect(task.validate).toBe(second.validate);
    expect(task.judgesPerson).toBe(true);
  });

  it("S2F1-U6 the reasons are drawn last as codes; a word outside the list is never drawn", () => {
    const task = taskOf("screening_report");
    const ad = { title: "A red sofa", description: "Three seats." };
    const drawn = render(task, reportMaterial(ad, ["scam", "other"])).user;
    expect(drawn.split("\n").at(-1)).toBe("Reported for: scam, other");
    // the pattern is written whole: every reason of the list, alone and all together, is drawn
    for (const reasons of [...REPORT_REASONS.map((reason) => [reason]), REPORT_REASONS]) {
      const last = render(task, reportMaterial(ad, reasons)).user.split("\n").at(-1);
      expect(last).toBe(`Reported for: ${reasons.join(", ")}`);
    }
    const planted = render(task, reportMaterial(ad, ["the seller is a thief"])).user;
    expect(planted).not.toContain("the seller is a thief");
    expect(render(taskOf("screening_second"), reportMaterial(ad, ["scam"])).user).not.toContain(
      "Reported for",
    );
  });
});
