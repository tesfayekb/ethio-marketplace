import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

const { aiDayRefusalOf, aiRefusalOf } = await import("./ai-refusals");
const coded = (code: string) => Object.assign(new Error(code), { code: "P0D01" });

/** INC-1280 (10a-2, D56) — the feature door's on/off value has words. */
describe("AI feature words (INC-1280)", () => {
  it("RWA-U1 badValue:enabled, and an unplaced code's generic", () => {
    expect(aiRefusalOf(coded("badValue:enabled")).key).toBe("admin.ai.error.badEnabled");
    expect(aiRefusalOf(coded("noSuchCode")).key).toBe("admin.ai.error.unknown");
  });

  it("AID-9 every day-budget refusal has its words, and an unplaced code keeps the generic", () => {
    for (const code of ["notSignedIn", "permissionDenied", "accountDeactivated"])
      expect(aiDayRefusalOf(coded(code)).key).toBe("admin.ai.error.denied");
    expect(aiDayRefusalOf(coded("stepUpRequired")).key).toBe("admin.ai.error.stepUp");
    expect(aiDayRefusalOf(coded("rateLimited")).key).toBe("admin.error.rateLimited");
    expect(aiDayRefusalOf(coded("unknownFeature")).key).toBe("admin.ai.error.unknownFeature");
    expect(aiDayRefusalOf(coded("badValue:dayBudget")).key).toBe("admin.ai.error.badDayBudget");
    expect(aiDayRefusalOf(coded("badValue:other")).key).toBe("admin.ai.error.unknown");
    expect(aiDayRefusalOf(coded("noSuchCode")).key).toBe("admin.ai.error.unknown");
  });
});
