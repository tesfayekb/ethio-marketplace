import { describe, expect, it } from "vitest";

import { TEST_SET_LIMITS } from "./safety-service";
import { readTestSetFile, testSetCalls } from "./test-set-file";

/** Harmless placeholder items, built here; never a real test item. */
const item = (n: number) => ({
  material: { title: `scratch ${n}` },
  expected: "pass",
  family: "scratch",
});

describe("the test set's file (lane LQ)", () => {
  it("TSF-1 a JSON array of objects with material, expected and family is read whole, a byte-order mark dropped", () => {
    const items = [item(1), { ...item(2), photos: [] }];
    expect(readTestSetFile(`\uFEFF${JSON.stringify(items)}`)).toEqual({ ok: true, items });
  });

  it("TSF-2 text that is not JSON, or JSON that is not an array, is a bad file", () => {
    expect(readTestSetFile("not json")).toEqual({ ok: false, reason: "badFile" });
    expect(readTestSetFile(JSON.stringify({ items: [item(1)] }))).toEqual({
      ok: false,
      reason: "badFile",
    });
  });

  it("TSF-3 an empty array holds no items; more than the draft's limit is too many", () => {
    expect(readTestSetFile("[]")).toEqual({ ok: false, reason: "empty" });
    const many = Array.from({ length: TEST_SET_LIMITS.draftItems + 1 }, (_, n) => item(n));
    expect(readTestSetFile(JSON.stringify(many))).toEqual({
      ok: false,
      reason: "tooMany",
      max: TEST_SET_LIMITS.draftItems,
    });
  });

  it("TSF-4 an item that is not an object, or lacks material, expected or family, is refused by its place", () => {
    expect(readTestSetFile(JSON.stringify([item(1), "x"]))).toEqual({
      ok: false,
      reason: "badItem",
      place: 2,
    });
    expect(
      readTestSetFile(JSON.stringify([item(1), item(2), { material: {}, expected: "pass" }])),
    ).toEqual({
      ok: false,
      reason: "badItem",
      place: 3,
    });
    expect(readTestSetFile(JSON.stringify([[1]]))).toEqual({
      ok: false,
      reason: "badItem",
      place: 1,
    });
  });

  it("TSF-5 the items go in calls of the door's largest size, in order", () => {
    const items = Array.from({ length: TEST_SET_LIMITS.callItems * 2 + 3 }, (_, n) => item(n));
    const calls = testSetCalls(items);
    expect(calls.map((call) => call.length)).toEqual([
      TEST_SET_LIMITS.callItems,
      TEST_SET_LIMITS.callItems,
      3,
    ]);
    expect(calls.flat()).toEqual(items);
  });
});
