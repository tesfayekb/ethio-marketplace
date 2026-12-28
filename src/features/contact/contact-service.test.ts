import { beforeEach, describe, expect, it, vi } from "vitest";

import { ReaderError, readerFailure } from "@/lib/reader-failure";
import { rateUntilOf, refusalCode } from "@/lib/refusal";

const state = vi.hoisted(() => ({ rpc: vi.fn(), callRoute: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
  currentSession: vi.fn(),
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: (path: string, init: unknown) => state.callRoute(path, init),
}));

import {
  LETTER_PAGE,
  REQUEST_PAGE,
  confirmAddress,
  markCaseSeen,
  openCase,
  openMinorAppeal,
  readHelpPage,
  readMyCase,
  readMyCases,
  replyToCase,
  sendContact,
} from "./contact-service";

/**
 * lovable-lx2 part 2b — Contact's one service: each door's name and arguments, each answer read key
 * by key as its SQL builds it (COMPOSED from supabase/migrations/20261223230400…, …230500…,
 * …231000… and …231200…), and every failure typed.
 */
const CASE = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01";
const OTHER = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e02";
const CLIENT = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e0c";
const ok = (data: unknown) => ({ data, error: null });
const refused = (reason: string) => ({
  data: null,
  error: { message: reason, code: "P0D01", details: null, hint: null },
});
/** A refusal a write door returns: `door_refused`'s own shape. */
const returned = (reason: string, detail?: string) =>
  ok({
    ok: false,
    code: "P0D01",
    message: detail === undefined ? reason : `${reason}:${detail}`,
    refusals: [detail === undefined ? { reason } : { reason, detail }],
  });
const answered = (status: number, payload: Record<string, unknown>) => ({
  kind: "answered" as const,
  status,
  ok: status >= 200 && status < 300,
  payload,
  error: typeof payload["error"] === "string" ? payload["error"] : null,
  detail: null,
  headers: new Headers(),
  bytes: null,
});
const rawRow = (id: string, at: string) => ({
  id,
  kind: "help",
  subject: "Scratch subject",
  state: "answered",
  at: "2026-12-20T08:00:00+00:00",
  last_letter_at: at,
  unread: 2,
});
const rawLetter = (seq: number, author: string) => ({
  seq,
  author,
  text: `Scratch letter ${seq}`,
  at: "2026-12-20T08:00:00+00:00",
});
const rawCase = (letters: unknown[], more: boolean) => ({
  id: CASE,
  kind: "place",
  subject: "Scratch subject",
  topic: "scratch_topic",
  question: null,
  state: "answered",
  closes_at: "2027-01-05T08:00:00+00:00",
  at: "2026-12-20T08:00:00+00:00",
  facts: { country: "ET", place: "Scratch place" },
  seen: 1,
  letters,
  more,
});

beforeEach(() => {
  state.rpc.mockReset();
  state.callRoute.mockReset();
});

