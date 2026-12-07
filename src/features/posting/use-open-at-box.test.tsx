import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const moves = vi.hoisted(() => ({ focusField: vi.fn() }));
vi.mock("./field-refusals", async (original) => ({
  ...(await original<typeof import("./field-refusals")>()),
  focusField: moves.focusField,
}));

import { useOpenAtBox } from "./use-open-at-box";

describe("edit wizard opened at a box", () => {
  it("SEB-3 waits for the ad, moves once to the box's step, then focuses the box", async () => {
    const goTo = vi.fn();
    const { rerender } = renderHook(
      (props: { loading: boolean; step: number }) => useOpenAtBox("title", { ...props, goTo }),
      { initialProps: { loading: true, step: 7 } },
    );
    expect(goTo).not.toHaveBeenCalled();
    rerender({ loading: false, step: 7 });
    expect(goTo).toHaveBeenCalledWith(5);
    rerender({ loading: false, step: 5 });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(moves.focusField).toHaveBeenCalledWith("title");
    rerender({ loading: false, step: 7 });
    rerender({ loading: false, step: 5 });
    expect(goTo).toHaveBeenCalledTimes(1);
    expect(moves.focusField).toHaveBeenCalledTimes(1);
  });
  it("SEB-4 no box moves nowhere", () => {
    const goTo = vi.fn();
    renderHook(() => useOpenAtBox(null, { loading: false, step: 7, goTo }));
    expect(goTo).not.toHaveBeenCalled();
  });
});

describe("edit wizard opened at a box with no single control (DEC-464)", () => {
  for (const [box, step, target] of [
    ["answers", 3, "box:answers"],
    ["price", 4, "box:price"],
    ["place", 6, "box:place"],
  ] as const)
    it(`SEB-8 the ${box} box moves to step ${step} and to its step's first control`, async () => {
      moves.focusField.mockClear();
      const goTo = vi.fn();
      const { rerender } = renderHook(
        (props: { step: number }) => useOpenAtBox(box, { loading: false, ...props, goTo }),
        { initialProps: { step: 1 } },
      );
      expect(goTo).toHaveBeenCalledWith(step);
      rerender({ step });
      await new Promise((resolve) => requestAnimationFrame(resolve));
      expect(moves.focusField).toHaveBeenCalledWith(target);
    });
});
