import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import type { PublicListingDoc } from "@/features/ad-page/public-listing";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LX1 part 2 (DEC-658) — the tap on Show contact (S2.25) and the seller's reply time on the public
 * ad page (S2.24). Seams: the route's loader data, the shell's session, the two doors the tap may
 * call (`listing_messaging`, the reveal), the reply-time read and the message sheet (on demand; its
 * own states are message-sheet.test.tsx). The page's body (ListingDetail) is the real one.
 */
const page = vi.hoisted(() => ({
  doc: null as unknown,
  messaging: vi.fn(),
  reveal: vi.fn(),
  minutes: null as number | null,
  speedAsked: [] as Array<[string, boolean]>,
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({ validator: () => ({ handler: () => vi.fn() }) }),
}));
vi.mock("@tanstack/react-start/server", () => ({ getRequest: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: Record<string, unknown>) => ({
    options,
    useLoaderData: () => ({ doc: page.doc, canonical: "/l/ad-abcdefghjk", photoLinks: {} }),
  }),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={String(to)} {...rest}>
      {children}
    </a>
  ),
  notFound: vi.fn(),
  redirect: vi.fn(),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key)),
    language: "en",
    entities: { map: {}, lang: "en" },
  }),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ user: { id: "buyer" }, authLoading: false }),
}));
vi.mock("@/features/ad-page/use-saved-state", () => ({
  useSavedState: () => ({ saved: false, owner: false, count: 0, beginWrite: () => vi.fn() }),
}));
vi.mock("@/features/seller/seller-review", () => ({
  readSellerReview: () => Promise.resolve(false),
}));
vi.mock("@/features/ad-page/count-view", () => ({ countView: vi.fn() }));
vi.mock("@/features/ad-page/similar-ads", () => ({ SimilarAds: () => null }));
vi.mock("@/features/ad-page/share-ad", () => ({ ShareAd: () => null }));
vi.mock("@/features/ad-page/report-ad", () => ({ ReportAd: () => null }));
vi.mock("@/components/shell/page-guide", () => ({ PageGuide: () => null }));
vi.mock("@/components/shell/location-data", async (original) => ({
  ...(await original<typeof import("@/components/shell/location-data")>()),
  useCountryTree: vi.fn(() => ({ loadedCountry: null, nodes: [] })),
}));
vi.mock("@/features/posting/catalog-scope", () => ({
  useCatalogScope: () => ({ country: "country", categoryPath: () => null, moveTo: null }),
}));
vi.mock("@/features/posting/use-photo-links", () => ({ usePhotoLinks: () => ({}) }));
vi.mock("@/features/posting/map/map-preview", () => ({ MapPreview: () => null }));
vi.mock("@/features/posting/map/map-large", () => ({ MapLarge: () => null }));
vi.mock("@/features/ad-page/listing-messaging", () => ({
  readListingMessaging: (id: string) => page.messaging(id),
}));
vi.mock("@/features/ad-page/contact", async (original) => ({
  ...(await original<typeof import("@/features/ad-page/contact")>()),
  revealContact: (id: string) => page.reveal(id),
}));
vi.mock("@/features/messages/use-reply-speed", () => ({
  useReplySpeed: (id: string, live: boolean) => {
    page.speedAsked.push([id, live]);
    return page.minutes;
  },
}));
vi.mock("@/features/messages/message-sheet-lazy", () => ({
  LazyMessageSheet: ({
    open,
    conversation,
    listing,
    onOpenChange,
    onReveal,
    contact,
    offered,
  }: {
    open: boolean;
    conversation: string | null;
    listing: string;
    onOpenChange: (open: boolean) => void;
    onReveal: () => void;
    contact: { kind: string };
    offered: boolean;
  }) =>
    open ? (
      <div
        data-testid="message-sheet-stub"
        data-listing={listing}
        data-conversation={conversation ?? ""}
        data-contact={contact.kind}
        data-offered={String(offered)}
      >
        <button type="button" onClick={onReveal}>
          sheet reveal
        </button>
        <button type="button" onClick={() => onOpenChange(false)}>
          sheet close
        </button>
      </div>
    ) : null,
}));

const { Route } = await import("@/routes/l.$slug");
const AdPage = Route.options.component;
if (typeof AdPage !== "function") throw new Error("the ad route has no page component");

