import { renderHook } from "@testing-library/react";
import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { formatLocale } from "@/lib/format-locale";
import { FALLBACK_TAG } from "@/lib/locale";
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

function runtimeName(code: string, language: string): string {
  const name = new Intl.DisplayNames([formatLocale(language)], {
    type: "language",
    fallback: "none",
  }).of(code);
  expect(name).toBeDefined();
  expect(name).not.toBe(code);
  if (name === undefined) throw new Error("Runtime must name the test language");
  return name;
}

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
    it(`LNM-3 ${language} passed door rows override the public catalogue, missing codes use runtime names and base words stay applied`, () => {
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
      expect(result.current("ti", rows)).toBe(runtimeName("ti", language));
      expect(result.current("constructor", rows)).toBe("constructor");
      expect(result.current("om", [])).toBe(runtimeName("om", language));
      expect(result.current("en", rows)).toBe(catalog["admin.legal.lang.en"]);
      expect(result.current("am", rows)).toBe(catalog["admin.legal.lang.am"]);
    });
  }
  for (const language of ["en", "am"]) {
    it(`LNM-4 ${language} names an admin-only language in the reader's language`, () => {
      state.language = language;
      state.rows = [];
      const { result } = renderHook(useLanguageName);
      const expected = runtimeName("ti", language);
      expect(result.current("ti")).toBe(expected);
      expect(result.current("ti", [])).toBe(expected);
    });
  }
  for (const englishAvailable of [true, false]) {
    it(`LNM-5 missing reader name falls back to ${englishAvailable ? "English" : "the code when English is missing too"}`, async () => {
      state.language = "am";
      state.rows = [];
      const englishName = runtimeName("ti", FALLBACK_TAG);
      const seenTags: string[] = [];
      class MissingDisplayNames {
        constructor(tags: string[]) {
          const tag = tags[0];
          if (tag === undefined) throw new Error("A language tag is required");
          this.tag = tag;
          seenTags.push(tag);
        }
        private readonly tag: string;
        of() {
          return this.tag === FALLBACK_TAG && englishAvailable ? englishName : undefined;
        }
      }
      try {
        vi.stubGlobal("Intl", { ...Intl, DisplayNames: MissingDisplayNames });
        vi.resetModules();
        const { useLanguageName: freshHook } = await import("./language-name");
        const { result, unmount } = renderHook(freshHook);
        expect(result.current("ti")).toBe(englishAvailable ? englishName : "ti");
        expect(result.current("ti", [])).toBe(englishAvailable ? englishName : "ti");
        expect(seenTags).toEqual([formatLocale(state.language), FALLBACK_TAG]);
        unmount();
      } finally {
        vi.unstubAllGlobals();
        vi.resetModules();
      }
    });
  }
});
