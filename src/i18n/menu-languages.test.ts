import { describe, expect, it } from "vitest";

import { menuLanguages } from "./menu-languages";
import type { PublicLanguage } from "./provider";

/**
 * LWM part 3 — the language menu's one rule. Languages and markets here are made-up rows: the
 * function names none, so the cases need none of ours.
 */
const FIRST_MARKET = "XA";
const SECOND_MARKET = "XB";

const row = (code: string, sort: number, country_codes?: string[]): PublicLanguage => ({
  code,
  name_en: code,
  name_native: code,
  rtl: false,
  sort,
  ...(country_codes === undefined ? {} : { country_codes }),
});

const everywhere = row("aa", 0, []);
const first = row("bb", 1, [FIRST_MARKET]);
const both = row("cc", 2, [FIRST_MARKET, SECOND_MARKET]);
const second = row("dd", 3, [SECOND_MARKET]);
const all = [everywhere, first, both, second];

const codes = (rows: readonly PublicLanguage[]) => rows.map((language) => language.code);

describe("menuLanguages (LWM part 3)", () => {
  it("MNL-1 a language with no country on record is offered in every country", () => {
    expect(codes(menuLanguages([everywhere], FIRST_MARKET, "zz"))).toEqual(["aa"]);
    expect(codes(menuLanguages([everywhere], SECOND_MARKET, "zz"))).toEqual(["aa"]);
  });

  it("MNL-2 a language is offered where the country looked at is one of its countries", () => {
    expect(codes(menuLanguages(all, FIRST_MARKET, "aa"))).toEqual(["aa", "bb", "cc"]);
    expect(codes(menuLanguages(all, SECOND_MARKET, "aa"))).toEqual(["aa", "cc", "dd"]);
  });

  it("MNL-3 a language on record for other countries alone is not offered", () => {
    expect(codes(menuLanguages([first, second], "XC", "aa"))).toEqual([]);
    // A code is compared as written: the stored codes and the markets' are upper-case.
    expect(codes(menuLanguages([first], FIRST_MARKET.toLowerCase(), "aa"))).toEqual([]);
  });

  it("MNL-4 with no country decided every public language is offered", () => {
    expect(codes(menuLanguages(all, null, "aa"))).toEqual(["aa", "bb", "cc", "dd"]);
  });

  it("MNL-5 the language in use is always in the list, whatever its countries", () => {
    expect(codes(menuLanguages(all, SECOND_MARKET, "bb"))).toEqual(["aa", "bb", "cc", "dd"]);
    expect(codes(menuLanguages([first], "XC", "bb"))).toEqual(["bb"]);
    // A language in use that is not public is not invented: the gate owns the list.
    expect(codes(menuLanguages([everywhere], FIRST_MARKET, "zz"))).toEqual(["aa"]);
  });

  it("MNL-6 the order is (sort, code) and the given list is left as it was", () => {
    const given = [row("yy", 5), row("xx", 5), row("ww", 1), row("vv", 0)];
    const before = codes(given);
    expect(codes(menuLanguages(given, null, "vv"))).toEqual(["vv", "ww", "xx", "yy"]);
    expect(codes(given)).toEqual(before);
    expect(menuLanguages(given, null, "vv")).not.toBe(given);
  });

  it("MNL-7 countries that are missing or are not a list are none: offered everywhere", () => {
    const absent = row("ee", 0);
    const malformed = row("ff", 1);
    const empty = row("gg", 2);
    // Plant malformed runtime answers without claiming they satisfy the reader's type.
    Reflect.set(malformed, "country_codes", "XA");
    Reflect.set(empty, "country_codes", null);
    expect(codes(menuLanguages([absent, malformed, empty], SECOND_MARKET, "zz"))).toEqual([
      "ee",
      "ff",
      "gg",
    ]);
  });

  it("MNL-8 while no language has a country, every country sees the whole list in its order", () => {
    const today = [row("en", 0, []), row("am", 1, []), row("om", 2, []), row("ti", 3, [])];
    for (const country of [null, FIRST_MARKET, SECOND_MARKET])
      for (const inUse of ["en", "ti"])
        expect(codes(menuLanguages(today, country, inUse))).toEqual(["en", "am", "om", "ti"]);
  });
});
