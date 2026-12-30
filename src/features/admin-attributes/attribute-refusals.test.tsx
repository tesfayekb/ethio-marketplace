import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { readRefusal, refusalText } from "@/lib/refusal";

const catalogue = new Set(["admin.attributes.error.parentAfterChild"]);
const language = vi.hoisted(() => ({ current: undefined as string | undefined }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn((key: string) => `T(${key}) {detail}`, language.current),
    language: language.current,
    has: (key: string) => catalogue.has(key),
  }),
}));

import {
  ATTRIBUTE_EXPORT_REFUSALS,
  ATTRIBUTE_REFUSALS,
  useAttributeRefusal,
} from "./attribute-refusals";

/** A shell's refusal as the browser client surfaces it: `code[:detail]` in `message`. */
const refused = (message: string) => ({ message, code: "P0D01", details: "", hint: "" });

describe("the attribute library's refusals (F1-4a, DEC-333)", () => {
  it("ARF-1 each code that replaced a console key reads that key's words", () => {
    const words: Array<[string, string]> = [
      ["rateLimited", "admin.error.rateLimited"],
      ["required", "post.refusal.required"],
      ["badType", "post.refusal.badType"],
      ["duplicateKey", "admin.attributes.error.keyTaken"],
      ["unknownAttribute", "admin.attributes.error.notFound"],
      ["unknownLink", "admin.attributes.error.linkNotFound"],
      ["confirmMismatch", "admin.attributes.error.confirmMismatch"],
      ["deleteHasLinks", "admin.attributes.error.deleteHasLinks"],
      ["deleteHasDependents", "admin.attributes.error.deleteHasDependents"],
      ["unlinkHasDependents", "admin.attributes.error.unlinkHasDependents"],
      ["alreadyLinked", "admin.attributes.error.alreadyLinked"],
      ["cardLimit", "admin.attributes.error.cardLimit"],
      ["factLimit", "admin.attributes.error.factLimit"],
      ["rankInherited", "admin.attributes.error.rankInherited"],
      ["orderMismatch", "admin.attributes.error.orderMismatch"],
      ["mergeNoSources", "admin.attributes.error.mergeNoSources"],
      ["mergeTargetInSources", "admin.attributes.error.mergeTargetInSources"],
      ["mergeHasHolders", "admin.attributes.error.mergeHasHolders"],
      ["mergeAcrossDependency", "admin.attributes.error.mergeAcrossDependency"],
      ["dependsUnknown", "admin.attributes.error.dependsUnknown"],
      ["dependsNotSelect", "admin.attributes.error.dependsNotSelect"],
      ["dependsSelf", "admin.attributes.error.dependsSelf"],
      ["dependsCycle", "admin.attributes.error.dependsCycle"],
      ["parentWithoutDepends", "admin.attributes.error.parentWithoutDepends"],
      ["parentNotInParent", "admin.attributes.error.parentNotInParent"],
      ["badOption", "admin.attributes.error.badOption"],
      ["badCell", "admin.attributes.error.badCell"],
      ["boundsTargetNotNumber", "admin.attributes.error.boundsTargetNotNumber"],
      ["boundsTargetNotColinked", "admin.attributes.error.boundsTargetNotColinked"],
      ["allowedTargetNotSelect", "admin.attributes.error.allowedTargetNotSelect"],
      ["allowedTargetNotColinked", "admin.attributes.error.allowedTargetNotColinked"],
      ["allowedTargetCircular", "admin.attributes.error.allowedTargetCircular"],
      ["allowedUnknownValue", "admin.attributes.error.allowedUnknownValue"],
      ["unknownCategory", "admin.categories.error.unknownCategory"],
      ["badAllowedOption", "admin.attributes.error.badAllowedOption"],
      ["badDefault", "admin.attributes.error.badDefault"],
      ["badVisibleWhen", "admin.attributes.error.badVisibleWhen"],
      ["priceBasisDuplicate", "admin.attributes.error.priceBasisDuplicate"],
      ["badClearCell", "admin.attributes.error.badClearCell"],
      ["badValue", "admin.markets.error.refused"],
    ];
    expect(Object.keys(ATTRIBUTE_REFUSALS.words).sort()).toEqual(
      words.map(([code]) => code).sort(),
    );
    for (const [code, key] of words) {
      const read = readRefusal(refused(code), ATTRIBUTE_REFUSALS);
      expect([code, read.branch, read.key]).toEqual([code, "family", key]);
    }
  });

  it("ARF-2 a tail fills the words that take a value; rankInherited's diagnostic tail is never drawn", () => {
    const fill = (message: string, words: string) =>
      refusalText(readRefusal(refused(message), ATTRIBUTE_REFUSALS), () => words);
    expect(fill("deleteHasLinks:3", "{count} categories")).toBe("3 categories");
    expect(fill("dependsCycle:size", "“{detail}” loops")).toBe("“size” loops");
    expect(fill("deleteHasDependents:model, trim", "depend: {detail}")).toBe("depend: model, trim");
    expect(fill("boundsTargetNotNumber:size|colour", "“{target}” is not a number")).toBe(
      "“colour” is not a number",
    );
    expect(
      fill(
        "rankInherited:category=c-1 rank=2 attribute=size inherited_from=cars inherited_attribute=make",
        "That card position is already taken.",
      ),
    ).toBe("That card position is already taken.");
  });

  it("ARF-3 a code no family names, a gate's code, a sentence and a failed fetch draw the generic line", () => {
    for (const message of [
      "noSuchCode",
      "noSuchCode:detail",
      "permissionDenied",
      "step-up required",
    ]) {
      const read = readRefusal(refused(message), ATTRIBUTE_REFUSALS);
      expect([message, read.key]).toEqual([message, "admin.attributes.error.saveFailed"]);
    }
    expect(readRefusal(new TypeError("Failed to fetch"), ATTRIBUTE_REFUSALS).key).toBe(
      "admin.attributes.error.saveFailed",
    );
  });

  it("ARF-4 the screens' state: a cancelled step-up says nothing; a trigger's key reads through the catalogue", () => {
    const { result } = renderHook(() => useAttributeRefusal());
    act(() => result.current.fail(refused("dependsUnknown:colour")));
    expect(result.current.message).toBe("T(admin.attributes.error.dependsUnknown) colour");
    act(() => result.current.fail(new StepUpCancelled()));
    expect(result.current.message).toBeNull();
    act(() => result.current.fail(refused("admin.attributes.error.parentAfterChild:leaf: a → b")));
    expect(result.current.message).toBe("T(admin.attributes.error.parentAfterChild) leaf: a → b");
  });
});

