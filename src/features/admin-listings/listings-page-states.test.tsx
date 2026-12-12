import { act, cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { TableFilter } from "@/components/shell/table-filters";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

import type { AdminListingFilters, AdminListingRow } from "./use-admin-listings";

/**
 * UF-2 (DEC-493) — All listings: its filters, chips and Columns (A5.2); loading, empty, failed
 * with Retry, and the pager (A5.11); its words in Amharic (A5.12). Seams: the listings read, the
 * reference reads (markets, categories, levels), the permissions read and the router. The filter
 * panel is drawn as its declarations (its own tests cover the panel); the chips are the real ones.
 */
type Query = {
  data: { rows: AdminListingRow[]; total: number } | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isSuccess: boolean;
  isPlaceholderData: boolean;
  error: unknown;
  refetch: () => void;
};
const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  refetch: vi.fn(),
  language: "en" as "en" | "am",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(mocks.language === "am" ? am : en, key),
      mocks.language,
    ),
    language: mocks.language,
    has: () => true,
    entities: {},
  }),
}));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: () => null }));
vi.mock("@tanstack/react-query", async (original) => ({
  ...(await original<typeof import("@tanstack/react-query")>()),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("@/features/admin/admin-context", () => ({ useAdminShell: () => ({ permissions: [] }) }));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: [], loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: unknown) => React.ReactNode }) =>
    children(vi.fn()),
}));
vi.mock("@/components/shell/location-data", () => ({
  useOpenMarkets: () => ({
    markets: [{ code: "ZZ", nameEn: "Testland", anchorId: null }],
    isLoading: false,
  }),
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({ tree: [], isLoading: false }),
  rootsOf: () => [
    { id: "cat-1", nameEn: "Vehicles", nameAm: null },
    { id: "cat-2", nameEn: "Furniture", nameAm: null },
  ],
}));
vi.mock("@/features/levels/use-level-rows", () => ({
  useLevelRows: () => ({
    rows: [
      {
        key: "test-level",
        sort: 1,
        nameEn: "Test level",
        nameAm: null,
        isBaseline: false,
        look: null,
      },
    ],
    isLoading: false,
  }),
}));
vi.mock("./use-admin-listings", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./use-admin-listings")>()),
  useAdminListings: mocks.list,
}));
vi.mock("./use-listing-reports", () => ({ useOpenReportCounts: () => ({ data: undefined }) }));
vi.mock("@/features/admin-screening/use-photo-changes", () => ({
  useWarnedListings: () => ({ data: undefined, error: null }),
}));
vi.mock("@/features/posting/use-price-unit-labels", () => ({ usePriceUnitLabels: () => ({}) }));
vi.mock("@/components/shell/filter-chips", async (original) => ({
  ...(await original<typeof import("@/components/shell/filter-chips")>()),
  FiltersButton: ({
    testid,
    filters,
    resultCount,
  }: {
    testid: string;
    filters: readonly TableFilter[];
    resultCount?: number;
  }) => (
    <div data-testid={testid} data-result-count={resultCount ?? "unread"}>
      {filters.map((filter) =>
        filter.kind === "select" ? (
          <fieldset key={filter.id} aria-label={filter.name}>
            {filter.options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => filter.onChange([...filter.value, option.value])}
              >
                {option.label}
              </button>
            ))}
          </fieldset>
        ) : filter.kind === "dates" ? (
          <fieldset key={filter.id} aria-label={filter.fromLabel}>
            <label>
              {filter.fromLabel}
              <input
                type="text"
                value={filter.value.from}
                onChange={(event) => filter.onChange({ ...filter.value, from: event.target.value })}
              />
            </label>
            <label>
              {filter.toLabel}
              <input
                type="text"
                value={filter.value.to}
                onChange={(event) => filter.onChange({ ...filter.value, to: event.target.value })}
              />
            </label>
          </fieldset>
        ) : filter.kind === "text" ? (
          <label key={filter.id}>
            {filter.name}
            <input
              type="text"
              value={filter.value}
              onChange={(event) => filter.onChange(event.target.value)}
            />
          </label>
        ) : null,
      )}
    </div>
  ),
}));

