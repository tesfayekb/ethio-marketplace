import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readerFailure } from "@/lib/reader-failure";

// DEC-261 — the session reaches route calls through the client's door (copied from
// attribute-options.test.ts).
vi.mock("@/lib/supabase-door", () => ({
  currentSession: async () => ({ session: { access_token: "t" }, failed: false }),
}));

import { forgetAttributeOptions, loadAttributeOptions } from "./attribute-options";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
const offered = () =>
  json({ version: "v", options: [{ value: "petrol", label_en: "Petrol" }] }, 200);
const classOf = (read: Awaited<ReturnType<typeof loadAttributeOptions>>) =>
  read.ok ? null : readerFailure(read.failure).class;

beforeEach(() => forgetAttributeOptions());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("INC-1356 the field-choices reader keeps what failed", () => {
  it("UFO-1 an unreachable read answers its network failure, never a list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const read = await loadAttributeOptions("a1");
    expect(read.ok).toBe(false);
    expect(classOf(read)).toBe("network");
  });
  it("UFO-2 a refused read answers its refusal", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => json({ error: "unknownAttribute" }, 400)),
    );
    const read = await loadAttributeOptions("a1");
    expect(read.ok).toBe(false);
    expect(classOf(read)).toBe("refused");
  });
  it("UFO-3 an answer without its list answers malformed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => json({ version: "v" }, 200)),
    );
    const read = await loadAttributeOptions("a1");
    expect(read.ok).toBe(false);
    expect(classOf(read)).toBe("malformed");
  });
  it("UFO-4 K4: an expired copy and a failing read judge nothing with freshOnly, and are held without it", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => offered()),
    );
    vi.useFakeTimers({ now: Date.now() });
    await loadAttributeOptions("a1");
    vi.setSystemTime(Date.now() + 61_000);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const fresh = await loadAttributeOptions("a1", { freshOnly: true });
    expect(fresh).toMatchObject({ ok: false, held: null });
    const kept = await loadAttributeOptions("a1");
    expect(kept.ok ? null : kept.held?.map((option) => option.value)).toEqual(["petrol"]);
  });
});

/** LWM — a question's choices are its market's; a choice the ad already holds stays, with its words. */
describe("the choices by market", () => {
  function serve(wholeStatus = 200) {
    const asked: string[] = [];
    const option = (value: string) => ({ value, label_en: value.toUpperCase() });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = new URL(String(input), "http://x");
        asked.push(url.search);
        if (url.search === "") {
          return wholeStatus === 200
            ? json({ version: "v", options: [option("a"), option("b")] }, 200)
            : json({ error: "internal error" }, wholeStatus);
        }
        return json({ version: "v", options: [option("a")], retired: [option("old")] }, 200);
      }),
    );
    return asked;
  }
  const valuesOf = (read: Awaited<ReturnType<typeof loadAttributeOptions>>) =>
    read.ok ? read.options.map((option) => option.value) : null;

  it("UFO-8 the market's list alone while the ad holds one of it, a switched-off one or a written one", async () => {
    const asked = serve();
    for (const held of [[], ["a"], ["old"], ["other"]]) {
      expect(valuesOf(await loadAttributeOptions("a1", { market: "KE", held }))).toEqual(["a"]);
    }
    expect(asked).toEqual(["?market=KE"]);
    expect(valuesOf(await loadAttributeOptions("a1"))).toEqual(["a", "b"]);
  });

  it("UFO-9 a held choice the market does not offer is listed with its words", async () => {
    serve();
    const read = await loadAttributeOptions("a1", { market: "KE", held: ["b"] });
    expect(valuesOf(read)).toEqual(["a", "b"]);
    expect(read.ok && read.options[1]?.labelEn).toBe("B");
  });

  it("UFO-10 when every market's list cannot be read a judge gets the failure, a screen the market's list", async () => {
    serve(500);
    const judge = await loadAttributeOptions("a1", { market: "KE", held: ["b"], freshOnly: true });
    expect(classOf(judge)).toBe("server");
    expect(valuesOf(await loadAttributeOptions("a1", { market: "KE", held: ["b"] }))).toEqual([
      "a",
    ]);
  });
});
