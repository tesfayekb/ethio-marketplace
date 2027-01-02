import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { buildTree } from "@/features/categories/category-tree";
import { actionErrorRead, type MyListing } from "./my-listing";
import type { MyListingRow } from "./my-listings";

const language = vi.hoisted(() => ({ value: "en" as "en" | "am" }));
const navigate = vi.hoisted(() => vi.fn());
const reads = vi.hoisted(() => ({
  listing: vi.fn(),
  draft: vi.fn(),
  identity: vi.fn(),
  line: vi.fn(),
  history: vi.fn(),
  counts: vi.fn(),
  days: vi.fn(),
  schema: vi.fn(),
  copy: vi.fn(),
  result: vi.fn(),
  act: vi.fn(),
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(language.value === "am" ? am : en, key),
      language.value,
    ),
    language: language.value,
    entities: { map: {}, lang: language.value },
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useNavigate: () => navigate,
}));
vi.mock("@/features/categories/category-tree", async (original) => ({
  ...(await original<typeof import("@/features/categories/category-tree")>()),
  useCategoryTree: () => ({ tree: buildTree([], []) }),
}));
vi.mock("@/features/posting/use-price-unit-labels", () => ({
  usePriceUnitLabels: () => null,
}));
vi.mock("@/features/levels/use-level-rows", () => ({ useLevelLook: () => null }));
vi.mock("@/features/posting/preview/listing-detail", () => ({ ListingDetail: () => null }));
vi.mock("@/features/ad-page/share-ad", () => ({ ShareAd: () => null }));
vi.mock("@/features/legal/certify-confirm", () => ({ CertifyConfirm: () => null }));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("./promote-sheet-lazy", () => ({ LazyPromoteSheet: () => null }));
vi.mock("./my-listing", async (original) => ({
  ...(await original<typeof import("./my-listing")>()),
  readMyListing: reads.listing,
  readHistory: reads.history,
  readListingCounts: reads.counts,
  readSoldVisibleDays: reads.days,
  copyMyListing: reads.copy,
  runAction: reads.act,
}));
vi.mock("./listing-result", async (original) => ({
  ...(await original<typeof import("./listing-result")>()),
  readListingResult: reads.result,
}));
vi.mock("@/features/posting/posting-service", async (original) => ({
  ...(await original<typeof import("@/features/posting/posting-service")>()),
  readDraft: reads.draft,
  readSellerIdentity: reads.identity,
  readSellerLine: reads.line,
  readPostingSchema: reads.schema,
}));
vi.mock("@/features/posting/attribute-options", async (original) => ({
  ...(await original<typeof import("@/features/posting/attribute-options")>()),
  loadAttributeOptions: vi.fn(async () => ({ ok: true, options: [] })),
}));

import { MyListingPage } from "./my-listing-page";

const row: MyListingRow = {
  id: "listing-1",
  publicId: "abcdefghjk",
  status: "active",
  title: "Fridge",
  categoryId: null,
  coverPhotoId: null,
  photosSoon: false,
  priceMode: "fixed",
  priceAmount: 1000,
  priceCurrency: "ETB",
  pricePeriod: "once",
  priceBp: null,
  priceNegotiable: false,
  priceUnit: null,
  priceUnitText: null,
  priceWas: null,
  reserved: false,
  publishedFirstAt: "2026-10-01T08:00:00Z",
  publishedAt: "2026-10-01T08:00:00Z",
  renewedAt: null,
  expiresAt: "2026-10-31T08:00:00Z",
  daysLeft: 17,
  daysKept: null,
  soldAt: null,
  soldWord: "sold",
  createdAt: "2026-09-30T08:00:00Z",
  updatedAt: null,
  staffReason: null,
  level: "regular",
  levelUntil: null,
  levelSource: null,
  reach: null,
  reachUntil: null,
};
const ad: MyListing = {
  listing: row,
  group: "live",
  resumeStatus: null,
  countryCode: "ET",
  renewAllowed: true,
  renewDays: 30,
};

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MyListingPage listingId="listing-1" />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  language.value = "en";
  for (const read of Object.values(reads)) read.mockReset();
  navigate.mockReset();
  reads.days.mockResolvedValue(30);
  reads.history.mockResolvedValue([]);
  reads.counts.mockResolvedValue({ views: 0, shares: 0, contacts: 0, saves: 0 });
  reads.draft.mockResolvedValue({ draft: { tier: null }, photos: [], coverage: [] });
  reads.identity.mockResolvedValue(null);
  reads.line.mockResolvedValue(null);
  reads.schema.mockResolvedValue(null);
  reads.result.mockResolvedValue({
    decision: null,
    by: null,
    codes: [],
    appeal: null,
    mayAppeal: false,
    appealLastDay: null,
    mayAskPerson: false,
  });
});