import { AdminListingsPage } from "./listings-page";

const ROW = (n: number): AdminListingRow => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  title: `Row ${n}`,
  status: "active",
  tier: null,
  severe: false,
  sellerId: "00000000-0000-4000-8000-000000000009",
  sellerAlias: null,
  sellerBusinessName: null,
  sellerEmail: null,
  categoryId: null,
  categoryNameEn: null,
  categoryNameAm: null,
  placeNameEn: null,
  placeNameAm: null,
  countryCode: null,
  priceMode: "fixed",
  priceAmount: null,
  priceCurrency: null,
  pricePeriod: null,
  priceBp: null,
  priceUnit: null,
  priceUnitText: null,
  photoCount: 0,
  createdAt: "2026-11-01T00:00:00Z",
  publishedAt: null,
  expiresAt: null,
});
const answered = (rows: AdminListingRow[], total = rows.length): Query => ({
  data: { rows, total },
  isLoading: false,
  isFetching: false,
  isSuccess: true,
  isPlaceholderData: false,
  error: null,
  refetch: mocks.refetch,
});
const lastFilters = (): AdminListingFilters => {
  const enabled = mocks.list.mock.calls.filter((call) => call[1] === true);
  const last = enabled.at(-1);
  if (last === undefined) throw new Error("the list was never read");
  return last[0] as AdminListingFilters;
};
/** INC-1591 — the count the page hands the filters button (the stand-in above records it). */
const handedCount = () => screen.getByTestId("listings-filters").getAttribute("data-result-count");

const draw = () => render(<AdminListingsPage />, { wrapper: tableViewTestShell("listings-uf2") });

