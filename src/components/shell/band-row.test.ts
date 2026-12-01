import { describe, expect, it } from "vitest";
import { BAND_CRUMB, BAND_ROW, BAND_SEGMENT } from "@/components/shell/band-row";
import { axis } from "@/components/ui/touch-size.census.test";

/** INC-1391 — the census skips asChild crumbs, so the hit areas are read here by its own reader. */
describe("band touch sizes (INC-1391)", () => {
  it("BRH-1 the segment's 28 px box with its hit area reaches 44 px", () => {
    const y = axis(BAND_SEGMENT, "y");
    expect(BAND_SEGMENT.split(/\s+/)).toContain("after:absolute");
    expect(y.small).toBe(7);
    expect((y.small ?? 0) + 2 * y.hit).toBeGreaterThanOrEqual(11);
  });

  it("BRH-2 the crumb's 28 px box with its hit area reaches 44 px", () => {
    const y = axis(BAND_CRUMB, "y");
    expect(BAND_CRUMB.split(/\s+/)).toContain("after:absolute");
    expect((y.small ?? 0) + 2 * y.hit).toBeGreaterThanOrEqual(11);
  });

  it("BRH-3 the band row is 44 px for touch and 40 px with a fine pointer", () => {
    expect(axis(BAND_ROW, "y").set).toBe(11);
    expect(BAND_ROW.split(/\s+/)).toContain("md:pointer-fine:h-10");
  });
});
