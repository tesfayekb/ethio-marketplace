import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { ListingDetail, type ListingDetailView } from "./listing-detail";
import { PHOTO_ROW_SELECT, photoRowOf } from "../posting-service";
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
      photos.map((photo) => [
        photo.id,
        {
          card: `https://cdn.example/${photo.id}-card.jpg`,
          mid: `https://cdn.example/${photo.id}-mid.jpg`,
        },
      ]),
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
// GALW-1 renders the real PhotoGallery, so this file mocks no gallery.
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

const failedTree = (retry: () => void) => ({
  loadedCountry: null,
  nodes: [],
  failure: new TypeError("Failed to fetch"),
  retry,
  isLoading: false,
  failed: true,
});

it("ADPF-1 a failed place read is said through the failure notice, with Retry, in place of a held blank (INC-1365) uf:S9.14", () => {
  const retry = vi.fn();
  vi.mocked(useCountryTree).mockReturnValue(failedTree(retry));
  render(<ListingDetail {...DRAFT} />);
  const notice = screen.getByTestId("listing-detail-places-failed");
  expect(notice).toBeVisible();
  expect(screen.queryByTestId("listing-detail-places-pending")).toBeNull();
  expect(screen.queryByTestId("listing-detail-places")).toBeNull();
  fireEvent.click(screen.getByTestId("listing-detail-places-failed-retry"));
  expect(retry).toHaveBeenCalledTimes(1);
});

it("ADPF-2 a view with the server's places draws no notice when the tree read fails", () => {
  vi.mocked(useCountryTree).mockReturnValue(failedTree(() => {}));
  render(<ListingDetail {...DRAFT} placeList={[]} />);
  expect(screen.queryByTestId("listing-detail-places-failed")).toBeNull();
});

it("LPV-1 the compact view draws the review card's lines from the ad view, with its test ids (INC-1374)", () => {
  vi.mocked(useCountryTree).mockReturnValue(
    treeState("ET", [treeNode("et", null, "Ethiopia"), treeNode("bole", "et", "Bole")]),
  );
  render(
    <ListingDetail
      {...DRAFT}
      compact
      priceMode="fixed"
      priceAmount={1200}
      priceCurrency="ETB"
      description="Two rooms"
    />,
  );
  const card = screen.getByTestId("post-review-preview");
  expect(card.tagName).toBe("DIV");
  expect(screen.getByTestId("post-review-title")).toHaveTextContent("Scratch ad");
  expect(screen.getByTestId("post-review-price")).toHaveTextContent("1,200");
  expect(screen.getByTestId("post-review-places")).toHaveTextContent("Bole");
  expect(screen.getByTestId("post-review-description")).toHaveTextContent("Two rooms");
  expect(screen.getByTestId("post-review-channels")).toBeInTheDocument();
  expect(screen.getByTestId("post-review-nophoto")).toBeInTheDocument();
  expect(screen.queryByTestId("listing-detail-places")).toBeNull();
});

it("LPV-2 the compact view says a failed place read through the same notice", () => {
  vi.mocked(useCountryTree).mockReturnValue(failedTree(() => {}));
  render(<ListingDetail {...DRAFT} compact />);
  expect(screen.getByTestId("listing-detail-places-failed")).toBeVisible();
  expect(screen.queryByTestId("post-review-places")).toBeNull();
});

it("GALW-1 the owner's photo read selects each photo's size, and its gallery declares the real srcset widths (INC-1375)", () => {
  expect(PHOTO_ROW_SELECT.split(",")).toEqual(expect.arrayContaining(["width", "height"]));
  vi.mocked(useCountryTree).mockReturnValue(treeState(null, []));
  const owned = photoRowOf({
    id: "own-1",
    display_order: 0,
    paths: {},
    storage_path: null,
    unscreened: false,
    width: 3000,
    height: 4000,
    warning: null,
    review: null,
  });
  const { container } = render(<ListingDetail {...BASE} photos={[owned]} />);
  const main = container.querySelector("img[srcset]");
  expect(main).toHaveAttribute(
    "srcset",
    "https://cdn.example/own-1-card.jpg 360w, https://cdn.example/own-1-mid.jpg 720w",
  );
});

it("SFD-13 a view that names its own places asks for no country's tree; a draft's view does", () => {
  vi.mocked(useCountryTree).mockClear();
  vi.mocked(useCountryTree).mockReturnValue(treeState(null, []));
  const { unmount } = render(<ListingDetail {...DRAFT} country="KE" placeList={[]} />);
  expect(vi.mocked(useCountryTree).mock.calls.every(([country]) => country === null)).toBe(true);
  unmount();
  vi.mocked(useCountryTree).mockClear();
  render(<ListingDetail {...DRAFT} country="KE" />);
  expect(useCountryTree).toHaveBeenCalledWith("KE");
});