/** The ad document's shape, as public-listing.test.ts declares it. */
function document(): PublicListingDoc {
  return {
    public_id: "abcdefghjk",
    title: "Ad",
    description: "Description",
    status: "active",
    is_sold: false,
    sold_at: null,
    sold_word: null,
    reserved: false,
    published_at: null,
    expires_at: null,
    renewed_at: null,
    tier: "regular",
    photos_soon: false,
    video_url: null,
    country: "ET",
    price: {
      mode: "fixed",
      amount: 100,
      currency: "ETB",
      period: "once",
      bp: null,
      negotiable: false,
      unit: "piece",
      unit_text: null,
      unit_label: { en: "piece", am: "ቁራጭ" },
      was: null,
      drop_at: null,
    },
    category: null,
    attributes: {},
    definitions: [],
    photos: [],
    cover_photo_id: null,
    places: {
      location_id: null,
      coverage: [],
      list: [],
      pin: null,
      directions: null,
      street_address: null,
    },
    seller: { alias: "seller", business_name: null, previous_alias: null, member_since: null },
    contact_channels: [],
    counts: { views: 0, shares: 0, saves: 0 },
    viewer: { owner: true, saved: false },
  };
}

beforeEach(() => {
  page.doc = { ...document(), contact_channels: ["phone"], viewer: { owner: false, saved: false } };
  page.messaging.mockReset().mockResolvedValue({ open: false, own: false, conversation: null });
  page.reveal.mockReset().mockResolvedValue({ ok: true, channels: { phone: "+251911000000" } });
  page.minutes = null;
  page.speedAsked.length = 0;
});

const show = () => screen.getByTestId("listing-contact-show");

