import { describe, expect, it } from "vitest";

import { fill } from "./fill";

describe("fill — the one filler (L11a)", () => {
  it("FIL-1 replaces every occurrence of a repeated placeholder", () => {
    expect(fill("{name} and {name} again", { name: "Abebe" })).toBe("Abebe and Abebe again");
  });

  it("FIL-3 draws a number as String(value): the reader with values formats it first", () => {
    expect(fill("{count} ads", { count: 1000 })).toBe("1000 ads");
  });

  it("FIL-4 keeps a value that looks like markup as literal text", () => {
    expect(fill("Hello {name}", { name: "<b>x</b>" })).toBe("Hello <b>x</b>");
  });
});
