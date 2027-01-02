import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const service = vi.hoisted(() => ({
  readMessages: vi.fn(),
  markConversationSeen: vi.fn(),
  sendMessage: vi.fn(),
  newClientId: vi.fn(),
  archiveConversation: vi.fn(),
  blockConversation: vi.fn(),
  endConversation: vi.fn(),
  reportMessage: vi.fn(),
  readSellerTools: vi.fn(),
}));
const phone = vi.hoisted(() => ({ value: false }));
const navigate = vi.hoisted(() => vi.fn());

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    language: "en",
    entities: { map: {}, lang: "en" },
  }),
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  ...service,
}));
const shopReads = vi.hoisted(() => ({ members: vi.fn() }));
vi.mock("@/features/shops/shops-service", async (original) => ({
  ...(await original<typeof import("@/features/shops/shops-service")>()),
  readShopMembers: shopReads.members,
}));
vi.mock("./conversation-assign", () => ({
  ConversationAssign: () => <div data-testid="assignment-stub" />,
}));
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => phone.value }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => navigate,
  Link: ({
    to,
    params,
    children,
    ...rest
  }: {
    to: string;
    params?: Record<string, string>;
    children: ReactNode;
  }) => (
    <a href={params === undefined ? to : to.replace("$slug", params["slug"] ?? "")} {...rest}>
      {children}
    </a>
  ),
}));

import { ConversationView } from "./conversation-view";
import {
  CONVERSATION_A,
  conversationMessages,
  conversationRows,
  REPLY_A,
  warnedMessages,
} from "./message-fixture";
import type { ConversationMessage, ConversationRead, ConversationRow } from "./messages-service";

const HEAD = conversationRows[0] ?? null;
const read = (
  messages: readonly ConversationMessage[],
  more: Partial<ConversationRead> = {},
): ConversationRead => ({ messages, open: true, blockedByMe: false, seenSeq: 2, ...more });
const onChanged = vi.fn();

function draw(
  head: ConversationRow | null = HEAD,
  listPath: "/account/messages" | "/my-listings/messages" = "/account/messages",
) {
  // LX1 part 3 — the seller's saved replies are read through react-query: each draw gets its own client.
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ConversationView
        conversation={CONVERSATION_A}
        head={head}
        listPath={listPath}
        role={listPath === "/my-listings/messages" ? "seller" : "buyer"}
        onChanged={onChanged}
      />
    </QueryClientProvider>,
  );
}
const box = () => screen.getByRole("textbox", { name: en["messages.composer.label"] });
async function type(words: string) {
  fireEvent.change(await screen.findByRole("textbox"), { target: { value: words } });
  fireEvent.click(screen.getByTestId("message-send"));
}

beforeEach(() => {
  phone.value = false;
  navigate.mockReset();
  onChanged.mockReset();
  service.readMessages.mockReset().mockResolvedValue(read(conversationMessages));
  service.markConversationSeen.mockReset().mockResolvedValue(undefined);
  service.sendMessage.mockReset();
  let made = 0;
  service.newClientId.mockReset().mockImplementation(() => `client-${++made}`);
  service.archiveConversation.mockReset().mockResolvedValue(undefined);
  service.blockConversation.mockReset().mockResolvedValue(undefined);
  service.endConversation.mockReset().mockResolvedValue(undefined);
  service.reportMessage.mockReset().mockResolvedValue(undefined);
  service.readSellerTools.mockReset().mockResolvedValue({
    replies: [{ reply: REPLY_A, text: "Yes, it is still available." }],
    away: { on: false, until: null, text: null, hide: false },
  });
});

