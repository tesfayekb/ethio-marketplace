import { randomBytes, randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { taskDeadlineMs } from "@/server/ai/gateway";
import { LEASE_SECONDS, type Admin } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x3 (contract 11, INC-1732) — THE MINUTE RUN'S CLAIMS AGAINST ITS LEASE, through
 * the real under-18 work, desk assistant and gateway: each stand-in call takes the whole deadline of
 * its task, and the run claims nothing more once less than that is left.
 */
const state = vi.hoisted(() => ({ now: 0, takes: 0 }));
vi.mock("@/server/ai/meter", async (original) => ({
  ...(await original<typeof import("@/server/ai/meter")>()),
  aiGate: async () => ({ on: true }),
  recordAiSpend: async () => undefined,
}));
vi.mock("@/server/stand-in", () => ({ standInMode: () => false }));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: async () => ({ error: null }) },
}));
vi.mock("@/server/desk/case-mail", () => ({
  caseReplyMailWork: async () => ({ sent: 0, unsent: 0 }),
}));

const { caseMinuteWork } = await import("@/server/jobs/case-minute");

beforeEach(() => {
  state.now = 0;
  vi.stubEnv("GEMINI_API_KEY", randomBytes(16).toString("hex"));
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", async () => {
    state.now += state.takes;
    const text = JSON.stringify({
      outcome: "clear",
      quote: "",
      reason: "notStated",
      note: "Read.",
    });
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

function adminOf() {
  const names: string[] = [];
  const admin: Admin = {
    rpc: async (name: string) => {
      names.push(name);
      if (name === "minor_check_claim")
        return {
          data: [
            { id: randomUUID(), claim: randomUUID(), own: "I am 15", before: null, min_age: 18 },
          ],
          error: null,
        };
      if (
        name === "minor_appeal_claim" ||
        name === "desk_assist_claim" ||
        name === "desk_write_claim"
      )
        return { data: [], error: null };
      return { data: name === "age_words_next" ? [] : "recorded", error: null };
    },
  } as never;
  const claims = () => names.filter((name) => name.endsWith("_claim"));
  const run = { admin, now: () => state.now } as Parameters<typeof caseMinuteWork>[0];
  return { run, claims };
}

describe("HLE — the minute run and its lease", () => {
  it("HLE-1 with slow calls the run claims nothing once less than one call's deadline is left of its lease", async () => {
    const lease = LEASE_SECONDS * 1000;
    state.takes = 0;
    const quick = adminOf();
    await caseMinuteWork(quick.run, lease);
    expect(quick.claims()).toEqual([
      "minor_check_claim",
      "minor_appeal_claim",
      "desk_assist_claim",
      "desk_write_claim",
    ]);

    state.takes = lease - taskDeadlineMs("desk_sort") + 1;
    state.now = 0;
    const slow = adminOf();
    await caseMinuteWork(slow.run, lease);
    expect(slow.claims()).not.toContain("desk_assist_claim");

    state.now = lease;
    const none = adminOf();
    await caseMinuteWork(none.run, lease);
    expect(none.claims()).toEqual([]);
  });
});
