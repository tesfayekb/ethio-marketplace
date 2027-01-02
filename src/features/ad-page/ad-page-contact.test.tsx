import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { useState, type ReactNode } from "react";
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
  user: { id: "buyer" } as { id: string } | null,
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
  useShell: () => ({ user: page.user, authLoading: false }),
}));
vi.mock("@/features/ad-page/use-saved-state", () => ({
  useSavedState: () => ({
    saved: false,
    owner: false,
    count: 0,
    failure: null,
    askAgain: vi.fn(),
    beginWrite: () => vi.fn(),
  }),
}));
vi.mock("@/features/seller/seller-review", () => ({
  readSellerReview: () => Promise.resolve(false),
}));
vi.mock("@/features/ad-page/count-view", () => ({ countView: vi.fn() }));
// The row's own states are src/features/recent/recent.test.tsx; its place under the ad is proven here.
vi.mock("@/features/recent/recent-place", () => ({
  RecentPlace: ({ seen }: { seen?: string }) => <div data-testid="recent-stub">{seen}</div>,
}));
// `data-first-for` is the ad a stand-in was first drawn for: it changes only when it starts afresh.
vi.mock("@/features/ad-page/similar-ads", () => ({
  SimilarAds: function SimilarAdsStub({ excludeId }: { excludeId: string }) {
    const [first] = useState(excludeId);
    return <div data-testid="similar-stub" data-first-for={first} />;
  },
}));
// The section's own states are listing-questions.test.tsx: here it is the place Ask seller is tapped.
vi.mock("@/features/ad-page/listing-questions", () => ({
  ListingQuestions: function ListingQuestionsStub({
    listing,
    ask,
  }: {
    listing: string;
    ask: { state: string; onAsk: () => void } | null;
  }) {
    const [first] = useState(listing);
    return (
      <div
        data-testid="questions-stub"
        data-listing={listing}
        data-ask={ask?.state ?? "none"}
        data-first-for={first}
      >
        {ask === null ? null : (
          <button type="button" onClick={ask.onAsk}>
            ask seller
          </button>
        )}
      </div>
    );
  },
}));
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
    awayUntil,
    preferred,
    opening,
  }: {
    opening?: { at: number; choice: string };
    awayUntil: string | null;
    preferred: string | null;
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
        data-away={awayUntil ?? ""}
        data-preferred={preferred ?? ""}
        data-choice={opening?.choice ?? ""}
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
  page.user = { id: "buyer" };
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

    it("ACT-8 where the tap's ask answers that the ad takes no message, the block says this seller can't be messaged now in the button's place, never coming soon, and no look is spent uf:S2.32 uf:S2.39", async () => {
      noChannel();
      page.messaging.mockResolvedValue({ open: false, own: false, conversation: null });
      render(<AdPage />);
      fireEvent.click(message());
      expect(await screen.findByTestId("listing-contact-seller-closed")).toHaveTextContent(
        "You can't message this seller right now.",
      );
      expect(screen.queryByTestId("listing-contact-messages-soon")).toBeNull();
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

    it("ACT-11 the document says the market has messages off: an ad with no channel says so at once with no button, and nothing is asked uf:S2.38", () => {
      noChannel();
      page.doc = { ...(page.doc as PublicListingDoc), messaging: false };
      render(<AdPage />);
      expect(screen.getByTestId("listing-contact-messages-soon")).toHaveTextContent(
        "Messaging on ethio.com is not switched on yet. It is coming soon.",
      );
      expect(screen.queryByTestId("listing-contact-message")).toBeNull();
      expect(screen.queryByTestId("listing-contact-seller-closed")).toBeNull();
      expect(page.messaging).not.toHaveBeenCalled();
    });
  });

  it("ACT-12 the document says the market has messages off: Show contact reveals without asking listing_messaging; with the key absent the tap asks as before uf:S2.38", async () => {
    page.doc = { ...(page.doc as PublicListingDoc), messaging: false };
    const first = render(<AdPage />);
    fireEvent.click(show());
    expect(await screen.findByTestId("listing-contact-phone")).toHaveTextContent("+251911000000");
    expect(page.messaging).not.toHaveBeenCalled();
    expect(page.reveal).toHaveBeenCalledTimes(1);
    first.unmount();
    const { messaging: _absent, ...cached } = page.doc as PublicListingDoc;
    page.doc = cached;
    render(<AdPage />);
    fireEvent.click(show());
    expect(await screen.findByTestId("listing-contact-phone")).toBeInTheDocument();
    expect(page.messaging).toHaveBeenCalledTimes(1);
  });

  it("ACT-13 the market has messages on and this seller takes none now (closed): with channels the contacts are revealed, and no closed sentence is drawn uf:S2.39", async () => {
    page.doc = { ...(page.doc as PublicListingDoc), messaging: true };
    page.messaging.mockResolvedValue({
      open: false,
      own: false,
      conversation: null,
      awayUntil: null,
      closed: true,
    });
    render(<AdPage />);
    fireEvent.click(show());
    expect(await screen.findByTestId("listing-contact-phone")).toHaveTextContent("+251911000000");
    expect(screen.queryByTestId("listing-contact-seller-closed")).toBeNull();
    expect(screen.queryByTestId("message-sheet-stub")).toBeNull();
  });

  it("ACT-14 a preferred channel is listed first with Preferred before and after the reveal, in the block and for the sheet; an answer without the key reads as Messages uf:S2.37", async () => {
    page.doc = {
      ...(page.doc as PublicListingDoc),
      contact_channels: ["phone", "telegram", "whatsapp"],
      preferred: "telegram",
      messaging: false,
    };
    page.reveal.mockResolvedValue({
      ok: true,
      channels: { phone: "+251911000000", telegram: "seller_handle", whatsapp: "+251911000001" },
    });
    const first = render(<AdPage />);
    const rows = () =>
      screen
        .getAllByTestId("listing-detail-channel")
        .map((row) => row.getAttribute("data-channel"));
    expect(rows()).toEqual(["telegram", "phone", "whatsapp"]);
    expect(screen.getAllByTestId("listing-detail-channel-preferred")).toHaveLength(1);
    expect(screen.getAllByTestId("listing-detail-channel")[0]).toHaveTextContent(
      "TelegramPreferred",
    );
    fireEvent.click(show());
    expect(await screen.findByTestId("listing-contact-telegram")).toHaveTextContent(
      "seller_handle",
    );
    expect(rows()).toEqual(["telegram", "phone", "whatsapp"]);
    expect(screen.getAllByTestId("listing-detail-channel")[0]).toHaveTextContent("Preferred");
    first.unmount();
    // The sheet is handed the same channel, and the seller's away end.
    page.doc = { ...(page.doc as PublicListingDoc), messaging: true };
    page.messaging.mockResolvedValue({
      open: true,
      own: false,
      conversation: null,
      awayUntil: "2031-03-04T00:00:00Z",
      closed: false,
    });
    const second = render(<AdPage />);
    fireEvent.click(show());
    const sheet = await screen.findByTestId("message-sheet-stub");
    expect(sheet).toHaveAttribute("data-preferred", "telegram");
    expect(sheet).toHaveAttribute("data-away", "2031-03-04T00:00:00Z");
    second.unmount();
    // No key: Messages; with messages off it is neither marked nor listed.
    const { preferred: _none, ...plain } = page.doc as PublicListingDoc;
    page.doc = { ...plain, messaging: false };
    render(<AdPage />);
    expect(rows()).toEqual(["phone", "telegram", "whatsapp"]);
    expect(screen.queryByTestId("listing-detail-channel-preferred")).toBeNull();
    expect(screen.queryByTestId("listing-detail-messages-row")).toBeNull();
  });

  it("ACT-15 Messages preferred and the market's messages on: the row Messages on ethio.com leads the block with Preferred, and is no channel row; a preferred word that names no shown channel reads as Messages uf:S2.37", () => {
    page.doc = {
      ...(page.doc as PublicListingDoc),
      contact_channels: ["phone", "telegram"],
      preferred: "messages",
      messaging: true,
    };
    const first = render(<AdPage />);
    const list = screen.getByTestId("listing-detail-messages-row").parentElement;
    expect(list?.firstElementChild).toBe(screen.getByTestId("listing-detail-messages-row"));
    expect(screen.getByTestId("listing-detail-messages-row")).toHaveTextContent(
      "Messages on ethio.comPreferred",
    );
    expect(screen.getAllByTestId("listing-detail-channel")).toHaveLength(2);
    expect(screen.queryByTestId("listing-detail-channel-preferred")).toBeNull();
    first.unmount();
    page.doc = { ...(page.doc as PublicListingDoc), preferred: "whatsapp" };
    render(<AdPage />);
    expect(screen.getByTestId("listing-detail-messages-row")).toBeInTheDocument();
    expect(screen.queryByTestId("listing-detail-channel-preferred")).toBeNull();
  });
  it("ACT-16 Ask seller is offered to a signed-in person who is not the owner where messages are not off: its tap asks listing_messaging once and opens the sheet with Public question chosen and the caller's conversation; tapped again it opens the sheet without asking, and Show contact after it asks nothing uf:S2.46", async () => {
    page.messaging.mockResolvedValue({
      open: true,
      own: false,
      conversation: "c-1",
      awayUntil: null,
      closed: false,
    });
    render(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-listing", "abcdefghjk");
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-ask", "idle");
    fireEvent.click(screen.getByRole("button", { name: "ask seller" }));
    const sheet = await screen.findByTestId("message-sheet-stub");
    expect(page.messaging).toHaveBeenCalledWith("abcdefghjk");
    expect(sheet).toHaveAttribute("data-choice", "public");
    expect(sheet).toHaveAttribute("data-conversation", "c-1");
    expect(page.reveal).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "sheet close" }));
    await waitFor(() => expect(screen.queryByTestId("message-sheet-stub")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "ask seller" }));
    expect(await screen.findByTestId("message-sheet-stub")).toHaveAttribute(
      "data-choice",
      "public",
    );
    fireEvent.click(screen.getByRole("button", { name: "sheet close" }));
    // Show contact opens it on a private message again, never on the question asked before.
    fireEvent.click(show());
    expect(await screen.findByTestId("message-sheet-stub")).toHaveAttribute(
      "data-choice",
      "private",
    );
    expect(page.messaging).toHaveBeenCalledTimes(1);
  });

  it("ACT-20 the page moves from one ad to another without leaving: the questions and the similar ads start afresh for the new ad, so neither draws the first ad's rows under it uf:S2.45", () => {
    const doc = page.doc as PublicListingDoc;
    const category: PublicListingDoc["category"] = {
      id: "cat",
      slug: "cat",
      name_en: "Cat",
      name_am: null,
      capabilities: [],
      illustration_url: null,
      deal: { basis: [], size: [], quantity: [], terms: [] },
      path: [],
    };
    page.doc = { ...doc, category };
    const drawn = render(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-first-for", "abcdefghjk");
    expect(screen.getByTestId("similar-stub")).toHaveAttribute("data-first-for", "abcdefghjk");
    expect(screen.getByTestId("recent-stub")).toHaveTextContent("abcdefghjk");
    page.doc = { ...doc, category, public_id: "bcdefghjkm" };
    drawn.rerender(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-first-for", "bcdefghjkm");
    expect(screen.getByTestId("similar-stub")).toHaveAttribute("data-first-for", "bcdefghjkm");
    expect(screen.getByTestId("recent-stub")).toHaveTextContent("bcdefghjkm");
  });

  it("ACT-17 a sheet Show contact opened first already knows: Ask seller opens it with Public question chosen and asks nothing uf:S2.46", async () => {
    page.messaging.mockResolvedValue({
      open: true,
      own: false,
      conversation: null,
      awayUntil: null,
      closed: false,
    });
    render(<AdPage />);
    fireEvent.click(show());
    expect(await screen.findByTestId("message-sheet-stub")).toHaveAttribute(
      "data-choice",
      "private",
    );
    fireEvent.click(screen.getByRole("button", { name: "sheet close" }));
    fireEvent.click(screen.getByRole("button", { name: "ask seller" }));
    await waitFor(() =>
      expect(screen.getByTestId("message-sheet-stub")).toHaveAttribute("data-choice", "public"),
    );
    expect(page.messaging).toHaveBeenCalledTimes(1);
  });

  it.each([
    [
      "a seller who takes no message now",
      () => Promise.resolve({ open: false, own: false, conversation: null, closed: true }),
      "closed",
    ],
    [
      "the caller's own ad (a shop's member)",
      () => Promise.resolve({ open: true, own: true, conversation: null, closed: false }),
      "own",
    ],
    ["a failed ask", () => Promise.reject(new Error("door down")), "failed"],
  ] as const)(
    "ACT-18 Ask seller for %s opens no sheet and reveals nothing: the section is told, to say it beside the button uf:S2.46",
    async (_what, answer, state) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      page.messaging.mockImplementation(answer);
      render(<AdPage />);
      fireEvent.click(screen.getByRole("button", { name: "ask seller" }));
      await waitFor(() =>
        expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-ask", state),
      );
      expect(screen.queryByTestId("message-sheet-stub")).toBeNull();
      expect(page.reveal).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledTimes(state === "failed" ? 1 : 0);
      warn.mockRestore();
    },
  );

  it("ACT-19 no Ask seller for a signed-out visitor, for the owner, or where the document says the market's messages are off; with the key absent it is offered uf:S2.46", () => {
    const base = page.doc as PublicListingDoc;
    page.user = null;
    const signedOut = render(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-ask", "none");
    signedOut.unmount();
    page.user = { id: "buyer" };
    page.doc = { ...base, viewer: { owner: true, saved: false } };
    const owner = render(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-ask", "none");
    owner.unmount();
    page.doc = { ...base, messaging: false };
    const off = render(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-ask", "none");
    off.unmount();
    page.doc = { ...base, messaging: true };
    render(<AdPage />);
    expect(screen.getByTestId("questions-stub")).toHaveAttribute("data-ask", "idle");
  });
});