describe("LX1 part 2 — Show contact on the public ad page", () => {
  it.each([
    ["an ad that takes no message", { open: false, own: false, conversation: null }],
    ["the caller's own ad", { open: true, own: true, conversation: null }],
  ] as const)(
    "ACT-1 a signed-in tap asks listing_messaging by the ad's public id; for %s the contacts are revealed in the block, as before, and no sheet is drawn uf:S2.25",
    async (_what, answer) => {
      page.messaging.mockResolvedValue(answer);
      render(<AdPage />);
      fireEvent.click(show());
      expect(await screen.findByTestId("listing-contact-phone")).toHaveTextContent("+251911000000");
      expect(page.messaging).toHaveBeenCalledTimes(1);
      expect(page.messaging).toHaveBeenCalledWith("abcdefghjk");
      expect(page.reveal).toHaveBeenCalledTimes(1);
      expect(page.reveal).toHaveBeenCalledWith("abcdefghjk");
      expect(screen.queryByTestId("message-sheet-stub")).toBeNull();
    },
  );

  it("ACT-2 a failed ask is logged and the person still gets the contacts they tapped for uf:S2.25", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    page.messaging.mockRejectedValue(new Error("down"));
    render(<AdPage />);
    fireEvent.click(show());
    expect(await screen.findByTestId("listing-contact-phone")).toHaveTextContent("+251911000000");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("listing_messaging"));
    expect(screen.queryByTestId("message-sheet-stub")).toBeNull();
    warn.mockRestore();
  });

  it("ACT-3 a double tap asks once: Show contact is closed while the ask is on its way uf:S2.25", async () => {
    let land: (value: unknown) => void = () => undefined;
    page.messaging.mockReturnValue(new Promise((resolve) => (land = resolve)));
    render(<AdPage />);
    fireEvent.click(show());
    fireEvent.click(show());
    expect(show()).toBeDisabled();
    expect(page.messaging).toHaveBeenCalledTimes(1);
    await act(async () => land({ open: false, own: false, conversation: null }));
    await screen.findByTestId("listing-contact-phone");
    expect(page.messaging).toHaveBeenCalledTimes(1);
    expect(page.reveal).toHaveBeenCalledTimes(1);
  });

  it("ACT-4 an ad that takes a message opens the sheet with the ad and the caller's conversation, and reveals nothing; the block keeps Show contact, which opens the sheet again without asking; the sheet's own reveal leaves the block as it was uf:S2.25", async () => {
    page.messaging.mockResolvedValue({ open: true, own: false, conversation: "c-1" });
    render(<AdPage />);
    fireEvent.click(show());
    const sheet = await screen.findByTestId("message-sheet-stub");
    expect(sheet).toHaveAttribute("data-listing", "abcdefghjk");
    expect(sheet).toHaveAttribute("data-conversation", "c-1");
    expect(page.reveal).not.toHaveBeenCalled();
    expect(show()).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "sheet close" }));
    await waitFor(() => expect(screen.queryByTestId("message-sheet-stub")).toBeNull());
    fireEvent.click(show());
    expect(await screen.findByTestId("message-sheet-stub")).toBeInTheDocument();
    expect(page.messaging).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "sheet reveal" }));
    await waitFor(() =>
      expect(screen.getByTestId("message-sheet-stub")).toHaveAttribute("data-contact", "revealed"),
    );
    expect(page.reveal).toHaveBeenCalledTimes(1);
    // The block is not revealed by the sheet's look: it still offers Show contact.
    expect(screen.queryByTestId("listing-contact-phone")).toBeNull();
    expect(show()).toBeEnabled();
  });

  it("ACT-5 the seller's usual reply time is asked for a live ad and drawn on the seller line by its band; a sold ad asks for none uf:S2.24", () => {
    page.minutes = 45;
    const live = render(<AdPage />);
    expect(page.speedAsked.at(-1)).toEqual(["abcdefghjk", true]);
    expect(screen.getByTestId("listing-detail-seller")).toHaveTextContent(
      "Usually replies within an hour",
    );
    live.unmount();
    page.minutes = null;
    page.doc = { ...(page.doc as PublicListingDoc), is_sold: true, status: "sold" };
    render(<AdPage />);
    expect(page.speedAsked.at(-1)).toEqual(["abcdefghjk", false]);
    expect(screen.getByTestId("listing-detail-seller")).not.toHaveTextContent("Usually replies");
  });

  describe("DEC-721 — an ad whose seller shows no channel", () => {
    const message = () => screen.getByTestId("listing-contact-message");
    const noChannel = () => {
      page.doc = { ...(page.doc as PublicListingDoc), contact_channels: [] };
    };

    it("ACT-6 the block says the seller prefers messages and offers Message seller, with no Show contact and no empty list uf:S2.32", () => {
      noChannel();
      render(<AdPage />);
      expect(screen.getByTestId("listing-contact-messages-only")).toHaveTextContent(
        "This seller prefers messages on ethio.com and shows no phone number.",
      );
      expect(message()).toHaveTextContent("Message seller");
      expect(screen.queryByTestId("listing-contact-show")).toBeNull();
      expect(screen.queryByTestId("listing-detail-channel")).toBeNull();
      expect(page.messaging).not.toHaveBeenCalled();
    });

    it("ACT-7 where the ad takes a message the tap opens the sheet, told that no channel is offered, and no look is spent uf:S2.32", async () => {
      noChannel();
      page.messaging.mockResolvedValue({ open: true, own: false, conversation: null });
      render(<AdPage />);
      fireEvent.click(message());
      expect(await screen.findByTestId("message-sheet-stub")).toHaveAttribute(
        "data-offered",
        "false",
      );
      expect(page.reveal).not.toHaveBeenCalled();
      expect(message()).toBeEnabled();
    });

    it("ACT-8 where the market takes no message yet the block says so in the button's place, and no look is spent uf:S2.32", async () => {
      noChannel();
      page.messaging.mockResolvedValue({ open: false, own: false, conversation: null });
      render(<AdPage />);
      fireEvent.click(message());
      expect(await screen.findByTestId("listing-contact-messages-soon")).toHaveTextContent(
        "Messages are not open in this market yet. They open soon.",
      );
      expect(screen.queryByTestId("listing-contact-message")).toBeNull();
      expect(screen.getByTestId("listing-contact-messages-only")).toBeInTheDocument();
      expect(page.reveal).not.toHaveBeenCalled();
      expect(screen.queryByTestId("message-sheet-stub")).toBeNull();
    });

    it("ACT-9 a failed ask is logged and said in the contact family's words; the button stays for another try uf:S2.32", async () => {
      noChannel();
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      page.messaging.mockRejectedValue(new Error("down"));
      render(<AdPage />);
      fireEvent.click(message());
      expect(await screen.findByTestId("listing-contact-refusal")).toHaveTextContent(
        "The contact could not be loaded — try again.",
      );
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("listing_messaging"));
      expect(message()).toBeEnabled();
      expect(page.reveal).not.toHaveBeenCalled();
      warn.mockRestore();
    });

    it("ACT-10 an ad with a channel hands the sheet that a channel is offered uf:S2.25", async () => {
      page.messaging.mockResolvedValue({ open: true, own: false, conversation: null });
      render(<AdPage />);
      fireEvent.click(show());
      expect(await screen.findByTestId("message-sheet-stub")).toHaveAttribute(
        "data-offered",
        "true",
      );
    });
  });
});
