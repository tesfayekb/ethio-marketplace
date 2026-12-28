import { isRedirect } from "@tanstack/react-router";
import { expect, it } from "vitest";

import { confirmSearch, contactSearch, movedAddress } from "@/lib/contact-search";

type Moves = (ctx: { location: { searchStr: string; hash: string } }) => unknown;
type Moved = { options: { href?: string; statusCode?: number } };

/** What an old address's route answers before it loads: its redirect, as thrown. */
async function moved(file: "contact" | "confirm", searchStr: string, hash = ""): Promise<Moved> {
  const { Route } = (
    file === "contact" ? await import("./contact") : await import("./contact_.confirm")
  ) as { Route: { options: unknown } };
  const beforeLoad = (Route.options as { beforeLoad: Moves }).beforeLoad;
  try {
    beforeLoad({ location: { searchStr, hash } });
  } catch (thrown) {
    expect(isRedirect(thrown)).toBe(true);
    return thrown as Moved;
  }
  throw new Error("the old address did not move");
}

it("HLR-1 /contact moves (301) to /help with its whole query and mark, a key Help does not read included; with none it is /help alone uf:S26.7", async () => {
  const whole = await moved("contact", "?about=privacy&topic=safety&utm_source=mail", "form");
  expect(whole.options.href).toBe("/help?about=privacy&topic=safety&utm_source=mail#form");
  expect(whole.options.statusCode).toBe(301);
  expect((await moved("contact", "")).options.href).toBe("/help");
  expect((await moved("contact", "?")).options.href).toBe("/help");
  // What arrives at Help is what the old address said.
  expect(contactSearch({ about: "privacy" })).toEqual({ about: "privacy" });
});

it("HLR-2 /contact/confirm moves (301) to /help/confirm and keeps the mail's token uf:S27.1", async () => {
  const token = "aB0_-".repeat(8);
  const answer = await moved("confirm", `?token=${token}`);
  expect(answer.options.href).toBe(`/help/confirm?token=${token}`);
  expect(answer.options.statusCode).toBe(301);
  expect(confirmSearch({ token })).toEqual({ token });
});

it("HLR-3 the moved address is always a page of our own: what follows is kept only as a query and a mark, and a control character drops it", () => {
  expect(movedAddress("/help", "//evil.example/x", "")).toBe("/help");
  expect(movedAddress("/help", "?next=%2F%2Fevil.example", "")).toBe(
    "/help?next=%2F%2Fevil.example",
  );
  expect(movedAddress("/help", "?a=1", "#top")).toBe("/help?a=1#top");
  expect(movedAddress("/help", "?a=1\r\nSet-Cookie: x=1", "")).toBe("/help");
  expect(movedAddress("/help", "?next=https://evil.example", "")).toBe("/help");
  expect(movedAddress("/help", "?a=1", "x\\y")).toBe("/help");
  expect(movedAddress("/help/confirm", "", "x\u007f")).toBe("/help/confirm");
});

type Asks = (ctx: {
  search: Record<string, unknown>;
  location: { searchStr: string; hash: string };
}) => unknown;

it("HLR-4 Help with what to write about (`?about=`, a link already sent) moves (301) to Contact us with its whole query and mark; Help without it stays (lovable-lx8) uf:S26.7", async () => {
  const { Route } = (await import("./help")) as { Route: { options: unknown } };
  const { beforeLoad, validateSearch } = Route.options as {
    beforeLoad: Asks;
    validateSearch: typeof contactSearch;
  };
  const ask = (searchStr: string, hash = "") =>
    beforeLoad({
      search: validateSearch(Object.fromEntries(new URLSearchParams(searchStr))),
      location: { searchStr, hash },
    });
  const thrown = (() => {
    try {
      ask("?about=place&topic=places&utm_source=mail", "form");
    } catch (error) {
      return error as Moved;
    }
    throw new Error("Help did not move");
  })();
  expect(isRedirect(thrown)).toBe(true);
  expect(thrown.options.href).toBe("/help/contact?about=place&topic=places&utm_source=mail#form");
  expect(thrown.options.statusCode).toBe(301);
  // No kind, or one Help does not know: Help itself.
  expect(ask("")).toBeUndefined();
  expect(ask("?topic=posting")).toBeUndefined();
  expect(ask("?about=legal")).toBeUndefined();
  expect(movedAddress("/help/contact", "?about=place&next=https://evil.example", "")).toBe(
    "/help/contact",
  );
});

it("HLR-5 Contact us is its own page: its address is checked by shape in the entry, it shows the member words and it is not indexed (lovable-lx8) uf:S30.7", async () => {
  const { Route: Step } = (await import("./help_.contact")) as { Route: { options: unknown } };
  const Route = {
    options: Step.options as {
      validateSearch: (search: Record<string, unknown>) => unknown;
      staticData: unknown;
      head: () => { meta: Record<string, string>[] };
    },
  };
  expect(
    Route.options.validateSearch({ topic: "posting", question: "is_it_free", s: " x ", r: 1 }),
  ).toEqual({ topic: "posting", question: "is_it_free", s: "x" });
  expect(Route.options.staticData).toEqual({ strings: ["member"] });
  expect(Route.options.head().meta).toContainEqual({ name: "robots", content: "noindex" });
});
