import { describe, expect, it } from "vitest";

import {
  answersSearch,
  conversationsSearch,
  decisionsSearch,
  draftsSearch,
  holdsSearch,
  reportsSearch,
  supportSearch,
} from "./inbox-search";

const ID = "11111111-1111-4111-8111-111111111111";

describe("the staff Inbox's addresses check shape alone (lovable-lx2 part 2a, decision B)", () => {
  it("IBS-1 Support keeps a known desk, Closed, only mine and a case's UUID, and drops everything else", () => {
    expect(supportSearch({})).toEqual({});
    expect(supportSearch({ desk: "privacy", state: "closed", mine: true, case: ID })).toEqual({
      desk: "privacy",
      state: "closed",
      mine: true,
      case: ID,
    });
    expect(supportSearch({ mine: "true" })).toEqual({ mine: true });
    // lovable-lx6 (item 3): a Help topic by its key's shape alone.
    expect(supportSearch({ topic: "scratch_topic" })).toEqual({ topic: "scratch_topic" });
    expect(supportSearch({ topic: "Scratch Topic" })).toEqual({});
    expect(supportSearch({ topic: "a" })).toEqual({});
    expect(supportSearch({ topic: ["scratch_topic"] })).toEqual({});
    expect(
      supportSearch({ desk: "standing", state: "new", mine: "yes", case: "not-an-id", x: 1 }),
    ).toEqual({});
    expect(supportSearch({ desk: ["support"], case: `${ID}<script>` })).toEqual({});
  });

  it("IBS-2 Reports keeps a known kind and state and a case's UUID", () => {
    expect(reportsSearch({ kind: "minor", state: "review", case: ID })).toEqual({
      kind: "minor",
      state: "review",
      case: ID,
    });
    expect(reportsSearch({ kind: "freeze", state: "waiting", case: 7 })).toEqual({});
  });

  it("IBS-3 AI decisions keeps the view (People when absent), All and the checked choice", () => {
    expect(decisionsSearch({})).toEqual({});
    expect(decisionsSearch({ view: "messages", scope: "all", checked: "checked" })).toEqual({
      view: "messages",
      scope: "all",
      checked: "checked",
    });
    expect(decisionsSearch({ view: "ads", checked: "all" })).toEqual({
      view: "ads",
      checked: "all",
    });
    expect(decisionsSearch({ view: "people", scope: "against", checked: "no" })).toEqual({});
  });

  it("IBS-4 Conversations keeps the conversation's, the case's and the person's UUID; a typed address or name never enters it", () => {
    expect(conversationsSearch({ c: ID, case: ID, person: ID })).toEqual({
      c: ID,
      case: ID,
      person: ID,
    });
    expect(
      conversationsSearch({ c: "scratch@example.test", person: "Scratch P.", ad: "abcdefghjk" }),
    ).toEqual({});
  });

  it("IBS-5 Help answers keeps the Topics view and a topic's key by its shape, and drops everything else (lovable-lx6 item 4)", () => {
    expect(answersSearch({})).toEqual({});
    expect(answersSearch({ view: "topics", topic: "scratch_topic" })).toEqual({
      view: "topics",
      topic: "scratch_topic",
    });
    expect(answersSearch({ view: "answers", topic: "Scratch", x: 1 })).toEqual({});
    expect(answersSearch({ view: ["topics"], topic: "a" })).toEqual({});
  });

  it("IBS-7 Help answers keeps the Suggested and Notes views and the suggested answers' state by their short lists (lovable-lx7 items 3 and 4)", () => {
    expect(answersSearch({ view: "suggested", state: "taken" })).toEqual({
      view: "suggested",
      state: "taken",
    });
    expect(answersSearch({ view: "notes" })).toEqual({ view: "notes" });
    expect(answersSearch({ view: "later", state: "open" })).toEqual({});
    expect(answersSearch({ view: "suggested", state: "dropped", x: 1 })).toEqual({
      view: "suggested",
      state: "dropped",
    });
  });

  it("IBS-8 Drafted answers keeps the list, the Checked list's mark and where the questions came from by their short lists; To check, Right and all questions are the address without them (lovable-lx7 item 2)", () => {
    expect(draftsSearch({})).toEqual({});
    expect(draftsSearch({ list: "checked", mark: "harmful", from: "practice" })).toEqual({
      list: "checked",
      mark: "harmful",
      from: "practice",
    });
    expect(draftsSearch({ list: "all", from: "real" })).toEqual({ list: "all", from: "real" });
    expect(draftsSearch({ list: "check", mark: "right", from: "all", d: "x" })).toEqual({});
    expect(draftsSearch({ list: ["all"], mark: 1, from: null })).toEqual({});
  });

  it("IBS-6 Holds keeps the released choice alone; anything else is the standing holds (lovable-lx6 item 7)", () => {
    expect(holdsSearch({ state: "released", other: 1 })).toEqual({ state: "released" });
    expect(holdsSearch({ state: "standing" })).toEqual({});
    expect(holdsSearch({ state: 1 })).toEqual({});
    expect(holdsSearch({})).toEqual({});
  });
});
