// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  logOnDemandFailure,
  reportOnDemandFailure,
  useOnDemandFailures,
} from "./on-demand-failure";

/**
 * INC-911 — a piece fetched on demand that fails to download is reported once, in one log
 * form, and every reader of the count hears it (the shell's one notice).
 */
describe("the on-demand failure reporter (INC-911)", () => {
  it("ODF-1 a report logs one [client-error] line naming the piece and the cause", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    reportOnDemandFailure("the map", new Error("Failed to fetch dynamically imported module"));
    expect(errors).toHaveBeenCalledWith(
      "[client-error] the map failed to load: Failed to fetch dynamically imported module",
    );
    errors.mockRestore();
  });

  it("ODF-2 every report raises the count its readers hear", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = renderHook(() => useOnDemandFailures());
    const before = result.current;
    act(() => {
      reportOnDemandFailure("a menu's code", new Error("offline"));
    });
    expect(result.current).toBe(before + 1);
    act(() => {
      reportOnDemandFailure("a dialog's code", new Error("offline"));
    });
    expect(result.current).toBe(before + 2);
    errors.mockRestore();
  });

  it("ODF-3 a rejection while the page is leaving writes no line and raises no notice; staying, one of each (INC-1416)", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = renderHook(() => useOnDemandFailures());
    const before = result.current;
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
      reportOnDemandFailure("app worker", new Error("Importing a module script failed."));
    });
    expect(errors).not.toHaveBeenCalled();
    expect(result.current).toBe(before);
    act(() => {
      window.dispatchEvent(new Event("pointerdown"));
      reportOnDemandFailure("app worker", new Error("offline"));
    });
    expect(errors).toHaveBeenCalledTimes(1);
    expect(result.current).toBe(before + 1);
    errors.mockRestore();
  });

  it("ODF-4 a page that left and came back from the back-forward cache reports again (INC-1416)", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = renderHook(() => useOnDemandFailures());
    const before = result.current;
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
      const back = new Event("pageshow");
      Object.defineProperty(back, "persisted", { value: true });
      window.dispatchEvent(back);
      reportOnDemandFailure("app worker", new Error("offline"));
    });
    expect(errors).toHaveBeenCalledTimes(1);
    expect(result.current).toBe(before + 1);
    errors.mockRestore();
  });
  it("ODF-5 the logger refuses an abandoned download without a line, and logs a staying page's failure once (INC-1416)", () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => undefined);
    window.dispatchEvent(new Event("pagehide"));
    expect(logOnDemandFailure("the map", new Error("offline"))).toBe(false);
    expect(errors).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("pointerdown"));
    expect(logOnDemandFailure("the map", new Error("offline"))).toBe(true);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors).toHaveBeenCalledWith("[client-error] the map failed to load: offline");
    errors.mockRestore();
  });
});
