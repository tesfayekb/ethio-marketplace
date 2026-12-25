import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { readRefusal } from "@/lib/refusal";

const language = vi.hoisted(() => ({ current: undefined as string | undefined }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn((key: string) => `T(${key})`, language.current),
    language: language.current,
    has: () => false,
  }),
}));

import { en } from "@/i18n/locales/en";

import { COUNTRY_REFUSALS, countryRefusalWords, useCountryRefusal } from "./country-refusals";

/** A shell's refusal as the browser client surfaces it: `code[:detail]` in `message`. */
const refused = (message: string) => ({ message, code: "P0D01", details: "", hint: "" });

/** Every id the console's mapper spoke before the doors moved to codes (F1-4b). */
const IDS = [
  "badCountryCode",
  "badUnitSystem",
  "badCurrency",
  "nameRequired",
  "unknownCountry",
  "scopedRolesExist",
  "duplicateCategory",
  "notARoot",
  // lovable-lx2 part 1 (DEC-720) — the feature doors' own codes.
  "launchRequired",
  "notReady",
  "unknownFeature",
] as const;

describe("the markets console's refusals (F1-4b, DEC-333)", () => {
  it("KRF-1 every id the console spoke keeps its own line; the words hold those and the two shared codes", () => {
    expect(Object.keys(COUNTRY_REFUSALS.words).sort()).toEqual(
      [
        ...IDS,
        "permissionDenied",
        "forbidden",
        "rateLimited",
        "required",
        "badType",
        "badValue",
        "noteLength",
        "nothingChanged",
      ].sort(),
    );
    // C2b — the market row check's `badValue:country` reads the unknown-market line.
    expect(readRefusal(refused("badValue:country"), COUNTRY_REFUSALS).key).toBe(
      "admin.countries.error.unknownCountry",
    );
    for (const id of IDS) {
      const read = readRefusal(refused(id), COUNTRY_REFUSALS);
      expect([id, read.branch, read.key]).toEqual([id, "family", `admin.countries.error.${id}`]);
    }
    for (const message of ["permissionDenied", "permissionDenied:scope"]) {
      expect(readRefusal(refused(message), COUNTRY_REFUSALS).key).toBe(
        "admin.countries.error.denied",
      );
    }
    expect(readRefusal(refused("rateLimited"), COUNTRY_REFUSALS).key).toBe(
      "admin.error.rateLimited",
    );
  });

  it("KFM-5 the editor's own Fields read the kit's words: required and badType; nameRequired keeps its line", () => {
    // lovable-lx2 part 1 — a feature's note over its limit, or the door's `badValue:note`.
    expect(readRefusal({ field: "note", reason: "noteLength" }, COUNTRY_REFUSALS).key).toBe(
      "admin.countries.error.badValue.note",
    );
    expect(readRefusal({ field: "nameEn", reason: "required" }, COUNTRY_REFUSALS).key).toBe(
      "post.refusal.required",
    );
    expect(readRefusal({ field: "displayOrder", reason: "badType" }, COUNTRY_REFUSALS).key).toBe(
      "post.refusal.badType",
    );
    expect(readRefusal(refused("nameRequired"), COUNTRY_REFUSALS).key).toBe(
      "admin.countries.error.nameRequired",
    );
  });

  it("KRF-2 a code without words, a sentence and a failed fetch draw the generic line; the step-up sentence its own", () => {
    for (const message of [
      "notSignedIn",
      "accountDeactivated",
      "something new",
      "TypeError: Failed to fetch",
    ]) {
      expect([message, readRefusal(refused(message), COUNTRY_REFUSALS).key]).toEqual([
        message,
        "admin.countries.error.unknown",
      ]);
    }
    const stepUp = readRefusal({ message: "step-up required", code: "P0009" }, COUNTRY_REFUSALS);
    expect([stepUp.branch, stepUp.key]).toEqual(["sentence", "admin.countries.error.stepUp"]);
  });

  it("KRF-3 the screens' state: a database object reads by its message, a cancelled step-up says nothing, render shows a key", () => {
    const { result } = renderHook(() => useCountryRefusal());
    act(() =>
      result.current.fail({ message: "notARoot", code: "P0001", details: null, hint: null }),
    );
    expect(result.current.message).toBe("T(admin.countries.error.notARoot)");
    act(() =>
      result.current.fail({ message: "something new", code: "P0001", details: null, hint: null }),
    );
    expect(result.current.message).toBe("T(admin.countries.error.unknown)");
    act(() => result.current.fail(undefined));
    expect(result.current.message).toBe("T(admin.countries.error.unknown)");
    act(() => result.current.fail(new StepUpCancelled()));
    expect(result.current.message).toBeNull();
    act(() => result.current.render("admin.countries.error.nameRequired"));
    expect(result.current.message).toBe("T(admin.countries.error.nameRequired)");
    act(() => result.current.clear());
    expect(result.current.message).toBeNull();
  });
});

describe("the console's rate sentence says when (L22)", () => {
  it("RTW-4 a rate refusal with a future instant and a language draws the when words", () => {
    language.current = "en";
    try {
      const { result } = renderHook(() => useCountryRefusal());
      const at = new Date(Date.now() + 3_600_000).toISOString();
      act(() => result.current.fail({ message: `rateLimited:${at}`, code: "P0D01" }));
      expect(result.current.message).toContain("T(admin.error.rateLimitedWhen)");
    } finally {
      language.current = undefined;
    }
  });

  it("KRF-4 a market's features: each code of the two doors has its own sentence, `nothingChanged` the feature's, and `badValue:note` and `badValue:on` their field's words uf:A23.19", () => {
    const reader = { t: (key: string) => key, has: () => false, language: "en" } as never;
    for (const [code, key] of [
      ["launchRequired", "admin.countries.error.launchRequired"],
      ["notReady", "admin.countries.error.notReady"],
      ["nothingChanged", "admin.countries.error.featureUnchanged"],
      ["unknownFeature", "admin.countries.error.unknownFeature"],
      ["unknownCountry", "admin.countries.error.unknownCountry"],
      ["badValue:note", "admin.countries.error.badValue.note"],
      ["badValue:on", "admin.countries.error.badValue.changes"],
      ["permissionDenied:markets:update", "admin.countries.error.denied"],
    ] as const)
      expect([code, countryRefusalWords(refused(code), reader)]).toEqual([code, key]);
    expect(countryRefusalWords(new StepUpCancelled(), reader)).toBeNull();
    for (const key of [
      "admin.countries.error.launchRequired",
      "admin.countries.error.notReady",
      "admin.countries.error.featureUnchanged",
      "admin.countries.error.unknownFeature",
      "admin.countries.error.badValue.note",
    ] as const)
      expect(en[key], key).toBeTruthy();
    expect(en["admin.countries.error.launchRequired"]).toBe(
      "Set the launch credits and days first.",
    );
    expect(en["admin.countries.error.notReady"]).toBe("Mark the checks as passed first.");
    expect(en["admin.countries.error.featureUnchanged"]).toBe(
      "Someone already changed this. The list is up to date now.",
    );
    expect(en["admin.countries.error.unknownFeature"]).toBe("This feature is not on record.");
    expect(en["admin.countries.error.badValue.note"]).toBe("Write a note of 1 to 280 characters.");
  });
});
