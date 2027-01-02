import { cleanup, render, screen } from "@testing-library/react";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", () => ({ useI18n: () => i18nStandIn() }));

import { MessagesViews } from "@/features/messages/messages-views";

import { PageTabs, type PageTab } from "./page-tabs";

/**
 * INC-1812 — ONE OPEN LINK IN A ROW OF PAGES, AND IT IS IN VIEW. The router's own Link marks itself
 * current by its own rule and overrules the caller, so /admin/safety was "current" on every page
 * beneath it: two links were heard as the open one, and the row scrolled to the first of them, which
 * left the page's own link out of sight on a phone. The router here is the real one. jsdom has no
 * layout, so the boxes are given.
 */
const box = (name: string, value: (element: HTMLElement) => number) =>
  Object.defineProperty(HTMLElement.prototype, name, {
    configurable: true,
    get(this: HTMLElement) {
      return value(this);
    },
  });
beforeEach(() => {
  const at = (element: HTMLElement) =>
    Array.from(document.querySelectorAll("nav a")).indexOf(element);
  box("offsetLeft", (element) => (element.tagName === "A" ? at(element) * 100 : 0));
  box("offsetWidth", () => 100);
  box("clientWidth", () => 250);
});
afterEach(() => {
  cleanup();
  for (const name of ["offsetLeft", "offsetWidth", "clientWidth"])
    Reflect.deleteProperty(HTMLElement.prototype, name);
});

async function drawAt(address: string, children: ReactNode) {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => children }),
    history: createMemoryHistory({ initialEntries: [address] }),
  });
  render(<RouterProvider router={router} />);
  const row = await screen.findByRole("navigation");
  return {
    row,
    open: Array.from(row.querySelectorAll('[aria-current="page"]'), (link) =>
      link.getAttribute("data-testid"),
    ),
  };
}

const TABS = [
  "/admin/safety",
  "/admin/ai",
  "/admin/channels",
  "/admin/legal",
  "/admin/safety/dials",
].map((to) => ({ id: to.slice(7), to, key: "common.retry" })) as PageTab[];

it("PTB-1 on a page beneath another's address the row has one open link, the page's own, and scrolls to it", async () => {
  const { row, open } = await drawAt(
    "/admin/safety/dials",
    <PageTabs tabs={TABS} active="safety/dials" labelKey="common.retry" prefix="area" />,
  );
  expect(open).toEqual(["area-tab-safety/dials"]);
  // The fifth link's 400 to 500, in the middle of the row's 250.
  expect(row.querySelector("ul")?.scrollLeft).toBe(325);
});

it("PTB-2 a page whose views are told apart by the address's search has one open view", async () => {
  const questions = await drawAt(
    "/my-listings/messages?view=questions",
    <MessagesViews current="questions" />,
  );
  expect(questions.open).toEqual(["messages-view-questions"]);
  cleanup();
  const messages = await drawAt("/my-listings/messages", <MessagesViews current="messages" />);
  expect(messages.open).toEqual(["messages-view-messages"]);
});
