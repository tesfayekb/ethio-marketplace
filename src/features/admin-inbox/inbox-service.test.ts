import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError } from "@/lib/reader-failure";
import { refusalCode } from "@/lib/refusal";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));

import { caseDetail, caseRow, deskAnswer, refused, topicRow, holdRow } from "./inbox-fixture";
import {
  caseOf,
  fetchCases,
  fetchDeskAnswers,
  fetchHelpTopics,
  placeDeskAnswer,
  setHelpTopic,
  topicName,
  fetchHolds,
  setHold,
  releaseHold,
} from "./inbox-service";

const ok = (data: unknown) => ({ data, error: null });
const malformed = async (run: () => Promise<unknown>) => {
  const error = await run().catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ReaderError);
  return (error as ReaderError).failure.class;
};

beforeEach(() => state.rpc.mockReset());

/**
 * lovable-lx6 (items 2 to 4) — what the staff desk's service reads and sends for topics: the
 * doors' rows key by key (inbox-fixture.ts), the seam is the one database call.
 */
describe("the staff desk's service: topics, closing days and places (lovable-lx6)", () => {
  it("LXD-1 fetchCases names a topic only when one is asked, and each row keeps the topic's key or null", async () => {
    state.rpc.mockResolvedValue(
      ok({
        rows: [caseRow({ topic: "scratch_topic" }), caseRow({ id: caseRow()["id"] })],
        more: false,
      }),
    );
    const input = { desk: "support", closed: false, mine: false };
    const page = await fetchCases({ ...input, topic: null }, null);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_cases", { p_desk: "support", p_mine: false });
    expect(page.items.map((row) => row.topic)).toEqual(["scratch_topic", null]);
    await fetchCases({ ...input, topic: "scratch_topic" }, null);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_cases", {
      p_desk: "support",
      p_mine: false,
      p_topic: "scratch_topic",
    });
  });

  it("LXD-2 fetchHelpTopics reads every topic key by key; a row out of shape is malformed, never half a topic", async () => {
    state.rpc.mockResolvedValue(
      ok([topicRow({ names: { en: "Scratch topic", am: "ርዕስ" }, countries: ["ET"], answers: 2 })]),
    );
    expect(await fetchHelpTopics()).toEqual([
      {
        key: "scratch_topic",
        names: { en: "Scratch topic", am: "ርዕስ" },
        kind: "help",
        sort: 10,
        countries: ["ET"],
        on: true,
        answers: 2,
      },
    ]);
    expect(state.rpc).toHaveBeenLastCalledWith("admin_help_topics", undefined);
    for (const bad of [
      { rows: [] },
      [topicRow({ names: ["Scratch"] })],
      [topicRow({ names: { en: 7 } })],
      [topicRow({ countries: "ET" })],
      [topicRow({ on: "yes" })],
      [topicRow({ answers: -1 })],
    ]) {
      state.rpc.mockResolvedValue(ok(bad));
      expect(await malformed(fetchHelpTopics)).toBe("malformed");
    }
  });

  it("LXD-3 a request keeps the topic's key and the day it closes by itself, each null when the door gives none", () => {
    const with_ = caseOf(
      caseDetail({ topic: "scratch_topic", closes_at: "2027-01-05T08:00:00+00:00" }),
    );
    expect([with_.topic, with_.closesAt]).toEqual(["scratch_topic", "2027-01-05T08:00:00+00:00"]);
    const without = caseOf(caseDetail());
    expect([without.topic, without.closesAt]).toEqual([null, null]);
  });

  it("LXD-7 a topic's name is the reader's language's, then the base language's, then its key", () => {
    const [topic] = [
      {
        key: "scratch_topic",
        names: { en: "Scratch topic", am: "ርዕስ" },
        kind: "help",
        sort: 0,
        countries: [],
        on: true,
        answers: 0,
      },
    ];
    expect(topicName(topic, "am", "en")).toBe("ርዕስ");
    expect(topicName(topic, "om", "en")).toBe("Scratch topic");
    expect(topicName({ ...topic, names: {} }, "om", "en")).toBe("scratch_topic");
    // A language named like an object's own member reads no inherited value.
    expect(topicName(topic, "constructor", "en")).toBe("Scratch topic");
  });

  it("LXD-8 setHelpTopic and placeDeskAnswer send every field by the door's own argument names; a returned refusal is the door's own code; an answer keeps its place key by key", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true }));
    await setHelpTopic({
      key: "scratch_topic",
      names: { en: "Scratch topic" },
      kind: "privacy",
      sort: 30,
      countries: ["KE"],
      on: false,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_help_topic_set", {
      p_key: "scratch_topic",
      p_names: { en: "Scratch topic" },
      p_kind: "privacy",
      p_sort: 30,
      p_countries: ["KE"],
      p_on: false,
    });
    await placeDeskAnswer({
      key: "how_do_i_post",
      topic: null,
      sort: 0,
      step: "/post",
      buttons: { en: "Post an ad" },
      countries: [],
    });
    expect(state.rpc).toHaveBeenLastCalledWith("admin_desk_answer_place", {
      p_key: "how_do_i_post",
      p_topic: null,
      p_sort: 0,
      p_step: "/post",
      p_buttons: { en: "Post an ad" },
      p_countries: [],
    });
    state.rpc.mockResolvedValue(ok(refused("badValue", "buttons")));
    const failure = await placeDeskAnswer({
      key: "how_do_i_post",
      topic: null,
      sort: 0,
      step: null,
      buttons: {},
      countries: [],
    }).catch((caught: unknown) => caught);
    expect(refusalCode(failure)).toBe("badValue");

    state.rpc.mockResolvedValue(
      ok([
        deskAnswer({
          topic: "scratch_topic",
          sort: 20,
          step: "/post",
          button: "Post an ad",
          countries: ["ET"],
        }),
      ]),
    );
    const [answer] = await fetchDeskAnswers();
    expect(answer).toMatchObject({
      topic: "scratch_topic",
      sort: 20,
      step: "/post",
      button: "Post an ad",
      countries: ["ET"],
    });
    state.rpc.mockResolvedValue(ok([deskAnswer({ countries: null })]));
    expect(await malformed(fetchDeskAnswers)).toBe("malformed");
  });

  it("LXD-6 the holds are read standing or released, key by key, the next page from the last row's instant and id; a hold is set by its kind, id and reason and released by its id and reason; a refusal carries its code (lovable-lx6 item 7)", async () => {
    state.rpc.mockResolvedValueOnce({ data: { rows: [holdRow()], more: true }, error: null });
    const page = await fetchHolds(false, null);
    expect(page.items).toEqual([
      {
        id: "9c2a4b66-8f3d-4e5c-9b6a-3d9e0f1a2c33",
        kind: "conversation",
        item: "1d3b5c77-9a4e-4f6d-8c7b-4e0f1a2b3d44",
        reason: "A court asked us to keep this.",
        setByName: "Scratch Staff",
        setAt: "2026-12-20T08:00:00+00:00",
        releasedAt: null,
        releaseReason: null,
      },
    ]);
    expect(page.next).toBe("2026-12-20T08:00:00+00:00|9c2a4b66-8f3d-4e5c-9b6a-3d9e0f1a2c33");
    state.rpc.mockResolvedValueOnce({ data: { rows: [], more: false }, error: null });
    expect((await fetchHolds(true, page.next)).next).toBeNull();
    state.rpc.mockResolvedValueOnce({ data: { ok: true, id: "h" }, error: null });
    await setHold("person", "person-1", "A court asked us to keep this.");
    state.rpc.mockResolvedValueOnce({ data: { ok: true, id: "h" }, error: null });
    await releaseHold("h", "The request was withdrawn.");
    expect(state.rpc.mock.calls.slice(-4)).toEqual([
      ["admin_holds", { p_open: true }],
      [
        "admin_holds",
        {
          p_open: false,
          p_before: "2026-12-20T08:00:00+00:00",
          p_before_id: "9c2a4b66-8f3d-4e5c-9b6a-3d9e0f1a2c33",
        },
      ],
      [
        "admin_hold_set",
        { p_kind: "person", p_id: "person-1", p_reason: "A court asked us to keep this." },
      ],
      ["admin_hold_release", { p_hold: "h", p_reason: "The request was withdrawn." }],
    ]);
    state.rpc.mockResolvedValueOnce({ data: refused("holdNotFound"), error: null });
    await expect(releaseHold("h", "The request was withdrawn.")).rejects.toThrow("holdNotFound");
    const { reason: _gone, ...lacking } = holdRow();
    state.rpc.mockResolvedValueOnce({ data: { rows: [lacking], more: false }, error: null });
    await expect(fetchHolds(false, null)).rejects.toThrow();
  });
});
