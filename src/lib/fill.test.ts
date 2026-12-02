import { describe, expect, it } from "vitest";

import { fill } from "./fill";

describe("fill — the one filler (L11a)", () => {
  it("FIL-1 replaces every occurrence of a repeated placeholder", () => {
    expect(fill("{name} and {name} again", { name: "Abebe" })).toBe("Abebe and Abebe again");
  });

  it("FIL-2 draws a number in the reader's locale, 1000 among them", () => {
    expect(fill("{count} ads", { count: 1000 }, "en-GB")).toBe(
      `${new Intl.NumberFormat("en-GB").format(1000)} ads`,
    );
    expect(fill("{count} ads", { count: 1000 }, "en-GB")).toBe("1,000 ads");
    expect(fill("{count} ቦታ", { count: 1000 }, "am-ET")).toBe(
      `${new Intl.NumberFormat("am-ET").format(1000)} ቦታ`,
    );
    expect(fill("{count} ቦታ", { count: 2 }, "am-ET")).toBe("2 ቦታ");
  });

  it("FIL-3 with no locale draws the number as String(value)", () => {
    expect(fill("{count} ads", { count: 1000 })).toBe("1000 ads");
  });

  it("FIL-4 keeps a value that looks like markup as literal text", () => {
    expect(fill("Hello {name}", { name: "<b>x</b>" })).toBe("Hello <b>x</b>");
  });
});
