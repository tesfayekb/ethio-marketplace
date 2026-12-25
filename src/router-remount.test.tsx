// @vitest-environment jsdom
import { createRootRoute, createRoute, RouterProvider } from "@tanstack/react-router";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getRouter } from "./router";

/**
 * INC-1749 — AN ADDRESS THAT NAMES ANOTHER THING OPENS IT AFRESH. The app's own router over a
 * small tree: a page whose path carries an id forgets what was typed when the id changes, and
 * keeps it when only the search does; a page that asks to stay (the category's) stays.
 */
vi.mock("./routeTree.gen", () => {
  const Box = () => <input aria-label="box" />;
  const root = createRootRoute();
  const person = createRoute({ getParentRoute: () => root, path: "/p/$id", component: Box });
  const place = createRoute({
    getParentRoute: () => root,
    path: "/s/$id",
    component: Box,
    remountDeps: () => null,
  });
  return { routeTree: root.addChildren([person, place]) };
});

afterEach(cleanup);

const box = async () => {
  const field = await screen.findByLabelText("box");
  if (!(field instanceof HTMLInputElement)) throw new Error("the box is no input");
  return field;
};

describe("the router's remount rule (INC-1749)", () => {
  it("RTM-1 another id is another page; another search is the same one; a route may ask to stay", async () => {
    window.history.replaceState({}, "", "/p/one");
    const router = getRouter();
    render(<RouterProvider router={router} />);
    fireEvent.change(await box(), { target: { value: "typed" } });
    const go = (href: string) => act(() => router.navigate({ href }));
    await go("/p/one?tab=2");
    expect((await box()).value).toBe("typed");
    await go("/p/two");
    expect((await box()).value).toBe("");
    await go("/s/one");
    fireEvent.change(await box(), { target: { value: "kept" } });
    await go("/s/two");
    expect((await box()).value).toBe("kept");
  });
});
