import { describe, expect, it } from "vitest";

import { checkChannel, checkContactPref, normalizeTelegram } from "./validate";

/**
 * Walk fix 7 — ONE TELEGRAM SHAPE, "@handle". A pasted link, a bare handle and
 * an @handle normalize to the same value; the door's own rule (5–32 of
 * a–z 0–9 _ after the @) judges the result.
 */
describe("normalizeTelegram (walk fix 7)", () => {
  it.each([
    ["abebe_shop", "@abebe_shop"],
    ["@abebe_shop", "@abebe_shop"],
    ["t.me/abebe_shop", "@abebe_shop"],
    ["https://t.me/abebe_shop", "@abebe_shop"],
    ["http://www.t.me/abebe_shop", "@abebe_shop"],
    ["  @abebe_shop  ", "@abebe_shop"],
    ["", ""],
    ["@", ""],
  ])("%s → %s", (typed, expected) => {
    expect(normalizeTelegram(typed)).toBe(expected);
  });

  it("a normalized handle passes the door's shape; a short or long one does not", () => {
    expect(checkChannel("telegram", normalizeTelegram("abebe_shop"), false)).toBeNull();
    expect(checkChannel("telegram", normalizeTelegram("ab"), false)?.reason).toBe("badHandle");
    expect(checkChannel("telegram", normalizeTelegram(`a`.repeat(40)), false)?.reason).toBe(
      "badHandle",
    );
  });
});

describe("checkContactPref mirrors the door on the contact put first (DEC-722)", () => {
  const pref = {
    messages: true,
    phone: { show: true, value: "+251911000000" },
    whatsapp: { show: false, value: "+251911000001" },
  };
  it("VCP-1 absent, messages and a shown channel pass; a hidden or missing channel is preferredNotShown; any other word or type is badShape, each on contact_pref.preferred", () => {
    expect(checkContactPref(pref)).toEqual([]);
    expect(checkContactPref({ ...pref, preferred: "messages" })).toEqual([]);
    expect(checkContactPref({ ...pref, preferred: "phone" })).toEqual([]);
    expect(checkContactPref({ ...pref, preferred: "whatsapp" })).toEqual([
      { field: "contact_pref.preferred", reason: "preferredNotShown" },
    ]);
    expect(checkContactPref({ ...pref, preferred: "phone2" })).toEqual([
      { field: "contact_pref.preferred", reason: "preferredNotShown" },
    ]);
    expect(checkContactPref({ ...pref, preferred: "email" })).toEqual([
      { field: "contact_pref.preferred", reason: "badShape" },
    ]);
    expect(checkContactPref({ ...pref, preferred: 1 })).toEqual([
      { field: "contact_pref.preferred", reason: "badShape" },
    ]);
  });
});
