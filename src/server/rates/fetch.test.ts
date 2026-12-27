import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchRates, parseRates } from "./fetch";

/** Stage 5 (DEC-857) — RTF: the adapter to the rate service. The answer's shape is the provider's documented one. */
const good = {
  result: "success",
  documentation: "https://www.exchangerate-api.com/docs",
  terms_of_use: "https://www.exchangerate-api.com/terms",
  time_last_update_unix: 1_798_243_201,
  time_last_update_utc: "Sat, 26 Dec 2026 00:00:01 +0000",
  time_next_update_unix: 1_798_329_601,
  time_next_update_utc: "Sun, 27 Dec 2026 00:00:01 +0000",
  base_code: "USD",
  conversion_rates: { USD: 1, KES: 129.5, NGN: 1450.25 },
};
const calls = vi.fn<typeof fetch>();

beforeEach(() => {
  calls.mockReset();
  vi.stubGlobal("fetch", calls);
  vi.stubEnv("EXCHANGE_RATE_API_KEY", "scratch-key");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("the exchange rate service (DEC-857)", () => {
  it("RTF-1 the answer becomes its own day and its rates; another base, a rate that is no positive number, a refusal or a bare base is unusable", () => {
    expect(parseRates(good)).toEqual({ day: "2026-12-26", rates: good.conversion_rates });
    for (const wrong of [
      { ...good, base_code: "EUR" },
      { ...good, conversion_rates: { USD: 1, KES: "129.5" } },
      { ...good, conversion_rates: { USD: 1, KES: 0 } },
      { ...good, conversion_rates: { USD: 1 } },
      { ...good, time_last_update_unix: undefined },
      { result: "error", "error-type": "invalid-key" },
      null,
    ])
      expect(parseRates(wrong)).toBeNull();
  });

  it("RTF-2 without a key nothing is asked", async () => {
    vi.stubEnv("EXCHANGE_RATE_API_KEY", " ");
    expect(await fetchRates()).toEqual({ kind: "not_configured" });
    expect(calls).not.toHaveBeenCalled();
  });

  it("RTF-3 one call, with the key in its header and in no address", async () => {
    calls.mockResolvedValueOnce(Response.json(good));
    expect(await fetchRates()).toMatchObject({ kind: "rates", day: "2026-12-26" });
    expect(calls).toHaveBeenCalledTimes(1);
    const [url, init] = calls.mock.calls[0] ?? [];
    expect(String(url)).not.toContain("scratch-key");
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer scratch-key");
  });

  it("RTF-4 each failure has its own reason", async () => {
    const failed = async () => await fetchRates();
    calls.mockResolvedValueOnce(Response.json({ result: "error" }, { status: 403 }));
    expect(await failed()).toEqual({ kind: "failed", why: "refused" });
    calls.mockResolvedValueOnce(new Response("", { status: 502 }));
    expect(await failed()).toEqual({ kind: "failed", why: "unavailable" });
    calls.mockResolvedValueOnce(new Response("<html>"));
    expect(await failed()).toEqual({ kind: "failed", why: "unusable_answer" });
    calls.mockResolvedValueOnce(Response.json({ ...good, base_code: "EUR" }));
    expect(await failed()).toEqual({ kind: "failed", why: "unusable_answer" });
    calls.mockRejectedValueOnce(new DOMException("late", "TimeoutError"));
    expect(await failed()).toEqual({ kind: "failed", why: "timeout" });
    calls.mockRejectedValueOnce(new TypeError("fetch failed"));
    expect(await failed()).toEqual({ kind: "failed", why: "unavailable" });
  });
});