describe("one conversation (LX1 part 1, INC-1689)", () => {
  it("MCNV-1 the head draws the ad's title as its link and the other person's name from the loaded row; with no row, the fallback and no link uf:S24.8", async () => {
    const first = draw();
    const head = within(screen.getByTestId("conversation-head"));
    expect(head.getByRole("link", { name: "Toyota Vitz 2008" })).toHaveAttribute(
      "href",
      "/l/toyota-vitz-2008-ab12cd34",
    );
    expect(head.getByTestId("conversation-head-name")).toHaveTextContent("Abebe Motors");
    await screen.findByTestId("conversation-messages");
    first.unmount();
    draw(null);
    const bare = within(screen.getByTestId("conversation-head"));
    expect(bare.getByRole("heading")).toHaveTextContent(en["messages.head.fallback"]);
    expect(bare.queryByRole("link")).toBeNull();
  });

  it("MCNV-2 loading, then the messages oldest first, mine on the end side, a day line between days, my message's state, a removed message and the other person's stub uf:S24.9", async () => {
    draw();
    expect(screen.getByTestId("conversation-loading")).toBeInTheDocument();
    const list = await screen.findByTestId("conversation-messages");
    const drawn = within(list).getAllByTestId("message");
    expect(drawn.map((item) => item.getAttribute("data-mine"))).toEqual([
      "false",
      "true",
      "false",
      "true",
      "true",
      "true",
    ]);
    expect(within(list).getAllByTestId("conversation-day")).toHaveLength(2);
    // The first child is the first day's line, and the second day's sits before the fourth message.
    expect(list.children[0]).toHaveAttribute("data-testid", "conversation-day");
    expect(list.children[4]).toHaveAttribute("data-testid", "conversation-day");
    const [theirs, seen, stub, sent, waiting, removed] = drawn;
    expect(theirs).toHaveTextContent("Is it still available?");
    expect(within(theirs as HTMLElement).queryByTestId("message-state")).toBeNull();
    expect(seen).toHaveTextContent(en["messages.state.seen"]);
    expect(stub).toHaveTextContent(en["messages.state.hidden"]);
    expect(stub).toHaveAttribute("data-state", "hidden");
    expect(sent).toHaveTextContent(en["messages.state.sent"]);
    expect(waiting).toHaveTextContent(en["messages.state.pending"]);
    expect(removed).toHaveTextContent("A removed line");
    expect(removed).toHaveTextContent(en["messages.state.hidden"]);
  });

  it("MCNV-3 no message yet: the first-message notice, its three lines and the composer uf:S24.10", async () => {
    service.readMessages.mockResolvedValue(read([], { seenSeq: null }));
    draw();
    const notice = await screen.findByTestId("first-message-notice");
    for (const key of [
      "messages.notice.checked",
      "messages.notice.keep",
      "messages.notice.pay",
    ] as const)
      expect(notice).toHaveTextContent(en[key]);
    expect(within(notice).queryByRole("link")).toBeNull();
    // INC-1818 — nothing of the other person's to report yet, so the note offers no Report.
    expect(within(notice).queryByRole("button")).toBeNull();
    expect(screen.getByTestId("conversation-none")).toHaveTextContent(en["messages.none"]);
    expect(box()).toBeInTheDocument();
  });

  it("MCNV-4 a message is sent with its own client id, the conversation reads again and the inbox is told uf:S24.11", async () => {
    service.sendMessage.mockResolvedValue({
      conversation: CONVERSATION_A,
      seq: 7,
      state: "delivered",
      replay: false,
    });
    draw();
    await type("See you then");
    await waitFor(() => expect(box()).toHaveValue(""));
    expect(service.sendMessage).toHaveBeenCalledWith(CONVERSATION_A, "client-1", "See you then");
    // The first read, then the one after the send: from my oldest waiting message (seq 5).
    await waitFor(() => expect(service.readMessages).toHaveBeenCalledTimes(2));
    expect(service.readMessages).toHaveBeenLastCalledWith(CONVERSATION_A, 4);
    expect(onChanged).toHaveBeenCalled();
    expect(screen.queryByTestId("message-send-failed")).toBeNull();
  });

  it("MCNV-5 a failed send keeps the words and Try again sends them with the same client id; changed words are a new message uf:S24.11", async () => {
    service.sendMessage
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue({ conversation: CONVERSATION_A, seq: 7, state: "pending", replay: false });
    draw();
    await type("Hello again");
    const failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent(en["messages.refused.generic"]);
    expect(failed).not.toHaveTextContent("Failed to fetch");
    expect(box()).toHaveValue("Hello again");
    fireEvent.click(screen.getByRole("button", { name: en["messages.composer.retry"] }));
    await waitFor(() => expect(service.sendMessage).toHaveBeenCalledTimes(2));
    expect(service.sendMessage.mock.calls.map((call) => call[1])).toEqual(["client-1", "client-1"]);
    await screen.findByTestId("message-send-failed");
    fireEvent.change(box(), { target: { value: "Hello again, friend" } });
    fireEvent.click(screen.getByTestId("message-send"));
    await waitFor(() => expect(service.sendMessage).toHaveBeenCalledTimes(3));
    expect(service.sendMessage).toHaveBeenLastCalledWith(
      CONVERSATION_A,
      "client-2",
      "Hello again, friend",
    );
    await waitFor(() => expect(box()).toHaveValue(""));
  });

  it.each([
    ["blocked", 422, "messages.refused.blocked", "messages.back", "/account/messages"],
    [
      "conversationEnded",
      422,
      "messages.refused.conversationEnded",
      "messages.back",
      "/account/messages",
    ],
    ["conversationNotFound", 404, "failure.gone", "messages.back", "/account/messages"],
    ["frozen", 422, "messages.refused.frozen", "notices.link.account", "/account"],
    [
      "messagingClosed",
      422,
      "messages.refused.messagingClosed",
      "messages.head.viewAd",
      "/l/toyota-vitz-2008-ab12cd34",
    ],
    [
      "messagingLimited",
      422,
      "messages.refused.messagingLimited",
      "notices.link.account",
      "/account",
    ],
    ["noPublicName", 422, "messages.refused.noPublicName", "messages.refused.setName", "/settings"],
  ] as const)(
    "MCNV-6 a send refused as %s draws its own sentence and one next step, keeps the words, and offers no Try again uf:S24.12",
    async (code, status, words, step, href) => {
      service.sendMessage.mockRejectedValue(readFailed(code, status, undefined, "route"));
      draw();
      await type("Hello");
      const failed = await screen.findByTestId("message-send-failed");
      expect(failed).toHaveTextContent(en[words]);
      expect(within(failed).getByRole("link", { name: en[step] })).toHaveAttribute("href", href);
      expect(within(failed).getAllByRole("link")).toHaveLength(1);
      expect(screen.queryByTestId("message-send-retry")).toBeNull();
      expect(box()).toHaveValue("Hello");
    },
  );

  it("MCNV-7 a limit says until when, and the dial draws the shared rate words with its time and Try again uf:S24.12", async () => {
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    service.sendMessage
      .mockRejectedValueOnce(readFailed(`messagingLimited:${until}`, 422, undefined, "route"))
      .mockRejectedValueOnce(readFailed(`rateLimited:${until}`, 429, until, "route"));
    draw();
    await type("Hello");
    const limited = await screen.findByTestId("message-send-failed");
    expect(limited).not.toHaveTextContent(en["messages.refused.messagingLimited"]);
    expect(limited.textContent).toContain(
      en["messages.refused.messagingLimitedWhen"].split("{when}")[0],
    );
    expect(limited.textContent).not.toContain("{when}");
    fireEvent.click(screen.getByTestId("message-send"));
    await waitFor(() => expect(service.sendMessage).toHaveBeenCalledTimes(2));
    await waitFor(() =>
      expect(screen.getByTestId("message-send-failed").textContent).not.toContain(
        en["messages.refused.messagingLimitedWhen"].split("{when}")[0],
      ),
    );
    const rate = screen.getByTestId("message-send-failed");
    expect(rate.textContent).not.toContain("{when}");
    expect(within(rate).getByRole("button", { name: en["messages.composer.retry"] })).toBeEnabled();
    expect(within(rate).queryByRole("link")).toBeNull();
  });

  it("MCNV-8 messagingClosed with no loaded row draws its sentence and no step that could not work", async () => {
    service.sendMessage.mockRejectedValue(readFailed("messagingClosed", 422, undefined, "route"));
    draw(null);
    await type("Hello");
    const failed = await screen.findByTestId("message-send-failed");
    expect(failed).toHaveTextContent(en["messages.refused.messagingClosed"]);
    expect(within(failed).queryByRole("link")).toBeNull();
  });

  it("MCNV-9 a closed conversation draws no composer: the closed line with View ad; blocked by me, its own line uf:S24.14", async () => {
    service.readMessages.mockResolvedValue(read(conversationMessages, { open: false }));
    const first = draw();
    const closed = await screen.findByTestId("conversation-closed");
    expect(closed).toHaveTextContent(en["messages.closed"]);
    expect(within(closed).getByRole("link", { name: en["messages.head.viewAd"] })).toHaveAttribute(
      "href",
      "/l/toyota-vitz-2008-ab12cd34",
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
    first.unmount();
    service.readMessages.mockResolvedValue(read(conversationMessages, { open: false }));
    const bare = draw(null);
    expect(within(await screen.findByTestId("conversation-closed")).queryByRole("link")).toBeNull();
    bare.unmount();
    service.readMessages.mockResolvedValue(
      read(conversationMessages, { open: false, blockedByMe: true }),
    );
    draw();
    expect(await screen.findByTestId("conversation-blocked")).toHaveTextContent(
      en["messages.blockedByMe"],
    );
    expect(screen.queryByTestId("conversation-closed")).toBeNull();
    expect(screen.queryByTestId("message-composer")).toBeNull();
  });

  it("MCNV-10 a first read that fails draws the failure notice with Retry; a conversation that is not there is gone, with All messages", async () => {
    service.readMessages
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValueOnce(read(conversationMessages));
    const first = draw();
    const failed = await screen.findByTestId("conversation-failed");
    await waitFor(() => expect(failed).toHaveAttribute("data-failure-class", "server 503"));
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("conversation-messages")).toBeInTheDocument();
    first.unmount();
    service.readMessages.mockReset().mockRejectedValue(readFailed("conversationNotFound", 400));
    draw();
    const gone = await screen.findByTestId("conversation-failed");
    expect(await failureReasonOf(gone)).toBe("gone");
    expect(within(gone).getByRole("link", { name: en["messages.back"] })).toHaveAttribute(
      "href",
      "/account/messages",
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
  });

  it("MCNV-11 the newest message of the other person drawn is marked seen, and the inbox is told uf:S24.13", async () => {
    draw();
    await screen.findByTestId("conversation-messages");
    await waitFor(() =>
      expect(service.markConversationSeen).toHaveBeenCalledWith(CONVERSATION_A, 1),
    );
    await waitFor(() => expect(onChanged).toHaveBeenCalledTimes(1));
  });

  it("MCNV-12 on a phone Enter is a new line; on a computer it sends uf:S24.11", async () => {
    service.sendMessage.mockResolvedValue({
      conversation: CONVERSATION_A,
      seq: 7,
      state: "delivered",
      replay: false,
    });
    phone.value = true;
    const first = draw();
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Hello" } });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(service.sendMessage).not.toHaveBeenCalled();
    first.unmount();
    phone.value = false;
    draw();
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Hello" } });
    await act(async () => {
      fireEvent.keyDown(box(), { key: "Enter" });
    });
    expect(service.sendMessage).toHaveBeenCalledTimes(1);
  });

  it("MCNV-13 the seller's conversation is the same view, with All messages leading to the Seller Centre's page uf:S25.3", async () => {
    service.sendMessage.mockRejectedValue(readFailed("conversationEnded", 422, undefined, "route"));
    draw(HEAD, "/my-listings/messages");
    expect(await screen.findByTestId("conversation-messages")).toBeInTheDocument();
    expect(screen.getByTestId("first-message-notice")).toBeInTheDocument();
    await type("Hello");
    const failed = await screen.findByTestId("message-send-failed");
    expect(within(failed).getByRole("link", { name: en["messages.back"] })).toHaveAttribute(
      "href",
      "/my-listings/messages",
    );
  });
});

/** Opens the menu as a person does and answers its items' names, in order. */
async function menuItems(): Promise<string[]> {
  const trigger = await screen.findByRole("button", { name: "Conversation options" });
  await screen.findByTestId("conversation-messages");
  if (phone.value) {
    fireEvent.click(trigger);
    const sheet = await screen.findByRole("dialog", { name: "Conversation options" });
    return within(sheet)
      .getAllByRole("button")
      .filter((button) =>
        (button.getAttribute("data-testid") ?? "").startsWith("conversation-menu-"),
      )
      .map((button) => button.textContent ?? "");
  }
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: "mouse" });
  const menu = await screen.findByRole("menu");
  return within(menu)
    .getAllByRole("menuitem")
    .map((item) => item.textContent ?? "");
}
async function choose(name: string) {
  await menuItems();
  const item = phone.value
    ? within(screen.getByRole("dialog", { name: "Conversation options" })).getByRole("button", {
        name,
      })
    : screen.getByRole("menuitem", { name });
  fireEvent.click(item);
}
const ARCHIVED: ConversationRow | null = HEAD === null ? null : { ...HEAD, archived: true };

