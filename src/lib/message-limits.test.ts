import { describe, expect, it } from "vitest";

import { MESSAGE_BODY_LIMIT } from "@/server/messages/rules";

import { MESSAGE_TEXT_MAX, messageLength, SEND_TEXT_HARD_MAX } from "./message-limits";

describe("the message limits (INC-1717)", () => {
  it("MLM-1 the screens' limit is the rules' own, under the route schema's ceiling", () => {
    expect(MESSAGE_TEXT_MAX).toBe(MESSAGE_BODY_LIMIT);
    expect(MESSAGE_TEXT_MAX).toBeLessThanOrEqual(SEND_TEXT_HARD_MAX);
  });

  it("MLM-2 a text is counted as the rules count it: trimmed, by character", () => {
    expect(messageLength("  ab  ")).toBe(2);
    expect(messageLength("\u{1F600}\u{1F600}")).toBe(2);
    expect(messageLength("x".repeat(MESSAGE_TEXT_MAX))).toBe(MESSAGE_TEXT_MAX);
  });
});