describe("All listings (UF-2)", () => {
  beforeEach(() => {
    mocks.list.mockReset();
    mocks.refetch.mockReset();
    mocks.language = "en";
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
    forgetTableViewsForTests();
  });

  it("UFA-14 country, two categories, seller, level and from/to filters reach the read; clearing a chip drops its category; Columns opens its list uf:A5.2", async () => {
    mocks.list.mockReturnValue(answered([ROW(1)]));
    draw();
    const panel = screen.getByTestId("listings-filters");
    expect(within(panel).getByRole("group", { name: en["location.country"] })).toBeTruthy();
    expect(
      within(panel).getByRole("group", { name: en["admin.listings.filter.category"] }),
    ).toBeTruthy();
    const seller = within(panel).getByRole("textbox", { name: en["admin.listings.filter.seller"] });
    const level = within(panel).getByRole("group", { name: en["admin.listings.filter.level"] });
    const from = within(panel).getByRole("textbox", { name: en["admin.listings.filter.from"] });
    const to = within(panel).getByRole("textbox", { name: en["admin.listings.filter.to"] });
    await act(async () => {
      fireEvent.click(within(panel).getByRole("button", { name: "Testland" }));
    });
    expect(lastFilters().country).toEqual(["ZZ"]);
    await act(async () => {
      fireEvent.click(within(panel).getByRole("button", { name: /Vehicles/ }));
    });
    expect(lastFilters().category).toEqual(["cat-1"]);
    await act(async () => {
      fireEvent.click(within(panel).getByRole("button", { name: "Furniture" }));
    });
    expect(lastFilters().category).toEqual(["cat-1", "cat-2"]);
    fireEvent.change(seller, { target: { value: "seller@example.test" } });
    await waitFor(() => expect(lastFilters().seller).toBe("seller@example.test"));
    await act(async () => {
      fireEvent.click(within(level).getByRole("button", { name: "Test level" }));
      fireEvent.change(from, { target: { value: "2026-11-01" } });
    });
    await act(async () => {
      fireEvent.change(to, { target: { value: "2026-11-02" } });
    });
    expect(lastFilters()).toMatchObject({
      country: ["ZZ"],
      category: ["cat-1", "cat-2"],
      seller: "seller@example.test",
      tier: "test-level",
      from: "2026-11-01",
      to: "2026-11-02",
    });
    const chips = screen.getByTestId("listings-chips");
    expect(chips.textContent).toContain("Testland");
    expect(chips.textContent).toContain("Vehicles");
    expect(chips.textContent).toContain("Furniture");
    await act(async () => {
      fireEvent.click(
        within(chips).getByRole("button", {
          name: `${en["prim.table.removeFilter"]} — Vehicles`,
        }),
      );
    });
    expect(lastFilters().category).toEqual(["cat-2"]);
    expect(screen.getByTestId("listings-chips").textContent).not.toContain("Vehicles");
    expect(screen.getByTestId("listings-chips").textContent).toContain("Furniture");
    fireEvent.click(screen.getByRole("button", { name: en["prim.table.columns"] }));
    const columnPanel = await screen.findByRole("dialog", { name: en["prim.table.columns"] });
    const choices = within(columnPanel).getByRole("list");
    expect(within(choices).getAllByRole("listitem")).toHaveLength(8);
    for (const key of [
      "title",
      "seller",
      "place",
      "category",
      "price",
      "status",
      "posted",
      "expires",
    ] as const) {
      expect(within(choices).getByText(en[`admin.listings.col.${key}`]), key).toBeTruthy();
      expect(within(choices).getByTestId(`listings-columns-${key}`), key).toHaveAttribute(
        "role",
        "switch",
      );
    }
  });

  it("UFA-15 loading, empty, a failed read with Retry, and a pager that asks for the next page uf:A5.11", async () => {
    mocks.list.mockReturnValue({
      ...answered([]),
      data: undefined,
      isLoading: true,
      isSuccess: false,
    });
    const first = draw();
    expect(screen.getByRole("status").textContent).toBe(en["common.loading"]);
    first.unmount();
    mocks.list.mockReturnValue(answered([]));
    const second = draw();
    expect(screen.getByTestId("listings-empty").textContent).toBe(en["admin.listings.empty"]);
    second.unmount();
    mocks.list.mockReturnValue({
      ...answered([]),
      data: undefined,
      isSuccess: false,
      error: readFailed(new Error("down"), 503),
    });
    const third = draw();
    const notice = await screen.findByTestId("data-table-error");
    expect(notice.textContent).toContain(en["common.error"]);
    expect(notice.textContent).toContain(en["failure.server"]);
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(mocks.refetch).toHaveBeenCalledTimes(1);
    third.unmount();
    mocks.list.mockReturnValue(answered([ROW(1)], 60));
    draw();
    const before = lastFilters().offset;
    await act(async () => {
      fireEvent.click(screen.getByTestId("listings-pagination-next"));
    });
    expect(lastFilters().offset).toBeGreaterThan(before);
  });

  it("INC-1591 a failed list read hands the filters button no count; an answered zero hands it 0", async () => {
    mocks.list.mockReturnValue({
      ...answered([]),
      data: undefined,
      isSuccess: false,
      error: readFailed(new Error("down"), 503),
    });
    const failed = draw();
    await screen.findByTestId("data-table-error");
    expect(handedCount()).toBe("unread");
    failed.unmount();
    mocks.list.mockReturnValue(answered([]));
    draw();
    await screen.findByTestId("listings-empty");
    expect(handedCount()).toBe("0");
  });

  it("UFA-16 All listings' words are the Amharic catalogue's, none English uf:A5.12", () => {
    mocks.language = "am";
    mocks.list.mockReturnValue(answered([]));
    draw();
    const text = document.body.textContent ?? "";
    expect(text).toContain(am["admin.listings.empty"]);
    expect(text).not.toContain(en["admin.listings.empty"]);
    for (const key of ["admin.listings.filter.category", "location.country"] as const)
      expect(screen.getByRole("group", { name: am[key] }), key).toBeTruthy();
    expect(screen.getByRole("textbox", { name: am["admin.listings.searchLabel"] })).toBeTruthy();
  });
});
