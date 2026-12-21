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
}));
const phone = vi.hoisted(() => ({ value: false }));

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
vi.mock("@/hooks/use-mobile", () => ({ useIsMobile: () => phone.value }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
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
import { CONVERSATION_A, conversationMessages, conversationRows } from "./message-fixture";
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
  return render(
    <ConversationView
      conversation={CONVERSATION_A}
      head={head}
      listPath={listPath}
      onChanged={onChanged}
    />,
  );
}
const box = () => screen.getByRole("textbox", { name: en["messages.composer.label"] });
async function type(words: string) {
  fireEvent.change(await screen.findByRole("textbox"), { target: { value: words } });
  fireEvent.click(screen.getByTestId("message-send"));
}

beforeEach(() => {
  phone.value = false;
  onChanged.mockReset();
  service.readMessages.mockReset().mockResolvedValue(read(conversationMessages));
  service.markConversationSeen.mockReset().mockResolvedValue(undefined);
  service.sendMessage.mockReset();
  let made = 0;
  service.newClientId.mockReset().mockImplementation(() => `client-${++made}`);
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
    ["frozen", 422, "messages.refused.frozen", "nav.notifications", "/account/notifications"],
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
      "nav.notifications",
      "/account/notifications",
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
