import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Cursor stage 2, pull request B, part 2 (Part F) — SJW-10: the code's half of the rules version
 * changes with a task's version and with a model, and with nothing else; it stays inside the claim
 * door's bound.
 */

const stamps = vi.hoisted(() => ({
  screening_first: { task: "screening_first", version: 1, model: "model-a" },
  screening_second: { task: "screening_second", version: 1, model: "model-b" },
}));

vi.mock("@/server/ai/gateway", () => ({
  taskStamp: (id: "screening_first" | "screening_second") => ({ ...stamps[id] }),
}));

import { RULES_CONSTANT, codeRulesVersion, modelsDigest } from "./rules-version";

beforeEach(() => {
  stamps.screening_first = { task: "screening_first", version: 1, model: "model-a" };
  stamps.screening_second = { task: "screening_second", version: 1, model: "model-b" };
});

describe("the code's half of the rules version (SJW-10)", () => {
  it("SJW-10 it changes with the rules constant's place, each task's version and each model, and is the same for the same inputs", () => {
    const base = codeRulesVersion();
    expect(base).toMatch(new RegExp(`^c${RULES_CONSTANT}\\.f1\\.s1\\.[0-9a-f]{8}$`));
    expect(codeRulesVersion()).toBe(base);

    stamps.screening_first = { ...stamps.screening_first, version: 2 };
    const firstVersion = codeRulesVersion();
    expect(firstVersion).not.toBe(base);
    expect(firstVersion).toContain(".f2.");

    stamps.screening_first = { ...stamps.screening_first, version: 1 };
    stamps.screening_second = { ...stamps.screening_second, version: 3 };
    const secondVersion = codeRulesVersion();
    expect(secondVersion).toContain(".s3.");
    expect(secondVersion).not.toBe(base);

    stamps.screening_second = { ...stamps.screening_second, version: 1 };
    stamps.screening_first = { ...stamps.screening_first, model: "model-c" };
    const firstModel = codeRulesVersion();
    expect(firstModel).not.toBe(base);
    stamps.screening_first = { ...stamps.screening_first, model: "model-a" };
    stamps.screening_second = { ...stamps.screening_second, model: "model-c" };
    const secondModel = codeRulesVersion();
    expect(secondModel).not.toBe(base);
    expect(secondModel).not.toBe(firstModel);
    stamps.screening_second = { ...stamps.screening_second, model: "model-b" };
    expect(codeRulesVersion()).toBe(base);
  });

  it("the digest does not run two models' names together, and the version is within the claim door's bound", () => {
    expect(modelsDigest("ab", "c")).not.toBe(modelsDigest("a", "bc"));
    expect(codeRulesVersion().length).toBeLessThanOrEqual(40);
  });
});
