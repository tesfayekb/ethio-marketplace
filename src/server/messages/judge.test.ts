import { describe, expect, it } from "vitest";

import type { Admin } from "@/server/jobs/job-core";
import { standingOf } from "@/server/messages/judge";

/**
 * Cursor stage 3 sec1 (contract 9) — what the send core reads of a stored message: its state, and
 * its code when hidden. A released message that reaches nobody carries one stored word that is no
 * policy code.
 */
const adminWith = (row: unknown): Admin =>
  ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }),
    }),
  }) as never;

describe("the stored message's standing", () => {
  it("SEC3-J1 the word of a released message that reaches nobody is read as its code", async () => {
    const admin = adminWith({ state: "hidden", hidden_code: "releasedUndelivered" });
    expect(await standingOf(admin, "e2e-message")).toEqual({
      state: "hidden",
      code: "releasedUndelivered",
    });
  });

  it("SEC3-J2 any other word outside a policy code's shape still throws, and a policy code is read", async () => {
    for (const bad of ["releasedUndelivered ", "releasedundelivereD", "otherWord", "Spam", ""]) {
      const admin = adminWith({ state: "hidden", hidden_code: bad });
      await expect(standingOf(admin, "e2e-message")).rejects.toThrow("out of shape");
    }
    const coded = adminWith({ state: "hidden", hidden_code: "spam" });
    expect(await standingOf(coded, "e2e-message")).toEqual({ state: "hidden", code: "spam" });
  });
});
