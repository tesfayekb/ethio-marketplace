import { act, fireEvent, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { loadFailureReader } from "@/components/shell/failure-reason";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { SearchReading } from "@/features/feed/feed-page";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { fill } from "@/lib/fill";
import { routeFailure, type RouteAnswer } from "@/lib/route-client";
import { failureReasonOf } from "@/test/failure-reason";

/**
 * L5B — SRLN: what a search says above its ads (search-lines.tsx). Seams: the category tree and the
 * finder's one reader. The categories are scratch names, and no market is the rule here.
 */
const site = vi.hoisted(() => ({ language: "en" }));
const finder = vi.hoisted(() => ({ find: vi.fn(), count: vi.fn() }));
const NODES = vi.hoisted(() =>
  ["lamps", "wicks", "oils", "jars"].map((slug, n) => ({
    id: `c-${n}`,
    slug,
    nameEn: `Scratch ${slug}`,
    nameAm: null,
    icon: null,
  })),
);

vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { i18nStandIn } = await import("@/test/i18n-stand-in");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({
      ...i18nStandIn(site.language === "am" ? AM : EN, site.language),
      entities: { map: {}, lang: site.language },
    }),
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
vi.mock("@/features/categories/category-tree", async (original) => ({
  ...(await original<typeof import("@/features/categories/category-tree")>()),
  useCategoryTree: () => ({ tree: { byId: new Map(NODES.map((node) => [node.id, node])) } }),
  // the names the page holds: a scratch match on the slug
  searchLeaves: (_tree: unknown, term: string, _bundle: unknown, limit: number) =>
    NODES.filter((node) => node.slug.includes(term)).slice(0, limit),
}));
vi.mock("@/features/categories/find-leaves", async (original) => ({
  ...(await original<typeof import("@/features/categories/find-leaves")>()),
  findLeaves: finder.find,
}));
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readFindCount: finder.count,
}));

const { SearchLines, SEARCH_CATEGORIES } = await import("./search-lines");

const hits = (...ids: string[]) => ids.map((leafId) => ({ leafId, matches: [] }));
const read = (part: Partial<SearchReading>): SearchReading => ({
  corrected: null,
  usedQuery: "lamp",
  relaxed: false,
  ...part,
});
const refused: RouteAnswer = {
  kind: "answered",
  status: 429,
  ok: false,
  payload: null,
  error: "rateLimited",
  detail: null,
  headers: new Headers(),
  bytes: null,
};
const settle = async () => {
  await act(async () => {
    await new Promise((done) => setTimeout(done, 0));
  });
};

beforeAll(async () => {
  await loadFailureReader();
});
beforeEach(() => {
  site.language = "en";
  finder.find.mockReset().mockResolvedValue([]);
  finder.count.mockReset().mockResolvedValue({ state: "ready", count: 2, over: false });
});

