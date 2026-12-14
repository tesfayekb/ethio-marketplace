import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CALL_DEADLINES_MS } from "@/lib/call-deadline";

import type { LanguageRow } from "./translations-service";
import { PSEUDO_IN_FLIGHT, usePseudoGenerate, useUsageMap } from "./use-translations";

const pseudo = vi.hoisted(() => ({
  rows: [] as { key: string; value: string | null; orphaned: boolean }[],
  write: vi.fn<(input: { key: string; value: string }) => Promise<void>>(),
}));
vi.mock("./translations-service", async (original) => ({
  ...(await original<typeof import("./translations-service")>()),
  ensurePseudoLanguage: async () => undefined,
  fetchAllTranslationRows: async () => pseudo.rows,
  writePseudoRow: (input: { key: string; value: string }) => pseudo.write(input),
}));

/**
 * INC-1304 (cursor-bundle-8a) — the "used on" map, a static asset, is read under its class's
 * deadline (src/lib/call-deadline.ts): the fetch carries the deadline's signal, and a read that
 * runs past it fails as the network's failure, never hangs.
 */
function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return createElement(QueryClientProvider, { client }, children);
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useUsageMap (INC-1304)", () => {
  it("UTU-1 the map is read with the deadline's signal and answers its keys", async () => {
    const fetchSpy = vi.fn(
      async (_input: string, _init?: RequestInit) =>
        new Response(JSON.stringify({ keys: { "a.b": ["src/x.tsx"] } }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchSpy);
    const { result } = renderHook(() => useUsageMap(), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ "a.b": ["src/x.tsx"] });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [input, init] = fetchSpy.mock.calls[0] ?? [];
    expect(input).toBe("/i18n-usage.json");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(init?.headers).toEqual({ Accept: "application/json" });
  });

  it("UTU-2 a read that runs past the read class's deadline fails, never hangs", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.stubGlobal(
      "fetch",
      vi.fn(
        (_input: string, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
          }),
      ),
    );
    const { result } = renderHook(() => useUsageMap(), { wrapper });
    // The hook's own one retry runs past the deadline too.
    await vi.advanceTimersByTimeAsync(2 * CALL_DEADLINES_MS.read + 2_000);
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(String(result.current.error)).toContain("deadline");
  });

  it("UTU-3 a refused read is a failure, never an empty map", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 404 })),
    );
    const { result } = renderHook(() => useUsageMap(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true), { timeout: 4_000 });
    expect(result.current.data).toBeUndefined();
  });
});

const BASE_ROW: LanguageRow = {
  code: "en",
  nameEn: "English",
  nameNative: "English",
  rtl: false,
  isBase: true,
  enabledAdmin: true,
  enabledPublic: true,
  sort: 0,
  aiApproval: false,
  aiApprovalShutAt: null,
  aiTest: null,
};

describe("usePseudoGenerate (INC-1612)", () => {
  it("PSN-1 writes overlap up to six, progress reaches the total, a refused or empty key is named and the rest go on", async () => {
    pseudo.rows = [
      ...Array.from({ length: 20 }, (_, i) => ({ key: `k.${i}`, value: `v${i}`, orphaned: false })),
      { key: "k.empty", value: "", orphaned: false },
      { key: "k.gone", value: "x", orphaned: true },
    ];
    let inFlight = 0;
    let most = 0;
    pseudo.write.mockImplementation(async ({ key }) => {
      inFlight += 1;
      most = Math.max(most, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 1));
      inFlight -= 1;
      if (key === "k.3") throw new Error("refused");
    });
    const progress: [number, number][] = [];
    const { result } = renderHook(() => usePseudoGenerate(), { wrapper });
    const summary = await result.current.mutateAsync({
      roster: [BASE_ROW],
      transform: (source) => `[${source}]`,
      onProgress: (done, total) => progress.push([done, total]),
    });
    expect(PSEUDO_IN_FLIGHT).toBe(6);
    expect(most).toBe(6);
    expect(pseudo.write).toHaveBeenCalledTimes(20);
    expect(pseudo.write).toHaveBeenCalledWith({ key: "k.0", value: "[v0]" });
    expect(summary).toEqual({
      written: 19,
      failed: 2,
      total: 21,
      failedKeys: expect.arrayContaining(["k.3", "k.empty"]),
    });
    expect(summary.failedKeys).toHaveLength(2);
    expect(progress).toHaveLength(21);
    expect(progress.at(-1)).toEqual([21, 21]);
    expect(progress.map(([done]) => done)).toEqual(Array.from({ length: 21 }, (_, i) => i + 1));
  });
});
