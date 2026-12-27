import { randomBytes, randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fakeDesk, Refused, type FakeRow } from "@/server/desk/writer-fixture";
import type { JobRun } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x4 (contract 7) — THE DAILY JOB `desk-learn`, DLN-1 to DLN-5, through the real
 * gateway: the switch, the provider and the audit writer are fakes.
 */
const state = vi.hoisted(() => ({
  answers: [] as string[],
  requests: [] as string[],
}));
vi.mock("@/server/ai/meter", async (original) => ({
  ...(await original<typeof import("@/server/ai/meter")>()),
  aiGate: async () => ({ on: true }),
  recordAiSpend: async () => undefined,
}));
vi.mock("@/server/stand-in", () => ({ standInMode: () => false }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: async () => ({ error: null }) },
}));

const { learnWork } = await import("@/server/desk/learn");

beforeEach(() => {
  state.answers = [];
  state.requests = [];
  vi.stubEnv("GEMINI_API_KEY", randomBytes(16).toString("hex"));
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", async (_url: unknown, init?: { body?: unknown }) => {
    state.requests.push(String(init?.body ?? ""));
    const text = state.answers.shift();
    if (text === undefined) return new Response("{}", { status: 500 });
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
      status: 200,
    });
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const said = (same: number, worth = "yes", question = "", answer = "") =>
  JSON.stringify({ same, worth, question, answer });
const request = (): FakeRow => ({
  id: randomUUID(),
  subject: "Renewing",
  letter: "How do I renew?",
  reply: "Open your ad and renew it.",
  country: "XK",
});
const proposalId = randomUUID();

/** The job over `requests` with one approved answer and one open proposal. */
async function run(requests: FakeRow[], record: (args: FakeRow) => unknown = () => "nothing") {
  const lines: string[] = [];
  const fake = fakeDesk(
    {
      desk_answers: [{ key: "post", language: "en", question: "How do I post?", is_on: true }],
      desk_proposals: [{ id: proposalId, state: "open", question: "How do I renew?", times: 1 }],
    },
    { desk_learn_claim: () => requests, desk_learn_record: record },
  );
  const job: JobRun = {
    admin: fake.admin,
    log: (line) => lines.push(line),
    now: () => 0,
    counts: { asked: 0, clean: 0, imitates: 0, unavailable: 0 },
  };
  await learnWork(job);
  return { records: fake.sent("desk_learn_record"), counts: job.counts, lines };
}

describe("DLN — the daily job over answered help requests", () => {
  it("DLN-1 a question a proposal asks already is counted on it", async () => {
    // the approved answer is number 1, the open proposal number 2
    state.answers = [said(2)];
    const row = request();
    const { records } = await run([row], () => "counted");
    expect(records).toEqual([{ p_case: row["id"], p_proposal: proposalId }]);
    expect(state.requests[0]).toContain("2. ");
  });

  it("DLN-2 a question an approved answer answers is written nowhere", async () => {
    state.answers = [said(1)];
    const row = request();
    const { records, counts } = await run([row]);
    expect(records).toEqual([{ p_case: row["id"] }]);
    expect(counts).toMatchObject({ asked: 1, clean: 1, unavailable: 0 });
  });

  it("DLN-3 a new question becomes a proposal with its question on one line", async () => {
    state.answers = [said(0, "yes", "How do I\nmark an ad sold?", "Open the ad.\nMark it sold.")];
    const row = request();
    const { records } = await run([row], () => "proposed");
    expect(records).toEqual([
      {
        p_case: row["id"],
        p_question: "How do I mark an ad sold?",
        p_answer: "Open the ad.\nMark it sold.",
      },
    ]);
  });

  it("DLN-4 a text with a name, an address or a number is refused and nothing is recorded; the next request is still read", async () => {
    const refused = [
      "Ask @abebe_k.",
      "Write to abebe@elsewhere.test.",
      "The code is 123456.",
      "Call 09 11 22 33 44.",
      "See https://elsewhere.test.",
    ];
    state.answers = [...refused.map((text) => said(0, "yes", "A question?", text)), said(1)];
    const rows = [...refused, "last"].map(() => request());
    const { records, counts } = await run(rows);
    expect(records).toEqual([{ p_case: rows.at(-1)?.["id"] }]);
    expect(counts).toMatchObject({ asked: 6, clean: 1, unavailable: 5 });
  });

  it("DLN-5 worth no records the request as read; a call or a record that fails is counted and the next is read, with counts alone in the line", async () => {
    state.answers = [said(0, "no")];
    const first = request();
    expect((await run([first])).records).toEqual([{ p_case: first["id"] }]);

    const rows = [request(), request(), request()];
    // the first request's call fails, the second's record fails, the third is read
    state.requests = [];
    vi.stubGlobal("fetch", async () => {
      state.requests.push("");
      if (state.requests.length === 1) return new Response("{}", { status: 500 });
      const text = said(0, "no");
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), {
        status: 200,
      });
    });
    let records = 0;
    const done = await run(rows, () => (++records === 1 ? new Refused("failed") : "nothing"));
    expect(done.records.map((args) => args["p_case"])).toEqual([rows[1]?.["id"], rows[2]?.["id"]]);
    expect(done.counts).toMatchObject({ asked: 3, clean: 1, unavailable: 2 });
    expect(done.lines).toEqual(["[desk-learn] read 3 kept 1 failed 2"]);
  });
});
