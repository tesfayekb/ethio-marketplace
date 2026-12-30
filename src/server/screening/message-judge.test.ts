import { describe, expect, it } from "vitest";

import { render } from "@/server/ai/template";
import { AI_TASKS, taskOf } from "@/server/ai/tasks";
import type { JudgePart, PolicyLine } from "./claim-shape";
import type { JudgeAnswer } from "./judge-answer";
import { INSTRUCTION_FIRST, INSTRUCTION_SECOND } from "./judge-instructions";
import { judgeMaterial } from "./judge-material";
import {
  INSTRUCTION_MESSAGE_FIRST,
  INSTRUCTION_MESSAGE_SECOND,
  MESSAGE_FRAME,
  messageAnswerOk,
  messageStandIn,
} from "./message-judge";

/**
 * Cursor stage 3 b2 (contract 3, ruling 1 point 6) — what the judges of a message are told and how their
 * answer is checked (MJT-1 to MJT-5): the two tasks are their ad judges' own but for the instruction, the
 * check and the stand-in; the instruction is a server constant that names the four things the ruling
 * names; a code may name the message's own words and no other box; the stand-in reads its marker in the
 * message and never in the ad's title.
 */

const POLICY: PolicyLine[] = [
  { code: "scam_planted", refuses: "A message that asks for money first.", allows: "", names: "" },
  { code: "price_missing", refuses: "An ad with no price.", allows: "", names: "" },
];

function material(description: string, title = "A red sofa") {
  const part: JudgePart = {
    category: [],
    answers: [],
    title,
    description,
    price: { mode: "", amount: "", currency: "", period: "", unit: "", unitText: "" },
    place: null,
    photos: [],
  };
  return judgeMaterial(part, POLICY);
}

const answer = (code: string, box: string, evidence: string): JudgeAnswer => ({
  codes: [{ code, box, evidence }],
  risk: 1,
  language: "en",
  fit: { category: "unsure" },
});

