import { describe, expect, it, vi } from "vitest";

import { type AppWindow, startAppWorker, WORKER_PATH } from "./sw-register";

vi.mock("@/lib/env-flags", () => ({ isE2E: true }));

function fakeWindow(search: string, framed = false) {
  const unregister = vi.fn(async () => true);
  const register = vi.fn(async () => ({}));
  const ours = { active: { scriptURL: `https://ethio.test${WORKER_PATH}?v=old` }, unregister };
  const other = {
    active: { scriptURL: "https://ethio.test/firebase-messaging-sw.js" },
    unregister: vi.fn(async () => true),
  };
  const frame: { self: unknown; top: unknown } = { self: null, top: null };
  const win: AppWindow = {
    get self() {
      return frame.self;
    },
    get top() {
      return frame.top;
    },
    location: { search },
    navigator: {
      serviceWorker: { register, getRegistrations: async () => [ours, other] },
    },
    addEventListener: vi.fn(),
  };
  frame.self = win;
  frame.top = framed ? {} : win;
  return { win, register, unregister, otherUnregister: other.unregister };
}

describe("REQ-039 the service worker's registrar", () => {
  it("SWG-1 a production page registers /sw.js named by the build's version", async () => {
    const { win, register } = fakeWindow("");
    await expect(startAppWorker(win, true, "abc123")).resolves.toBe("registered");
    expect(register).toHaveBeenCalledWith("/sw.js?v=abc123", { scope: "/" });
  });
  it("SWG-2 development, a frame and ?sw=off register nothing and remove only our worker", async () => {
    for (const [search, framed, production] of [
      ["", false, false],
      ["", true, true],
      ["?sw=off", false, true],
    ] as const) {
      const { win, register, unregister, otherUnregister } = fakeWindow(search, framed);
      await expect(startAppWorker(win, production, "abc123")).resolves.toBe("refused");
      expect(register).not.toHaveBeenCalled();
      expect(unregister).toHaveBeenCalled();
      expect(otherUnregister).not.toHaveBeenCalled();
    }
  });
  it("SWG-3 a build with no version registers nothing; a failed registration rejects for the caller to say", async () => {
    const none = fakeWindow("");
    await expect(startAppWorker(none.win, true, null)).resolves.toBe("refused");
    expect(none.register).not.toHaveBeenCalled();
    const failing = fakeWindow("");
    failing.register.mockRejectedValueOnce(new Error("denied"));
    await expect(startAppWorker(failing.win, true, "abc123")).rejects.toThrow("denied");
  });
  it("SWG-4 the E2E build refuses registration and removes an existing worker", async () => {
    const { win, register, unregister } = fakeWindow("");
    await expect(startAppWorker(win)).resolves.toBe("refused");
    expect(register).not.toHaveBeenCalled();
    expect(unregister).toHaveBeenCalled();
  });
});
