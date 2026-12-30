import { describe, expect, it } from "vitest";

import {
  EVERY_MARKET,
  readScope,
  readScopeObject,
  scopeIncomplete,
  scopeObject,
  scopeText,
} from "./market-scope";

describe("a scope read and written in one place (LWM part 2)", () => {
  it("MKS-1 every form a staff reader answers comes back as the same text", () => {
    for (const text of ["", "only=AA|BB", "only=AA&also=BB|CC", "except=AA|BB"]) {
      expect(scopeText(readScope(text))).toBe(text);
    }
    expect(readScope(null)).toEqual(EVERY_MARKET);
    expect(scopeText({ mode: "only", codes: ["BB", "AA", "BB"], also: ["DD", "CC"] })).toBe(
      "only=AA|BB&also=CC|DD",
    );
  });

  it("MKS-2 a text of no known form is a failed read, never every country", () => {
    for (const text of ["every", "only=", "only=aa", "except=AA&also=BB", "only=AA|"]) {
      expect(() => readScope(text)).toThrow();
    }
  });

  it("MKS-3 an answer's object round-trips; every country is null, which clears a stored one", () => {
    for (const stored of [{ only: ["AA"] }, { only: ["AA"], also: ["BB"] }, { except: ["CC"] }]) {
      expect(scopeObject(readScopeObject(stored))).toEqual(stored);
    }
    expect(readScopeObject(undefined)).toEqual(EVERY_MARKET);
    expect(scopeObject(EVERY_MARKET)).toBeNull();
  });

  it("MKS-4 a choice that names no country is incomplete", () => {
    expect(scopeIncomplete({ mode: "only", codes: [], also: [] })).toBe(true);
    expect(scopeIncomplete({ mode: "except", codes: [] })).toBe(true);
    expect(scopeIncomplete({ mode: "except", codes: ["AA"] })).toBe(false);
    expect(scopeIncomplete(EVERY_MARKET)).toBe(false);
  });
});