describe("UF-1 one member listing", () => {
  it("UFM-6 the page draws loading, its failed read with Retry, and not found uf:S9.2", async () => {
    reads.listing.mockReturnValueOnce(new Promise<MyListing | "notYours">(() => {}));
    draw();
    expect(screen.getByRole("status")).toHaveTextContent(en["common.loading"]);
    cleanup();

    reads.listing
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce("notYours");
    draw();
    const failure = await screen.findByTestId("my-listing-error");
    expect(failure).toHaveTextContent(en["myListings.ad.loadError"]);
    expect(failure).toHaveAttribute("data-failure-class", "server 503");
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("my-listing-not-found")).toHaveTextContent(
      en["myListings.ad.notFound"],
    );
    expect(reads.listing).toHaveBeenCalledTimes(3);
  });

  it("UFM-7 a failed buyer-view identity read keeps its raw class uf:S9.11", async () => {
    reads.listing.mockResolvedValue(ad);
    reads.identity.mockRejectedValue(readFailed("route 503", 503));
    draw();
    const failure = await screen.findByTestId("my-listing-identity-error");
    expect(failure).toHaveTextContent(en["myListings.ad.loadError"]);
    expect(failure).toHaveAttribute("data-failure-class", "server 503");
    expect(screen.getByTestId("my-listing-identity-error-retry")).toBeInTheDocument();
    expect(screen.queryByTestId("my-listing-result-error-retry")).toBeNull();
  });

  it("SFD-5 the seller's line that could not be read is said with Retry, never drawn as no history uf:S9.11", async () => {
    reads.listing.mockResolvedValue(ad);
    reads.line.mockRejectedValue(readFailed("line 503", 503));
    draw();
    const said = await screen.findByTestId("my-listing-seller-line-error");
    expect(said).toHaveTextContent(en["post.review.sellerLineError"]);
    expect(screen.getByTestId("my-listing-seller-line-error-retry")).toBeInTheDocument();
  });

  it("SFD-6 a category's questions that could not be read are said, never an ad without its answers uf:S9.11", async () => {
    reads.listing.mockResolvedValue({ ...ad, listing: { ...row, categoryId: "category-1" } });
    reads.schema.mockRejectedValue(readFailed("schema 503", 503));
    draw();
    const said = await screen.findByTestId("my-listing-schema-error");
    expect(said).toHaveAttribute("data-failure-class", "server 503");
  });

  it("SFD-7 how long a sold ad is still seen is asked for a sold ad alone, and its failure is said uf:S9.2", async () => {
    reads.listing.mockResolvedValue(ad);
    reads.days.mockClear();
    const live = draw();
    expect(await screen.findByTestId("my-listing-visibility")).toHaveAttribute(
      "data-visible",
      "seen",
    );
    expect(reads.days).not.toHaveBeenCalled();
    live.unmount();
    reads.listing.mockResolvedValue({
      ...ad,
      group: "closed",
      listing: { ...row, status: "sold", soldAt: new Date().toISOString() },
    });
    reads.days.mockRejectedValue(readFailed("days 503", 503));
    draw();
    const said = await screen.findByTestId("my-listing-sold-days-error");
    expect(said).toHaveTextContent(en["myListings.ad.soldDaysError"]);
    expect(screen.queryByTestId("my-listing-visibility")).toBeNull();
  });

  it("UFM-32 failed identity and screening reads keep a Retry inside each notice's own test id", async () => {
    reads.listing.mockResolvedValue(ad);
    reads.identity.mockRejectedValue(readFailed("identity 503", 503));
    reads.result.mockRejectedValue(readFailed("result 503", 503));
    draw();
    const identity = await screen.findByTestId("my-listing-identity-error");
    const result = await screen.findByTestId("my-listing-result-error");
    expect(within(identity).getByTestId("my-listing-identity-error-retry")).toBeInTheDocument();
    expect(within(result).getByTestId("my-listing-result-error-retry")).toBeInTheDocument();
    expect(
      screen.getAllByTestId(/^(?:my-listing-identity-error|my-listing-result-error)-retry$/),
    ).toHaveLength(2);
  });

  it("UFM-23 a refused or failed Post similar says why on the page and opens no form uf:S9.7", async () => {
    reads.listing.mockResolvedValue(ad);
    const key = actionErrorRead("not your listing").key;
    reads.copy
      .mockResolvedValueOnce({ ok: false, key })
      .mockRejectedValueOnce(new Error("offline"));
    draw();
    const copy = await screen.findByTestId("my-listing-copy");
    fireEvent.click(copy);
    expect(await screen.findByTestId("my-listing-problem")).toHaveTextContent(
      ownValue(en, key) ?? key,
    );
    expect(copy).toBeEnabled();
    fireEvent.click(copy);
    await waitFor(() =>
      expect(screen.getByTestId("my-listing-problem")).toHaveTextContent(
        en["myListings.error.failed"],
      ),
    );
    expect(reads.copy).toHaveBeenCalledTimes(2);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("UFM-8 the page's own words are the Amharic catalogue's uf:S9.13", async () => {
    language.value = "am";
    reads.listing.mockResolvedValue("notYours");
    draw();
    expect(await screen.findByTestId("my-listing-not-found")).toHaveTextContent(
      am["myListings.ad.notFound"],
    );
    expect(screen.getByRole("link", { name: am["nav.myListings"] })).toHaveAttribute(
      "href",
      "/my-listings",
    );
    for (const key of ["myListings.ad.notFound", "nav.myListings"] as const) {
      if (am[key] !== en[key]) expect(document.body.textContent).not.toContain(en[key]);
    }
  });
});

it("HPF-4 a held Resume or Reopen draws its words with Open account and no retry uf:S9.6", async () => {
  for (const status of ["paused", "closed"]) {
    reads.listing.mockResolvedValue({ ...ad, listing: { ...row, status }, resumeStatus: "active" });
    reads.act.mockResolvedValue({ ok: false, key: "post.refusal.postingHeld" });
    const view = draw();
    fireEvent.click(
      await screen.findByTestId(`my-listing-action-${status === "paused" ? "resume" : "reopen"}`),
    );
    const alert = await screen.findByTestId("my-listing-problem");
    expect(alert).toHaveTextContent("You can't post ads for now. Your account says why.");
    expect(within(alert).getByRole("link", { name: "Open account" })).toHaveAttribute(
      "href",
      "/account",
    );
    expect(within(alert).queryByRole("button", { name: "Try again" })).toBeNull();
    view.unmount();
  }
});
