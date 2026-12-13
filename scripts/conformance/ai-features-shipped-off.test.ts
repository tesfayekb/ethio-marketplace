import { describe, expect, it } from "vitest";
import { shippedOnFindings, shippedOnTree } from "./ai-features-shipped-off";

describe("the five Stage 2 AI features ship off (INC-1596)", () => {
  it("CF-AIOFF-1 no migration turns screening_first, screening_second, the two test features or ad_translation on", () => {
    expect(shippedOnTree().map((f) => `${f.file}:${f.line} ${f.what}`)).toEqual([]);
  });

  it("CF-AIOFF-2 a planted migration that turns one on is refused; an off seed, a comment, a variable and a marked rolled-back proof pass", () => {
    const read = (sql: string) => shippedOnFindings("planted.sql", sql).map((f) => f.what);
    const head =
      "INSERT INTO public.ai_features (feature, unit, unit_cost_microusd, daily_budget_cents, enabled, off_reason, off_at) VALUES\n";
    expect(read(`${head}  ('ad_translation', 'character', 20, 200, true, NULL, NULL);`)).toEqual([
      "turns ad_translation on: the five AI features ship off (INC-1596)",
    ]);
    expect(
      read(
        "UPDATE public.ai_features SET enabled = true WHERE feature IN ('screening_first','x');",
      ),
    ).toEqual(["turns screening_first on: the five AI features ship off (INC-1596)"]);
    expect(
      read(`${head}  ('ad_translation', 'character', 20, 200, false, 'staff', now());`),
    ).toEqual([]);
    expect(
      read("-- UPDATE public.ai_features SET enabled = true WHERE feature = 'screening_second';"),
    ).toEqual([]);
    expect(
      read("UPDATE public.ai_features SET enabled = false WHERE feature = 'screening_second';"),
    ).toEqual([]);
    expect(read("UPDATE public.ai_features SET enabled = true WHERE feature = v_f;")).toEqual([]);
    const proof = (mark: string) =>
      [
        "DO $$",
        "BEGIN",
        mark,
        "  UPDATE public.ai_features SET enabled = true, off_reason = NULL WHERE feature = 'screening_test_first';",
        "END $$;",
      ].join("\n");
    expect(
      read(proof("  -- e2e-mig- the row is parked inside this rolled-back block (DEC-350)")),
    ).toEqual([]);
    expect(read(proof("  -- a proof"))).toEqual([
      "turns screening_test_first on: the five AI features ship off (INC-1596)",
    ]);
  });
});
