import { describe, expect, it } from "vitest";

import {
  baseTotalOf,
  coverageAgainstBase,
  statsOf,
  type LanguageRow,
  type TranslationStats,
} from "./translations-service";

function language(code: string, isBase: boolean): LanguageRow {
  return {
    code,
    nameEn: code,
    nameNative: code,
    rtl: false,
    isBase,
    enabledAdmin: true,
    enabledPublic: isBase,
    sort: 0,
    countryCodes: [],
    aiApproval: false,
    aiApprovalShutAt: null,
    aiTest: null,
  };
}

function stats(langCode: string, total: number, approved: number): TranslationStats {
  return {
    langCode,
    total,
    untranslated: total - approved,
    machineCount: 0,
    edited: 0,
    approved,
    flagged: 0,
    orphaned: 0,
    reviewable: 0,
  };
}

describe("INC-790 — coverageAgainstBase", () => {
  it("a language with no rows under a base of 5 reads 5 remaining", () => {
    expect(coverageAgainstBase(statsOf(new Map(), "om"), 5, false)).toEqual({
      total: 5,
      approved: 0,
      remaining: 5,
    });
  });

  it("5 approved under a base of 5 leaves nothing remaining", () => {
    expect(coverageAgainstBase(stats("om", 5, 5), 5, false)).toEqual({
      total: 5,
      approved: 5,
      remaining: 0,
    });
  });

  it("the base language keeps its own counts", () => {
    expect(coverageAgainstBase(stats("en", 7, 4), 5, true)).toEqual({
      total: 7,
      approved: 4,
      remaining: 3,
    });
  });

  it("an empty base reads 0 total and 0 remaining for every language", () => {
    expect(coverageAgainstBase(statsOf(new Map(), "om"), 0, false)).toEqual({
      total: 0,
      approved: 0,
      remaining: 0,
    });
    expect(coverageAgainstBase(stats("am", 0, 0), 0, false)).toEqual({
      total: 0,
      approved: 0,
      remaining: 0,
    });
    expect(coverageAgainstBase(statsOf(new Map(), "en"), 0, true)).toEqual({
      total: 0,
      approved: 0,
      remaining: 0,
    });
  });

  it("INC-1591 a stats read that has not answered gives no coverage, base or not", () => {
    expect(coverageAgainstBase(undefined, 0, true)).toBeUndefined();
    expect(coverageAgainstBase(undefined, 5, false)).toBeUndefined();
    expect(coverageAgainstBase(statsOf(undefined, "om"), 5, false)).toBeUndefined();
    expect(coverageAgainstBase(stats("om", 5, 2), undefined, false)).toBeUndefined();
  });

  it("INC-1591 an answered read with no row for the language is a real zero", () => {
    expect(statsOf(new Map(), "om")).toMatchObject({ langCode: "om", total: 0, approved: 0 });
    const row = stats("om", 3, 1);
    expect(statsOf(new Map([["om", row]]), "om")).toBe(row);
  });
});

describe("INC-1143 — baseTotalOf: the base catalogue is the roster's isBase row", () => {
  const byLang = new Map([
    ["xb", stats("xb", 7, 7)],
    ["en", stats("en", 99, 99)],
  ]);

  it("BTO-1 the roster's base language names the total, not a code written in the code", () => {
    // Positive control: an "en" row is present with another total, so a literal read is seen.
    expect(baseTotalOf([language("en", false), language("xb", true)], byLang)).toBe(7);
  });

  it("BTO-2 no single base row reads an empty catalogue", () => {
    expect(baseTotalOf([language("en", false)], byLang)).toBe(0);
    expect(baseTotalOf([language("en", true), language("xb", true)], byLang)).toBe(0);
  });

  it("INC-1591 an unanswered roster or stats read has no catalogue size", () => {
    expect(baseTotalOf(undefined, byLang)).toBeUndefined();
    expect(baseTotalOf([language("xb", true)], undefined)).toBeUndefined();
  });

  it("INC-1591 an answered stats read with no row for the base is a real zero", () => {
    expect(baseTotalOf([language("zz", true)], byLang)).toBe(0);
  });
});
