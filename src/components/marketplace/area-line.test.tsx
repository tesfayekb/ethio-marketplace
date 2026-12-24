import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";

import { AreaLine } from "./area-line";

/**
 * L5A2 — FARE-1…FARE-4: the area line of a list of ads and its "Only here" switch. The words are
 * the real catalogues; the place is a scratch name.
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

  it("FARE-1 with a place and the switch off, the line says the place and nearby areas, in both languages uf:S1.34", () => {
    const view = render(<AreaLine place={PLACE} here={false} onHere={() => {}} />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      `Showing listings in ${PLACE} and nearby areas. Change the area above.`,
    );
    expect(screen.getByRole("switch", { name: "Only here" })).not.toBeChecked();
    view.unmount();
    site.language = "am";
    render(<AreaLine place={PLACE} here={false} onHere={() => {}} />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      am["find.area.nearby"].replace("{place}", PLACE),
    );
    expect(screen.getByRole("switch", { name: am["find.area.onlyHere"] })).not.toBeChecked();
  });

  it("FARE-2 with the switch on, the line says the place only, in both languages uf:S1.34", () => {
    const view = render(<AreaLine place={PLACE} here onHere={() => {}} />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      `Showing listings in ${PLACE} only.`,
    );
    expect(screen.getByRole("switch", { name: "Only here" })).toBeChecked();
    view.unmount();
    site.language = "am";
    render(<AreaLine place={PLACE} here onHere={() => {}} />);
    expect(screen.getByTestId("find-area-line").textContent).toBe(
      am["find.area.only"].replace("{place}", PLACE),
    );
  });

  it("FARE-3 the switch says on and off to the page, by pointer and by keyboard, and its label presses it uf:S1.35", () => {
    const onHere = vi.fn();
    const view = render(<AreaLine place={PLACE} here={false} onHere={onHere} />);
    fireEvent.click(screen.getByRole("switch", { name: "Only here" }));
    expect(onHere).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByText("Only here"));
    expect(onHere).toHaveBeenCalledTimes(2);
    view.unmount();
    render(<AreaLine place={PLACE} here onHere={onHere} />);
    const control = screen.getByRole("switch", { name: "Only here" });
    control.focus();
    expect(document.activeElement).toBe(control);
    fireEvent.click(control);
    expect(onHere).toHaveBeenLastCalledWith(false);
  });

  it("FARE-4 with no place there is no line and no switch uf:S1.34", () => {
    const { container } = render(<AreaLine place={null} here={false} onHere={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
