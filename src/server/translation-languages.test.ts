import { describe, expect, it } from "vitest";
import { pickerLanguages } from "./translation-languages";

describe("the picker's language list", () => {
  it("TXL-1 the picker's list holds am, om, ti, sw, so, ar, fr and en under their English names, every code once and in its canonical form, ordered by name", () => {
    const list = pickerLanguages();
    const byCode = new Map(list.map((entry) => [entry.code, entry.name]));
    expect(byCode.get("am")).toBe("Amharic");
    expect(byCode.get("om")).toBe("Oromo");
    expect(byCode.get("ti")).toBe("Tigrinya");
    expect(byCode.get("sw")).toBe("Swahili");
    expect(byCode.get("so")).toBe("Somali");
    expect(byCode.get("ar")).toBe("Arabic");
    expect(byCode.get("fr")).toBe("French");
    expect(byCode.get("en")).toBe("English");
    // every code once, two letters, its own canonical form
    expect(byCode.size).toBe(list.length);
    for (const { code, name } of list) {
      expect(code).toMatch(/^[a-z]{2}$/);
      expect(Intl.getCanonicalLocales(code)[0]).toBe(code);
      expect(name).not.toBe("");
      expect(name).not.toBe(code);
    }
    // a code the runtime holds as another (iw is he) and a code it does not name are not offered
    expect(byCode.has("iw")).toBe(false);
    expect(byCode.has("zz")).toBe(false);
    // ordered by name, and computed once per process
    const names = list.map((entry) => entry.name);
    expect(names).toEqual([...names].sort((a, b) => new Intl.Collator("en").compare(a, b)));
    expect(pickerLanguages()).toBe(list);
  });
});
