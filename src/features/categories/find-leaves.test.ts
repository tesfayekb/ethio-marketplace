import { beforeEach, describe, expect, it, vi } from "vitest";

const route = vi.hoisted(() => ({ call: vi.fn() }));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: route.call,
}));

const { findLeaves } = await import("./find-leaves");

/** Lane L5C — FLV-1 and FLV-2: who asks the finder, and what a typed look leaves out. */

const hits = async (typed?: { market: string | null }) =>
  (await findLeaves("lamp", "en", new AbortController().signal, typed)).map((hit) => hit.leafId);
const asked = () => String(route.call.mock.calls.at(-1)?.[0]);

beforeEach(() => {
  route.call.mockReset().mockResolvedValue({
    kind: "answered",
    ok: true,
    payload: {
      results: [
        { leaf_id: "c-1", live: true, matches: [] },
        { leaf_id: "c-2", live: false, matches: [] },
        { leaf_id: "c-3", matches: [] },
      ],
    },
  });
});

describe("the catalog finder's one reader", () => {
  it("FLV-1 a look from the search box says it is typed, names the country and leaves out a category with no ad", async () => {
    expect(await hits({ market: "KE" })).toEqual(["c-1", "c-3"]);
    expect(asked()).toBe("/api/catalog/find?q=lamp&lang=en&for=typing&market=KE");
    await hits({ market: null });
    expect(asked()).toBe("/api/catalog/find?q=lamp&lang=en&for=typing");
  });

  it("FLV-2 any other look asks as before and keeps every category: an ad may be posted in an empty one", async () => {
    expect(await hits()).toEqual(["c-1", "c-2", "c-3"]);
    expect(asked()).toBe("/api/catalog/find?q=lamp&lang=en");
  });
});
