import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import type { RouteAnswer, RouteInit, RoutePath } from "@/lib/route-client";
import { ReaderError } from "@/lib/reader-failure";
import { refusalText } from "@/lib/refusal";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  answer: { kind: "signedOut" } as RouteAnswer,
  calls: [] as { path: RoutePath; init: RouteInit | undefined }[],
}));
vi.mock("@/lib/supabase-door", () => ({ rpc: state.rpc }));
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: async (path: RoutePath, init?: RouteInit) => {
    state.calls.push({ path, init });
    return state.answer;
  },
}));

import {
  callLanguageTest,
  languageAiCode,
  languageAiRefusal,
  setLanguageAiApproval,
} from "./language-ai-service";

const RUN = "22222222-2222-4222-8222-222222222222";

function answered(status: number, payload: Record<string, unknown>): RouteAnswer {
  return {
    kind: "answered",
    status,
    ok: status >= 200 && status < 300,
    payload,
    error: typeof payload["error"] === "string" ? payload["error"] : null,
    detail: typeof payload["detail"] === "string" ? payload["detail"] : null,
    headers: new Headers(),
    bytes: null,
  };
}

const words = (failure: unknown) =>
  refusalText(languageAiRefusal(failure), (key) => en[key], undefined, "en");

beforeEach(() => {
  state.rpc.mockReset();
  state.calls = [];
});

describe("LTR-3 the switch's and the test's calls", () => {
  it("LAS-1 the switch sends the language and on or off and answers the door's on", async () => {
    state.rpc.mockResolvedValueOnce({ data: { ok: true, on: false }, error: null });
    expect(await setLanguageAiApproval("am", false)).toBe(false);
    expect(state.rpc).toHaveBeenCalledWith("admin_set_language_ai_approval", {
      p_lang: "am",
      p_on: false,
    });
    state.rpc.mockResolvedValueOnce({ data: { ok: true }, error: null });
    await expect(setLanguageAiApproval("am", true)).rejects.toBeInstanceOf(ReaderError);
  });

  it("LAS-2 testNotPassed is worded by each detail with its next step", async () => {
    for (const detail of ["none", "running", "failed", "abandoned", "outdated"] as const) {
      state.rpc.mockResolvedValueOnce({
        data: null,
        error: { code: "P0D01", message: `testNotPassed:${detail}`, details: "", hint: "" },
      });
      const failure: unknown = await setLanguageAiApproval("am", true).catch((e: unknown) => e);
      expect(words(failure)).toBe(
        en[`admin.translations.aiApproval.error.testNotPassed.${detail}`],
      );
    }
  });

  it("LAS-3 the first call sends the language alone, later calls the run, and a step is read whole", async () => {
    const signal = new AbortController().signal;
    state.answer = answered(200, {
      run: RUN,
      state: "running",
      done: 25,
      total: 200,
      counts: null,
    });
    expect(await callLanguageTest({ lang: "am", run: null, signal })).toEqual({
      kind: "step",
      step: { run: RUN, state: "running", done: 25, total: 200, counts: null },
    });
    await callLanguageTest({ lang: "am", run: RUN, signal });
    expect(state.calls.map((call) => [call.path, call.init?.method, call.init?.json])).toEqual([
      ["/api/translate-test", "POST", { lang: "am" }],
      ["/api/translate-test", "POST", { lang: "am", run: RUN }],
    ]);
  });

  it("LAS-4 a refusal keeps the run it carries and is read by its code", async () => {
    const signal = new AbortController().signal;
    for (const [status, code] of [
      [404, "unknownRun"],
      [409, "runAbandoned"],
      [409, "featureOff"],
      [503, "providerUnavailable"],
      [409, "reviewUnavailable"],
      [409, "sampleTooSmall"],
    ] as const) {
      state.answer = answered(status, { error: code, run: RUN });
      const call = await callLanguageTest({ lang: "am", run: null, signal });
      if (call.kind !== "failed") throw new Error("expected a failed call");
      expect(call.run).toBe(RUN);
      expect(languageAiCode(call.failure)).toBe(code);
    }
  });

  it("LAS-5 the dial's refusal says when to try again", async () => {
    const later = new Date(Date.now() + 3_600_000).toISOString();
    state.answer = answered(429, { error: "rateLimited", run: RUN, resetsAt: later });
    const call = await callLanguageTest({
      lang: "am",
      run: RUN,
      signal: new AbortController().signal,
    });
    if (call.kind !== "failed") throw new Error("expected a failed call");
    const text = words(call.failure);
    expect(text.startsWith(en["admin.error.rateLimitedWhen"].split("{when}")[0] ?? "")).toBe(true);
    expect(text).not.toContain("{when}");
    expect(text).not.toBe(en["admin.error.rateLimited"]);
  });

  it("LAS-6 a left page's call answers left, never a failure", async () => {
    const abort = new AbortController();
    abort.abort();
    state.answer = { kind: "unreachable", reason: "aborted" };
    expect(await callLanguageTest({ lang: "am", run: RUN, signal: abort.signal })).toEqual({
      kind: "left",
    });
  });
});
