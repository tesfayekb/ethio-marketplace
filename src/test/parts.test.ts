import { describe, expect, it } from "vitest";

import { MOST_PAGES, parts } from "../../e2e/helpers/parts";

describe("parts — a walk of a growing list, in bounded parts (INC-1556)", () => {
  it("WPT-1 the parts keep the list's order and hold each item once", () => {
    const items = Array.from({ length: 23 }, (_, i) => `/admin/s${i}`);
    const cut = parts(items, 3);
    expect(cut.flat()).toEqual(items);
    for (const part of cut) expect(part.length).toBeLessThanOrEqual(3);
  });

  it("WPT-2 the last part is shorter when the list does not divide", () => {
    expect(parts([1, 2, 3, 4, 5, 6, 7], 3)).toEqual([[1, 2, 3], [4, 5, 6], [7]]);
    expect(parts([1, 2, 3, 4, 5, 6], 3)).toEqual([
      [1, 2, 3],
      [4, 5, 6],
    ]);
  });

  it("WPT-3 a size below 1, above the bound or not whole throws", () => {
    expect(() => parts([1], 0)).toThrow(/from 1 to 6/);
    expect(() => parts([1], MOST_PAGES + 1)).toThrow(/from 1 to 6/);
    expect(() => parts([1], 2.5)).toThrow(/from 1 to 6/);
    expect(parts([1], MOST_PAGES)).toEqual([[1]]);
  });

  it("WPT-4 an empty list gives no part", () => {
    expect(parts([], 3)).toEqual([]);
  });
});
