import { describe, expect, it } from "vitest";

import type { MessageKey } from "@/i18n";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { readRefusal, refusalText } from "@/lib/refusal";

import { TELEGRAM_REFUSALS } from "./notice-refusals";

const t = (key: MessageKey) => ownValue(en, key) ?? key;
const said = (failure: unknown) =>
  refusalText(readRefusal(failure, TELEGRAM_REFUSALS), t, undefined, "en");
/** A refusal the door returns, key by key as `door_refused` builds it, as the service throws it. */
const returned = (reason: string) =>
  readFailed({
    ok: false,
    code: "P0D01",
    message: reason,
    details: null,
    hint: null,
    refusals: [{ reason }],
  });
/** A reader's raised refusal, as PostgREST answers it. */
const raised = (message: string) => readFailed({ message, code: "P0D01", details: "", hint: "" });

describe("the Telegram link's refusals, read once (lovable-lx6 item 5)", () => {
  it("TGR-1 notOpen says Telegram notices are not open yet, returned or raised", () => {
    for (const failure of [returned("notOpen"), raised("notOpen")])
      expect(said(failure)).toBe("Telegram notices are not open yet.");
  });

  it("TGR-2 a failure that names no code, and a code the family has no words for, say the connection could not be changed", () => {
    expect(said(new TypeError("Failed to fetch"))).toBe(
      "Your Telegram connection could not be changed.",
    );
    expect(said(returned("laterCode"))).toBe("Your Telegram connection could not be changed.");
  });

  it("TGR-3 the dial says the shared sentence, never the family's generic", () => {
    expect(said(returned("rateLimited"))).toBe(en["failure.rateLimitedSoon"]);
    expect(en["failure.rateLimitedSoon"]).toBe(
      "Too many tries in a short time. Try again in a little while.",
    );
  });
});
