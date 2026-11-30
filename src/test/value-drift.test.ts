import { describe, expect, it } from "vitest";

import { describeValueDrift, isValueWrite, type ValueFacts } from "../../e2e/helpers/value-drift";

/** INC-1413 — the failure line names how a field's value differs, by shape, never by value. */
describe("describeValueDrift (INC-1413)", () => {
  const expected = "person+one@example.test";

  it("names a value that differs only in case", () => {
    const line = describeValueDrift(expected, expected.toUpperCase());
    expect(line).toContain("expected 23 chars; held 23 chars");
    expect(line).toContain("first difference at index 0");
    expect(line).toContain("same ignoring case: true");
    expect(line).toContain("starts with the expected: false");
  });

  it("names a value that carries the expected and more", () => {
    const line = describeValueDrift(expected, `${expected}x`);
    expect(line).toContain("held 24 chars");
    expect(line).toContain("first difference at index 23");
    expect(line).toContain("starts with the expected: true");
    expect(line).toContain("holds the expected inside: true");
  });

  it("names a value cut short", () => {
    const line = describeValueDrift(expected, expected.slice(0, -2));
    expect(line).toContain("held 21 chars");
    expect(line).toContain("the expected starts with it: true");
    expect(line).toContain("starts with the expected: false");
  });

  it("names another address of the same shape by where it first differs", () => {
    const line = describeValueDrift(expected, "person+two@example.test");
    expect(line).toContain("first difference at index 7");
    expect(line).toContain("same ignoring case: false");
    expect(line).toContain("holds the expected inside: false");
  });

  it("says when the field could not be read", () => {
    expect(describeValueDrift(expected, null)).toBe(
      "expected 23 chars; the field held no readable value",
    );
  });

  it("carries the node, the focus and the trail, and never a value", () => {
    const facts: ValueFacts = {
      received: "other@example.test",
      sameNode: false,
      activeId: "auth-password",
      trail: [
        { at: 12, by: "input", length: 23 },
        { at: 640, by: "attribute", length: 18 },
      ],
    };
    const line = describeValueDrift(expected, facts.received, facts);
    expect(line).toContain("same node as the fill's: false");
    expect(line).toContain("focus on: auth-password");
    expect(line).toContain("writes (ms, how, length): 12ms input 23 | 640ms attribute 18");
    expect(line).not.toContain("person");
    expect(line).not.toContain("example.test");
  });

  it("says no writes were seen, and no focus", () => {
    const line = describeValueDrift(expected, "x", {
      received: "x",
      sameNode: true,
      activeId: null,
      trail: [],
    });
    expect(line).toContain("focus on: none");
    expect(line).toContain("writes (ms, how, length): none");
  });
});

describe("isValueWrite (INC-1413)", () => {
  it("accepts the page's write records and refuses any other shape", () => {
    expect(isValueWrite({ at: 3, by: "input", length: 4 })).toBe(true);
    expect(isValueWrite({ at: 3, by: "attribute", length: 0 })).toBe(true);
    expect(isValueWrite({ at: "3", by: "input", length: 4 })).toBe(false);
    expect(isValueWrite({ at: 3, by: "paste", length: 4 })).toBe(false);
    expect(isValueWrite({ at: 3, by: "input" })).toBe(false);
    expect(isValueWrite(null)).toBe(false);
    expect(isValueWrite("input")).toBe(false);
  });
});
