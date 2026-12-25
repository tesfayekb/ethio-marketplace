import { describe, expect, it, vi } from "vitest";

const requireSignedIn = vi.hoisted(() => vi.fn());
vi.mock("@/lib/signed-in-route", () => ({ requireSignedIn }));

import { Route as AccountRoute } from "@/routes/account_.messages";
import { Route as SellerRoute } from "@/routes/my-listings_.messages";

import { CONVERSATION_A } from "./message-fixture";

type Search = (search: Record<string, unknown>) => { c?: string };

describe("the Messages pages' routes (LX1 part 1, INC-1689)", () => {
  async function signedOut(route: typeof AccountRoute | typeof SellerRoute, path: string) {
    const refused = new Error("signed out");
    requireSignedIn.mockRejectedValueOnce(refused);
    const beforeLoad = route.options.beforeLoad as () => Promise<void>;
    await expect(beforeLoad()).rejects.toBe(refused);
    expect(requireSignedIn).toHaveBeenLastCalledWith(path);
    expect(route.options.ssr).toBe(false);
    expect(route.options.staticData).toEqual({ strings: ["member"] });
    const head = (route.options.head as () => { meta: Record<string, string>[] })();
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex" });
  }

  it("MRT-1 Account: a signed-out visit is sent to sign in, to come back to /account/messages; the page is drawn on the client with the member strings and asks not to be indexed uf:S24.1", async () => {
    await signedOut(AccountRoute, "/account/messages");
  });

  it("MRT-2 Seller Centre: a signed-out visit is sent to sign in, to come back to /my-listings/messages; the page is drawn on the client with the member strings and asks not to be indexed uf:S25.1", async () => {
    await signedOut(SellerRoute, "/my-listings/messages");
  });

  it("MRT-3 the address's c is a conversation id's shape or nothing: anything else draws the list alone uf:S24.7", () => {
    for (const route of [AccountRoute, SellerRoute]) {
      const validate = route.options.validateSearch as Search;
      expect(validate({ c: CONVERSATION_A })).toEqual({ c: CONVERSATION_A });
      expect(validate({ c: ` ${CONVERSATION_A.toUpperCase()} ` })).toEqual({ c: CONVERSATION_A });
      for (const c of [
        "",
        "abc",
        "1",
        `${CONVERSATION_A}x`,
        7,
        null,
        ["a"],
        { id: CONVERSATION_A },
      ])
        expect(validate({ c })).toEqual({});
      expect(validate({})).toEqual({});
      expect(validate({ other: CONVERSATION_A })).toEqual({});
    }
  });

  it("MRT-4 the Seller Centre's address names the Questions view (`view=questions`) and nothing else as a view; a conversation's address (`c`) opens Messages and drops the view uf:S25.5", () => {
    const validate = SellerRoute.options.validateSearch as (search: Record<string, unknown>) => {
      c?: string;
      view?: string;
    };
    expect(validate({ view: "questions" })).toEqual({ view: "questions" });
    for (const view of ["messages", "Questions", "", 1, null, ["questions"]])
      expect(validate({ view })).toEqual({});
    expect(validate({ c: CONVERSATION_A, view: "questions" })).toEqual({ c: CONVERSATION_A });
    expect(validate({ c: "abc", view: "questions" })).toEqual({ view: "questions" });
    // Account's Messages page has one view: its address takes none.
    expect((AccountRoute.options.validateSearch as Search)({ view: "questions" })).toEqual({});
  });
});
