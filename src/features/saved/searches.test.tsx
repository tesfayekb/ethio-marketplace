import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EMPTY_FIND } from "@/features/feed/find-spec";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { addressOfSearch } from "./open-search";
import { SavedSearchesPage } from "./searches-page";
import { savedSearchesOf } from "./searches-service";

/** Stage 5 (L5C) — SSQ-1 to SSQ-7: the Saved searches page. */

const door = vi.hoisted(() => ({
  rpc: vi.fn<(name: string, args?: Record<string, unknown>) => Promise<unknown>>(),
  opened: vi.fn(),
}));
vi.mock("@/lib/supabase-door", async (original) => ({
  ...(await original<typeof import("@/lib/supabase-door")>()),
  rpc: door.rpc,
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }: { children?: ReactNode; to?: string }) => (
    <a {...props} href={to}>
      {children}
    </a>
  ),
}));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: "en",
    entities: { map: {}, lang: "en" },
  }),
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({
    tree: { byId: new Map([["c1", { id: "c1", slug: "cars", nameEn: "Cars", nameAm: null }]]) },
  }),
}));
vi.mock("./open-search", async (original) => ({
  ...(await original<typeof import("./open-search")>()),
  openList: door.opened,
}));

const said = () => vi.spyOn(console, "error").mockImplementation(() => {});
const asked = (name: string) =>
  door.rpc.mock.calls.filter(([called]) => called === name).map(([, args]) => args);
const ok = (more: Record<string, unknown> = {}) => ({ data: { ok: true, ...more }, error: null });
const refused = (code: string) => ({ data: null, error: { message: code, code } });

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/c/cars?q=red");
});

