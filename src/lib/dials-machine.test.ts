import { describe, expect, it } from "vitest";

import { DIALS } from "./dials";
import { TRANSLATE_AGAIN_MAX_ITEMS, TRANSLATE_MAX_ITEMS } from "./schemas/translate";

/**
 * D1 M5a (INC-951 3b) — the machine writers' per-key dial is sized from the
 * press: one press writes at most TRANSLATE_MAX_ITEMS keys, so the writers'
 * hourly ceiling is that batch times the presses an hour allows.
 */
describe("the machine-translate dials", () => {
  it("DMT-1 staff_machine_translation = TRANSLATE_MAX_ITEMS × machineTranslatePress, in the same window", () => {
    expect(DIALS.staffMachineTranslation.limit.fallback).toBe(
      TRANSLATE_MAX_ITEMS * DIALS.machineTranslatePress.limit.fallback,
    );
    expect(DIALS.staffMachineTranslation.windowSeconds).toBe(
      DIALS.machineTranslatePress.windowSeconds,
    );
  });

  it("DMT-2 the staff dials hold the ruled sizes", () => {
    expect(DIALS.staffModeration.limit.fallback).toBe(600);
    expect(DIALS.staffTranslation.limit.fallback).toBe(2000);
    expect(DIALS.staffModeration.windowSeconds).toBe(3600);
    expect(DIALS.staffTranslation.windowSeconds).toBe(3600);
  });

  it("DMT-3 the off-link dial is the twin of the rate_dials row mail_unsubscribe: 30 in 3600 seconds, no env override", () => {
    expect(DIALS.mailUnsubscribe).toEqual({
      action: "mail:unsubscribe",
      limit: { fallback: 30 },
      windowSeconds: 3600,
    });
  });

  it("DMT-4 an hour of translate-again presses asks for exactly the writers' hourly ceiling, in the same window (lane CTA)", () => {
    expect(TRANSLATE_AGAIN_MAX_ITEMS * DIALS.machineTranslateAgain.limit.fallback).toBe(
      DIALS.staffMachineTranslation.limit.fallback,
    );
    expect(DIALS.machineTranslateAgain.windowSeconds).toBe(
      DIALS.staffMachineTranslation.windowSeconds,
    );
  });
});