describe("Contact's one service (lovable-lx2 part 2b)", () => {
  it("CNS-1 readHelpPage asks help_page in the reader's language and the viewing market (none: every market's) and reads each topic with its answers, an answer's step and button there or left out; a row out of shape is malformed uf:S26.1", async () => {
    const topic = {
      key: "posting",
      kind: "help",
      name: "Posting an ad",
      answers: [
        {
          key: "how_to_post",
          language: "en",
          question: "How do I post?",
          answer: "Press Post.",
          step: "/post",
          button: "Post an ad",
        },
        { key: "is_it_free", language: "en", question: "Free?", answer: "Yes.", step: null },
      ],
    };
    state.rpc.mockResolvedValue(
      ok([topic, { key: "empty", kind: "place", name: "E", answers: [] }]),
    );
    expect(await readHelpPage("am", "KE")).toEqual([
      {
        ...topic,
        answers: [topic.answers[0], { ...topic.answers[1], step: null, button: null }],
      },
      { key: "empty", kind: "place", name: "E", answers: [] },
    ]);
    expect(state.rpc).toHaveBeenLastCalledWith("help_page", { p_language: "am", p_country: "KE" });
    state.rpc.mockResolvedValue(ok([]));
    expect(await readHelpPage("en", null)).toEqual([]);
    expect(state.rpc).toHaveBeenLastCalledWith("help_page", { p_language: "en", p_country: null });
    for (const bad of [
      [{ key: "x", kind: "help", name: 5, answers: [] }],
      [{ key: "x", kind: "help", name: "X" }],
      [{ key: "x", kind: "help", name: "X", answers: [{ key: "a", language: "en", question: 5 }] }],
      [{ key: "x", kind: "help", name: "X", answers: [{ ...topic.answers[0], step: 7 }] }],
      { rows: [] },
    ]) {
      state.rpc.mockResolvedValue(ok(bad));
      await expect(readHelpPage("en", null)).rejects.toBeInstanceOf(ReaderError);
    }
    state.rpc.mockResolvedValue(refused("badValue:language"));
    await expect(readHelpPage("en", null)).rejects.toSatisfy(
      (error) => refusalCode(error) === "badValue",
    );
  });

  it("LXD-4 a request carries its topic and the last answer opened; refused as badValue:topic or badValue:question it is sent once more without both under the same client id, and a second refusal or any other refusal is the caller's uf:S30.6", async () => {
    const reference = { topic: "posting", question: "how_to_post" };
    const input = { kind: "help", subject: "S", text: "T", client: CLIENT, facts: null } as const;
    const base = { p_kind: "help", p_subject: "S", p_text: "T", p_client: CLIENT };
    state.rpc.mockResolvedValue(ok({ ok: true, case: CASE }));
    expect(await openCase({ ...input, reference })).toBe(CASE);
    expect(state.rpc.mock.calls).toEqual([
      ["case_open", { ...base, p_topic: "posting", p_question: "how_to_post" }],
    ]);
    // A topic alone: the answer's key is left out, never sent empty.
    await openCase({ ...input, reference: { topic: "posting", question: null } });
    expect(state.rpc).toHaveBeenLastCalledWith("case_open", { ...base, p_topic: "posting" });
    for (const stale of ["topic", "question"]) {
      state.rpc.mockReset();
      state.rpc
        .mockResolvedValueOnce(returned("badValue", stale))
        .mockResolvedValueOnce(ok({ ok: true, case: OTHER }));
      expect(await openCase({ ...input, reference })).toBe(OTHER);
      expect(state.rpc.mock.calls).toEqual([
        ["case_open", { ...base, p_topic: "posting", p_question: "how_to_post" }],
        ["case_open", base],
      ]);
    }
    // The second send's refusal is shown: never a third send.
    state.rpc.mockReset();
    state.rpc.mockResolvedValue(returned("badValue", "topic"));
    await expect(openCase({ ...input, reference })).rejects.toSatisfy(
      (error) => refusalCode(error) === "badValue",
    );
    expect(state.rpc).toHaveBeenCalledTimes(2);
    // Another refusal, and a request with no reference, are sent once.
    state.rpc.mockReset();
    state.rpc.mockResolvedValue(returned("badValue", "subject"));
    await expect(openCase({ ...input, reference })).rejects.toBeDefined();
    await expect(openCase(input)).rejects.toBeDefined();
    expect(state.rpc).toHaveBeenCalledTimes(2);
    state.rpc.mockReset();
    state.rpc.mockResolvedValue(returned("badValue", "topic"));
    await expect(openCase(input)).rejects.toBeDefined();
    expect(state.rpc).toHaveBeenCalledTimes(1);
  });

  it("LXD-5 a visitor's request carries the same reference to the contact route, and a refused reference is sent once more without it, the same letter and client id uf:S30.6", async () => {
    const letter = {
      subject: "S",
      text: "T",
      email: "a@example.com",
      language: "en",
      client: CLIENT,
    };
    const reference = { topic: "posting", question: "how_to_post" };
    const sent = (json: unknown) => ["/api/public/contact", { method: "POST", auth: "none", json }];
    state.callRoute.mockResolvedValue(answered(200, { ok: true, confirmation: "sent" }));
    expect(await sendContact({ ...letter, reference })).toBe("sent");
    expect(state.callRoute.mock.calls).toEqual([sent({ ...letter, ...reference })]);
    state.callRoute.mockReset();
    state.callRoute
      .mockResolvedValueOnce(answered(400, { error: "badValue:question" }))
      .mockResolvedValueOnce(answered(200, { ok: true, confirmation: "notSent" }));
    expect(await sendContact({ ...letter, reference })).toBe("notSent");
    expect(state.callRoute.mock.calls).toEqual([sent({ ...letter, ...reference }), sent(letter)]);
    state.callRoute.mockReset();
    state.callRoute.mockResolvedValue(answered(400, { error: "badValue:topic" }));
    await expect(sendContact({ ...letter, reference })).rejects.toSatisfy(
      (error) => refusalCode(error) === "badValue",
    );
    expect(state.callRoute).toHaveBeenCalledTimes(2);
  });

  it("CNS-2 openCase sends the kind, the subject, the text and the client id, the place's facts for a place alone, and answers the new request; a returned refusal is the door's own", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, case: CASE }));
    expect(
      await openCase({ kind: "help", subject: "S", text: "T", client: CLIENT, facts: null }),
    ).toBe(CASE);
    expect(state.rpc).toHaveBeenLastCalledWith("case_open", {
      p_kind: "help",
      p_subject: "S",
      p_text: "T",
      p_client: CLIENT,
    });
    await openCase({
      kind: "place",
      subject: "S",
      text: "T",
      client: CLIENT,
      facts: { country: "ET", place: "Scratch place" },
    });
    expect(state.rpc).toHaveBeenLastCalledWith("case_open", {
      p_kind: "place",
      p_subject: "S",
      p_text: "T",
      p_client: CLIENT,
      p_facts: { country: "ET", place: "Scratch place" },
    });
    state.rpc.mockResolvedValue(returned("badValue", "subject"));
    await expect(
      openCase({ kind: "help", subject: "", text: "T", client: CLIENT, facts: null }),
    ).rejects.toSatisfy((error) => refusalCode(error) === "badValue");
    state.rpc.mockResolvedValue(ok({ ok: true }));
    await expect(
      openCase({ kind: "help", subject: "S", text: "T", client: CLIENT, facts: null }),
    ).rejects.toBeInstanceOf(ReaderError);
  });

  it("CNS-3 sendContact posts the letter to the contact route with no session and answers sent or notSent; the spent dial keeps its time, an unreachable call is the network's", async () => {
    const letter = {
      subject: "S",
      text: "T",
      email: "a@example.com",
      language: "en",
      client: CLIENT,
    };
    state.callRoute.mockResolvedValue(answered(200, { ok: true, confirmation: "sent" }));
    expect(await sendContact(letter)).toBe("sent");
    expect(state.callRoute).toHaveBeenCalledWith("/api/public/contact", {
      method: "POST",
      auth: "none",
      json: letter,
    });
    state.callRoute.mockResolvedValue(answered(200, { ok: true, confirmation: "notSent" }));
    expect(await sendContact(letter)).toBe("notSent");
    // The signed-in road's answer carries no confirmation: this road never takes it for a mail sent.
    state.callRoute.mockResolvedValue(answered(200, { ok: true }));
    await expect(sendContact(letter)).rejects.toBeInstanceOf(ReaderError);
    const resetsAt = new Date(Date.now() + 600_000).toISOString();
    state.callRoute.mockResolvedValue(answered(429, { error: "rateLimited", resetsAt }));
    const spent = await sendContact(letter).catch((error: unknown) => error);
    expect(refusalCode(spent)).toBe("rateLimited");
    expect(rateUntilOf(spent)).toBe(resetsAt);
    state.callRoute.mockResolvedValue({ kind: "unreachable", reason: "network" });
    const lost = await sendContact(letter).catch((error: unknown) => error);
    expect(readerFailure(lost).class).toBe("network");
  });

  it("CNS-4 confirmAddress posts the token to the confirm route with no session; a call that did not arrive is a failure", async () => {
    state.callRoute.mockResolvedValue(answered(200, { ok: true }));
    await confirmAddress("aB0_-token");
    expect(state.callRoute).toHaveBeenCalledWith("/api/public/contact/confirm?token=aB0_-token", {
      method: "POST",
      auth: "none",
    });
    state.callRoute.mockResolvedValue({ kind: "unreachable", reason: "timeout" });
    await expect(confirmAddress("aB0_-token")).rejects.toBeDefined();
  });

  it("CNS-5 readMyCases pages by the door: the first page names no mark, a further one the last row's pair, and `next` is null when the door has no more", async () => {
    state.rpc.mockResolvedValue(
      ok({ rows: [rawRow(CASE, "2026-12-22T09:00:00+00:00")], more: true }),
    );
    const first = await readMyCases(null);
    expect(state.rpc).toHaveBeenLastCalledWith("my_cases", { p_limit: REQUEST_PAGE });
    expect(first.items).toEqual([
      {
        id: CASE,
        kind: "help",
        subject: "Scratch subject",
        state: "answered",
        at: "2026-12-20T08:00:00+00:00",
        lastLetterAt: "2026-12-22T09:00:00+00:00",
        unread: 2,
      },
    ]);
    expect(first.next).toBe(`2026-12-22T09:00:00+00:00|${CASE}`);
    state.rpc.mockResolvedValue(ok({ rows: [], more: false }));
    expect((await readMyCases(first.next)).next).toBeNull();
    expect(state.rpc).toHaveBeenLastCalledWith("my_cases", {
      p_limit: REQUEST_PAGE,
      p_before: "2026-12-22T09:00:00+00:00",
      p_before_id: CASE,
    });
    state.rpc.mockResolvedValue(ok({ rows: [{ id: CASE }], more: false }));
    await expect(readMyCases(null)).rejects.toBeInstanceOf(ReaderError);
  });

  it("CNS-6 readMyCase reads every letter page by page, a place request's facts and how far the person has read; a request that is not there is the door's refusal", async () => {
    state.rpc
      .mockResolvedValueOnce(ok(rawCase([rawLetter(1, "person"), rawLetter(2, "staff")], true)))
      .mockResolvedValueOnce(ok(rawCase([rawLetter(3, "assistant")], false)));
    const read = await readMyCase(CASE);
    expect(state.rpc).toHaveBeenNthCalledWith(1, "my_case", {
      p_case: CASE,
      p_after: 0,
      p_limit: LETTER_PAGE,
    });
    expect(state.rpc).toHaveBeenNthCalledWith(2, "my_case", {
      p_case: CASE,
      p_after: 2,
      p_limit: LETTER_PAGE,
    });
    expect(read.letters.map((letter) => [letter.seq, letter.author])).toEqual([
      [1, "person"],
      [2, "staff"],
      [3, "assistant"],
    ]);
    expect(read.facts).toEqual({ country: "ET", place: "Scratch place" });
    expect(read.seen).toBe(1);
    // lovable-lx6 (item 2): the topic's key and the day the request closes by itself.
    expect(read.topic).toBe("scratch_topic");
    expect(read.closesAt).toBe("2027-01-05T08:00:00+00:00");
    state.rpc
      .mockReset()
      .mockResolvedValue(ok({ ...rawCase([], false), facts: null, topic: null, closes_at: null }));
    const bare = await readMyCase(CASE);
    expect([bare.facts, bare.topic, bare.closesAt]).toEqual([null, null, null]);
    state.rpc.mockResolvedValue(refused("caseNotFound"));
    await expect(readMyCase(CASE)).rejects.toSatisfy(
      (error) => refusalCode(error) === "caseNotFound",
    );
  });

  it("CNS-7 replyToCase answers the same request, or the new one a long-closed request became; markCaseSeen sends the letter read up to", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, case: CASE, seq: 4, opened: false }));
    expect(await replyToCase(CASE, "Again", CLIENT)).toEqual({
      request: CASE,
      seq: 4,
      opened: false,
    });
    expect(state.rpc).toHaveBeenLastCalledWith("case_reply", {
      p_case: CASE,
      p_text: "Again",
      p_client: CLIENT,
    });
    state.rpc.mockResolvedValue(ok({ ok: true, case: OTHER, seq: 1, opened: true }));
    expect(await replyToCase(CASE, "Again", CLIENT)).toEqual({
      request: OTHER,
      seq: 1,
      opened: true,
    });
    state.rpc.mockResolvedValue(ok({ ok: true }));
    await markCaseSeen(CASE, 4);
    expect(state.rpc).toHaveBeenLastCalledWith("case_seen", { p_case: CASE, p_seq: 4 });
    state.rpc.mockResolvedValue(returned("caseNotFound"));
    await expect(markCaseSeen(CASE, 4)).rejects.toSatisfy(
      (error) => refusalCode(error) === "caseNotFound",
    );
  });

  it("CNS-8 openMinorAppeal sends the statement and answers who reads it; each refusal is the door's own, and an unknown answer is malformed", async () => {
    state.rpc.mockResolvedValue(ok({ ok: true, appeal: "reading" }));
    expect(await openMinorAppeal("I am an adult.")).toBe("reading");
    expect(state.rpc).toHaveBeenLastCalledWith("minor_appeal_open", {
      p_statement: "I am an adult.",
    });
    state.rpc.mockResolvedValue(ok({ ok: true, appeal: "person" }));
    expect(await openMinorAppeal("I am an adult.")).toBe("person");
    for (const code of ["alreadyAppealed", "appealWindowClosed", "notRefused", "badValue"]) {
      state.rpc.mockResolvedValue(returned(code));
      await expect(openMinorAppeal("I am an adult.")).rejects.toSatisfy(
        (error) => refusalCode(error) === code,
      );
    }
    state.rpc.mockResolvedValue(ok({ ok: true, appeal: "kept" }));
    await expect(openMinorAppeal("I am an adult.")).rejects.toBeInstanceOf(ReaderError);
  });
});
