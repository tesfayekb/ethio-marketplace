import { describe, expect, it } from "vitest";

import { planScopedBaseReap } from "../../e2e/helpers/scoped-base-roles";
import { inScratchNamespace, SCRATCH_USER_DOMAIN } from "../../e2e/helpers/scratch";

const scratchEmail = (tail: string) => `e2e+${tail}${SCRATCH_USER_DOMAIN}`;

describe("INC-1590 — planScopedBaseReap", () => {
  it("SBR-1 plans a scratch account's removal once, and no other", () => {
    const plan = planScopedBaseReap([
      { userId: "u1", email: scratchEmail("a") },
      { userId: "u2", email: scratchEmail("b") },
      { userId: "u1", email: scratchEmail("a") },
    ]);
    expect(plan).toEqual({ accounts: ["u1", "u2"], refused: [] });
  });

  it("SBR-2 refuses a person's account and one whose e-mail cannot be read, and never plans them", () => {
    const plan = planScopedBaseReap([
      { userId: "real", email: "someone@example.com" },
      // the scratch stem under another domain, and the domain without the stem
      { userId: "stem", email: "e2e+x@example.com" },
      { userId: "domain", email: `person${SCRATCH_USER_DOMAIN}` },
      { userId: "unread", email: undefined },
      { userId: "fixture", email: scratchEmail("c") },
    ]);
    expect(plan.accounts).toEqual(["fixture"]);
    expect(plan.refused).toEqual(["real", "stem", "domain", "unread"]);
  });

  it("SBR-3 an empty holder list plans nothing; the namespace is the teardown's own reading", () => {
    expect(planScopedBaseReap([])).toEqual({ accounts: [], refused: [] });
    expect(inScratchNamespace(scratchEmail("d"))).toBe(true);
    expect(inScratchNamespace("e2e+d@elsewhere.invalid")).toBe(false);
    expect(inScratchNamespace(undefined)).toBe(false);
  });
});
