import { describe, expect, it, vi } from "vitest";

const requireSignedIn = vi.hoisted(() => vi.fn());
vi.mock("@/lib/signed-in-route", () => ({ requireSignedIn }));

import { Route } from "@/routes/account_.notifications";
import { Route as SellerRoute } from "@/routes/my-listings_.notifications";

describe("the Notifications page's route (Stage 2, LS2H Part 2)", () => {
  it("NRT-1 a signed-out visit is sent to sign in, to come back to /account/notifications uf:S21.6", async () => {
    const refused = new Error("signed out");
    requireSignedIn.mockRejectedValueOnce(refused);
    const beforeLoad = Route.options.beforeLoad as () => Promise<void>;
    await expect(beforeLoad()).rejects.toBe(refused);
    expect(requireSignedIn).toHaveBeenCalledWith("/account/notifications");
  });

  it("NRT-2 the page renders on the client only, with the member strings layer, and asks not to be indexed uf:S21.6", () => {
    expect(Route.options.ssr).toBe(false);
    expect(Route.options.staticData).toEqual({ strings: ["member"] });
    const head = (Route.options.head as () => { meta: Record<string, string>[] })();
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});

describe("the Seller panel's Notifications route (Stage 3, LS3A)", () => {
  it("NRT-3 a signed-out visit is sent to sign in, to come back to /my-listings/notifications uf:S22.6", async () => {
    const refused = new Error("signed out");
    requireSignedIn.mockRejectedValueOnce(refused);
    const beforeLoad = SellerRoute.options.beforeLoad as () => Promise<void>;
    await expect(beforeLoad()).rejects.toBe(refused);
    expect(requireSignedIn).toHaveBeenCalledWith("/my-listings/notifications");
  });

  it("NRT-4 the page renders on the client only, with the member strings layer, and asks not to be indexed uf:S22.6", () => {
    expect(SellerRoute.options.ssr).toBe(false);
    expect(SellerRoute.options.staticData).toEqual({ strings: ["member"] });
    const head = (SellerRoute.options.head as () => { meta: Record<string, string>[] })();
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex" });
  });
});
