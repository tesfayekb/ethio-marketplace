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
