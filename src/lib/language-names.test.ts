import { describe, expect, it } from "vitest";

import { formatCurrencyName } from "./language-names";

describe("a currency's name in a list (DEC-944)", () => {
  it("CURN-1 the code and the name in the reader's language, else in English, else the code; a malformed code stays as it came", () => {
    expect(formatCurrencyName("KES", "en")).toBe("KES — Kenyan Shilling");
    const amharic = formatCurrencyName("ETB", "am");
    expect(amharic.startsWith("ETB — ")).toBe(true);
    expect(amharic).not.toBe(formatCurrencyName("ETB", "en"));
    // ISO 4217's test code has no name of its own in any language; a longer text is no code.
    expect(formatCurrencyName("XQZ", "en")).toBe("XQZ");
    expect(formatCurrencyName("birr", "en")).toBe("birr");
  });
});
