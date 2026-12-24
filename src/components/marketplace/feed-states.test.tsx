import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { routeFailure, type RouteAnswer } from "@/lib/route-client";
import { KINDS, failureKind, loadFailureReader } from "@/components/shell/failure-reason";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * UF-1 Part 1 (DEC-493) — the feed's one-screen rows. Seams: the shell's context, the feed's
 * read (`useFeed`), the router, the category tree; the words are the real catalogues, and a
 * refusal's words are read through the failure notice's own reader, never copied.
 */
const cure = vi.hoisted(() => ({ refreshPage: vi.fn() }));
const lang = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const shell = vi.hoisted(() => ({
  value: {
    selectedCategoryId: null as string | null,
    categoryLookup: "none" as "failed" | "found" | "none" | "missing",
    locationPath: [] as unknown[],
    setLocationPath: vi.fn(),
    feedInputsReady: true,
    marketCurrency: null as string | null,
  },
}));
const findAddress = vi.hoisted(() => ({
  value: {
    find: { sort: "best", here: false, photos: false, filters: [] } as {
      sort: string;
      here: boolean;
      photos: boolean;
      filters: unknown[];
    },
    dropped: [] as string[],
    show: vi.fn(),
    rewrite: vi.fn(),
  },
}));
const treeRead = vi.hoisted(() => ({ failure: null as unknown }));
const reports = vi.hoisted(() => ({ report: vi.fn() }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: reports.report }));
const feed = vi.hoisted(() => ({
  value: {} as Record<string, unknown>,
  /** L5A2 — what the feed handed its read and its held first page. */
  options: null as Record<string, unknown> | null,
  heldOptions: null as Record<string, unknown> | null,
}));

