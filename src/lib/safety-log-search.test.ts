import { expect, expectTypeOf, it } from "vitest";
import { safetyLogSearch, type SafetyLogSearch } from "./safety-log-search";

it("SAF-L9 the log address accepts only a UUID-shaped ad and drops every other input uf:A36.9", () => {
  const ad = "11111111-1111-4111-8111-111111111111";
  expect(safetyLogSearch({ ad, decision: "hold", risk: "private", offset: 50 })).toEqual({ ad });
  for (const value of [null, 42, {}, "constructor", "not-an-id", ad + "extra"])
    expect(safetyLogSearch({ ad: value })).toEqual({});
  expect(safetyLogSearch({})).toEqual({});
  expectTypeOf<SafetyLogSearch>().toEqualTypeOf<{ ad?: string }>();
});
