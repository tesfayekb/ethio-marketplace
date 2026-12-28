import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

import {
  ANSWER_REFUSALS,
  CASE_REFUSALS,
  CONVERSATION_REFUSALS,
  DECISION_REFUSALS,
  REPORT_REFUSALS,
  TOPIC_REFUSALS,
  inboxRefusal,
  HOLD_SET_REFUSALS,
  HOLD_REFUSALS,
  DRAFT_REFUSALS,
  NOTE_REFUSALS,
  PROPOSAL_REFUSALS,
  WRITER_REFUSALS,
} from "./inbox-refusals";
import { done } from "./inbox-service";

const t = (key: MessageKey) => ownValue(en, key) ?? key;
/** A staff door's returned refusal, key by key as `door_refused` builds it, as the service throws it. */
function returned(reason: string, detail?: string): unknown {
  try {
    done(
      { ok: false, refusals: [detail === undefined ? { reason } : { reason, detail }] },
      "admin_case_take",
    );
  } catch (error) {
    return error;
  }
  throw new Error("a returned refusal was taken as done");
}
/** A reader's raised refusal, as PostgREST answers it. */
const raised = (message: string) => readFailed({ message, code: "P0D01", details: "", hint: "" });

describe("the staff Inbox's refusals, read once (lovable-lx2 part 2a)", () => {
  it("IRF-1 a letter desk's codes say their own words, from a returned refusal and from a raised one uf:A43.9", () => {
    const cases: [string, string][] = [
      ["caseTaken", "Someone else has this request. Ask them, or use Give to…"],
      ["caseClosed", "This request is closed."],
      ["nothingChanged", "Someone did this already. What you see is up to date now."],
      ["addressUnconfirmed", "This person has not confirmed the address yet."],
      ["caseNotFound", "This is no longer available."],
    ];
    for (const [code, words] of cases)
      for (const failure of [returned(code), raised(code)]) {
        const read = inboxRefusal(failure, CASE_REFUSALS, t, "en");
        expect(read.code, code).toBe(code);
        expect(read.words, code).toBe(words);
      }
  });

  it("IRF-2 a code's detail chooses its sentence: the person given to, a note, a letter; the bare code keeps the gate's uf:A43.9", () => {
    expect(inboxRefusal(returned("permissionDenied", "staff"), CASE_REFUSALS, t, "en").words).toBe(
      "This person can't work this desk in this country.",
    );
    expect(inboxRefusal(raised("permissionDenied:staff"), CASE_REFUSALS, t, "en").words).toBe(
      "This person can't work this desk in this country.",
    );
    expect(inboxRefusal(returned("permissionDenied"), CASE_REFUSALS, t, "en").words).toBe(
      t("failure.noAccess"),
    );
    expect(inboxRefusal(returned("badValue", "note"), CASE_REFUSALS, t, "en").words).toBe(
      "Write a note of 1 to 280 characters.",
    );
    expect(inboxRefusal(returned("badValue", "state"), CASE_REFUSALS, t, "en").words).toBe(
      "That was not taken. Check what you entered.",
    );
  });

  it("IRF-3 a decision about oneself is refused in the words of the act it stands beside uf:A45.7 uf:A46.7", () => {
    const own = returned("permissionDenied", "own");
    expect(
      inboxRefusal(own, DECISION_REFUSALS, t, "en", "admin.inbox.decisions.error.own").words,
    ).toBe("You can't check a decision about yourself.");
    expect(
      inboxRefusal(own, CONVERSATION_REFUSALS, t, "en", "admin.inbox.conversations.error.own")
        .words,
    ).toBe("You can't decide about your own conversation.");
    expect(inboxRefusal(own, REPORT_REFUSALS, t, "en").words).toBe(
      "You can't decide about yourself.",
    );
  });

  it("IRF-4 the decisions' and the reports' own codes, and a chained screening code the family's generic uf:A44.4 uf:A45.7", () => {
    expect(inboxRefusal(returned("severeStays"), DECISION_REFUSALS, t, "en").words).toBe(
      "A severe breach is not undone here. A person's appeal decides it.",
    );
    expect(inboxRefusal(returned("personDecided"), DECISION_REFUSALS, t, "en").words).toBe(
      "A person has decided this already.",
    );
    expect(inboxRefusal(returned("evidenceRequired"), REPORT_REFUSALS, t, "en").words).toBe(
      "Copy the words exactly as the person wrote them.",
    );
    expect(inboxRefusal(returned("reasonRequired"), REPORT_REFUSALS, t, "en").words).toBe(
      "Write a reason of 10 to 280 characters.",
    );
    const chained = inboxRefusal(returned("staleJob"), REPORT_REFUSALS, t, "en");
    expect(chained.code).toBe("staleJob");
    expect(chained.words).toBe(t("common.error"));
  });

  it("IRF-5 an approved answer that is gone, and its limits by the field uf:A47.4", () => {
    expect(inboxRefusal(returned("unknownKey"), ANSWER_REFUSALS, t, "en").words).toBe(
      "This is no longer available.",
    );
    expect(inboxRefusal(returned("badValue", "answer"), ANSWER_REFUSALS, t, "en").words).toBe(
      "Write an answer of 1 to 2000 characters.",
    );
    expect(inboxRefusal(returned("badValue", "question"), ANSWER_REFUSALS, t, "en").words).toBe(
      "Write a question of 1 to 280 characters with at least one Latin letter or digit.",
    );
  });

  it("IRF-6 a failure that names no code draws the generic line and no code", () => {
    const read = inboxRefusal(new Error("Failed to fetch"), CASE_REFUSALS, t, "en");
    expect(read.code).toBeNull();
    expect(read.words).toBe(t("common.error"));
  });

  it("IRF-7 a topic's and a place's bad values say what to mend: the name, the order, the page and the button's words; any other bad value of a topic names its fields uf:A47.6 uf:A47.7", () => {
    const cases: [string, typeof TOPIC_REFUSALS | typeof ANSWER_REFUSALS, string][] = [
      ["names", TOPIC_REFUSALS, "Give a name in the site's main language, up to 60 characters."],
      ["sort", TOPIC_REFUSALS, "Choose a whole number from 0 to 10000."],
      ["countries", TOPIC_REFUSALS, "Check the topic's names, kind, order and markets."],
      ["kind", TOPIC_REFUSALS, "Check the topic's names, kind, order and markets."],
      ["sort", ANSWER_REFUSALS, "Choose a whole number from 0 to 10000."],
      ["step", ANSWER_REFUSALS, "Use a path of our own site beginning with one /."],
      [
        "buttons",
        ANSWER_REFUSALS,
        "Give a page and button words in every language of this answer, or leave both empty.",
      ],
    ];
    for (const [detail, family, words] of cases) {
      const read = inboxRefusal(returned("badValue", detail), family, t, "en");
      expect(read.code, detail).toBe("badValue");
      expect(read.words, detail).toBe(words);
    }
    expect(inboxRefusal(returned("nothingChanged"), TOPIC_REFUSALS, t, "en").words).toBe(
      "Someone did this already. What you see is up to date now.",
    );
  });

  it("IRF-8 a record already on hold, a hold that is gone and one already released each have their own words, and every word of the two families stands in the catalog (lovable-lx6 item 7)", () => {
    const keys = [...Object.values(HOLD_SET_REFUSALS.words), ...Object.values(HOLD_REFUSALS.words)];
    expect(keys.filter((key) => ownValue(en, key) === undefined)).toEqual([]);
    expect(ownValue(en, HOLD_SET_REFUSALS.words.nothingChanged)).toBe(
      "This record is already on hold.",
    );
    expect(ownValue(en, HOLD_REFUSALS.words.holdNotFound)).toBe("This hold is no longer here.");
    expect(ownValue(en, HOLD_REFUSALS.words.nothingChanged)).toBe("This hold has already changed.");
  });
  it("IRF-9 a mark's refusals: one's own request in the words of the act, a draft already checked, one no longer ready and one that is gone; the levels', the notes' and the suggestions' own codes (lovable-lx7) uf:A43.14 uf:A51.2 uf:A47.9 uf:A47.10", () => {
    const own = inboxRefusal(
      returned("permissionDenied", "own"),
      DRAFT_REFUSALS,
      t,
      "en",
      "admin.inbox.draft.error.own",
    );
    expect(own.code).toBe("permissionDenied");
    expect(own.words).toBe("You cannot check the answer to your own request.");
    const cases: [string, Parameters<typeof inboxRefusal>[1], string][] = [
      ["nothingChanged", DRAFT_REFUSALS, "Someone has already checked this answer."],
      ["notReady", DRAFT_REFUSALS, "This answer is no longer ready to check."],
      ["unknownKey", DRAFT_REFUSALS, "This is no longer available."],
      ["barNotMet", WRITER_REFUSALS, "Not enough answers are checked yet for Answers alone."],
      [
        "nothingChanged",
        WRITER_REFUSALS,
        "Someone did this already. What you see is up to date now.",
      ],
      [
        "linkNotAllowed",
        NOTE_REFUSALS,
        "Links to other sites can't be sent. Take the link out and send again.",
      ],
      ["unknownKey", NOTE_REFUSALS, "This is no longer available."],
      ["nothingChanged", PROPOSAL_REFUSALS, "This suggested answer was already used or dropped."],
      [
        "unknownKey",
        PROPOSAL_REFUSALS,
        "The suggested answer is gone, or what you made of it is switched off.",
      ],
    ];
    for (const [code, family, words] of cases)
      expect(inboxRefusal(returned(code), family, t, "en").words, code).toBe(words);
    expect(inboxRefusal(raised("badValue:questions"), WRITER_REFUSALS, t, "en").words).toBe(
      "That was not taken. Check what you entered.",
    );
  });
});
