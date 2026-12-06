import { renderHook } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  language: "en",
  rows: [] as { code: string; name_native: string }[],
}));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(state.language === "en" ? en : am, key), state.language),
    publicLanguages: state.rows,
  }),
}));
import { useLanguageName, type LanguageNameRow } from "./language-name";

describe("one language-name reader", () => {
  for (const language of ["en", "am"]) {
    it(`LNM-1 ${language} names English and Amharic from the applied catalogue`, () => {
      state.language = language;
      state.rows = [{ code: "en", name_native: "row override" }];
      const { result } = renderHook(useLanguageName);
      const catalog = language === "en" ? en : am;
      expect(result.current("en")).toBe(catalog["admin.legal.lang.en"]);
      expect(result.current("am")).toBe(catalog["admin.legal.lang.am"]);
      expectTypeOf(result.current).toEqualTypeOf<
        (code: string, rows?: readonly LanguageNameRow[]) => string
      >();
    });
  }
  it("LNM-2 another language uses its row name, and an unknown or inherited name stays its bare code", () => {
    state.rows = [{ code: "om", name_native: "Afaan Oromo" }];
    const { result, rerender } = renderHook(useLanguageName);
    expect(result.current("om")).toBe("Afaan Oromo");
    expect(result.current("xx")).toBe("xx");
    expect(result.current("constructor")).toBe("constructor");
    state.rows = [{ code: "om", name_native: "updated row" }];
    rerender();
    expect(result.current("om")).toBe("updated row");
  });
  for (const language of ["en", "am"]) {
    it(`LNM-3 ${language} passed door rows override the public catalogue, missing codes stay bare and base words stay applied`, () => {
      state.language = language;
      state.rows = [
        { code: "om", name_native: "public name" },
        { code: "ti", name_native: "public only" },
      ];
      const rows: LanguageNameRow[] = [
        { code: "om", name_en: "English door name" },
        { code: "en", name_en: "English override" },
        { code: "am", name_en: "Amharic override" },
      ];
      const { result } = renderHook(useLanguageName);
      const catalog = language === "en" ? en : am;
      expect(result.current("om", rows)).toBe("English door name");
      expect(result.current("ti", rows)).toBe("ti");
      expect(result.current("constructor", rows)).toBe("constructor");
      expect(result.current("om", [])).toBe("om");
      expect(result.current("en", rows)).toBe(catalog["admin.legal.lang.en"]);
      expect(result.current("am", rows)).toBe(catalog["admin.legal.lang.am"]);
    });
  }
});
