import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { findDoor } from "@/features/feed/find-door";
import { parseFind } from "@/features/feed/find-spec";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { SaveSearchButton } from "./save-search-button";

/** Stage 5 (L5C) — SSB-1 to SSB-5: Save this search, the button and its dialog. */

const door = vi.hoisted(() => ({
  rpc: vi.fn<(name: string, args?: Record<string, unknown>) => Promise<unknown>>(),
  went: vi.fn(),
}));
vi.mock("@/lib/supabase-door", async (original) => ({
  ...(await original<typeof import("@/lib/supabase-door")>()),
  rpc: door.rpc,
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => door.went,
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

const said = () => vi.spyOn(console, "error").mockImplementation(() => {});
const asked = (name: string) =>
  door.rpc.mock.calls.filter(([called]) => called === name).map(([, args]) => args);
const ok = (more: Record<string, unknown> = {}) => ({ data: { ok: true, ...more }, error: null });
const refused = (code: string) => ({ data: null, error: { message: code, code } });

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/c/cars?q=red");
});

describe("Save this search (lane L5C)", () => {
  const find = parseFind({ q: "red", f: "make:toyota", cur: "ETB", pmax: "900" }).spec;
  let client = new QueryClient();
  beforeEach(() => {
    client = new QueryClient();
  });
  const button = (user: string | null | undefined) =>
    tableViewTestShell(user)({
      children: (
        <QueryClientProvider client={client}>
          <SaveSearchButton find={find} categoryId="c1" placeId="p1" place="Bole" />
        </QueryClientProvider>
      ),
    });
  const name = () => screen.findByTestId<HTMLInputElement>("save-search-name");

  it("SSB-1 the dialog names the search from its words, category and place, and sends the find as the engine reads it", async () => {
    door.rpc.mockResolvedValue(ok({ id: "s1", already: false, alerts: true }));
    render(button("u1"));
    // the button says one short word at every width (L5M); its whole name is what a screen reader hears
    expect(screen.getByText("adPage.save.add").className).not.toContain("sr-only");
    fireEvent.click(screen.getByTestId("save-search"));
    expect((await name()).value).toBe("red, Cars, Bole");
    fireEvent.change(await name(), { target: { value: " My red car " } });
    fireEvent.click(screen.getByTestId("save-search-send"));
    expect(await screen.findByTestId("save-search-done")).toHaveTextContent("savedSearch.saved");
    expect(asked("save_search")).toEqual([
      {
        p_name: "My red car",
        p_category_id: "c1",
        p_location_id: "p1",
        p_find: {
          q: "red",
          price: { cur: "ETB", max: 900 },
          f: [{ k: "make", v: "toyota" }],
        },
        p_alerts: true,
      },
    ]);
    expect(screen.getByTestId("save-search-open")).toHaveAttribute(
      "href",
      "/account/saved-searches",
    );
  });

  it.each([
    [{ already: true, alerts: true }, true, "savedSearch.already"],
    [{ already: false, alerts: false }, true, "savedSearch.savedSilent"],
    [{ already: false, alerts: false }, false, "savedSearch.saved"],
  ])("SSB-2 answered %o with telling %s it says %s", async (answer, tell, words) => {
    door.rpc.mockResolvedValue(ok(answer));
    render(button("u1"));
    fireEvent.click(screen.getByTestId("save-search"));
    await name();
    if (!tell) fireEvent.click(screen.getByTestId("save-search-tell"));
    fireEvent.click(screen.getByTestId("save-search-send"));
    expect((await screen.findByTestId("save-search-done")).textContent).toBe(words);
    expect(asked("save_search")[0]?.["p_alerts"]).toBe(tell);
  });

  it("SSB-3 no name is said before anything is sent, and a refusal keeps the dialog with its words", async () => {
    const log = said();
    render(button("u1"));
    fireEvent.click(screen.getByTestId("save-search"));
    fireEvent.change(await name(), { target: { value: "  " } });
    fireEvent.click(screen.getByTestId("save-search-send"));
    expect(await screen.findByTestId("save-search-refused")).toHaveTextContent(
      "savedSearch.nameRequired",
    );
    expect(asked("save_search")).toEqual([]);
    door.rpc.mockResolvedValue(refused("searchLimit:20"));
    fireEvent.change(await name(), { target: { value: "Red" } });
    fireEvent.click(screen.getByTestId("save-search-send"));
    await waitFor(() =>
      expect(screen.getByTestId("save-search-refused")).toHaveTextContent("savedSearch.limit"),
    );
    expect((await name()).value).toBe("Red");
    log.mockRestore();
  });

  it("SSB-4 signed out it goes to sign-in with the list, and the return opens the dialog once", async () => {
    const shown = render(button(null));
    fireEvent.click(screen.getByTestId("save-search"));
    expect(door.went).toHaveBeenCalledWith({
      to: "/auth",
      search: { return: "/c/cars?q=red#save-search" },
    });
    shown.unmount();
    window.history.replaceState(null, "", "/c/cars?q=red#save-search");
    render(button("u1"));
    await name();
    expect(window.location.hash).toBe("");
  });

  it("SSB-5 a press made before the session is known waits for it, then opens the dialog or goes to sign-in (INC-2034)", async () => {
    const shown = render(button(undefined));
    fireEvent.click(screen.getByTestId("save-search"));
    expect(screen.queryByTestId("save-search-name")).toBeNull();
    shown.rerender(button("u1"));
    await name();
    shown.unmount();
    const other = render(button(undefined));
    fireEvent.click(screen.getByTestId("save-search"));
    expect(door.went).not.toHaveBeenCalled();
    other.rerender(button(null));
    await waitFor(() => expect(door.went).toHaveBeenCalledTimes(1));
  });

  it("SSB-6 a search the member has kept says so on the button, whatever its order; its press says where it is and sends nothing, and once saved the button says it at once uf:S1.59", async () => {
    const row = (change: Record<string, unknown> = {}) => ({
      id: "s1",
      name: "Red",
      categoryId: "c1",
      locationId: "p1",
      locationCountry: "ET",
      locationNameEn: "Bole",
      locationNameAm: null,
      find: { ...findDoor(find), sort: "new" },
      alerts: true,
      pausedAt: null,
      readsCode: null,
      newCount: 0,
      ...change,
    });
    let held: unknown[] = [row({ categoryId: "c2" }), row({ locationId: null })];
    door.rpc.mockImplementation((called) =>
      Promise.resolve(
        called === "my_saved_searches"
          ? { data: { searches: held, limits: { restDays: 90 } }, error: null }
          : ok({ already: false, alerts: true }),
      ),
    );
    render(button("u1"));
    const save = screen.getByTestId("save-search");
    await waitFor(() => expect(asked("my_saved_searches")).toHaveLength(1));
    expect(save).toHaveAccessibleName("savedSearch.save");
    fireEvent.click(save);
    await name();
    held = [row()];
    fireEvent.click(screen.getByTestId("save-search-send"));
    await waitFor(() => expect(save).toHaveAttribute("data-kept", "true"));
    expect(save).toHaveAccessibleName("savedSearch.kept");
    fireEvent.click(save);
    expect((await screen.findByTestId("save-search-done")).textContent).toBe("savedSearch.already");
    expect(asked("save_search")).toHaveLength(1);
  });
});
