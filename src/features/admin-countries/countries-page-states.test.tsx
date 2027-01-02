import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { doorPermission, permissionOf } from "@/features/permissions/use-may-call";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import type { CountryRow } from "./countries-service";
import type { CategoryRow } from "@/features/admin-categories/categories-service";
import { i18nStandIn } from "@/test/i18n-stand-in";
const state = vi.hoisted(() => ({
  list: vi.fn(),
  roots: vi.fn(),
  guard: vi.fn(),
  markets: vi.fn(),
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key)), language: "en" }),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("./countries-service", async (original) => ({
  ...(await original<typeof import("./countries-service")>()),
  listCountries: state.list,
  listMarkets: state.markets,
}));
vi.mock("@/features/admin-categories/categories-service", async (original) => ({
  ...(await original<typeof import("@/features/admin-categories/categories-service")>()),
  listCategories: state.roots,
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  downloadRoute: vi.fn(),
}));
import { AdminCountriesPage } from "./countries-page";
import { CountryRailOrderDialog } from "./country-verb-dialogs";
const country: CountryRow = {
  code: "ET",
  nameEn: "Ethiopia",
  isActive: true,
  unitSystem: "metric",
  currencyCode: "ETB",
  displayOrder: 1,
  updatedAt: "2026-10-21T00:00:00Z",
  anchorId: null,
  anchorActive: false,
  placeCount: 0,
  activePlaceCount: 0,
  scopedRoleCount: 0,
  rootOrder: [],
};
const root: CategoryRow = {
  id: "cat-1",
  parentId: null,
  slug: "vehicles",
  nameEn: "Vehicles",
  icon: null,
  displayOrder: 1,
  isActive: true,
  isCatchall: false,
  allowListings: true,
  priceEnabled: true,
  expiryDays: null,
  visibleFrom: null,
  visibleUntil: null,
  listingCount: 0,
  markets: { mode: "every" },
  hasImage: true,
  attributeCount: 0,
  cardAttributeCount: 0,
  secondaryParentNames: [],
};
function draw(rail = false) {
  const Shell = tableViewTestShell("uf2-countries");
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Shell>
        {rail ? (
          <CountryRailOrderDialog row={country} guard={state.guard} onClose={vi.fn()} />
        ) : (
          <AdminCountriesPage />
        )}
      </Shell>
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  forgetTableViewsForTests();
  state.list.mockResolvedValue([]);
  state.markets.mockResolvedValue([]);
  state.permissions = [doorPermission("admin_list_countries")];
  state.roots.mockResolvedValue([root]);
  state.guard.mockImplementation(async (action: () => Promise<unknown>) => action());
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
});
it("UFA-69 rail root read shows loading, failure with Retry, empty and only active roots uf:A23.7", async () => {
  state.roots.mockReturnValueOnce(new Promise(() => {}));
  draw(true);
  expect(await screen.findByText(en["admin.countries.loading"])).toBeVisible();
  expect(screen.getByRole("button", { name: en["admin.countries.rail.submit"] })).toBeDisabled();
  cleanup();
  state.roots.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  state.roots.mockResolvedValueOnce([]);
  draw(true);
  const alert = await screen.findByTestId("country-rail-failed");
  expect(alert).toHaveTextContent(en["failure.network"]);
  const calls = state.roots.mock.calls.length;
  fireEvent.click(within(alert).getByRole("button", { name: en["common.retry"] }));
  expect(await screen.findByTestId("country-rail-empty")).toHaveTextContent(
    en["admin.countries.rail.empty"],
  );
  expect(state.roots).toHaveBeenCalledTimes(calls + 1);
  cleanup();
  state.roots.mockResolvedValue([
    root,
    { ...root, id: "child", parentId: root.id, slug: "child", nameEn: "Child" },
    { ...root, id: "retired", slug: "retired", nameEn: "Retired", isActive: false },
  ]);
  draw(true);
  expect(await screen.findByTestId("country-rail-cat-1")).toHaveTextContent("1. Vehicles");
  expect(screen.queryByTestId("country-rail-child")).toBeNull();
  expect(screen.queryByTestId("country-rail-retired")).toBeNull();
  expect(state.guard).not.toHaveBeenCalled();
});
it("UFA-70 countries roster shows loading, failure with its words and Retry to the empty answer uf:A23.10", async () => {
  state.list.mockReturnValueOnce(new Promise(() => {}));
  draw();
  expect(await screen.findByTestId("data-table-loading")).toHaveTextContent(
    en["admin.countries.loading"],
  );
  cleanup();
  state.list.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  draw();
  const alert = await screen.findByTestId("data-table-error");
  expect(alert).toHaveTextContent(en["admin.countries.error"]);
  expect(alert).toHaveTextContent(en["failure.network"]);
  const calls = state.list.mock.calls.length;
  fireEvent.click(within(alert).getByRole("button", { name: en["common.retry"] }));
  expect(await screen.findByTestId("data-table-empty")).toHaveTextContent(
    en["admin.countries.empty"],
  );
  expect(state.list).toHaveBeenCalledTimes(calls + 1);
});

