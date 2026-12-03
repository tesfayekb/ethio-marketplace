import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { ListingDetail, type ListingDetailView } from "./listing-detail";
import { useCountryTree, type TreeNode } from "@/components/shell/location-data";
import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key)),
    language: "en",
    entities: { map: {}, lang: "en" },
  }),
}));
vi.mock("@/components/shell/location-data", async (original) => ({
  ...(await original<typeof import("@/components/shell/location-data")>()),
  useCountryTree: vi.fn(() => ({ loadedCountry: null, nodes: [] })),
}));
vi.mock("../catalog-scope", () => ({
  useCatalogScope: () => ({ country: "country", categoryPath: () => null, moveTo: null }),
}));
vi.mock("../use-photo-links", () => ({
  usePhotoLinks: (photos: readonly { id: string }[]) =>
    Object.fromEntries(
      photos
        .filter((photo) => photo.id === "ld-18-photo")
        .map((photo) => [photo.id, { card: "https://cdn.example/scratch.jpg" }]),
    ),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, search, children, ...rest }: Record<string, unknown>) => (
    <a
      href={`${String(to)}?return=${String((search as { return?: string })?.return ?? "")}`}
      {...rest}
    >
      {children as never}
    </a>
  ),
}));
// LD-18 renders the real PhotoGallery, so this file mocks no gallery.
vi.mock("../map/map-preview", () => ({ MapPreview: () => null }));
vi.mock("../map/map-large", () => ({ MapLarge: () => null }));

const BASE: ListingDetailView = {
  tier: null,
  look: null,
  actor: "owner",
  title: "Scratch ad",
  description: "",
  priceMode: "contact",
  priceAmount: null,
  priceCurrency: null,
  pricePeriod: null,
  attributes: {},
  definitions: [],
  attributeOptions: {},
  photos: [],
  illustrationUrl: null,
  coverage: [],
  country: null,
  contactPref: {
    phone: { show: true, value: "+251911000001" },
    telegram: { show: true, value: "@scratch" },
    phone2: { show: false, value: "+251911000002" },
  },
  sellerAlias: null,
  sellerBusinessName: null,
};

const treeNode = (id: string, parentId: string | null, nameEn: string): TreeNode => ({
  id,
  parentId,
  nameEn,
  slug: id,
  level: parentId === null ? "country" : "city",
  centerLat: null,
  centerLng: null,
  isoCode: null,
});

const DRAFT: ListingDetailView = {
  ...BASE,
  country: "ET",
  coverage: ["bole"],
  directions: "Behind the bridge",
};

const treeState = (loadedCountry: string | null, nodes: TreeNode[]) => ({
  loadedCountry,
  nodes,
  failure: null,
  retry: () => {},
  isLoading: loadedCountry === null,
  failed: false,
});

it("PLH-1 a draft's view holds both place lines' height while the country tree loads (INC-947)", () => {
  vi.mocked(useCountryTree).mockReturnValue(treeState(null, []));
  render(<ListingDetail {...DRAFT} />);
  const titleLine = screen.getByTestId("listing-detail-places-pending");
  expect(titleLine).toHaveClass("inline-flex", "min-h-11");
  expect(titleLine).toHaveAttribute("aria-hidden", "true");
  const locationLine = screen.getByTestId("listing-detail-location-pending");
  expect(locationLine).toHaveClass("min-h-5", "text-sm");
  expect(screen.queryByTestId("listing-detail-places")).toBeNull();
});

it("PLH-2 once the tree lands the names take the held lines' places, and a view with the server's places holds none", () => {
  vi.mocked(useCountryTree).mockReturnValue(
    treeState("ET", [treeNode("et", null, "Ethiopia"), treeNode("bole", "et", "Bole")]),
  );
  const { unmount } = render(<ListingDetail {...DRAFT} />);
  expect(screen.getByTestId("listing-detail-places")).toHaveTextContent("Bole");
  expect(screen.queryByTestId("listing-detail-places-pending")).toBeNull();
  expect(screen.queryByTestId("listing-detail-location-pending")).toBeNull();
  unmount();
  vi.mocked(useCountryTree).mockReturnValue(treeState(null, []));
  render(<ListingDetail {...DRAFT} placeList={[]} />);
  expect(screen.queryByTestId("listing-detail-places-pending")).toBeNull();
  expect(screen.queryByTestId("listing-detail-location-pending")).toBeNull();
});
