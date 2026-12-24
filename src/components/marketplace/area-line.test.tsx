import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";

import { AreaLine } from "./area-line";

/**
 * L5A2 — FARE-1, FARE-2 and FARE-4: the area line of a list of ads, a sentence with no control
 * (ruling 4: "Only here" is the Filters panel's first row — FARE-3, feed-find.test.tsx). The
 * words are the real catalogues; the place is a scratch name.
 */
const site = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/i18n", async () => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    useI18n: () => ({ ...i18nStandIn(site.language === "am" ? AM : EN, site.language) }),
  };
});

const PLACE = "Scratchville";

describe("the area line (L5A2)", () => {
  beforeEach(() => {
    site.language = "en";
  });

  it("FARE-1 with a place and Only here off, the line says the place and nearby areas, in both languages, and holds no control uf:S1.34", () => {
    const view = render(<AreaLine place={PLACE} here={false} />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      `Showing listings in ${PLACE} and nearby areas. Change the area above.`,
    );
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    view.unmount();
    site.language = "am";
    render(<AreaLine place={PLACE} here={false} />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      am["find.area.nearby"].replace("{place}", PLACE),
    );
  });

  it("FARE-2 with Only here on, the line says the place only, in both languages uf:S1.34", () => {
    const view = render(<AreaLine place={PLACE} here />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      `Showing listings in ${PLACE} only.`,
    );
    expect(screen.queryByRole("switch")).toBeNull();
    view.unmount();
    site.language = "am";
    render(<AreaLine place={PLACE} here />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      am["find.area.only"].replace("{place}", PLACE),
    );
  });

  it("FARE-4 with no place there is no line uf:S1.34", () => {
    const { container } = render(<AreaLine place={null} here={false} />);
    expect(container).toBeEmptyDOMElement();
  });
});
