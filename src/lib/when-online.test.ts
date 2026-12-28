// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { whenOnline } from "./when-online";

describe("work nobody asked for waits for the network (INC-1774)", () => {
  afterEach(() => vi.restoreAllMocks());

  it("WON-1 on a device with a network it runs at once, and never again", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const work = vi.fn();
    whenOnline(work);
    expect(work).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event("online"));
    expect(work).toHaveBeenCalledTimes(1);
  });

  it("WON-2 on a device that is offline it runs once, when the network is back; cancelled before that, never", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const work = vi.fn();
    whenOnline(work);
    expect(work).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("online"));
    window.dispatchEvent(new Event("online"));
    expect(work).toHaveBeenCalledTimes(1);

    const left = vi.fn();
    whenOnline(left)();
    window.dispatchEvent(new Event("online"));
    expect(left).not.toHaveBeenCalled();
  });
});
