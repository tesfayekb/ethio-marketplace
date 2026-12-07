import { describe, expect, it } from "vitest";

import { boxStep } from "./edit-box";
import { editSearch } from "./edit-box-search";

describe("edit page box", () => {
  it("SEB-1 keeps the five boxes and drops anything else", () => {
    for (const box of ["title", "description", "answers", "price", "place"])
      expect(editSearch({ box })).toEqual({ box });
    for (const box of ["category", "all", "TITLE", 3, undefined])
      expect(editSearch({ box })).toEqual({});
  });
  it("SEB-2 each box opens the step the posting registry names", () => {
    expect(boxStep("title")).toBe(5);
    expect(boxStep("description")).toBe(5);
    expect(boxStep("answers")).toBe(3);
    expect(boxStep("price")).toBe(4);
    expect(boxStep("place")).toBe(6);
  });
});
