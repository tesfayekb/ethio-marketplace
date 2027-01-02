import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ViewAsBar } from "./view-as-bar";

/** INC-1811 — the bar's one seam is the browser's measure: its height, and the word that it changed. */
let height = 60;
let grew: () => void = () => {
  throw new Error("nothing watches the bar yet");
};
const told = () => document.documentElement.style.getPropertyValue("--view-as-bar");

beforeEach(() => {
  height = 60;
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => height);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(tell: () => void) {
        grew = tell;
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("VAB-1 while the bar is drawn the page knows its height, as its words wrap too; once it is gone the page has its room back (INC-1811) uf:A12.7", () => {
  expect(told()).toBe("");
  const bar = render(
    <ViewAsBar testid="bar" role="status">
      You view as Abebe
    </ViewAsBar>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("You view as Abebe");
  // An open list keeps clear of it as of the phone's own bar (visible-area.ts).
  expect(screen.getByTestId("bar")).toHaveAttribute("data-chrome", "bottom");
  expect(told()).toBe("60px");
  height = 104;
  act(() => grew());
  expect(told()).toBe("104px");
  bar.unmount();
  expect(told()).toBe("");
});

it("VAB-2 a browser that cannot watch a size still makes the room once (INC-1811) uf:A12.7", () => {
  vi.stubGlobal("ResizeObserver", undefined);
  const bar = render(<ViewAsBar>You view as Abebe</ViewAsBar>);
  expect(told()).toBe("60px");
  bar.unmount();
  expect(told()).toBe("");
});
