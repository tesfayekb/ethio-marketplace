import { describe, expect, it } from "vitest";

import { namedRules, namesChanges, namesText } from "./names-lines";
import { NAMES_MAX, type SafetyPolicyEntry } from "./safety-service";

/** INC-1959 (c) — a market's names as one text, a line for each rule. */

const rule = (code: string, over: Partial<SafetyPolicyEntry> = {}): SafetyPolicyEntry => ({
  code,
  kind: "rule",
  country: null,
  active: true,
  refuses: "Scratch",
  allows: "",
  pinned: false,
  names: [],
  ...over,
});
const RULES = [
  rule("one", {
    names: [
      { country: null, names: "everywhere" },
      { country: "ZZ", names: "aa, bb" },
    ],
  }),
  rule("two"),
  rule("yy_only", { country: "YY" }),
  rule("retired", { active: false }),
  rule("no_meaning", { refuses: "" }),
];

describe("a market's names, one line a rule (SAF-N1 to SAF-N3)", () => {
  it("SAF-N1 the text holds the market's own names alone, for the rules that may have some there", () => {
    expect(namesText(RULES, "ZZ")).toBe("one: aa, bb");
    expect(namesText(RULES, null)).toBe("one: everywhere");
    expect(namesText(RULES, "YY")).toBe("");
    expect(namedRules(RULES, "ZZ").map((entry) => entry.code)).toEqual(["one", "two"]);
    expect(namedRules(RULES, "YY").map((entry) => entry.code)).toEqual(["one", "two", "yy_only"]);
  });

  it("SAF-N2 only a changed rule is written: a new line, a changed one, and a removed one with no names", () => {
    expect(namesChanges("one: aa, bb", RULES, "ZZ")).toEqual({ ok: true, changes: [] });
    expect(namesChanges("  two :  cc,\tdd \r\n\n", RULES, "ZZ")).toEqual({
      ok: true,
      changes: [
        { code: "one", names: "" },
        { code: "two", names: "cc, dd" },
      ],
    });
    // a colon among the names belongs to them
    expect(namesChanges("one: aa: bb", RULES, "ZZ")).toMatchObject({
      changes: [{ code: "one", names: "aa: bb" }],
    });
  });

  it("SAF-N3 the first line that cannot be read is named, and nothing is written", () => {
    const refused = (text: string) => {
      const read = namesChanges(text, RULES, "ZZ");
      return read.ok ? null : [read.problem.key, read.problem.line];
    };
    for (const text of [
      "one: aa\nno colon",
      "one: aa\ntwo:",
      "one: aa\nyy_only: cc",
      "\nretired: x",
    ])
      expect(refused(text), text).toEqual(["admin.safety.names.error.line", 2]);
    expect(refused("one: aa\n\none: bb")).toEqual(["admin.safety.names.error.twice", 3]);
    expect(refused(`one: ${"x".repeat(NAMES_MAX)}`)).toBeNull();
    expect(refused(`one: ${"x".repeat(NAMES_MAX + 1)}`)).toEqual([
      "admin.safety.names.error.long",
      1,
    ]);
  });
});