const checks = (missing: string[]) =>
  [
    "market",
    "open",
    "currency",
    "language",
    "timeZone",
    "legalEntity",
    "marketSettings",
    "places",
    "legal",
  ].map((key) => ({ key, ok: !missing.includes(key) }));
const marketOf = (code: string, status: string | null, missing: string[] = []) => ({
  countryCode: code,
  status,
  legalEntity: null,
  defaultLanguage: null,
  timeZone: null,
  checks: checks(missing),
  features: [],
});
it("MKC-1 the market column says each status and how many checks pass, or No market uf:A23.12", async () => {
  state.list.mockResolvedValue([
    country,
    { ...country, code: "KE", nameEn: "Kenya" },
    { ...country, code: "ER", nameEn: "Eritrea" },
    { ...country, code: "SO", nameEn: "Somalia" },
  ]);
  state.markets.mockResolvedValue([
    marketOf("ET", "open"),
    marketOf("KE", "planned", ["open", "legal", "places"]),
    marketOf("ER", "paused", ["open"]),
    marketOf("SO", null, ["market", "open"]),
  ]);
  draw();
  expect((await screen.findAllByTestId("country-ET-market"))[0]).toHaveTextContent(
    "Market open · 9 of 9",
  );
  expect(screen.getAllByTestId("country-KE-market")[0]).toHaveTextContent(
    "Market planned · 6 of 9",
  );
  expect(screen.getAllByTestId("country-ER-market")[0]).toHaveTextContent("Market paused · 8 of 9");
  expect(screen.getAllByTestId("country-SO-market")[0]).toHaveTextContent("No market");
});
it("MKC-2 a failed market read is the failure notice with Retry; the countries still draw uf:A23.12", async () => {
  state.list.mockResolvedValue([country]);
  state.markets.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  draw();
  const alert = await screen.findByTestId("country-markets-failed");
  expect(alert).toHaveTextContent(en["failure.network"]);
  expect(screen.getAllByText("Ethiopia").length).toBeGreaterThan(0);
  expect(screen.queryByTestId("country-ET-market")).toBeNull();
  fireEvent.click(within(alert).getByRole("button", { name: en["common.retry"] }));
  expect((await screen.findAllByTestId("country-ET-market"))[0]).toHaveTextContent("No market");
});
it("MKC-3 a staff member the reader does not allow sees no market column and no failure uf:A23.12", async () => {
  state.permissions = [];
  state.list.mockResolvedValue([country]);
  draw();
  expect((await screen.findAllByText("Ethiopia")).length).toBeGreaterThan(0);
  expect(screen.queryByText(en["admin.countries.col.market"])).toBeNull();
  expect(screen.queryByTestId("country-markets-failed")).toBeNull();
  expect(state.markets).not.toHaveBeenCalled();
});

it("PL2-4 country row Edit needs update, not the add permission", async () => {
  state.list.mockResolvedValue([country]);
  state.permissions = [doorPermission("admin_upsert_country")];
  draw();
  const table = await screen.findByRole("table");
  await within(table).findByText(country.nameEn);
  const name = `${en["admin.countries.action.edit"]} — ${country.nameEn}`;
  expect(within(table).queryByRole("button", { name })).toBeNull();
  cleanup();
  state.permissions = [permissionOf({ door: "admin_upsert_country", act: "update" }) ?? ""];
  draw();
  expect(
    await within(await screen.findByRole("table")).findByRole("button", { name }),
  ).toBeVisible();
});
it("MFM-6 Features in many markets is drawn for staff who may call both of its doors, and opens the dialog; without one of them it is not uf:A23.21", async () => {
  state.markets.mockResolvedValue([
    {
      countryCode: "ET",
      status: "open",
      legalEntity: null,
      defaultLanguage: null,
      timeZone: null,
      checks: [],
      features: [{ feature: "messages", state: "not_ready", charges: false }],
    },
  ]);
  state.permissions = [
    doorPermission("admin_list_countries"),
    doorPermission("admin_markets"),
    doorPermission("admin_market_feature_ready"),
    doorPermission("admin_market_feature_set"),
  ];
  draw();
  fireEvent.click(await screen.findByTestId("market-features-many-open"));
  expect(
    await screen.findByRole("dialog", { name: en["admin.countries.many.title"] }),
  ).toBeVisible();
  cleanup();
  state.permissions = [doorPermission("admin_list_countries")];
  draw();
  await screen.findByTestId("country-header");
  expect(screen.queryByTestId("market-features-many-open")).toBeNull();
});
