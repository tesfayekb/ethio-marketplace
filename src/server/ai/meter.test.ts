import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { migrationAiFeatures } from "./features-census";

/**
 * Bundle 13, turn 1 — the AI meter's server side (D158, INC-600). The doors
 * themselves are proven by the migration's proofs and by SV-1..SV-3 on
 * ethio-staging; these tests prove what the server makes of their answers.
 */

const calls: { fn: string; args: Record<string, unknown> }[] = [];
const next: { answer: () => Promise<{ data: unknown; error: { message: string } | null }> } = {
  answer: async () => ({ data: null, error: null }),
};

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      return next.answer();
    },
  },
}));

const { AI_FEATURES, aiGate, recordAiSpend } = await import("./meter");

beforeEach(() => {
  calls.length = 0;
  next.answer = async () => ({ data: null, error: null });
});

describe("the AI meter (D158)", () => {
  it("AIM-6 the newest migration's feature CHECK equals AI_FEATURES", () => {
    expect(migrationAiFeatures()).toEqual([...AI_FEATURES].sort());
  });
  it("AIM-7 the AI page's browser test lists every feature, so a new one joins it in the same change", () => {
    const spec = readFileSync(join(process.cwd(), "e2e/admin-services.spec.ts"), "utf8");
    const listed = /const LISTED_FEATURES = \[([^\]]+)\]/.exec(spec)?.[1] ?? "";
    expect([...listed.matchAll(/"([a-z_]+)"/g)].map((match) => match[1])).toEqual(
      [...AI_FEATURES].sort(),
    );
  });
  // INC-828 and INC-839 moved to src/server/stand-in.test.ts (SIN-1…3), ids unchanged.
  it("AIM-1 the gate answers on, or off with its reason", async () => {
    const log = vi.fn();
    next.answer = async () => ({ data: { on: true, off_reason: null }, error: null });
    expect(await aiGate("writing_helper", log)).toEqual({ on: true });
    expect(calls).toEqual([{ fn: "ai_feature_gate", args: { p_feature: "writing_helper" } }]);
    calls.length = 0;
    await aiGate("age_check", log, "XZ");
    expect(calls).toEqual([
      { fn: "ai_feature_gate", args: { p_feature: "age_check", p_country: "XZ" } },
    ]);

    next.answer = async () => ({ data: { on: false, off_reason: "budget" }, error: null });
    expect(await aiGate("name_check", log)).toEqual({ on: false, reason: "budget" });
    next.answer = async () => ({ data: { on: false, off_reason: "staff" }, error: null });
    expect(await aiGate("translations", log)).toEqual({ on: false, reason: "staff" });
    expect(log).not.toHaveBeenCalled();
  });

  it("AIM-2 a gate that cannot be read is off ('unavailable') and says so in the log", async () => {
    const log = vi.fn();
    next.answer = async () => ({ data: null, error: { message: "upstream" } });
    expect(await aiGate("photo_screen", log)).toEqual({ on: false, reason: "unavailable" });
    next.answer = async () => ({ data: { surprise: 1 }, error: null });
    expect(await aiGate("photo_screen", log)).toEqual({ on: false, reason: "unavailable" });
    next.answer = async () => {
      throw new Error("network");
    };
    expect(await aiGate("photo_screen", log)).toEqual({ on: false, reason: "unavailable" });
    expect(log.mock.calls.map((call) => call[0])).toEqual([
      "ai gate photo_screen: upstream",
      "ai gate photo_screen: unreadable answer",
      "ai gate photo_screen: network",
    ]);
  });

  it("AIM-3 the meter sends whole units, logs a failed write and never throws", async () => {
    const log = vi.fn();
    await recordAiSpend("translations", 1234.9, log);
    await recordAiSpend("photo_screen", -3, log);
    await recordAiSpend("writing_helper", Number.NaN, log);
    await recordAiSpend("screening_first", 1, log, {
      model: "scratch-model",
      usage: { input: 3000, cached: 0, output: 60, thought: 240 },
    });
    expect(calls).toEqual([
      { fn: "ai_record_spend", args: { p_feature: "translations", p_units: 1234 } },
      { fn: "ai_record_spend", args: { p_feature: "photo_screen", p_units: 0 } },
      { fn: "ai_record_spend", args: { p_feature: "writing_helper", p_units: 0 } },
      // INC-1959 (a): the model and the provider's counts, when it gave them
      {
        fn: "ai_record_spend",
        args: {
          p_feature: "screening_first",
          p_units: 1,
          p_model: "scratch-model",
          p_input_tokens: 3000,
          p_cached_tokens: 0,
          p_output_tokens: 60,
          p_thought_tokens: 240,
        },
      },
    ]);
    expect(log).not.toHaveBeenCalled();

    next.answer = async () => ({ data: null, error: { message: "unknownFeature" } });
    await expect(recordAiSpend("name_check", 1, log)).resolves.toBeUndefined();
    next.answer = async () => {
      throw new Error("network");
    };
    await expect(recordAiSpend("name_check", 1, log)).resolves.toBeUndefined();
    expect(log.mock.calls.map((call) => call[0])).toEqual([
      "ai meter name_check: unknownFeature",
      "ai meter name_check: network",
    ]);
  });

  it("AIM-4 the fifteen features the doors know, in the server's own list", () => {
    expect([...AI_FEATURES].sort()).toEqual([
      "ad_translation",
      "age_check",
      "background_removal",
      "category_icons",
      "category_images",
      "desk_assistant",
      "name_check",
      "photo_screen",
      "screening_first",
      "screening_second",
      "screening_test_first",
      "screening_test_second",
      "search_words",
      "translations",
      "writing_helper",
    ]);
  });
});
