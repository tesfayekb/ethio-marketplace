import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RouteAnswer } from "@/lib/route-client";

import { bundleEtag, bundleUrl, fetchUiBundle } from "./bundle";

const mocks = vi.hoisted(() => ({ callRoute: vi.fn(), rpc: vi.fn() }));

vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: mocks.callRoute,
}));
vi.mock("@/lib/supabase-door", () => ({ rpc: mocks.rpc }));

function answered(
  status: number,
  ok: boolean,
  payload: Record<string, unknown> | null,
): RouteAnswer {
  return {
    kind: "answered",
    status,
    ok,
    payload,
    error: null,
    detail: null,
    headers: new Headers(),
    bytes: null,
  };
}

beforeEach(() => {
  mocks.callRoute.mockReset();
  mocks.rpc.mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** DEC-026 coverage for U4i ④ — the cache validator. */
describe("④ bundle ETag", () => {
  it("is a strong validator that carries the language and the version", () => {
    expect(bundleEtag("am", "abc123")).toBe('"am.abc123"');
    expect(bundleEtag("am", "abc123").startsWith("W/")).toBe(false);
  });

  it("separates languages that share a version hash", () => {
    expect(bundleEtag("am", "same")).not.toBe(bundleEtag("om", "same"));
  });

  it("changes whenever the data version changes", () => {
    expect(bundleEtag("am", "v1")).not.toBe(bundleEtag("am", "v2"));
  });

  it("degrades to an explicit unknown rather than an empty tag", () => {
    expect(bundleEtag("am", "")).toBe('"am.unknown"');
  });

  it("encodes the language into the endpoint path", () => {
    expect(bundleUrl("am")).toBe("/api/i18n/am");
    expect(bundleUrl("zxx-mo")).toBe("/api/i18n/zxx-mo");
  });
});

describe("the UI bundle reads through the one route reader (INC-1380)", () => {
  it("UIB-1 a successful route answer gives its bundle without calling the RPC", async () => {
    mocks.callRoute.mockResolvedValue(
      answered(200, true, { bundle: { written: { greeting: "ሰላም" }, copied: {} } }),
    );

    await expect(fetchUiBundle("am")).resolves.toEqual({
      bundle: { written: { greeting: "ሰላም" }, copied: {} },
      reason: null,
    });
    expect(mocks.callRoute).toHaveBeenCalledWith("/api/i18n/am", { auth: "none" });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("UIB-2 a 503 answer warns and gives the RPC bundle", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    mocks.callRoute.mockResolvedValue(answered(503, false, null));
    mocks.rpc.mockResolvedValue({
      data: { written: {}, copied: { greeting: "ሰላም" } },
      error: null,
    });

    await expect(fetchUiBundle("am")).resolves.toEqual({
      bundle: { written: {}, copied: { greeting: "ሰላም" } },
      reason: null,
    });
    expect(warning).toHaveBeenCalledWith("[i18n] bundle route am → 503; falling back to rpc");
    expect(mocks.rpc).toHaveBeenCalledWith("get_ui_bundle_parts", { p_lang: "am" });
  });

  it("UIB-3 an unreachable answer warns and gives the RPC bundle", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    mocks.callRoute.mockResolvedValue({ kind: "unreachable", reason: "network" });
    mocks.rpc.mockResolvedValue({
      data: { written: { greeting: "Hello" }, copied: {} },
      error: null,
    });

    await expect(fetchUiBundle("en")).resolves.toEqual({
      bundle: { written: { greeting: "Hello" }, copied: {} },
      reason: null,
    });
    expect(warning).toHaveBeenCalledWith("[i18n] bundle route en → network; falling back to rpc");
    expect(mocks.rpc).toHaveBeenCalledWith("get_ui_bundle_parts", { p_lang: "en" });
  });
});