describe("what a search says above its ads (L5B)", () => {
  it("SRLN-1 a word read otherwise names the words used, a search no ad answered whole names the words kept, in both languages; words found as typed say nothing uf:S1.45 uf:S1.46", async () => {
    const lines = (reading: SearchReading | null) => (
      <SearchLines
        words="lammp oil"
        searched={reading}
        categoryId={null}
        foundIn={[]}
        none={false}
      />
    );
    const view = render(lines(null));
    await settle();
    expect(screen.queryByTestId("search-reading")).toBeNull();
    view.rerender(lines(read({})));
    expect(screen.queryByTestId("search-reading")).toBeNull();
    view.rerender(lines(read({ corrected: "lamp oil", usedQuery: "lammp oil" })));
    expect(screen.getByRole("status")).toHaveTextContent("Showing results for “lamp oil”.");
    // fewer words outrank a spelling: the ads below hold those words alone
    view.rerender(lines(read({ corrected: "lamp oil", usedQuery: "oil", relaxed: true })));
    expect(screen.getByRole("status")).toHaveTextContent(
      "No listing has all of your words. These have “oil”.",
    );
    site.language = "am";
    view.rerender(lines(read({ corrected: "lamp oil" })));
    expect(screen.getByRole("status").textContent).toBe(
      fill(am["search.corrected"], { words: "lamp oil" }),
    );
  });

  it("SRLN-2 from every category the categories of the ads found are links that keep the words, in the list's order and at most three; one the page does not know is left out, one with no ad is never named; with three nothing more is asked uf:S1.48", async () => {
    const lines = (foundIn: string[]) => (
      <SearchLines
        words="lamp"
        searched={read({})}
        categoryId={null}
        foundIn={foundIn}
        none={false}
      />
    );
    const view = render(lines([]));
    // while the ads are read no category is named
    expect(screen.queryByTestId("search-categories")).toBeNull();
    view.rerender(lines(["c-gone", "c-1", "c-0", "c-2", "c-3"]));
    await settle();
    const row = screen.getByRole("navigation", { name: "Categories for these words" });
    const links = within(row).getAllByRole("link");
    expect(links).toHaveLength(SEARCH_CATEGORIES);
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["In Scratch wicks", "/c/wicks?q=lamp"],
      ["In Scratch lamps", "/c/lamps?q=lamp"],
      ["In Scratch oils", "/c/oils?q=lamp"],
    ]);
    expect(finder.find).not.toHaveBeenCalled();
    expect(finder.count).not.toHaveBeenCalled();
  });

  it("SRLN-6 fewer than three categories on the list: another the words name joins them when it holds an ad for the words in any place, the chosen one or a wider one; one that holds none does not uf:S1.48", async () => {
    finder.find.mockResolvedValue(hits("c-0", "c-1", "c-2"));
    finder.count.mockImplementation(async (id: string) => ({
      state: "ready",
      count: id === "c-2" ? 1 : 0,
      over: false,
    }));
    render(
      <SearchLines
        words="lamp"
        searched={read({})}
        categoryId={null}
        foundIn={["c-0"]}
        none={false}
      />,
    );
    await settle();
    const row = screen.getByRole("navigation", { name: "Categories for these words" });
    expect(
      within(row)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/c/lamps?q=lamp", "/c/oils?q=lamp"]);
    // with no place in the ask, every place counts
    expect(finder.count.mock.calls.map(([id, place, find]) => [id, place, find])).toEqual([
      ["c-1", null, "q=lamp"],
      ["c-2", null, "q=lamp"],
    ]);
  });

  it("SRLN-3 inside a category one link asks every category for the same words, and Clear search leaves the words and stays in the category; from every category it opens every ad uf:S1.49 uf:S1.55", async () => {
    const inside = render(
      <SearchLines
        words="2012"
        searched={read({})}
        categoryId="c-0"
        foundIn={["c-0"]}
        none={false}
      />,
    );
    await settle();
    expect(screen.getByRole("link", { name: "Search all categories" })).toHaveAttribute(
      "href",
      "/?q=2012",
    );
    expect(screen.getByRole("link", { name: "Clear search" })).toHaveAttribute("href", "/c/lamps");
    expect(screen.queryByTestId("search-categories")).toBeNull();
    inside.unmount();
    render(
      <SearchLines words="2012" searched={null} categoryId={null} foundIn={[]} none={false} />,
    );
    expect(screen.getByRole("link", { name: "Clear search" })).toHaveAttribute("href", "/");
    expect(finder.find).not.toHaveBeenCalled();
  });

  it("SRLN-8 a tool of the row says its word at every width, and the word stands in the tool's whole name, in both languages (the operator's walk of 29 December) uf:S1.55 uf:S1.59", async () => {
    for (const words of [en, am])
      for (const [short, whole] of [
        ["adPage.save.add", "savedSearch.save"],
        ["adPage.save.saved", "savedSearch.kept"],
        ["feed.recent.clear", "shell.searchClear"],
      ] as const)
        expect(words[whole].toLowerCase(), whole).toContain(words[short].toLowerCase());
    render(<SearchLines words="oil" searched={null} categoryId={null} foundIn={[]} none={false} />);
    await settle();
    const word = screen.getByText("Clear");
    expect(screen.getByRole("link", { name: "Clear search" })).toContainElement(word);
    expect(word.className).not.toContain("sr-only");
  });

  it("SRLN-4 nothing found and the look for the categories fails: no notice, and the names the page holds lead on; an answer to earlier words is never drawn, and a text the finder would refuse is not asked uf:S1.48", async () => {
    const lines = (words: string) => (
      <SearchLines words={words} searched={null} categoryId={null} foundIn={[]} none />
    );
    const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
    finder.find.mockRejectedValueOnce(await routeFailure(refused));
    const view = render(lines("lamp"));
    await settle();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("link", { name: "Browse Scratch lamps" })).toBeInTheDocument();
    expect(warned).toHaveBeenCalledTimes(1);
    warned.mockRestore();
    // other words: the finder's held answer goes at once, before theirs arrives
    finder.find.mockResolvedValueOnce(hits("c-1"));
    view.rerender(lines("oils"));
    expect(screen.queryByRole("link", { name: "Browse Scratch wicks" })).toBeNull();
    await settle();
    expect(screen.getByRole("link", { name: "Browse Scratch wicks" })).toBeInTheDocument();
    finder.find.mockClear();
    for (const words of ["a", "a".repeat(65)]) {
      view.rerender(lines(words));
      await settle();
      expect(screen.queryByTestId("search-categories")).toBeNull();
    }
    expect(finder.find).not.toHaveBeenCalled();
  });

  it("SRLN-5 a search that found no ad leads on by its categories, each opened as it is, without the words; one that holds no ad, or whose count cannot be read, is left out uf:S1.51", async () => {
    const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
    finder.find.mockResolvedValue(hits("c-0", "c-1", "c-2"));
    finder.count.mockImplementation(async (id: string) => {
      if (id === "c-2") throw new Error("no count");
      return { state: "ready", count: id === "c-0" ? 0 : 4, over: false };
    });
    render(<SearchLines words="lamp" searched={read({})} categoryId={null} foundIn={[]} none />);
    await settle();
    const row = screen.getByRole("navigation", { name: "Categories for these words" });
    expect(
      within(row)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([["Browse Scratch wicks", "/c/wicks"]]);
    expect(finder.count).toHaveBeenCalledWith("c-0", null, "", expect.any(AbortSignal));
    expect(warned).toHaveBeenCalled();
    warned.mockRestore();
  });

  it("SRLN-7 with a place in the buttons' row, saving, Clear search and the categories stand in it, in that order; what a search with no ad leads on by keeps a row of its own uf:S1.48 uf:S1.55", async () => {
    const slot = document.createElement("div");
    document.body.append(slot);
    const tools = () =>
      Array.from(slot.querySelectorAll("[data-testid]"), (tool) =>
        tool.getAttribute("data-testid"),
      );
    const lines = (words: string, foundIn: string[]) => (
      <SearchLines
        words={words}
        searched={read({})}
        categoryId={null}
        foundIn={foundIn}
        none={foundIn.length === 0}
        slot={slot}
        save={<i data-testid="save" />}
      />
    );
    const view = render(lines("lamp", ["c-1"]));
    await settle();
    expect(tools().slice(0, 3)).toEqual(["save", "search-clear-all", "search-categories"]);
    finder.find.mockResolvedValue(hits("c-1"));
    view.rerender(lines("wick", []));
    await settle();
    expect(tools()).toEqual(["save", "search-clear-all"]);
    expect(slot).not.toContainElement(await screen.findByTestId("search-categories"));
    view.unmount();
    slot.remove();
  });
});
