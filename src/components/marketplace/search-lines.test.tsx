import { act, fireEvent, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { loadFailureReader } from "@/components/shell/failure-reason";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { SearchReading } from "@/features/feed/feed-page";
import { am } from "@/i18n/locales/am";
import { fill } from "@/lib/fill";
import { routeFailure, type RouteAnswer } from "@/lib/route-client";
import { failureReasonOf } from "@/test/failure-reason";

/**
 * L5B — SRLN: what a search says above its ads (search-lines.tsx). Seams: the category tree and the
 * finder's one reader. The categories are scratch names, and no market is the rule here.
 */
const site = vi.hoisted(() => ({ language: "en" }));
const finder = vi.hoisted(() => ({ find: vi.fn() }));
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
});

describe("what a search says above its ads (L5B)", () => {
  it("SRLN-1 a word read otherwise names the words used, a search no ad answered whole names the words kept, in both languages; words found as typed say nothing uf:S1.45 uf:S1.46", async () => {
    const lines = (reading: SearchReading | null) => (
      <SearchLines words="lammp oil" searched={reading} categoryId={null} none={false} />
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

  it("SRLN-2 from every category the words' own categories are links that keep the words, each once and at most three; a category the page does not know is left out uf:S1.48", async () => {
    finder.find.mockResolvedValue(hits("c-0", "c-0", "c-gone", "c-1", "c-2", "c-3"));
    render(<SearchLines words="lamp" searched={read({})} categoryId={null} none={false} />);
    // at once: the names the page holds
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "In Scratch lamps",
    ]);
    await settle();
    const row = screen.getByRole("navigation", { name: "Categories for these words" });
    const links = within(row).getAllByRole("link");
    expect(links).toHaveLength(SEARCH_CATEGORIES);
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["In Scratch lamps", "/c/lamps?q=lamp"],
      ["In Scratch wicks", "/c/wicks?q=lamp"],
      ["In Scratch oils", "/c/oils?q=lamp"],
    ]);
    expect(finder.find).toHaveBeenCalledTimes(1);
    expect(finder.find).toHaveBeenCalledWith("lamp", "en", expect.any(AbortSignal));
  });

  it("SRLN-3 inside a category one link asks every category for the same words, and the finder is not asked; nor is it for a text it would refuse uf:S1.49", async () => {
    const inside = render(
      <SearchLines words="2012" searched={read({})} categoryId="c-0" none={false} />,
    );
    await settle();
    expect(screen.getByRole("link", { name: "Search all categories" })).toHaveAttribute(
      "href",
      "/?q=2012",
    );
    expect(screen.queryByTestId("search-categories")).toBeNull();
    inside.unmount();
    for (const words of ["a", "a".repeat(65)]) {
      const view = render(
        <SearchLines words={words} searched={null} categoryId={null} none={false} />,
      );
      await settle();
      expect(view.container).toBeEmptyDOMElement();
      view.unmount();
    }
    expect(finder.find).not.toHaveBeenCalled();
  });

  it("SRLN-4 a failed look for the categories draws no notice: the names the page holds stay the links; an answer to earlier words is never drawn uf:S1.48", async () => {
    const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
    finder.find.mockRejectedValueOnce(await routeFailure(refused));
    const view = render(
      <SearchLines words="lamp" searched={read({})} categoryId={null} none={false} />,
    );
    await settle();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("link", { name: "In Scratch lamps" })).toBeInTheDocument();
    expect(warned).toHaveBeenCalledTimes(1);
    warned.mockRestore();
    // other words: the finder's held answer goes at once, before theirs arrives
    finder.find.mockResolvedValueOnce(hits("c-1"));
    view.rerender(<SearchLines words="oils" searched={null} categoryId={null} none={false} />);
    expect(screen.queryByRole("link", { name: "In Scratch wicks" })).toBeNull();
    await settle();
    expect(screen.getByRole("link", { name: "In Scratch wicks" })).toBeInTheDocument();
  });

  it("SRLN-5 a search that found no ad leads on by its categories, each opened as it is, without the words uf:S1.51", async () => {
    finder.find.mockResolvedValue(hits("c-0", "c-2"));
    render(<SearchLines words="lamp" searched={read({})} categoryId={null} none />);
    await settle();
    const links = screen.getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Browse Scratch lamps", "/c/lamps"],
      ["Browse Scratch oils", "/c/oils"],
    ]);
  });
});