describe("the conversation's menu, the warning and the saved replies (LX1 part 3)", () => {
  it("MMNU-1 the head ends with Conversation options; on an open conversation it offers Archive, Report, Block and End conversation, in that order; on an archived one, Move to inbox uf:S24.15", async () => {
    const first = draw();
    const head = within(screen.getByTestId("conversation-head"));
    expect(await head.findByRole("button", { name: "Conversation options" })).toBeInTheDocument();
    expect(await menuItems()).toEqual(["Archive", "Report", "Block", "End conversation"]);
    first.unmount();
    draw(ARCHIVED);
    expect(await menuItems()).toEqual(["Move to inbox", "Report", "Block", "End conversation"]);
  });

  it("MMNU-2 a closed conversation keeps Archive, Report and Block; one I blocked keeps Archive and Report; with no delivered message of the other person there is no Report; with no loaded row there is no Archive uf:S24.15", async () => {
    service.readMessages.mockResolvedValue(read(conversationMessages, { open: false }));
    const closed = draw();
    expect(await menuItems()).toEqual(["Archive", "Report", "Block"]);
    closed.unmount();
    service.readMessages.mockResolvedValue(
      read(conversationMessages, { open: false, blockedByMe: true }),
    );
    const blocked = draw();
    expect(await menuItems()).toEqual(["Archive", "Report"]);
    blocked.unmount();
    service.readMessages.mockResolvedValue(
      read(conversationMessages.filter((message) => message.mine || message.body === null)),
    );
    const mineOnly = draw();
    expect(await menuItems()).toEqual(["Archive", "Block", "End conversation"]);
    mineOnly.unmount();
    service.readMessages.mockResolvedValue(read(conversationMessages));
    draw(null);
    expect(await menuItems()).toEqual(["Report", "Block", "End conversation"]);
  });

  it("MMNU-3 on a phone the menu opens as a sheet with the same items; from 768 px it is a menu uf:S24.15", async () => {
    phone.value = true;
    const small = draw();
    expect(await menuItems()).toEqual(["Archive", "Report", "Block", "End conversation"]);
    expect(screen.getByTestId("conversation-menu-sheet")).toHaveAttribute("data-phone", "sheet");
    expect(screen.getByTestId("conversation-menu-sheet")).toHaveTextContent(
      "Choose what to do with this conversation.",
    );
    expect(screen.queryByRole("menu")).toBeNull();
    small.unmount();
    phone.value = false;
    draw();
    expect(await menuItems()).toEqual(["Archive", "Report", "Block", "End conversation"]);
    expect(screen.getByRole("menu")).toHaveAttribute("data-testid", "conversation-menu");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("MMNU-4 Archive sets the conversation aside and Move to inbox brings it back; after either the inbox is told to read again uf:S24.15", async () => {
    const first = draw();
    await choose("Archive");
    await waitFor(() =>
      expect(service.archiveConversation).toHaveBeenCalledWith(CONVERSATION_A, true),
    );
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(screen.queryByTestId("conversation-archive-failed")).toBeNull();
    first.unmount();
    onChanged.mockReset();
    draw(ARCHIVED);
    await choose("Move to inbox");
    await waitFor(() =>
      expect(service.archiveConversation).toHaveBeenLastCalledWith(CONVERSATION_A, false),
    );
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
  });

  it("MMNU-5 each refusal of Archive draws its sentence and one next step: already there with Retry, which reads the inbox again; a conversation that is gone with All messages; a call that did not arrive with Retry, which sends it again uf:S24.15", async () => {
    service.archiveConversation
      .mockRejectedValueOnce(readFailed("nothingChanged", 400))
      .mockRejectedValueOnce(readFailed("conversationNotFound", 400))
      .mockRejectedValueOnce(readFailed(new TypeError("Failed to fetch")))
      .mockResolvedValueOnce(undefined);
    draw();
    await choose("Archive");
    const already = await screen.findByTestId("conversation-archive-failed");
    expect(already).toHaveTextContent(
      "This conversation is already there. Read your messages again.",
    );
    onChanged.mockReset();
    fireEvent.click(within(already).getByRole("button", { name: en["common.retry"] }));
    expect(onChanged).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("conversation-archive-failed")).toBeNull();

    await choose("Archive");
    const gone = await screen.findByTestId("conversation-archive-failed");
    expect(gone).toHaveTextContent(en["failure.gone"]);
    expect(within(gone).getByRole("link", { name: en["messages.back"] })).toHaveAttribute(
      "href",
      "/account/messages",
    );

    await choose("Archive");
    await waitFor(async () =>
      expect(await failureReasonOf(screen.getByTestId("conversation-archive-failed"))).toBe(
        "network",
      ),
    );
    const failed = screen.getByTestId("conversation-archive-failed");
    expect(failed).toHaveTextContent("The conversation could not be moved.");
    fireEvent.click(within(failed).getByRole("button", { name: en["common.retry"] }));
    await waitFor(() => expect(service.archiveConversation).toHaveBeenCalledTimes(4));
    await waitFor(() => expect(screen.queryByTestId("conversation-archive-failed")).toBeNull());
  });

  it("MMNU-6 Block from the menu asks first; after Yes the conversation reads again and the composer's place says You blocked this person uf:S24.17", async () => {
    draw();
    await choose("Block");
    const confirm = await screen.findByRole("dialog", { name: "Block Abebe Motors?" });
    expect(screen.getByTestId("message-composer")).toBeInTheDocument();
    service.readMessages.mockResolvedValue(
      read(conversationMessages, { open: false, blockedByMe: true }),
    );
    fireEvent.click(within(confirm).getByRole("button", { name: "Block" }));
    await waitFor(() => expect(service.blockConversation).toHaveBeenCalledWith(CONVERSATION_A));
    expect(await screen.findByTestId("conversation-blocked")).toHaveTextContent(
      "You blocked this person.",
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
  });

  it("MMNU-7 End conversation from the menu asks first; after Yes the conversation reads again and draws the closed line in the composer's place uf:S24.17", async () => {
    draw();
    await choose("End conversation");
    const confirm = await screen.findByRole("dialog", { name: "End this conversation?" });
    service.readMessages.mockResolvedValue(read(conversationMessages, { open: false }));
    fireEvent.click(within(confirm).getByRole("button", { name: "End conversation" }));
    await waitFor(() => expect(service.endConversation).toHaveBeenCalledWith(CONVERSATION_A));
    expect(await screen.findByTestId("conversation-closed")).toHaveTextContent(
      en["messages.closed"],
    );
    expect(screen.queryByTestId("message-composer")).toBeNull();
  });

  it("MMNU-8 Report from the menu opens Report a message with the conversation's messages; a sent report tells the conversation and the inbox to read again uf:S24.16", async () => {
    draw();
    await choose("Report");
    const dialog = await screen.findByRole("dialog", { name: "Report a message" });
    expect(within(dialog).getByRole("radio", { name: /Is it still available\?/ })).toBeChecked();
    fireEvent.click(within(dialog).getByRole("radio", { name: "Spam" }));
    const reads = service.readMessages.mock.calls.length;
    fireEvent.click(within(dialog).getByRole("button", { name: "Send report" }));
    await waitFor(() =>
      expect(service.reportMessage).toHaveBeenCalledWith(CONVERSATION_A, 1, "spam"),
    );
    await waitFor(() => expect(service.blockConversation).toHaveBeenCalledWith(CONVERSATION_A));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    await waitFor(() => expect(service.readMessages.mock.calls.length).toBeGreaterThan(reads));
  });

  it("MMNU-11 the note at the top of a conversation carries Report beside its words: it opens the same dialog as the menu's uf:S24.10 uf:S24.16", async () => {
    draw();
    const notice = await screen.findByTestId("first-message-notice");
    expect(notice).toHaveTextContent(en["messages.notice.wrong"]);
    fireEvent.click(within(notice).getByRole("button", { name: en["messages.menu.report"] }));
    expect(
      await screen.findByRole("dialog", { name: en["messages.report.title"] }),
    ).toBeInTheDocument();
    expect(service.reportMessage).not.toHaveBeenCalled();
  });

  it("MMNU-9 the other person's message the door marks as risky carries the warning joined to it; one not marked carries none, and my own never does uf:S24.18", async () => {
    service.readMessages.mockResolvedValue(
      read([
        ...warnedMessages,
        // The door never marks the caller's own message; were one marked, it still draws none.
        {
          seq: 4,
          mine: true,
          body: "I will not pay first.",
          state: "delivered",
          at: "2026-12-19T10:07:00+00:00",
          warn: true,
        },
      ]),
    );
    draw();
    const messages = await screen.findAllByTestId("message");
    expect(messages).toHaveLength(4);
    const warned = messages[2] as HTMLElement;
    expect(warned).toHaveTextContent("Send the deposit first and I will hold it for you.");
    expect(within(warned).getByRole("note")).toHaveTextContent(
      "Be careful: never send money before you see the item.",
    );
    expect(within(messages[0] as HTMLElement).queryByRole("note")).toBeNull();
    expect(within(messages[1] as HTMLElement).queryByRole("note")).toBeNull();
    expect(within(messages[3] as HTMLElement).queryByRole("note")).toBeNull();
    expect(screen.getAllByTestId("message-warning")).toHaveLength(1);
  });

  it("MMNU-10 in Seller Centre the composer offers Saved replies: a tap on one puts its text into the box, still editable, and sends nothing; Account's conversation offers none uf:S25.4", async () => {
    const seller = draw(HEAD, "/my-listings/messages");
    await screen.findByTestId("conversation-messages");
    const composer = within(screen.getByTestId("message-composer"));
    fireEvent.click(composer.getByRole("button", { name: "Saved replies" }));
    const picker = await screen.findByRole("dialog", { name: "Saved replies" });
    fireEvent.click(
      await within(picker).findByRole("button", { name: /Yes, it is still available\./ }),
    );
    await waitFor(() => expect(box()).toHaveValue("Yes, it is still available."));
    expect(service.sendMessage).not.toHaveBeenCalled();
    fireEvent.change(box(), { target: { value: "Yes, it is still available. Come at 5." } });
    expect(box()).toHaveValue("Yes, it is still available. Come at 5.");
    expect(service.sendMessage).not.toHaveBeenCalled();
    seller.unmount();
    draw();
    await screen.findByTestId("conversation-messages");
    expect(screen.getByTestId("message-composer")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Saved replies" })).toBeNull();
    expect(screen.queryByTestId("saved-replies-open")).toBeNull();
  });

  it("MCNV-20 the head is the door's own once a read gave it: a conversation opened by its link, with no loaded row, has its title as the link to its ad and the other person's name; a closed one has View ad (LX1 part 2) uf:S24.20", async () => {
    service.readMessages.mockResolvedValue(
      read(conversationMessages, {
        open: false,
        closed: "conversationEnded",
        head: { listing: "ef56gh78", title: "Two-bedroom flat", otherName: "Sara" },
      }),
    );
    draw(null);
    // Until the read answers there is no row to draw a head from.
    expect(within(screen.getByTestId("conversation-head")).getByRole("heading")).toHaveTextContent(
      en["messages.head.fallback"],
    );
    await screen.findByTestId("conversation-messages");
    const head = within(screen.getByTestId("conversation-head"));
    expect(head.getByRole("link", { name: "Two-bedroom flat" })).toHaveAttribute(
      "href",
      "/l/two-bedroom-flat-ef56gh78",
    );
    expect(head.getByTestId("conversation-head-name")).toHaveTextContent("Sara");
    const closed = await screen.findByTestId("conversation-closed");
    expect(within(closed).getByRole("link", { name: en["messages.head.viewAd"] })).toHaveAttribute(
      "href",
      "/l/two-bedroom-flat-ef56gh78",
    );
    // No row holds it, so the menu offers no Archive: the row alone says which.
    expect(screen.queryByTestId("conversation-menu-archive")).toBeNull();
  });

  it.each([
    ["conversationEnded", "This conversation has ended.", true],
    ["blocked", "You can't write in this conversation.", true],
    ["frozen", "Your account is on hold, so you can't send messages.", true],
    ["messagingLimited", "You can't send messages for now.", true],
    ["noPublicName", "Set a public name before you write.", true],
    ["messagingClosed", en["messages.refused.messagingClosed"], true],
    ["paused", "Messaging is paused for now. Try again a little later.", true],
    ["accountDeactivated", "Your account is deactivated. Contact us.", true],
    ["listingNotAvailable", "This ad is no longer available.", false],
    ["acceptanceRequired", "You can't send messages here right now.", true],
    ["somethingNew", "You can't send messages here right now.", true],
  ] as const)(
    "MCNV-21 a conversation closed as %s says so in the composer's place, in the words a refused send draws, and never who blocked whom; View ad unless the ad is gone (LX1 part 2) uf:S24.14",
    async (code, words, viewAd) => {
      service.readMessages.mockResolvedValue(
        read(conversationMessages, { open: false, closed: code }),
      );
      draw();
      const closed = await screen.findByTestId("conversation-closed");
      expect(closed.textContent?.startsWith(words)).toBe(true);
      expect(within(closed).queryAllByRole("link")).toHaveLength(viewAd ? 1 : 0);
      expect(screen.queryByTestId("message-composer")).toBeNull();
      expect(closed).not.toHaveTextContent("Abebe Motors");
    },
  );

  it("MCNV-22 a send refused for an owed acceptance goes to the acceptance screen and draws no failure; the words stay in the box (LX1 part 2) uf:S24.12", async () => {
    service.sendMessage.mockRejectedValue(
      readFailed("acceptanceRequired", 422, undefined, "route"),
    );
    draw();
    await type("Still there?");
    await waitFor(() => expect(service.sendMessage).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByTestId("message-send")).toBeEnabled());
    expect(screen.queryByTestId("message-send-failed")).toBeNull();
    expect(box()).toHaveValue("Still there?");
    expect(navigate).toHaveBeenCalledWith(
      expect.objectContaining({ to: "/legal/accept", replace: true }),
    );
  });
});

for (const count of [1, 2])
  it(`SHP-V1 ${count} people: privacy sentence under the shop composer; no buyer member names uf:S25.15`, async () => {
    shopReads.members.mockResolvedValue(
      Array.from({ length: count }, (_, index) => ({
        member: String(index),
        name: "Hanna",
        role: "agent",
        me: index === 0,
        since: "2026-12-25",
      })),
    );
    const shop = {
      id: "s",
      name: "Mekdes",
      role: "owner",
      state: "open",
      rights: ["messages"],
      unread: 0,
    };
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ConversationView
          conversation={CONVERSATION_A}
          head={HEAD}
          listPath="/my-listings/messages"
          role="seller"
          onChanged={onChanged}
          shop={shop}
        />
      </QueryClientProvider>,
    );
    await screen.findByRole("textbox");
    await waitFor(() => expect(shopReads.members).toHaveBeenCalledWith("s"));
    if (count === 2)
      expect(await screen.findByTestId("shop-message-privacy")).toHaveTextContent(
        en["shop.messages.privacy"],
      );
    else expect(screen.queryByTestId("shop-message-privacy")).toBeNull();
  });