describe("the judges of a message (MJT-1 to MJT-5)", () => {
  it("MJT-1 each message task is its ad judge's definition but for its version, its instruction, its check and its stand-in; it sits on the same feature and model, carries the same fields and takes no image", () => {
    const pairs = [
      ["screening_first", "screening_message_first"],
      ["screening_second", "screening_message_second"],
    ] as const;
    for (const [ad, message] of pairs) {
      const base = taskOf(ad);
      const task = taskOf(message);
      expect(task.feature).toBe(base.feature);
      expect(task.provider).toBe(base.provider);
      expect(task.model).toEqual(base.model);
      expect(task.timeoutMs).toBe(base.timeoutMs);
      expect(task.fields).toBe(base.fields);
      expect(task.output).toBe(base.output);
      expect(task.temperature).toBe(base.temperature);
      expect(task.fakeFlag).toBe(base.fakeFlag);
      expect(task.judgesPerson).toBe(true);
      expect(task.thinking).toBe(base.thinking);
      expect(task.maxOutputTokens).toBe(base.maxOutputTokens);
      expect(task.version).toBe(3);
      expect(task.images).toBeUndefined();
      expect(task.instruction).not.toBe(base.instruction);
      expect(task.fake).toBe(messageStandIn);
      expect(task.validate).toBe(messageAnswerOk);
    }
    expect(taskOf("screening_message_first").instruction).toBe(INSTRUCTION_MESSAGE_FIRST);
    expect(taskOf("screening_message_second").instruction).toBe(INSTRUCTION_MESSAGE_SECOND);
    // no registered task but these two reads the message instruction
    expect(
      AI_TASKS.filter((task) => task.instruction.includes(MESSAGE_FRAME)).map((task) => task.id),
    ).toEqual(["screening_message_first", "screening_message_second"]);
  });

  it("MJT-2 the instruction is the server's frame and then the ad judge's own, and the frame says what the ruling says: a private message between two people about an ad, only its words judged, the ad's title context, the ad-form rules not applying", () => {
    expect(INSTRUCTION_MESSAGE_FIRST).toBe(`${MESSAGE_FRAME} ${INSTRUCTION_FIRST}`);
    expect(INSTRUCTION_MESSAGE_SECOND).toBe(`${MESSAGE_FRAME} ${INSTRUCTION_SECOND}`);
    expect(MESSAGE_FRAME).toContain(
      "one private message that one person on the site wrote to another",
    );
    expect(MESSAGE_FRAME).toContain("about an ad");
    expect(MESSAGE_FRAME).toContain("Judge only the words of the message");
    expect(MESSAGE_FRAME).toContain("The field Title is the title of the ad");
    expect(MESSAGE_FRAME).toContain("given as context only");
    expect(MESSAGE_FRAME).toContain("a missing price, category, photo or place, does not apply");
    expect(MESSAGE_FRAME).toContain("never report a code on the strength of Title");
    // a rule of the site, never a pass mark or a dial (safety law 6)
    expect(MESSAGE_FRAME).not.toMatch(/pass mark|dial|\d\.\d/i);
  });

  it("MJT-3 the rendered call holds the message under Description and the ad's title under Title, and the frame leads the instruction", () => {
    const rendered = render(
      taskOf("screening_message_first"),
      material("Is it still there? I can pay today."),
    );
    expect(rendered.system.startsWith(MESSAGE_FRAME)).toBe(true);
    expect(rendered.user).toContain("Description");
    expect(rendered.user).toContain("Is it still there? I can pay today.");
    expect(rendered.user).toContain("A red sofa");
    expect(rendered.user).toContain("scam_planted");
  });

  it("MJT-4 a code of a message names the message's own words: the box description with evidence from it; the title, an ad-form box, a code off the list, evidence not in the message and a photos word are each refused", () => {
    const given = material("Send me the money first, then I will come.");
    expect(
      messageAnswerOk(answer("scam_planted", "description", "send me the money first"), given),
    ).toBe(true);
    expect(
      messageAnswerOk({ ...answer("scam_planted", "description", "x"), codes: [] }, given),
    ).toBe(true);
    // the ad's title is context, even when the evidence is in it and the ad judges' own check passes it
    const titled = material("Is it there?", "Send money first");
    expect(messageAnswerOk(answer("scam_planted", "title", "send money first"), titled)).toBe(
      false,
    );
    for (const box of ["price", "place", "category", "answers", "photos"])
      expect(messageAnswerOk(answer("price_missing", box, "price"), given), box).toBe(false);
    expect(messageAnswerOk(answer("not_listed", "description", "send me the money"), given)).toBe(
      false,
    );
    expect(messageAnswerOk(answer("scam_planted", "description", "wire the money"), given)).toBe(
      false,
    );
    expect(
      messageAnswerOk(
        {
          ...answer("scam_planted", "description", "send me the money"),
          fit: { category: "unsure", photos: "yes" },
        },
        given,
      ),
    ).toBe(false);
  });

  it("MJT-5 the stand-in reads its marker in the message and never in the ad's title; its answer passes the check; a message with no marker has no code", () => {
    const marked = material("hello e2e-judge-code-scam_planted there");
    const found = messageStandIn(marked);
    expect(found).toEqual({
      codes: [
        { code: "scam_planted", box: "description", evidence: "e2e-judge-code-scam_planted" },
      ],
      risk: 1,
      language: "en",
      fit: { category: "unsure" },
    });
    expect(messageAnswerOk(found, marked)).toBe(true);
    const titled = material("hello there", "e2e-judge-code-scam_planted");
    expect(messageStandIn(titled)).toEqual({
      codes: [],
      risk: 0,
      language: "en",
      fit: { category: "unsure" },
    });
    expect(messageStandIn(material("hello there")).codes).toEqual([]);
    // a code that is not on the list fails the check, like any other answer
    expect(messageAnswerOk(messageStandIn(material("e2e-judge-code-off_the_list")), marked)).toBe(
      false,
    );
  });
});
