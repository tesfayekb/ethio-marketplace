import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 1 (DEC-672) — the message sheet's choice of a private message or a public
 * question (S2.41 to S2.44): the piece with its real body, the real composer, the real choice and
 * the questions' real refusal family; the two sends, the public-name read and the router are the
 * seams.
 */
const service = vi.hoisted(() => ({
  sendFirstMessage: vi.fn(),
  askQuestion: vi.fn(),
  newClientId: vi.fn(),
}));
const seller = vi.hoisted(() => ({ readPublicName: vi.fn() }));
const page = vi.hoisted(() => ({ phone: false, navigate: vi.fn() }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  ...service,
}));
vi.mock("@/features/seller/seller-review", () => seller);
// The talk itself is TLK's (message-sheet-talk.test.tsx); here it says whose it is.
vi.mock("./message-sheet-talk", () => ({
  MessageSheetTalk: ({ conversation }: { conversation: string }) => (
    <div data-testid="sheet-talk" data-conversation={conversation} />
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
import { MessageSheet } from "./message-sheet";
import type { AskChoice } from "./message-sheet-body";

const LISTING = "ab12cd34ef";

/** The sheet as the ad page holds it: open state outside, and how it was opened last. */
function Host({
  conversation = null,
  choice,
}: {
  conversation?: string | null;
  choice?: AskChoice;
}) {
  const [open, setOpen] = useState(true);
  const [opening, setOpening] = useState(choice === undefined ? undefined : { at: 1, choice });
  const openAs = (next: AskChoice) => {
    setOpening((now) => ({ at: (now?.at ?? 0) + 1, choice: next }));
    setOpen(true);
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        open the sheet
      </button>
      <button type="button" onClick={() => openAs("private")}>
        show contact
      </button>
      <button type="button" onClick={() => openAs("public")}>
        ask seller
      </button>
      <MessageSheet
        open={open}
        onOpenChange={setOpen}
        listing={LISTING}
        conversation={conversation}
        contact={{ kind: "idle" }}
        onReveal={() => undefined}
        offered={true}
        whatsappText="I'm interested in your ethio.com ad: /l/ad"
        enterSends={!page.phone}
        {...(opening === undefined ? {} : { opening })}
      />
    </>
  );
}
const sheet = () => screen.findByRole("dialog", { name: "Message the seller" });
const box = async () =>
  within(await sheet()).findByRole("textbox", { name: /^Your (message|question)$/ });
const sendButton = () => screen.getByTestId("message-send");
const CHOICES = { "Private message": /^Private message/, "Public question": /^Public question/ };
const choose = async (name: keyof typeof CHOICES) =>
  fireEvent.click(await within(await sheet()).findByRole("radio", { name: CHOICES[name] }));
const refused = (code: string, status = 400) => readFailed(code, status);

beforeEach(() => {
  page.phone = false;
  page.navigate.mockReset();
  service.newClientId.mockReset().mockReturnValue("client-1");
  service.sendFirstMessage.mockReset().mockResolvedValue({
    conversation: CONVERSATION_A,
    seq: 1,
    state: "delivered",
    replay: false,
  });
  service.askQuestion.mockReset().mockResolvedValue(undefined);
  seller.readPublicName.mockReset().mockResolvedValue("Hana T.");
});

describe("the message sheet's private message or public question (lovable-lx2 part 1)", () => {
  it("MASK-1 under the box one choice of two, Private message chosen at first, each with its line; Public question keeps the words typed, a starter only fills the box, the instant-answer line leaves, and the ask carries no starter uf:S2.41", async () => {
    render(<Host />);
    const dialog = within(await sheet());
    const group = await dialog.findByRole("group", { name: "Who sees this?" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((radio) => (radio as HTMLInputElement).checked)).toEqual([true, false]);
    expect(group).toHaveTextContent("Private message");
    expect(group).toHaveTextContent("Only the seller sees it.");
    expect(group).toHaveTextContent("Public question");
    expect(group).toHaveTextContent("Everyone sees it under the ad once the seller answers.");
    expect(sendButton()).toHaveTextContent("Send");
    expect(dialog.getByTestId("message-starter-hint")).toBeInTheDocument();
    expect(dialog.queryByTestId("ask-preview")).toBeNull();
    // The choice stands under the box and above the button.
    const form = dialog.getByTestId("message-composer");
    expect(
      (await box()).compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(form.contains(group)).toBe(true);

    fireEvent.change(await box(), { target: { value: "Does it have papers?" } });
    await choose("Public question");
    expect(await box()).toHaveValue("Does it have papers?");
    expect(dialog.queryByTestId("message-starter-hint")).toBeNull();
    expect(sendButton()).toHaveTextContent("Ask in public");

    fireEvent.click(dialog.getByRole("button", { name: "Is it still available?" }));
    expect(await box()).toHaveValue("Is it still available?");
    expect(service.askQuestion).not.toHaveBeenCalled();
    fireEvent.click(sendButton());
    await waitFor(() =>
      expect(service.askQuestion).toHaveBeenCalledWith(LISTING, "Is it still available?"),
    );
    expect(service.askQuestion.mock.calls[0]).toHaveLength(2);
    expect(service.sendFirstMessage).not.toHaveBeenCalled();
  });

  it("MASK-2 back on Private message the same words go as a message, with its starter uf:S2.41", async () => {
    render(<Host />);
    await choose("Public question");
    fireEvent.click(await screen.findByRole("button", { name: "Where can I see it?" }));
    await choose("Private message");
    expect(await box()).toHaveValue("Where can I see it?");
    fireEvent.click(sendButton());
    await waitFor(() =>
      expect(service.sendFirstMessage).toHaveBeenCalledWith(
        LISTING,
        "client-1",
        "Where can I see it?",
        "where_is_it",
      ),
    );
    expect(service.askQuestion).not.toHaveBeenCalled();
  });

  for (const phone of [true, false])
    it(`MASK-3 ${phone ? "on a phone (a sheet)" : "from 768 px (a dialog)"} the public form: How it will look with the person's public name, the words typed and the answer's place, the line on phone numbers, Ask in public; sent, its line with Close, kept when the sheet is opened again uf:S2.42`, async () => {
      page.phone = phone;
      render(<Host />);
      await choose("Public question");
      const dialog = within(await sheet());
      const card = within(await dialog.findByRole("region", { name: "How it will look" }));
      // The box says above it what it holds: a question, never a message.
      expect(await box()).toHaveAccessibleName("Your question");
      expect(await box()).not.toHaveAttribute("placeholder");
      expect(await card.findByTestId("ask-preview-name")).toHaveTextContent("Hana T.");
      expect(card.getByTestId("ask-preview-words")).toHaveTextContent("");
      fireEvent.change(await box(), { target: { value: "Is the <b>engine original?" } });
      // The words are drawn as text, never as markup.
      expect(card.getByTestId("ask-preview-words").textContent).toBe("Is the <b>engine original?");
      expect(card.getByTestId("ask-preview-words").querySelector("b")).toBeNull();
      expect(card.getByTestId("ask-preview-answer")).toHaveTextContent(
        "The seller's answer comes here.",
      );
      expect(dialog.getByTestId("message-ask-no-contacts")).toHaveTextContent(
        "Don't write a phone number or an address.",
      );
      fireEvent.click(dialog.getByRole("button", { name: "Ask in public" }));
      const asked = await screen.findByTestId("message-sheet-asked");
      expect(asked).toHaveTextContent(
        "Your question was sent. It shows under the ad once the seller answers it.",
      );
      expect(screen.queryByTestId("message-composer")).toBeNull();
      // The public name was asked for once, however often the choice was drawn.
      expect(seller.readPublicName).toHaveBeenCalledTimes(1);
      fireEvent.click(within(asked).getByRole("button", { name: "Close" }));
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      fireEvent.click(screen.getByRole("button", { name: "open the sheet" }));
      expect(await screen.findByTestId("message-sheet-asked")).toBeInTheDocument();
      expect(seller.readPublicName).toHaveBeenCalledTimes(1);
    });

  it.each([
    ["the person has none", () => Promise.resolve(null)],
    ["its read failed", () => Promise.reject(readFailed(new TypeError("Failed to fetch")))],
  ] as const)(
    "MASK-4 the card shows the words with no name when %s, and the name is never asked for before Public question is chosen uf:S2.42",
    async (_case, answer) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      seller.readPublicName.mockImplementation(answer);
      render(<Host />);
      await box();
      expect(seller.readPublicName).not.toHaveBeenCalled();
      await choose("Public question");
      fireEvent.change(await box(), { target: { value: "Any rust?" } });
      await waitFor(() => expect(seller.readPublicName).toHaveBeenCalledTimes(1));
      await act(async () => undefined);
      expect(screen.getByTestId("ask-preview-words")).toHaveTextContent("Any rust?");
      expect(screen.queryByTestId("ask-preview-name")).toBeNull();
      warn.mockRestore();
    },
  );

  it("MASK-5 a double tap on Ask in public asks once: the button is closed while the question is on its way uf:S2.42", async () => {
    let land: (value: unknown) => void = () => undefined;
    service.askQuestion.mockReturnValue(new Promise((resolve) => (land = resolve)));
    render(<Host choice="public" />);
    fireEvent.change(await box(), { target: { value: "Any rust?" } });
    const form = screen.getByTestId("message-composer");
    fireEvent.submit(form);
    fireEvent.submit(form);
    fireEvent.click(sendButton());
    await waitFor(() => expect(sendButton()).toBeDisabled());
    expect(service.askQuestion).toHaveBeenCalledTimes(1);
    await act(async () => land(undefined));
    expect(await screen.findByTestId("message-sheet-asked")).toBeInTheDocument();
    expect(service.askQuestion).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["blocked", "You can't message this seller right now.", "message-sheet-close", null],
    ["ownListing", "This is your own ad.", "message-sheet-close", null],
    ["shopClosed", "This shop is closed and takes no messages.", "message-sheet-close", null],
    ["listingNotAvailable", "This ad is no longer available.", "message-sheet-close", null],
    ["messagingClosed", en["messages.refused.messagingClosed"], "message-sheet-close", null],
    ["conversationEnded", "This conversation has ended.", "message-step-all", "/account/messages"],
    ["messagingLimited", "You can't send messages for now.", "message-step-account", "/account"],
    [
      "frozen",
      "Your account is on hold, so you can't send messages.",
      "message-step-account",
      "/account",
    ],
    ["noPublicName", "Set a public name before you write.", "message-step-name", "/settings"],
    [
      "paused",
      "Messaging is paused for now. Try again a little later.",
      "message-send-retry",
      null,
    ],
    ["badValue", "Write a question of up to 1,000 characters.", null, null],
    ["accountDeactivated", "Your account is deactivated. Contact us.", null, null],
  ] as const)(
    "MASK-6 a question refused as %s says its own sentence, keeps the words in the box and offers its one next step uf:S2.43",
    async (code, words, step, href) => {
      service.askQuestion.mockRejectedValue(refused(code));
      render(<Host choice="public" />);
      fireEvent.change(await box(), { target: { value: "My question" } });
      fireEvent.click(sendButton());
      const failed = await screen.findByTestId("message-send-failed");
      expect(failed.textContent?.startsWith(words)).toBe(true);
      expect(await box()).toHaveValue("My question");
      const steps = within(failed).queryAllByRole(href === null ? "button" : "link");
      if (step === null) {
        expect(within(failed).queryAllByRole("button")).toEqual([]);
        expect(within(failed).queryAllByRole("link")).toEqual([]);
      } else expect(steps.map((one) => one.getAttribute("data-testid"))).toEqual([step]);
      if (href !== null) expect(steps[0]).toHaveAttribute("href", href);
      expect(screen.queryByTestId("message-sheet-asked")).toBeNull();
    },
  );

  it("MASK-7 an owed acceptance goes to the acceptance screen and says nothing; a call that did not arrive says the question could not be sent with Try again, which asks again uf:S2.43", async () => {
    service.askQuestion.mockRejectedValueOnce(refused("acceptanceRequired"));
    render(<Host choice="public" />);
    fireEvent.change(await box(), { target: { value: "My question" } });
    fireEvent.click(sendButton());
    await waitFor(() =>
      expect(page.navigate).toHaveBeenCalledWith(
        expect.objectContaining({ to: "/legal/accept", replace: true }),
      ),
    );
    expect(screen.queryByTestId("message-send-failed")).toBeNull();

    service.askQuestion.mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")));
    await waitFor(() => expect(sendButton()).toBeEnabled());
    fireEvent.click(sendButton());
    const failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent("Your question could not be sent.");
    expect(await box()).toHaveValue("My question");
    fireEvent.click(within(failed).getByTestId("message-send-retry"));
    expect(await screen.findByTestId("message-sheet-asked")).toBeInTheDocument();
    expect(service.askQuestion).toHaveBeenCalledTimes(3);
  });

  it("MASK-8 a refused question leaves when the person chooses Private message uf:S2.43", async () => {
    service.askQuestion.mockRejectedValue(refused("ownListing"));
    render(<Host choice="public" />);
    fireEvent.change(await box(), { target: { value: "My question" } });
    fireEvent.click(sendButton());
    await screen.findByTestId("message-send-failed");
    await choose("Private message");
    expect(screen.queryByTestId("message-send-failed")).toBeNull();
    expect(await box()).toHaveValue("My question");
  });

  it("MASK-9 a conversation already there stands in the sheet itself, and Public question under it opens the public form alone: the box, the card and Ask in public, no choice uf:S2.44", async () => {
    render(<Host conversation={CONVERSATION_A} />);
    const already = await screen.findByTestId("message-sheet-already");
    expect(await within(already).findByTestId("sheet-talk")).toHaveAttribute(
      "data-conversation",
      CONVERSATION_A,
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
    fireEvent.click(within(already).getByRole("button", { name: "Public question" }));
    expect(screen.queryByTestId("message-sheet-already")).toBeNull();
    expect(await box()).toHaveValue("");
    expect(screen.queryByRole("group", { name: "Who sees this?" })).toBeNull();
    expect(screen.getByRole("region", { name: "How it will look" })).toBeInTheDocument();
    fireEvent.change(await box(), { target: { value: "Still for sale?" } });
    fireEvent.click(screen.getByRole("button", { name: "Ask in public" }));
    await waitFor(() =>
      expect(service.askQuestion).toHaveBeenCalledWith(LISTING, "Still for sale?"),
    );
    expect(service.sendFirstMessage).not.toHaveBeenCalled();
  });

  it("MASK-10 opened by Ask seller the sheet has Public question chosen; with a conversation already there it opens the public form alone uf:S2.46", async () => {
    const first = render(<Host choice="public" />);
    const radios = within(
      within(await sheet()).getByRole("group", { name: "Who sees this?" }),
    ).getAllByRole("radio");
    expect(radios.map((radio) => (radio as HTMLInputElement).checked)).toEqual([false, true]);
    first.unmount();
    render(<Host conversation={CONVERSATION_A} choice="public" />);
    expect(await box()).toBeInTheDocument();
    expect(screen.queryByTestId("message-sheet-already")).toBeNull();
    expect(screen.queryByRole("group", { name: "Who sees this?" })).toBeNull();
  });

  it("MASK-11 every opening starts from its own choice: after a question sent, Show contact opens a private message to write; after a message sent, Ask seller opens the public form alone, and Show contact finds the sent message again uf:S2.42 uf:S2.46", async () => {
    render(<Host choice="public" />);
    fireEvent.change(await box(), { target: { value: "Does it have papers?" } });
    fireEvent.click(sendButton());
    const asked = await screen.findByTestId("message-sheet-asked");
    fireEvent.click(within(asked).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "show contact" }));
    fireEvent.change(await box(), { target: { value: "I can come today." } });
    expect(screen.queryByTestId("message-sheet-asked")).toBeNull();
    expect(screen.queryByTestId("ask-preview")).toBeNull();
    fireEvent.click(sendButton());
    expect(await screen.findByTestId("message-sheet-sent")).toBeInTheDocument();
    expect(service.sendFirstMessage).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "ask seller" }));
    expect(await box()).toHaveValue("");
    expect(screen.getByTestId("ask-preview")).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Who sees this?" })).toBeNull();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "show contact" }));
    expect(await screen.findByTestId("message-sheet-sent")).toBeInTheDocument();
  });
});