describe("bundle 10b (D50, D55)", () => {
  it("ATRF-1 the link doors' codes keep their words with a detail; the export's codes read their own words", () => {
    const cases: ReadonlyArray<readonly [string, string]> = [
      ["unknownCategory", "admin.categories.error.unknownCategory"],
      ["badAllowedOption:red", "admin.attributes.error.badAllowedOption"],
      ["badDefault:size", "admin.attributes.error.badDefault"],
      ["badVisibleWhen:colour", "admin.attributes.error.badVisibleWhen"],
      ["priceBasisDuplicate:per_day", "admin.attributes.error.priceBasisDuplicate"],
      ["badClearCell:nope", "admin.attributes.error.badClearCell"],
    ];
    for (const [message, key] of cases)
      expect([message, readRefusal(refused(message), ATTRIBUTE_REFUSALS).key]).toEqual([
        message,
        key,
      ]);
    const answer = (error: string) => ({
      kind: "answered" as const,
      status: 400,
      ok: false,
      payload: { error },
      error,
      detail: null,
      headers: new Headers(),
    });
    const exports: ReadonlyArray<readonly [string, string]> = [
      ["forbidden", "failure.noAccess"],
      ["unknownCategory", "admin.categories.error.unknownCategory"],
      ["badScope", "admin.attributes.export.badScope"],
      ["noSuchCode", "admin.attributes.export.error"],
    ];
    for (const [code, key] of exports)
      expect([code, readRefusal(answer(code), ATTRIBUTE_EXPORT_REFUSALS).key]).toEqual([code, key]);
  });
});

describe("the console's rate sentence says when (L22)", () => {
  it("RTW-6 a rate refusal with a future instant and a language draws the when words", () => {
    language.current = "en";
    try {
      const { result } = renderHook(() => useAttributeRefusal());
      const at = new Date(Date.now() + 3_600_000).toISOString();
      act(() => result.current.fail({ message: `rateLimited:${at}`, code: "P0D01" }));
      expect(result.current.message).toContain("T(admin.error.rateLimitedWhen)");
    } finally {
      language.current = undefined;
    }
  });
});
