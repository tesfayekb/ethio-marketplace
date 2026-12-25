import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sectionById } from "@/features/admin/sections";
import { doorPermission } from "@/features/permissions/use-may-call";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { sectionGate } from "@/features/admin/section-gate";
import type { CountryRow } from "@/features/admin-countries/countries-service";
import type { MarketRow } from "@/features/admin-countries/market-readiness";
import type { LocationRow } from "@/features/admin-locations/locations-service";
import { i18nStandIn } from "@/test/i18n-stand-in";
const state = vi.hoisted(() => ({
  countries: vi.fn(),
  markets: vi.fn(),
  places: vi.fn(),
  permissions: [] as string[],
  language: "en",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    ...rest
  }: {
    to: string;
    children: ReactNode;
    className?: string;
    "data-testid"?: string;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/admin/admin-context", () => ({
  // PL1 — the carrier's own answer for these permissions (sectionGate, as the provider builds it).
  useAdminShell: () => ({
    permissions: state.permissions,
    mayOpenSection: sectionGate(state.permissions),
  }),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/admin-countries/countries-service", async (original) => ({
  ...(await original<typeof import("@/features/admin-countries/countries-service")>()),
  listCountries: state.countries,
  listMarkets: state.markets,
}));
vi.mock("@/features/admin-locations/locations-service", async (original) => ({
  ...(await original<typeof import("@/features/admin-locations/locations-service")>()),
  listLocations: state.places,
}));
import { LocationsOverview } from "./locations-overview";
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
const place: LocationRow = {
  id: "city-1",
  parentId: null,
  level: "city",
  countryCode: "ET",
  regionId: null,
  cityId: null,
  slug: "city-1",
  nameEn: "City",
  iso: null,
  aliases: [],
  displayOrder: 1,
  centerLat: null,
  centerLng: null,
  isActive: true,
  source: "test",
  path: "City",
  childCount: 0,
  listingCount: 0,
  coverageCount: 0,
  profileDefaultCount: 0,
};
function draw() {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <LocationsOverview />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  state.language = "en";
  state.permissions = [
    doorPermission(sectionById("countries").door),
    doorPermission(sectionById("locations").door),
  ];
  state.countries.mockResolvedValue([country, { ...country, code: "KE", isActive: false }]);
  state.markets.mockResolvedValue([market("ET", "open")]);
  state.places.mockResolvedValue([
    place,
    { ...place, id: "region", level: "region", isActive: false },
    { ...place, id: "sub", level: "sub_city" },
    { ...place, id: "anchor", level: "country" },
  ]);
});
afterEach(() => cleanup());
const market = (countryCode: string, status: MarketRow["status"]): MarketRow => ({
  countryCode,
  status,
  legalEntity: null,
  defaultLanguage: null,
  timeZone: null,
  checks: [],
  features: [],
});
it("OVM-1 Markets tile counts the market registry's open, planned and paused markets uf:A21.2", async () => {
  state.markets.mockResolvedValue([
    market("ET", "open"),
    market("ER", "open"),
    market("KE", "planned"),
    market("US", "paused"),
    market("SO", null),
  ]);
  draw();
  const tile = await screen.findByTestId("overview-stat-markets");
  expect(tile).toHaveTextContent(en["admin.overview.markets"]);
  expect(tile).toHaveTextContent("2 · 1 · 1");
  expect(tile).toHaveTextContent(en["admin.overview.markets.caption.markets"]);
  expect(state.markets).toHaveBeenCalledTimes(1);
  expect(state.countries).not.toHaveBeenCalled();
});
it("OVM-2 without the markets read permission the tile is not drawn and the read never runs uf:A21.2", async () => {
  state.permissions = [doorPermission(sectionById("locations").door)];
  draw();
  await screen.findByTestId("overview-stat-places");
  expect(state.markets).not.toHaveBeenCalled();
  expect(screen.queryByTestId("overview-stat-markets")).toBeNull();
  expect(screen.queryByTestId("overview-stat-markets-loading")).toBeNull();
});
it("OVM-3 Amharic caption names the three statuses uf:A21.2", async () => {
  state.language = "am";
  state.markets.mockResolvedValue([market("ET", "paused")]);
  draw();
  const tile = await screen.findByTestId("overview-stat-markets");
  expect(tile).toHaveTextContent("0 · 0 · 1");
  expect(tile).toHaveTextContent(am["admin.overview.markets.caption.markets"]);
});
it("UFA-63 Places tile excludes country anchors and shows active, total and every level count uf:A21.3", async () => {
  draw();
  const tile = await screen.findByTestId("overview-stat-places");
  expect(tile).toHaveTextContent(en["admin.overview.places"]);
  expect(tile).toHaveTextContent("2 · 3");
  expect(tile).toHaveTextContent(en["admin.overview.places.caption"]);
  for (const level of ["region", "city", "sub_city"] as const)
    expect(tile).toHaveTextContent(`${en[`admin.locations.level.${level}`]} 1`);
  expect(state.places).toHaveBeenCalledWith("");
});
it("UFA-64 both overview tiles show loading, network failure without numbers and Retry their own read uf:A21.4", async () => {
  state.markets.mockReturnValueOnce(new Promise(() => {}));
  state.places.mockReturnValueOnce(new Promise(() => {}));
  draw();
  for (const id of ["markets", "places"])
    expect(screen.getByTestId(`overview-stat-${id}-loading`)).toHaveTextContent(
      en["prim.state.loading"],
    );
  cleanup();
  for (const id of ["markets", "places"]) {
    state.markets.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    state.places.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    draw();
    const alert = await screen.findByTestId(`overview-stat-${id}-failed`);
    expect(alert).toHaveTextContent(en["failure.network"]);
    expect(alert).not.toHaveTextContent(/\d/);
    const read = id === "markets" ? state.markets : state.places;
    const calls = read.mock.calls.length;
    fireEvent.click(within(alert).getByRole("button", { name: en["common.retry"] }));
    await screen.findByTestId(`overview-stat-${id}`);
    expect(read).toHaveBeenCalledTimes(calls + 1);
    cleanup();
  }
});
it("UFA-65 overview Locations and Countries links have their catalogue names and destinations without following uf:A21.5", async () => {
  draw();
  await screen.findByTestId("overview-stat-markets");
  expect(
    screen.getByRole("link", {
      name: `${en["admin.section.places.title"]}${en["admin.section.places.body"]}`,
    }),
  ).toHaveAttribute("href", "/admin/places");
  expect(
    screen.getByRole("link", {
      name: `${en["admin.section.countries.title"]}${en["admin.section.countries.body"]}`,
    }),
  ).toHaveAttribute("href", "/admin/countries");
});
it("UFA-66 Amharic overview heading, tiles, levels and both links use the Amharic catalogue uf:A21.6", async () => {
  state.language = "am";
  draw();
  expect(screen.getByRole("heading", { name: am["admin.overview.locations.title"] })).toBeVisible();
  const tile = await screen.findByTestId("overview-stat-places");
  expect(tile).toHaveTextContent(am["admin.overview.places"]);
  for (const level of ["region", "city", "sub_city"] as const)
    expect(tile).toHaveTextContent(`${am[`admin.locations.level.${level}`]} 1`);
  expect(await screen.findByTestId("overview-stat-markets")).toHaveTextContent(
    am["admin.overview.markets"],
  );
  expect(
    screen.getByRole("link", {
      name: `${am["admin.section.places.title"]}${am["admin.section.places.body"]}`,
    }),
  ).toHaveAttribute("href", "/admin/places");
  expect(
    screen.getByRole("link", {
      name: `${am["admin.section.countries.title"]}${am["admin.section.countries.body"]}`,
    }),
  ).toHaveAttribute("href", "/admin/countries");
  await waitFor(() => expect(screen.queryByText(en["admin.overview.locations.title"])).toBeNull());
});