vi.mock("@/lib/on-demand-failure", async (original) => ({
  ...(await original<typeof import("@/lib/on-demand-failure")>()),
  refreshPage: cure.refreshPage,
}));
vi.mock("@/components/shell-context", () => ({ useShell: () => shell.value }));
// L5A2 — the find the address holds is a seam: a plain find, so the feed is the feed it was.
vi.mock("@/features/feed/find-address", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-address")>()),
  useFindAddress: () => findAddress.value,
}));
// L5A2 (ruling 3) — the find bar's on-demand part reads nothing here: its three readers are seams.
vi.mock("@/features/feed/find-reads", async (original) => ({
  ...(await original<typeof import("@/features/feed/find-reads")>()),
  readFindFilters: () =>
    Promise.resolve({ filters: [], price: { enabled: false }, version: "none" }),
  readRates: () => Promise.resolve({ day: null, rates: {} }),
  useFindCount: () => ({ count: { state: "loading" }, retry: () => {} }),
}));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { ownValue: own } = await import("@/lib/own-key");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useStringsLayers: () => ({ state: "ready" }),
    useI18n: () => ({
      ...i18nStandIn((key: string) => own(lang.value === "am" ? AM : EN, key), lang.value),
      language: lang.value,
      entities: { map: {}, lang: lang.value },
      star: null,
    }),
  };
});
vi.mock("@/i18n/entity", async (original) => ({
  ...(await original<typeof import("@/i18n/entity")>()),
  entityName: () => "Scratch place",
}));
vi.mock("@tanstack/react-router", () => ({
  useRouterState: ({ select }: { select?: (s: { matches: unknown[] }) => unknown } = {}) =>
    select ? select({ matches: [] }) : null,
  Await: ({ children }: { children: ReactNode }) => <>{children}</>,
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest} onClickCapture={(event) => event.preventDefault()}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/admin/admin-context", () => ({ useAdminShellIfAny: () => null }));
vi.mock("@/components/shell/favourite-category", () => ({
  useFavouriteCategory: () => ({ slug: null, set: vi.fn() }),
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({ tree: { byId: new Map() }, failure: treeRead.failure }),
}));
vi.mock("@/features/feed/use-card-photos", () => ({ useCardPhotos: () => () => null }));
vi.mock("@/features/feed/use-feed", () => ({
  useFeed: (options: Record<string, unknown>) => {
    feed.options = options;
    return feed.value;
  },
  useHeldFirstPage: (options: Record<string, unknown>) => {
    feed.heldOptions = options;
    return null;
  },
}));
vi.mock("./listing-card", () => ({
  ListingCard: ({ listing }: { listing: { id: string } }) => (
    <span data-testid="scratch-card">{listing.id}</span>
  ),
}));

const { Feed } = await import("./feed");

const IDLE = {
  cards: [],
  ladder: [],
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  moreError: null,
  loadMore: vi.fn(),
  retry: vi.fn(),
  coverLinks: {},
  firstReadDone: true,
};

function answered(status: number, error: string): RouteAnswer {
  return {
    kind: "answered",
    status,
    ok: false,
    payload: null,
    error,
    detail: null,
    headers: new Headers(),
    bytes: null,
  };
}

/** The words the one failure notice draws for an error, read by its own reader. */
async function noticeWords(error: unknown): Promise<string> {
  await loadFailureReader();
  return en[KINDS[failureKind(error).kind].words];
}

beforeEach(() => {
  lang.value = "en";
  cure.refreshPage.mockReset();
  shell.value.setLocationPath.mockReset();
  shell.value.categoryLookup = "none";
  treeRead.failure = null;
  shell.value.locationPath = [];
  feed.value = { ...IDLE, loadMore: vi.fn(), retry: vi.fn() };
  findAddress.value.find = { sort: "best", here: false, photos: false, filters: [] };
  findAddress.value.show.mockReset();
});

describe("L5A2 the feed reads the address's find", () => {
  it("FWIR-25 the feed hands the address's find to its read and to its held first page, and draws the bar between the heading and the list, the area line inside it; an unknown category draws neither uf:S1.23 uf:S1.41", async () => {
    const find = { sort: "new", here: true, photos: true, filters: [] };
    findAddress.value.find = find;
    shell.value.locationPath = [
      { id: "p1", name_en: "Scratch place", name_am: null, level: "city", parent_id: null },
    ];
    const view = render(<Feed />);
    expect(feed.options?.["find"]).toBe(find);
    expect(feed.heldOptions?.["find"]).toBe(find);
    // The area line arrives with the bar's on-demand part.
    await screen.findByTestId("find-area");
    const order = Array.from(
      screen
        .getByTestId("feed-container")
        .querySelectorAll(
          '[data-testid="feed-heading"], [data-testid="feed-find"], [data-testid="find-area"]',
        ),
      (part) => part.getAttribute("data-testid"),
    );
    expect(order).toEqual(["feed-heading", "feed-find", "find-area"]);
    expect(screen.getByTestId("feed-find")).toContainElement(screen.getByTestId("find-area"));
    // Only here is a chip of the bar, named with the place; its remove writes the address.
    expect(screen.getByTestId("find-area-line")).toHaveTextContent(
      en["find.area.only"].replace("{place}", "Scratch place"),
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: `${en["prim.table.removeFilter"]} — ${en["find.area.onlyHereRow"].replace("{place}", "Scratch place")}`,
      }),
    );
    await vi.waitFor(() =>
      expect(findAddress.value.show).toHaveBeenCalledWith({ ...find, here: false }),
    );
    view.unmount();
    shell.value.categoryLookup = "missing";
    render(<Feed />);
    expect(screen.queryByTestId("feed-find")).toBeNull();
    expect(screen.queryByTestId("find-area")).toBeNull();
  });

  it("FWIR-30 while a find narrows the list the feed draws no invitation card, alone, leading or closing the list; the nothing-matches part stands alone, above the wider areas' rows uf:S1.28", async () => {
    shell.value.locationPath = [
      { id: "p1", name_en: "Scratch place", name_am: null, level: "city", parent_id: null },
    ];
    const lists = {
      empty: { cards: [], ladder: [] },
      wider: {
        cards: [{ id: "c1", step: 2, level: 0 }],
        ladder: [{ step: 2, place: null }],
      },
      here: {
        cards: [{ id: "c1", step: 1, level: 0 }],
        ladder: [{ step: 1, place: "p1" }],
      },
    };
    // A plain find: the invitation is drawn in each of the three lists.
    for (const list of Object.values(lists)) {
      feed.value = { ...IDLE, ...list };
      const plain = render(<Feed />);
      expect(screen.getAllByTestId("feed-invite").length).toBe(1);
      expect(screen.queryByTestId("find-none")).toBeNull();
      plain.unmount();
    }
    // The same lists under a find that narrows: no invitation anywhere.
    findAddress.value.find = { sort: "best", here: false, photos: true, filters: [] };
    feed.value = { ...IDLE, ...lists.empty };
    const empty = render(<Feed />);
    const none = await screen.findByTestId("find-none");
    expect(none).toHaveTextContent("No listings match these filters in Scratch place.");
    expect(screen.queryByTestId("feed-invite")).toBeNull();
    expect(screen.queryByTestId("feed-section")).toBeNull();
    empty.unmount();
    feed.value = { ...IDLE, ...lists.wider };
    const wider = render(<Feed />);
    expect(await screen.findByTestId("find-none")).toBeInTheDocument();
    expect(screen.queryByTestId("feed-invite")).toBeNull();
    expect(screen.queryByTestId("feed-step-none")).toBeNull();
    expect(screen.getAllByTestId("scratch-card")).toHaveLength(1);
    expect(
      screen.getByTestId("find-none").compareDocumentPosition(screen.getByTestId("feed-section")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    wider.unmount();
    feed.value = { ...IDLE, ...lists.here };
    render(<Feed />);
    await screen.findByTestId("find-area");
    expect(screen.getAllByTestId("scratch-card")).toHaveLength(1);
    expect(screen.queryByTestId("feed-invite")).toBeNull();
    expect(screen.queryByTestId("find-none")).toBeNull();
  });

  it("FWIR-31 a narrowed list that fails keeps the feed's one notice with Retry, in its own words for too many requests, with Clear filters above it; a currency with no rate is said by the bar's part alone uf:S1.29 uf:S1.30 uf:S1.31", async () => {
    const find = {
      sort: "best",
      here: false,
      photos: true,
      price: { max: 5000, currency: "XXA" },
      filters: [],
    };
    findAddress.value.find = find;
    const retry = vi.fn();
    const limited = await routeFailure(answered(429, "rateLimited"));
    feed.value = { ...IDLE, error: limited, retry };
    const view = render(<Feed />);
    const notice = await screen.findByTestId("feed-error");
    expect(await failureReasonOf(notice)).toBe("rateLimited");
    expect(notice).toHaveTextContent(await noticeWords(limited));
    fireEvent.click(screen.getByTestId("feed-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
    const clear = await screen.findByTestId("find-clear");
    expect(clear).toHaveTextContent(en["find.clear"]);
    expect(clear.compareDocumentPosition(notice) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(clear);
    expect(findAddress.value.show).toHaveBeenCalledWith({
      sort: "best",
      here: false,
      photos: false,
      filters: [],
    });
    view.unmount();
    feed.value = { ...IDLE, error: await routeFailure(answered(409, "noRate")) };
    render(<Feed />);
    expect(await screen.findByTestId("find-no-rate")).toHaveTextContent(
      "Prices in XXA cannot be compared just now",
    );
    expect(screen.queryByTestId("feed-error")).toBeNull();
  });
});

describe("UF-1 the feed", () => {
  it("UFP-1 the Guide button opens the feed's guide, whose next step is Post an ad uf:S1.5", async () => {
    render(<Feed />);
    const control = screen.getByRole("button", { name: en["prim.guide.open"] });
    expect(control).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(control);
    expect(await screen.findByTestId("feed-guide-body")).toHaveTextContent(en["feed.guide.what"]);
    expect(control).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("feed-guide-next")).toHaveAttribute("href", "/post");
  });

  it("UFP-2 a failed category lookup says so and Retry refreshes the page uf:S1.7", () => {
    shell.value.categoryLookup = "failed";
    render(<Feed />);
    const notice = screen.getByTestId("feed-category-failed");
    expect(notice).toHaveTextContent(en["feed.errorTitle"]);
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(cure.refreshPage).toHaveBeenCalledTimes(1);
  });

  it("UFP-3 while the first read runs the feed shows Loading listings and no card uf:S1.8", () => {
    feed.value = { ...feed.value, isLoading: true, firstReadDone: false };
    render(<Feed />);
    expect(screen.getAllByText(en["feed.loading"]).length).toBeGreaterThan(0);
    expect(screen.queryByTestId("scratch-card")).toBeNull();
  });

  it("UFP-4 a category gone after its lookup reads as gone, with no Retry uf:S1.11", async () => {
    const error = await routeFailure(answered(404, "unknownCategory"));
    feed.value = { ...feed.value, error };
    render(<Feed />);
    const words = await noticeWords(error);
    expect(words).toBe(en["failure.gone"]);
    expect(await screen.findByTestId("feed-error")).toHaveTextContent(words);
    expect(screen.queryByTestId("feed-retry")).toBeNull();
    expect(shell.value.setLocationPath).not.toHaveBeenCalled();
  });

  it("UFP-5 a 400 badCursor, badSize, badCategory or badPlace answer draws the failure notice with the reader's words uf:S1.12", async () => {
    for (const code of ["badCursor", "badSize", "badCategory", "badPlace"]) {
      const error = await routeFailure(answered(400, code));
      feed.value = { ...IDLE, error };
      const { unmount } = render(<Feed />);
      const words = await noticeWords(error);
      expect(await screen.findByTestId("feed-error")).toHaveTextContent(words);
      expect(words).not.toBe(en["failure.gone"]);
      // INC-1340 — the route's own 400 is a refusal the person's input answers: no Retry that cannot succeed.
      expect(await failureReasonOf(screen.getByTestId("feed-error"))).toBe("refused");
      expect(screen.queryByTestId("feed-retry")).toBeNull();
      expect(shell.value.setLocationPath).not.toHaveBeenCalled();
      unmount();
    }
  });

  it("UFP-5b a saved place the server no longer knows is cleared, the feed reloads, and one line says so uf:S1.10", async () => {
    // The place is in the filter; its read then fails with the route's own 404 `unknownPlace`.
    shell.value.locationPath = [{ id: "place-1" }];
    shell.value.setLocationPath.mockImplementation((path: unknown[]) => {
      shell.value.locationPath = path;
    });
    const { rerender } = render(<Feed />);
    expect(shell.value.setLocationPath).not.toHaveBeenCalled();
    expect(screen.queryByTestId("feed-place-cleared")).toBeNull();
    const error = await routeFailure(answered(404, "unknownPlace"));
    feed.value = { ...IDLE, error };
    rerender(<Feed />);
    expect(shell.value.setLocationPath).toHaveBeenCalledExactlyOnceWith([]);
    expect(await screen.findByTestId("feed-place-cleared")).toHaveTextContent(
      en["failure.placeCleared"],
    );
    // With no place left, a failure of the same code is not a cleared place again.
    shell.value.setLocationPath.mockClear();
    rerender(<Feed />);
    expect(shell.value.setLocationPath).not.toHaveBeenCalled();
  });

  it("UFP-6 a first band that is wider, with no invitation, says Nothing here yet in your area uf:S1.14", () => {
    shell.value.categoryLookup = "found";
    feed.value = {
      ...feed.value,
      cards: [{ id: "c1", step: 2, level: 0 }],
      ladder: [{ step: 2, place: null }],
    };
    render(<Feed />);
    expect(screen.getByTestId("feed-step-none")).toHaveTextContent(en["feed.emptyTitle"]);
  });

  it("UFP-7 a failed next page shows its notice and Retry reads that page again uf:S1.19", async () => {
    const error = await routeFailure(answered(503, "unavailable"));
    const retry = vi.fn();
    feed.value = {
      ...feed.value,
      cards: [{ id: "c1", step: 1, level: 0 }],
      ladder: [{ step: 1, place: null }],
      hasMore: true,
      moreError: error,
      retry,
    };
    render(<Feed />);
    expect(await screen.findByTestId("feed-more-error")).toHaveTextContent(
      await noticeWords(error),
    );
    fireEvent.click(screen.getByTestId("feed-more-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("UFP-8 in Amharic the feed's own words are the Amharic catalogue's uf:S1.22", () => {
    lang.value = "am";
    shell.value.categoryLookup = "failed";
    const { unmount } = render(<Feed />);
    const keys = ["feed.errorTitle", "common.retry", "nav.allListings", "prim.guide.open"] as const;
    for (const key of keys) expect(document.body.textContent).toContain(am[key]);
    unmount();
    shell.value.categoryLookup = "none";
    feed.value = { ...feed.value, isLoading: true, firstReadDone: false };
    const loading = render(<Feed />);
    expect(screen.getAllByText(am["feed.loading"]).length).toBeGreaterThan(0);
    loading.unmount();
    feed.value = {
      ...IDLE,
      cards: [{ id: "c1", step: 2, level: 0 }],
      ladder: [{ step: 2, place: null }],
    };
    shell.value.categoryLookup = "found";
    render(<Feed />);
    expect(screen.getByTestId("feed-step-none")).toHaveTextContent(am["feed.emptyTitle"]);
    for (const key of [...keys, "feed.loading", "feed.emptyTitle"] as const) {
      if (am[key] !== en[key]) expect(document.body.textContent).not.toContain(en[key]);
    }
  });
});

describe("LS2 the category lookup's notice is handed the tree's own failure", () => {
  it("NRP-6 a server failure of the category tree is reported once; an offline one is not", async () => {
    await loadFailureReader();
    reports.report.mockClear();
    shell.value.categoryLookup = "failed";
    const server = Object.assign(new Error("upstream unavailable"), { status: 503 });
    treeRead.failure = server;
    const first = render(<Feed />);
    await vi.waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
    expect(reports.report.mock.calls[0]?.[0]).toMatchObject({ kind: "notice", error: server });
    first.unmount();
    reports.report.mockClear();
    treeRead.failure = new TypeError("Failed to fetch");
    render(<Feed />);
    expect(screen.getByTestId("feed-category-failed")).toBeVisible();
    await loadFailureReader();
    expect(reports.report).not.toHaveBeenCalled();
  });
});
