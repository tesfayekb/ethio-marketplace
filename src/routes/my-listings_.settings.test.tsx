import { describe, expect, it, vi } from "vitest";

const requireSignedIn = vi.hoisted(() => vi.fn());
vi.mock("@/lib/signed-in-route", () => ({ requireSignedIn }));

import { sendsToSignIn } from "@/lib/signed-in-pages";
import { Route } from "@/routes/my-listings_.settings";

describe("the Seller Centre's Settings route (LS3B, INC-1658)", () => {
  it("SSRT-1 a signed-out visit is sent to sign in, to come back to /my-listings/settings uf:S23.1", async () => {
    const refused = new Error("signed out");
    requireSignedIn.mockRejectedValueOnce(refused);
    const beforeLoad = Route.options.beforeLoad as () => Promise<void>;
    await expect(beforeLoad()).rejects.toBe(refused);
    expect(requireSignedIn).toHaveBeenCalledWith("/my-listings/settings");
    // The shell's live guard leaves a signed-out visitor to this door-step (SIGNED_IN_PAGES).
    expect(sendsToSignIn("/my-listings/settings")).toBe(true);
  });

  it("SSRT-2 the page renders on the client only, with the member strings layer, and asks not to be indexed uf:S23.1", () => {
    expect(Route.options.ssr).toBe(false);
    expect(Route.options.staticData).toEqual({ strings: ["member"] });
    const head = (Route.options.head as () => { meta: Record<string, string>[] })();
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});
