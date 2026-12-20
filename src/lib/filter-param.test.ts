import { describe, expect, it } from "vitest";

import {
  FILTER_PARAM_MAX_ITEMS,
  formatFilterParam,
  parseFilterParam,
  readParamNumber,
  writeParamNumber,
  type FilterParamItem,
} from "./filter-param";

describe("the address form of a list's filters (L5A1)", () => {
  it("FPAR-1 items round-trip: an answer, a range with either side empty, in the order given", () => {
    const items: FilterParamItem[] = [
      { key: "fuel", kind: "is", value: "diesel" },
      { key: "year", kind: "range", min: 2010, max: 2020 },
      { key: "mileage_km", kind: "range", max: 90000.5 },
      { key: "seats", kind: "range", min: 5 },
      { key: "gear-box", kind: "is", value: "5" },
    ];
    const text = formatFilterParam(items);
    expect(text).toBe("fuel:diesel;year:2010..2020;mileage_km:..90000.5;seats:5..;gear-box:5");
    expect(parseFilterParam(text)).toEqual({ items, dropped: [] });
    expect(parseFilterParam("")).toEqual({ items: [], dropped: [] });
    expect(formatFilterParam([])).toBe("");
  });

  it("FPAR-2 a bad part is dropped and named by its key or its place, never by its text; the rest stands", () => {
    const read = parseFilterParam(
      "fuel:diesel;<script>;year:20x0..;:orphan;colour;seats:..;kind:a b",
    );
    expect(read.items).toEqual([{ key: "fuel", kind: "is", value: "diesel" }]);
    expect(read.dropped).toEqual(["f#2", "f:year", "f#4", "f#5", "f:seats", "f:kind"]);
    expect(read.dropped.join(" ")).not.toContain("<");
  });

  it("FPAR-3 a repeated key keeps its first item and names the others dropped", () => {
    expect(parseFilterParam("fuel:diesel;fuel:petrol;fuel:1..2")).toEqual({
      items: [{ key: "fuel", kind: "is", value: "diesel" }],
      dropped: ["f:fuel", "f:fuel"],
    });
    expect(
      formatFilterParam([
        { key: "fuel", kind: "is", value: "diesel" },
        { key: "fuel", kind: "is", value: "petrol" },
      ]),
    ).toBe("fuel:diesel");
  });

  it("FPAR-4 nine items keep the first eight and name the ninth dropped", () => {
    const nine = Array.from({ length: 9 }, (_, index) => `k${index}:v${index}`).join(";");
    const read = parseFilterParam(nine);
    expect(read.items).toHaveLength(FILTER_PARAM_MAX_ITEMS);
    expect(read.items.map((item) => item.key)).toEqual([
      "k0",
      "k1",
      "k2",
      "k3",
      "k4",
      "k5",
      "k6",
      "k7",
    ]);
    expect(read.dropped).toEqual(["f:k8"]);
    const items = Array.from(
      { length: 9 },
      (_, index): FilterParamItem => ({ key: `k${index}`, kind: "is", value: "v" }),
    );
    expect(formatFilterParam(items).split(";")).toHaveLength(FILTER_PARAM_MAX_ITEMS);
  });

  it("FPAR-5 a key or a value holds only a-z 0-9 _ -; a number is finite and not negative; a lowest above the highest is dropped", () => {
    for (const bad of [
      "Fuel:diesel",
      "fuel:Diesel",
      "fu el:x",
      "fuel:di.esel",
      "fuel:ዲዝል",
      "year:-1..5",
      "year:1e3..",
      "year:..Infinity",
      "year:NaN..",
      "year:1...2",
      "year:9..3",
      "year:1..2..3",
      `${"k".repeat(41)}:v`,
      `k:${"v".repeat(41)}`,
    ]) {
      const read = parseFilterParam(bad);
      expect(read.items, bad).toEqual([]);
      expect(read.dropped, bad).toHaveLength(1);
    }
    expect(readParamNumber("0")).toBe(0);
    expect(readParamNumber("12.50")).toBe(12.5);
    expect(readParamNumber(".5")).toBeNull();
    expect(readParamNumber("9".repeat(400))).toBeNull();
    expect(writeParamNumber(1e21)).toBeNull();
    expect(writeParamNumber(1e-7)).toBeNull();
    expect(writeParamNumber(-1)).toBeNull();
    expect(writeParamNumber(Number.NaN)).toBeNull();
    expect(writeParamNumber(0.25)).toBe("0.25");
    // What has no address form is left out, never written wrong.
    expect(
      formatFilterParam([
        { key: "Bad", kind: "is", value: "x" },
        { key: "a", kind: "is", value: "B" },
        { key: "b", kind: "range" },
        { key: "c", kind: "range", min: 3, max: 1 },
        { key: "d", kind: "range", min: 1e21 },
        { key: "e", kind: "range", min: 1 },
      ]),
    ).toBe("e:1..");
  });

  it("FPAR-6 the parser never throws: a text that is too long, or no text at all, is dropped whole", () => {
    expect(parseFilterParam(`a:${"b;".repeat(2000)}`)).toEqual({ items: [], dropped: ["f"] });
    const none: unknown[] = [undefined, null, 7, {}, ["a:b"]];
    for (const odd of none) {
      expect(parseFilterParam(odd as string)).toEqual({ items: [], dropped: [] });
    }
  });
});
