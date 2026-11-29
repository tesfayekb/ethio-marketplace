import { describe, expect, it } from "vitest";

import { photoAllowErrorKey } from "@/features/admin-screening/use-photo-reviews";
import { doorCode } from "@/lib/door-codes";
import { readFailed } from "@/lib/reader-failure";
import { editErrorKey } from "./edit-listing";
import { settingsErrorKey } from "./listing-policy";
import { moveErrorText } from "./move-reasons";
import { photoRemoveErrorKey } from "./photo-remove";
import { undoErrorKey } from "./undo-edit";

/**
 * ERRT-6 — a screen passes the caught error itself to its family's reader. Each mapper reads the
 * same words from the typed failure as from its message (a database code beside it is an SQLSTATE,
 * never a family's word key), so moving the eight sites off `.message` changes no words.
 */
const MESSAGES = [
  "",
  "stale",
  "notFound",
  "permissionDenied",
  "badValue:price_amount",
  "badValue:renew_days",
  "rateLimited:2026-12-01T00:00:00Z",
  "photoNotFound",
  "alreadyDecided",
  "Failed to fetch",
];

function errorsOf(message: string) {
  return { error: readFailed({ message, code: "P0001", details: "d", hint: "h" }), message };
}

const t = (key: string) => key;

describe("a refusal's words come from the caught error itself (ERRT-6)", () => {
  it("RFE-1 the move refusal (listing-page :378) reads the same sentence from the error as from its message", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(moveErrorText(error, t, "en")).toBe(moveErrorText(message, t, "en"));
  });
  it("RFE-2 the undo refusal (listing-page :437) reads the same key", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(undoErrorKey(error)).toBe(undoErrorKey(message));
  });
  it("RFE-3 the photo allow refusal (listing-photos :127) reads the same key", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(photoAllowErrorKey(error)).toBe(photoAllowErrorKey(message));
  });
  it("RFE-4 the photo remove refusal (listing-photos :156) reads the same key", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(photoRemoveErrorKey(error)).toBe(photoRemoveErrorKey(message));
  });
  it("RFE-5 the settings refusal (listing-settings :112) reads the same key", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(settingsErrorKey(error)).toBe(settingsErrorKey(message));
  });
  it("RFE-6 the bulk move refusal (listings-page :396) reads the same sentence and door code", () => {
    for (const { error, message } of MESSAGES.map(errorsOf)) {
      expect(moveErrorText(error, t, "en")).toBe(moveErrorText(message, t, "en"));
      expect(doorCode(error)).toEqual(doorCode(message));
    }
  });
  it("RFE-7 the screening photo allow refusal (photo-reviews :89) reads the same key", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(photoAllowErrorKey(error)).toBe(photoAllowErrorKey(message));
  });
  it("RFE-8 the draft edit refusal (use-edit-draft :522) reads the same key", () => {
    for (const { error, message } of MESSAGES.map(errorsOf))
      expect(editErrorKey(error)).toBe(editErrorKey(message));
  });
  it("RFE-8b a caught value that is not an object reads the default words, as the empty message did", () => {
    expect(editErrorKey(undefined)).toBe(editErrorKey(""));
    expect(undoErrorKey(null)).toBe(undoErrorKey(""));
    expect(moveErrorText(42, t, "en")).toBe(moveErrorText("", t, "en"));
  });
});