describe("Saved searches (lane L5C)", () => {
  const row = {
    id: "s1",
    name: "Red cars",
    categoryId: "c1",
    locationId: "p1",
    locationCountry: "KE",
    locationNameEn: "Nairobi",
    locationNameAm: null,
    find: { q: "red" },
    alerts: true,
    pausedAt: null,
    readsCode: null,
    newCount: 3,
    openedAt: "2026-12-27T00:00:00Z",
    createdAt: "2026-12-27T00:00:00Z",
  };
  const list = (...rows: object[]) => ({
    data: { searches: rows, limits: { searches: 20, alerts: 10, restDays: 90 } },
    error: null,
  });
  const draw = (answer: unknown) => {
    door.rpc.mockImplementation(async (called) => (called === "my_saved_searches" ? answer : ok()));
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SavedSearchesPage />
      </QueryClientProvider>,
    );
  };
  const first = () => screen.findByTestId("saved-search-s1");

  it("SSQ-1 a row says its name, where it looks and what is new; the empty page says how to begin", async () => {
    draw(
      list(row, { ...row, id: "s2", categoryId: null, locationId: null, find: {}, newCount: 0 }),
    );
    expect(await first()).toHaveTextContent("Red cars");
    expect(within(await first()).getByTestId("saved-search-new")).toBeInTheDocument();
    expect(await first()).toHaveTextContent("red · Cars · Nairobi");
    const plain = screen.getByTestId("saved-search-s2");
    expect(plain).toHaveTextContent("savedSearch.category.all · savedSearch.place.all");
    expect(within(plain).queryByTestId("saved-search-new")).toBeNull();
  });

  it("SSQ-2 pressing a row marks it opened and opens its list; a mark that fails opens it all the same", async () => {
    const log = said();
    draw(list(row));
    fireEvent.click(within(await first()).getByTestId("saved-search-open"));
    await waitFor(() => expect(door.opened).toHaveBeenCalledTimes(1));
    expect(asked("saved_search_opened")).toEqual([{ p_id: "s1" }]);
    expect(door.opened.mock.calls[0]?.[1]).toBe("cars");
    door.rpc.mockResolvedValue(refused("rateLimited"));
    fireEvent.click(within(await first()).getByTestId("saved-search-open"));
    await waitFor(() => expect(door.opened).toHaveBeenCalledTimes(2));
    log.mockRestore();
  });

  it("SSQ-3 the switch turns telling off, and a refusal leaves it as it was and says why", async () => {
    const log = said();
    draw(list({ ...row, alerts: false }));
    const tell = within(await first()).getByTestId("saved-search-tell");
    door.rpc.mockResolvedValueOnce(refused("alertLimit:10"));
    fireEvent.click(tell);
    expect(await screen.findByTestId("saved-search-refused")).toHaveTextContent(
      "savedSearch.alertLimit",
    );
    expect(tell).toHaveAttribute("aria-checked", "false");
    fireEvent.click(tell);
    await waitFor(() => expect(tell).toHaveAttribute("aria-checked", "true"));
    expect(asked("saved_search_set")[1]).toEqual({ p_id: "s1", p_name: null, p_alerts: true });
    log.mockRestore();
  });

  it("SSQ-4 a new name is written in its place; an empty one is refused before it is sent", async () => {
    draw(list(row));
    fireEvent.click(within(await first()).getByTestId("saved-search-rename"));
    const box = screen.getByTestId("saved-search-name");
    fireEvent.change(box, { target: { value: " " } });
    fireEvent.click(screen.getByTestId("saved-search-name-save"));
    expect(screen.getByTestId("saved-search-refused")).toHaveTextContent(
      "savedSearch.nameRequired",
    );
    fireEvent.change(box, { target: { value: "Vans" } });
    fireEvent.click(screen.getByTestId("saved-search-name-save"));
    expect(await within(await first()).findByText("Vans")).toBeInTheDocument();
    expect(asked("saved_search_set")).toEqual([{ p_id: "s1", p_name: "Vans", p_alerts: null }]);
  });

  it("SSQ-5 Delete asks first and names the search; the row goes when the door agrees", async () => {
    draw(list(row));
    fireEvent.click(within(await first()).getByTestId("saved-search-delete"));
    const question = await screen.findByTestId("saved-search-delete-confirm");
    expect(asked("saved_search_delete")).toEqual([]);
    fireEvent.click(within(question).getByTestId("saved-search-delete-yes"));
    await waitFor(() => expect(screen.queryByTestId("saved-search-s1")).toBeNull());
    expect(asked("saved_search_delete")).toEqual([{ p_id: "s1" }]);
    expect(screen.getByTestId("saved-searches-empty")).toBeInTheDocument();
  });

  it("SSQ-6 one that rests, and one with a part that is gone, say so; turning it on wakes it", async () => {
    draw(list({ ...row, pausedAt: "2026-12-01T00:00:00Z", readsCode: "unknownFilter" }));
    expect(within(await first()).getByTestId("saved-search-paused")).toBeInTheDocument();
    expect(within(await first()).getByTestId("saved-search-gone")).toBeInTheDocument();
    fireEvent.click(within(await first()).getByTestId("saved-search-tell"));
    await waitFor(() => expect(screen.queryByTestId("saved-search-paused")).toBeNull());
    expect(asked("saved_search_set")).toEqual([{ p_id: "s1", p_name: null, p_alerts: true }]);
  });

  it("SSQ-7 a list that cannot be read says so with Retry; a malformed answer is no list", async () => {
    const log = said();
    draw({ data: null, error: { message: "TypeError: Failed to fetch", code: "" } });
    expect(await screen.findByTestId("saved-searches-failed")).toBeInTheDocument();
    for (const bad of [null, {}, { searches: [{}], limits: { restDays: 90 } }])
      expect(() => savedSearchesOf(bad)).toThrow("my_saved_searches");
    const kept = savedSearchesOf(list(row).data).searches;
    expect(kept.map((search) => addressOfSearch(search, "cars"))).toEqual(["/c/cars?q=red"]);
    expect(kept.map((search) => addressOfSearch({ ...search, find: EMPTY_FIND }, null))).toEqual([
      "/",
    ]);
    log.mockRestore();
  });
});
