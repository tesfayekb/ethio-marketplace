import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContactState } from "@/features/ad-page/contact";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * LX1 part 2 (DEC-658, DEC-680) — the ad page's message sheet (S2.26 to S2.31): the piece with its
 * real layer gate (its layer's state is the seam), its real body, the real composer and the real
 * refusal families; the send route's service and the router are the seams.
 */
const service = vi.hoisted(() => ({ sendFirstMessage: vi.fn(), newClientId: vi.fn() }));
const page = vi.hoisted(() => ({
  phone: false,
  layer: "ready" as "loading" | "ready" | "failed",
  navigate: vi.fn(),
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
  useStringsLayers: () => ({ state: page.layer }),
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  ...service,
}));
// The talk itself is MCNV's and TLK's; here it says whose it is and offers its one way out.
vi.mock("./message-sheet-talk", () => ({
  MessageSheetTalk: ({ conversation, onClose }: { conversation: string; onClose: () => void }) => (
    <button
      type="button"
      data-testid="sheet-talk"
      data-conversation={conversation}
      onClick={onClose}
    >
      the talk
    </button>
  ),
}));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => page.phone }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => page.navigate,
  useRouterState: ({ select }: { select: (state: { matches: never[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a
      href={search === undefined ? to : `${to}?${new URLSearchParams(search).toString()}`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { CONVERSATION_A } from "./message-fixture";
import { formatDate } from "@/lib/format";
import { MessageSheet } from "./message-sheet";

const LISTING = "ab12cd34ef";
const onReveal = vi.fn();

/** The sheet as the ad page holds it: open state outside, so closing and opening again is the page's. */
function Host({
  conversation = null,
  contact = { kind: "idle" },
  offered = true,
  awayUntil = null,
  preferred = null,
}: {
  awayUntil?: string | null;
  preferred?: "phone" | "phone2" | "telegram" | "whatsapp" | null;
  conversation?: string | null;
  contact?: ContactState;
  offered?: boolean;
}) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        open the sheet
      </button>
      <MessageSheet
        open={open}
        onOpenChange={setOpen}
        listing={LISTING}
        conversation={conversation}
        contact={contact}
        onReveal={onReveal}
        offered={offered}
        awayUntil={awayUntil}
        preferred={preferred}
        whatsappText="I'm interested in your ethio.com ad: /l/ad"
        enterSends={!page.phone}
      />
    </>
  );
}
const sheet = () => screen.findByRole("dialog", { name: "Message the seller" });
const box = async () =>
  within(await sheet()).findByRole("textbox", { name: en["messages.composer.label"] });
const sendButton = () => screen.getByTestId("message-send");
const stored = (state: "delivered" | "pending" | "hidden", code?: string) => ({
  conversation: CONVERSATION_A,
  seq: 1,
  state,
  replay: false,
  ...(code === undefined ? {} : { code }),
});
const refused = (code: string, status = 422) => readFailed(code, status, undefined, "route");
const STARTERS = [
  ["still_available", "Is it still available?"],
  ["is_negotiable", "Is the price negotiable?"],
  ["where_is_it", "Where can I see it?"],
] as const;

beforeEach(() => {
  page.phone = false;
  page.layer = "ready";
  page.navigate.mockReset();
  onReveal.mockReset();
  let made = 0;
  service.newClientId.mockReset().mockImplementation(() => `client-${++made}`);
  service.sendFirstMessage.mockReset().mockResolvedValue(stored("delivered"));
});

describe("the ad page's message sheet (LX1 part 2)", () => {
  for (const phone of [true, false])
    it(`MSHT-1 ${phone ? "on a phone (a sheet)" : "from 768 px (a dialog)"} the title and its description are drawn at once while the words wait; then the first-message notice, three starters with their line, an empty box and Send uf:S2.26`, async () => {
      page.phone = phone;
      page.layer = "loading";
      const view = render(<Host />);
      const dialog = await sheet();
      expect(dialog).toHaveAccessibleDescription("Write to the seller about this ad.");
      expect(within(dialog).getByTestId("strings-layer-waiting")).toBeInTheDocument();
      expect(within(dialog).queryByTestId("message-sheet-body")).toBeNull();
      page.layer = "ready";
      view.rerender(<Host />);
      const body = within(await within(dialog).findByTestId("message-sheet-body"));
      const notice = within(body.getByTestId("first-message-notice")).getAllByRole("listitem");
      expect(notice.map((line) => line.textContent)).toEqual([
        en["messages.notice.checked"],
        en["messages.notice.keep"],
        en["messages.notice.pay"],
      ]);
      expect(
        within(body.getByTestId("message-starters"))
          .getAllByRole("button")
          .map((chip) => chip.textContent),
      ).toEqual(STARTERS.map(([, words]) => words));
      expect(body.getByTestId("message-starter-hint")).toHaveTextContent(
        "You may get an instant answer from the ad's details.",
      );
      // The box starts empty: a starter is never typed for the person.
      expect(await box()).toHaveValue("");
      expect(sendButton()).toBeDisabled();
      expect(body.getByRole("heading", { name: "Other ways to reach the seller" })).toBeVisible();
    });

  it("MSHT-2 a failed download of the layer's words says so in the sheet with Refresh, under the title, never a blank sheet uf:S2.26", async () => {
    page.layer = "failed";
    render(<Host />);
    const dialog = await sheet();
    expect(within(dialog).getByTestId("strings-layer-failed")).toBeInTheDocument();
    expect(within(dialog).getByTestId("strings-layer-refresh")).toBeInTheDocument();
  });

  it("MSHT-3 closing the sheet with words typed keeps them: opened again, the box holds them uf:S2.26", async () => {
    render(<Host />);
    fireEvent.change(await box(), { target: { value: "Can you do 900?" } });
    fireEvent.keyDown(await sheet(), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "open the sheet" }));
    expect(await box()).toHaveValue("Can you do 900?");
    expect(service.sendFirstMessage).not.toHaveBeenCalled();
  });

  for (const [starter, words] of STARTERS)
    it(`MSHT-4 the starter ${starter} fills the box and sends nothing; sent unchanged it carries the starter, edited it goes as an ordinary message uf:S2.27`, async () => {
      const first = render(<Host />);
      fireEvent.click(await screen.findByRole("button", { name: words }));
      expect(await box()).toHaveValue(words);
      expect(service.sendFirstMessage).not.toHaveBeenCalled();
      fireEvent.click(sendButton());
      await waitFor(() =>
        expect(service.sendFirstMessage).toHaveBeenCalledWith(LISTING, "client-1", words, starter),
      );
      first.unmount();
      service.sendFirstMessage.mockClear();
      render(<Host />);
      fireEvent.click(await screen.findByRole("button", { name: words }));
      fireEvent.change(await box(), { target: { value: `${words} Today?` } });
      fireEvent.click(sendButton());
      await waitFor(() =>
        expect(service.sendFirstMessage).toHaveBeenCalledWith(
          LISTING,
          expect.any(String),
          `${words} Today?`,
          null,
        ),
      );
    });

  it.each([
    ["delivered", "Your message was sent.", undefined, null],
    [
      "pending",
      "Your message was sent. The seller sees it after a short safety check.",
      undefined,
      null,
    ],
    ["hidden", "Your message was not delivered.", "scam", "Scam or fraud"],
    ["hidden", "Your message was not delivered.", "somethingNew", "This broke our rules."],
    ["hidden", "Your message was not delivered.", undefined, "This broke our rules."],
    [
      "hidden",
      "Your message was not delivered.",
      "releasedUndelivered",
      "It broke no rule, but it could not be delivered.",
    ],
  ] as const)(
    "MSHT-5 a message that ends %s says %s in the box's place, with the policy's name when hidden, and the talk under it; it stays after the sheet is closed and opened again uf:S2.28",
    async (state, words, code, reason) => {
      service.sendFirstMessage.mockResolvedValue(stored(state, code));
      render(<Host />);
      fireEvent.change(await box(), { target: { value: "Hello" } });
      fireEvent.click(sendButton());
      const sent = await screen.findByTestId("message-sheet-sent");
      expect(sent).toHaveTextContent(words);
      expect(sent).toHaveAttribute("data-state", state);
      if (reason === null) expect(screen.queryByTestId("message-sheet-sent-reason")).toBeNull();
      else expect(screen.getByTestId("message-sheet-sent-reason")).toHaveTextContent(reason);
      expect(code === undefined || !sent.textContent?.includes(code)).toBe(true);
      expect(screen.queryByTestId("message-composer")).toBeNull();
      expect(await screen.findByTestId("sheet-talk")).toHaveAttribute(
        "data-conversation",
        CONVERSATION_A,
      );
      fireEvent.keyDown(await sheet(), { key: "Escape" });
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      fireEvent.click(screen.getByRole("button", { name: "open the sheet" }));
      expect(await screen.findByTestId("message-sheet-sent")).toHaveTextContent(words);
    },
  );

  it("MSHT-6 a double tap on Send sends once: Send is closed while the message is on its way uf:S2.28", async () => {
    let land: (value: unknown) => void = () => undefined;
    service.sendFirstMessage.mockReturnValue(new Promise((resolve) => (land = resolve)));
    render(<Host />);
    fireEvent.change(await box(), { target: { value: "Hello" } });
    const form = screen.getByTestId("message-composer");
    fireEvent.submit(form);
    fireEvent.submit(form);
    fireEvent.click(sendButton());
    await waitFor(() => expect(sendButton()).toBeDisabled());
    expect(service.sendFirstMessage).toHaveBeenCalledTimes(1);
    await act(async () => land(stored("delivered")));
    expect(await screen.findByTestId("message-sheet-sent")).toBeInTheDocument();
    expect(service.sendFirstMessage).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["blocked", "You can't write in this conversation.", "message-step-all", "/account/messages"],
    ["messagingLimited", "You can't send messages for now.", "message-step-account", "/account"],
    [
      "frozen",
      "Your account is on hold, so you can't send messages.",
      "message-step-account",
      "/account",
    ],
    ["noPublicName", "Set a public name before you write.", "message-step-name", "/settings"],
    ["messagingClosed", en["messages.refused.messagingClosed"], "message-sheet-close", null],
    ["listingNotAvailable", "This ad is no longer available.", "message-sheet-close", null],
    [
      "paused",
      "Messaging is paused for now. Try again a little later.",
      "message-send-retry",
      null,
    ],
    ["badValue", "Write a message of up to 1,000 characters.", null, null],
    [
      "linkNotAllowed",
      "Links to other sites can't be sent. Take the link out and send again.",
      null,
      null,
    ],
    ["cardNumber", "Card numbers can't be sent. Take the number out and send again.", null, null],
    [
      "bankAccount",
      "Bank account numbers can't be sent. Take the number out and send again.",
      null,
      null,
    ],
    ["secretCode", "Never send a code or a password. Take it out and send again.", null, null],
    ["accountDeactivated", "Your account is deactivated. Contact us.", null, null],
  ] as const)(
    "MSHT-7 a send refused as %s says its own sentence, keeps the words in the box and offers its one next step uf:S2.29",
    async (code, words, step, href) => {
      service.sendFirstMessage.mockRejectedValue(refused(code));
      render(<Host />);
      fireEvent.change(await box(), { target: { value: "My words" } });
      fireEvent.click(sendButton());
      const failed = await screen.findByTestId("message-send-failed");
      expect(failed).toHaveTextContent(words);
      // The sentence alone leads the line: never the route's raw code in its place.
      expect(failed.textContent?.startsWith(words)).toBe(true);
      expect(await box()).toHaveValue("My words");
      const steps = within(failed).queryAllByRole(href === null ? "button" : "link");
      if (step === null) expect(within(failed).queryAllByRole("button")).toEqual([]);
      else expect(steps.map((one) => one.getAttribute("data-testid"))).toEqual([step]);
      if (href !== null) expect(steps[0]).toHaveAttribute("href", href);
      if (step === null) expect(within(failed).queryAllByRole("link")).toEqual([]);
      expect(screen.queryByTestId("message-sheet-sent")).toBeNull();
    },
  );

  it("MSHT-8 the dial says when with Retry, an owed acceptance goes to the acceptance screen and says nothing, a call that did not arrive offers Retry, which sends the same message under the same id uf:S2.29", async () => {
    const until = new Date(Date.now() + 3_600_000).toISOString();
    service.sendFirstMessage.mockRejectedValueOnce(refused(`rateLimited:${until}`, 429));
    render(<Host />);
    fireEvent.change(await box(), { target: { value: "My words" } });
    fireEvent.click(sendButton());
    const limited = await screen.findByTestId("message-send-failed");
    expect(limited.textContent).not.toContain("{when}");
    expect(within(limited).getByTestId("message-send-retry")).toBeEnabled();

    service.sendFirstMessage.mockRejectedValueOnce(refused("acceptanceRequired"));
    fireEvent.click(within(limited).getByTestId("message-send-retry"));
    await waitFor(() =>
      expect(page.navigate).toHaveBeenCalledWith(
        expect.objectContaining({ to: "/legal/accept", replace: true }),
      ),
    );
    await waitFor(() => expect(screen.queryByTestId("message-send-failed")).toBeNull());
    expect(await box()).toHaveValue("My words");

    service.sendFirstMessage.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    fireEvent.click(sendButton());
    const lost = await screen.findByTestId("message-send-failed");
    expect(lost).toHaveTextContent(en["messages.refused.generic"]);
    service.sendFirstMessage.mockResolvedValueOnce(stored("delivered"));
    fireEvent.click(within(lost).getByTestId("message-send-retry"));
    expect(await screen.findByTestId("message-sheet-sent")).toBeInTheDocument();
    // The three sends of the same words are one message: one client id.
    expect(service.sendFirstMessage.mock.calls.map((call) => call[1])).toEqual([
      "client-1",
      "client-1",
      "client-1",
      "client-1",
    ]);
  });

  it("MSHT-9 an ad that is gone offers Close, which closes the sheet uf:S2.29", async () => {
    service.sendFirstMessage.mockRejectedValue(refused("listingNotAvailable"));
    render(<Host />);
    fireEvent.change(await box(), { target: { value: "Hello" } });
    fireEvent.click(sendButton());
    fireEvent.click(await screen.findByTestId("message-sheet-close"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("MSHT-10 a conversation about this ad already exists: the talk itself stands in the sheet, with no link to another page, no starters and no first-message box; where nothing more can be written it closes the sheet; the other ways stay (INC-1824) uf:S2.30", async () => {
    render(<Host conversation={CONVERSATION_A} />);
    const dialog = await sheet();
    const talk = await within(dialog).findByTestId("sheet-talk");
    expect(talk).toHaveAttribute("data-conversation", CONVERSATION_A);
    expect(within(dialog).queryByRole("link", { name: "Open conversation" })).toBeNull();
    expect(within(dialog).queryByTestId("message-composer")).toBeNull();
    expect(within(dialog).queryByTestId("message-starters")).toBeNull();
    expect(within(dialog).queryByTestId("first-message-notice")).toBeNull();
    expect(within(dialog).getByRole("button", { name: "Show contacts" })).toBeEnabled();
    fireEvent.click(talk);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("MSHT-11 Other ways to reach the seller: Show contacts asks for the reveal and waits while it loads; revealed, the seller's channels are listed with their links and the button is gone; none shown says so uf:S2.31", async () => {
    const view = render(<Host />);
    const show = await screen.findByRole("button", { name: "Show contacts" });
    expect(screen.queryByTestId("message-sheet-channel")).toBeNull();
    fireEvent.click(show);
    expect(onReveal).toHaveBeenCalledTimes(1);
    view.rerender(<Host contact={{ kind: "loading" }} />);
    expect(screen.getByRole("button", { name: "Show contacts" })).toBeDisabled();
    view.rerender(
      <Host
        contact={{ kind: "revealed", channels: { phone: "+251911000000", telegram: "@abebe" } }}
      />,
    );
    const rows = screen.getAllByTestId("message-sheet-channel");
    expect(rows.map((row) => row.getAttribute("data-channel"))).toEqual(["phone", "telegram"]);
    expect(screen.getByTestId("message-sheet-contact-phone")).toHaveAttribute(
      "href",
      "tel:+251911000000",
    );
    expect(screen.getByTestId("message-sheet-contact-telegram")).toHaveAttribute(
      "href",
      "https://t.me/abebe",
    );
    expect(screen.queryByRole("button", { name: "Show contacts" })).toBeNull();
    view.rerender(<Host contact={{ kind: "revealed", channels: {} }} />);
    expect(screen.getByTestId("message-sheet-no-contacts")).toHaveTextContent(
      "This seller shows no contact details.",
    );
  });

  it("MSHT-15 the seller is away: the line with the day stands above the box, which still sends; none without an away end uf:S2.40", async () => {
    const until = "2031-03-04T12:00:00Z";
    const view = render(<Host awayUntil={until} />);
    const away = await screen.findByTestId("message-sheet-away");
    expect(away).toHaveTextContent(
      `This seller is away until ${formatDate("day", until, "en")}. They'll answer when they're back.`,
    );
    const words = await box();
    expect(away.compareDocumentPosition(words) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.change(words, { target: { value: "Is it there?" } });
    fireEvent.click(sendButton());
    await waitFor(() => expect(service.sendFirstMessage).toHaveBeenCalledTimes(1));
    view.unmount();
    render(<Host />);
    await box();
    expect(screen.queryByTestId("message-sheet-away")).toBeNull();
  });

  it("MSHT-16 the sheet's list puts the seller's preferred channel first with Preferred, and marks nothing when the seller prefers Messages uf:S2.37", async () => {
    const revealed = {
      kind: "revealed",
      channels: { phone: "+251911000000", telegram: "@abebe" },
    } as const;
    const view = render(<Host contact={revealed} preferred="telegram" />);
    await screen.findByTestId("message-sheet-others");
    expect(
      screen.getAllByTestId("message-sheet-channel").map((row) => row.getAttribute("data-channel")),
    ).toEqual(["telegram", "phone"]);
    expect(screen.getByTestId("message-sheet-channel-preferred")).toHaveTextContent("Preferred");
    view.rerender(<Host contact={revealed} />);
    expect(screen.queryByTestId("message-sheet-channel-preferred")).toBeNull();
    expect(screen.queryByText("Messages on ethio.com")).toBeNull();
  });

  it("MSHT-14 a seller who shows no channel: Other ways says so at once, with no Show contacts and no reveal asked uf:S2.32", async () => {
    render(<Host offered={false} />);
    expect(await screen.findByTestId("message-sheet-no-contacts")).toHaveTextContent(
      "This seller shows no contact details.",
    );
    expect(screen.queryByRole("button", { name: "Show contacts" })).toBeNull();
    expect(screen.queryByTestId("message-sheet-channel")).toBeNull();
    expect(onReveal).not.toHaveBeenCalled();
  });

  it.each([
    ["sellersCapReached", en["adPage.contact.sellersCap"]],
    ["rateLimited", en["adPage.contact.rateLimited"]],
    ["listingNotAvailable", en["failure.gone"]],
    ["paused", en["adPage.contact.paused"]],
    ["contactHeld", en["adPage.contact.held"]],
    ["failed", en["adPage.contact.failed"]],
  ] as const)(
    "MSHT-12 a reveal refused as %s draws the contact family's sentence in the sheet, through the one reader; contactHeld alone adds the link to Account; Show contacts stays uf:S2.31",
    async (reason, words) => {
      render(<Host contact={{ kind: "refused", reason }} />);
      const line = await screen.findByTestId("message-sheet-contact-refusal");
      expect(line).toHaveTextContent(words);
      const links = within(line).queryAllByRole("link");
      if (reason === "contactHeld") {
        expect(links).toHaveLength(1);
        expect(links[0]).toHaveAttribute("href", "/account");
        expect(links[0]).toHaveTextContent("See your account standing");
      } else expect(links).toEqual([]);
      expect(screen.getByRole("button", { name: "Show contacts" })).toBeEnabled();
    },
  );

  it("MSHT-13 a rate refusal that names its instant says when, in the sheet uf:S2.31", async () => {
    const until = new Date(Date.now() + 5 * 3_600_000).toISOString();
    render(<Host contact={{ kind: "refused", reason: "rateLimited", until }} />);
    const line = await screen.findByTestId("message-sheet-contact-refusal");
    expect(line.textContent).not.toContain("{when}");
    expect(line).not.toHaveTextContent(en["adPage.contact.rateLimited"]);
  });
});
