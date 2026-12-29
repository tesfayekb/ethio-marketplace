import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * L5B3 (DEC-859) — SMT: the live matches under the header's box. Seams: the category tree, the catalog
 * finder's one reader, the route client. The categories and ads are scratch names; no market is the rule.
 */
const finder = vi.hoisted(() => ({ find: vi.fn() }));
const route = vi.hoisted(() => ({ call: vi.fn() }));
const NODES = vi.hoisted(() =>
  ["lamps", "lamp-oils", "wicks"].map((slug, n) => ({
    id: `c-${n}`,
    slug,
    nameEn: `Scratch ${slug}`,
    nameAm: null,
    icon: null,
    allowListings: true,
    isCatchall: false,
  })),
);

vi.mock("@/i18n", async (original) => {
  const { en } = await import("@/i18n/locales/en");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({ ...i18nStandIn(en, "en"), entities: { map: {}, lang: "en" } }),
  };
});
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { slug: string };
    search?: { q: string | number };
    children: ReactNode;
  }) => (
    <a
      href={to.replace("$slug", params?.slug ?? "") + (search ? `?q=${String(search.q)}` : "")}
      {...rest}
    >
      {children}
    </a>
  ),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ locationPath: [{ id: "p-1" }], locationCountry: "KE" }),
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({
    tree: { nodes: NODES, byId: new Map(NODES.map((node) => [node.id, node])) },
  }),
  pathOf: (_tree: unknown, id: string) => NODES.filter((node) => node.id === id),
  searchLeaves: (_tree: unknown, term: string) =>
    NODES.filter((node) => node.nameEn.toLowerCase().includes(term.toLowerCase())),
}));
vi.mock("@/features/categories/find-leaves", async (original) => ({
  ...(await original<typeof import("@/features/categories/find-leaves")>()),
  findLeaves: finder.find,
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: route.call,
}));
vi.mock("@/features/feed/feed-page", async (original) => ({
  ...(await original<typeof import("@/features/feed/feed-page")>()),
  parseFeedPage: (payload: unknown) => payload,
}));

const { SearchMatches, MATCH_PAUSE_MS } = await import("./search-matches");

const pause = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(MATCH_PAUSE_MS);
  });
};
const answered = (titles: string[]) => ({
  kind: "answered",
  ok: true,
  payload: { cards: titles.map((title, n) => ({ id: `a-${n}`, publicId: `p${n}`, title })) },
});
const hrefs = (testid: RegExp) =>
  screen.getAllByTestId(testid).map((row) => [row.textContent, row.getAttribute("href")]);

beforeEach(() => {
  vi.useFakeTimers();
  finder.find.mockReset().mockResolvedValue([]);
  route.call.mockReset().mockResolvedValue(answered([]));
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the live matches under the search box (L5B3)", () => {
  it("SMT-1 under two characters nothing is drawn and nothing is asked uf:S1.53", async () => {
    const view = render(<SearchMatches typed=" l " onPick={() => {}} />);
    await pause();
    expect(view.container).toBeEmptyDOMElement();
    expect(finder.find).not.toHaveBeenCalled();
    expect(route.call).not.toHaveBeenCalled();
  });

  it("SMT-2 the names the page holds match at once; after a pause the finder's categories replace them in its order, and the first ads follow uf:S1.53", async () => {
    finder.find.mockResolvedValue([
      { leafId: "c-2", matches: [] },
      { leafId: "c-0", matches: [] },
    ]);
    route.call.mockResolvedValue(answered(["Scratch brass lamp"]));
    render(<SearchMatches typed="lamp" onPick={() => {}} />);
    expect(hrefs(/^search-match-category-/)).toEqual([
      ["Scratch lamps", "/c/lamps"],
      ["Scratch lamp-oils", "/c/lamp-oils"],
    ]);
    expect(finder.find).not.toHaveBeenCalled();
    await pause();
    expect(hrefs(/^search-match-category-/)).toEqual([
      ["Scratch wicks", "/c/wicks"],
      ["Scratch lamps", "/c/lamps"],
    ]);
    expect(hrefs(/^search-match-ad$/)).toEqual([
      ["Scratch brass lamp", "/l/scratch-brass-lamp-p0"],
    ]);
    expect(route.call).toHaveBeenCalledWith("/api/search?place=p-1&size=4&q=lamp&for=typing", {
      auth: "none",
      signal: expect.any(AbortSignal),
    });
    expect(finder.find).toHaveBeenCalledWith("lamp", "en", expect.any(AbortSignal), {
      market: "KE",
    });
    expect(screen.getByTestId("search-match-all")).toHaveAttribute("href", "/?q=lamp");
  });

  it("SMT-3 typing on asks only for the words it stops at; a failed read draws nothing, and the row for every result stays uf:S1.53", async () => {
    const view = render(<SearchMatches typed="la" onPick={() => {}} />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(MATCH_PAUSE_MS - 1);
    });
    view.rerender(<SearchMatches typed="xyzq" onPick={() => {}} />);
    finder.find.mockRejectedValue(new Error("scratch"));
    route.call.mockRejectedValue(new Error("scratch"));
    const said = vi.spyOn(console, "warn").mockImplementation(() => {});
    await pause();
    expect(said.mock.calls.map((line) => line.slice(0, 2)).sort()).toEqual([
      ["[search-shortcuts]", "ads"],
      ["[search-shortcuts]", "categories"],
    ]);
    said.mockRestore();
    expect(finder.find).toHaveBeenCalledTimes(1);
    expect(finder.find).toHaveBeenCalledWith("xyzq", "en", expect.any(AbortSignal), {
      market: "KE",
    });
    expect(screen.queryByTestId(/^search-match-category-/)).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByTestId("search-match-all")).toHaveTextContent(
      "Search all listings for “xyzq”",
    );
  });

  it("SMT-5 a press on any row moves no focus, so the box keeps the list until the press lands in every engine (INC-2017) uf:S1.53", async () => {
    finder.find.mockResolvedValue([{ leafId: "c-0", matches: [] }]);
    route.call.mockResolvedValue(answered(["Scratch brass lamp"]));
    render(<SearchMatches typed="lamp" onPick={() => {}} />);
    await pause();
    const rows = screen.getAllByRole("link");
    // a category, an ad and the row for every result
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(fireEvent.mouseDown(row), row.textContent ?? "").toBe(false);
  });

  it("SMT-4 a pressed row tells the box uf:S1.53", async () => {
    const picked = vi.fn();
    render(<SearchMatches typed="lamp" onPick={picked} />);
    fireEvent.click(screen.getByTestId("search-match-all"));
    fireEvent.click(screen.getByTestId("search-match-category-lamps"));
    expect(picked).toHaveBeenCalledTimes(2);
  });
});
