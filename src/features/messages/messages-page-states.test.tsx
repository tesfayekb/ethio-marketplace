import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

const service = vi.hoisted(() => ({ readConversations: vi.fn() }));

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
  readConversations: service.readConversations,
}));
// The conversation has its own tests (conversation-view-states.test.tsx); here, only its place.
vi.mock("./conversation-view", () => ({
  ConversationView: ({
    conversation,
    head,
    listPath,
  }: {
    conversation: string;
    head: { title: string } | null;
    listPath: string;
  }) => (
    <div
      data-testid="conversation-stub"
      data-conversation={conversation}
      data-head={head === null ? "none" : head.title}
      data-list={listPath}
    />
  ),
}));
vi.mock("@/components/layout/page-shell", () => ({
  PageShell: ({ children, ...rest }: { children: ReactNode }) => <main {...rest}>{children}</main>,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    search,
    children,
    ...rest
  }: {
    to: string;
    search?: { c?: string };
    children: ReactNode;
  }) => (
    <a href={search?.c === undefined ? to : `${to}?c=${search.c}`} {...rest}>
      {children}
    </a>
  ),
}));

import { UNSEEN_NOTICES_KEY } from "@/features/notices/notice-keys";

import { CONVERSATION_A, CONVERSATION_B, conversationRows } from "./message-fixture";
import { MESSAGES_KEY } from "./message-keys";
import { MessagesPage } from "./messages-page";
import type { ConversationRole } from "./messages-service";

const page = { items: conversationRows, next: null };
const guide = <div data-testid="guide-stub" />;

function draw(role: ConversationRole, conversation: string | null = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MessagesPage role={role} conversation={conversation} guide={guide} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  service.readConversations.mockReset().mockResolvedValue(page);
});

describe("a panel's Messages page (LX1 part 1, INC-1689)", () => {
  it("MINB-1 Account draws loading, then the buyer's rows newest first; a failed read draws the failure notice and Retry reads again uf:S24.2", async () => {
    service.readConversations
      .mockRejectedValueOnce(readFailed("route 503", 503))
      .mockResolvedValue(page);
    draw("buyer");
    expect(screen.getByTestId("account-messages-page")).toHaveTextContent(en["nav.messages"]);
    expect(screen.getByTestId("guide-stub")).toBeInTheDocument();
    expect(screen.getByTestId("conversation-list-loading")).toBeInTheDocument();
    const failed = await screen.findByTestId("conversation-list-failed");
    await waitFor(() => expect(failed).toHaveAttribute("data-failure-class", "server 503"));
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await screen.findByTestId("conversation-list")).toBeInTheDocument();
    expect(service.readConversations).toHaveBeenLastCalledWith("buyer", false, null);
    expect(
      screen.getAllByTestId("conversation-row-title").map((title) => title.textContent),
    ).toEqual(conversationRows.map((row) => row.title));
  });

  it("MINB-2 Account's empty inbox says so and offers the one step All listings, to the feed uf:S24.3", async () => {
    service.readConversations.mockResolvedValue({ items: [], next: null });
    draw("buyer");
    const empty = await screen.findByTestId("conversation-list-empty");
    expect(empty).toHaveTextContent(en["messages.empty.account"]);
    const links = within(empty).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent(en["nav.allListings"]);
    expect(links[0]).toHaveAttribute("href", "/");
  });

  it("MINB-3 a row draws the ad's title, the other person's public name, when the last message came and its unread count above 0, and opens its conversation uf:S24.4", async () => {
    draw("buyer");
    const rows = await screen.findAllByTestId("conversation-row");
    const [first, second] = rows;
    const one = within(first as HTMLElement);
    expect(one.getByTestId("conversation-row-title")).toHaveTextContent("Toyota Vitz 2008");
    expect(one.getByTestId("conversation-row-name")).toHaveTextContent("Abebe Motors");
    expect(one.getByTestId("conversation-row-when")).toHaveAttribute(
      "datetime",
      "2026-12-20T09:30:00+00:00",
    );
    expect(one.getByTestId("conversation-row-when").textContent).not.toBe("");
    expect(one.getByTestId("conversation-row-unread")).toHaveTextContent(
      en["messages.row.unread.other"].replace("{count}", "2"),
    );
    expect(first).toHaveAttribute("data-unread", "true");
    expect(one.getByRole("link")).toHaveAttribute("href", `/account/messages?c=${CONVERSATION_A}`);
    expect(within(second as HTMLElement).queryByTestId("conversation-row-unread")).toBeNull();
    expect(second).toHaveAttribute("data-unread", "false");
  });

  it("MINB-4 Archived reads the archived list, is a pressed button while on, and has its own empty line with no step uf:S24.5", async () => {
    service.readConversations.mockImplementation((_role: string, archived: boolean) =>
      Promise.resolve(archived ? { items: [], next: null } : page),
    );
    draw("buyer");
    await screen.findByTestId("conversation-list");
    const filter = screen.getByRole("button", { name: en["messages.filter.archived"] });
    expect(filter).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(filter);
    expect(filter).toHaveAttribute("aria-pressed", "true");
    const empty = await screen.findByTestId("conversation-list-empty");
    expect(empty).toHaveTextContent(en["messages.empty.archived"]);
    expect(within(empty).queryByRole("link")).toBeNull();
    expect(service.readConversations).toHaveBeenLastCalledWith("buyer", true, null);
    fireEvent.click(filter);
    expect(await screen.findByTestId("conversation-list")).toBeInTheDocument();
  });

  it("MINB-5 Show more asks for the page after the last row's time and id, adds its rows, and hides when the door names none uf:S24.6", async () => {
    const next = `2026-12-19T18:05:00+00:00|${CONVERSATION_B}`;
    const older = {
      conversation: "33333333-3333-4333-8333-333333333333",
      listing: "zz99yy88",
      title: "Samsung phone",
      otherName: null,
      lastMessageAt: "2026-12-01T08:00:00+00:00",
      unread: 0,
      archived: false,
    };
    service.readConversations.mockImplementation(
      (_role: string, _archived: boolean, before: string | null) =>
        Promise.resolve(
          before === null ? { items: conversationRows, next } : { items: [older], next: null },
        ),
    );
    draw("buyer");
    fireEvent.click(await screen.findByRole("button", { name: en["messages.more"] }));
    await waitFor(() => expect(screen.getAllByTestId("conversation-row")).toHaveLength(3));
    expect(service.readConversations).toHaveBeenLastCalledWith("buyer", false, next);
    expect(screen.queryByRole("button", { name: en["messages.more"] })).toBeNull();
    // A row with no public name draws none, never an empty line.
    const last = screen.getAllByTestId("conversation-row")[2] as HTMLElement;
    expect(within(last).queryByTestId("conversation-row-name")).toBeNull();
  });

  it("MINB-6 without a conversation the list shows and the conversation's place asks to choose one; with one, it takes the list's place on a phone, with All messages, and sits beside it from 768 px uf:S24.7", async () => {
    const first = draw("buyer");
    await screen.findByTestId("conversation-list");
    expect(screen.getByTestId("messages-inbox")).not.toHaveClass("hidden");
    const place = screen.getByTestId("messages-conversation");
    expect(place).toHaveClass("hidden", "md:block");
    expect(within(place).getByTestId("messages-pick")).toHaveTextContent(en["messages.pick"]);
    expect(screen.queryByTestId("conversation-stub")).toBeNull();
    first.unmount();

    draw("buyer", CONVERSATION_B);
    await screen.findByTestId("conversation-list");
    expect(screen.getByTestId("messages-inbox")).toHaveClass("hidden", "md:block");
    const open = screen.getByTestId("messages-conversation");
    expect(open).not.toHaveClass("hidden");
    const back = within(open).getByRole("link", { name: en["messages.back"] });
    expect(back).toHaveAttribute("href", "/account/messages");
    expect(back).toHaveClass("md:hidden");
    const stub = screen.getByTestId("conversation-stub");
    expect(stub).toHaveAttribute("data-conversation", CONVERSATION_B);
    // The head is the loaded row of the same id; its row is the list's one current row.
    await waitFor(() => expect(stub).toHaveAttribute("data-head", "Two-bedroom flat"));
    const current = screen
      .getAllByTestId("conversation-row-link")
      .filter((link) => link.getAttribute("aria-current") === "true");
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", `/account/messages?c=${CONVERSATION_B}`);
    expect(screen.queryByTestId("messages-pick")).toBeNull();
  });

  it("MINB-9 a conversation either person ended draws its row muted with Ended; another row carries no such word (LX1 part 2) uf:S24.19", async () => {
    const [first, second] = conversationRows;
    if (first === undefined || second === undefined) throw new Error("the fixture holds two rows");
    service.readConversations.mockResolvedValue({
      items: [{ ...first, ended: true as const }, second],
      next: null,
    });
    draw("buyer");
    const [ended, open] = (await screen.findAllByTestId("conversation-row")) as [
      HTMLElement,
      HTMLElement,
    ];
    expect(within(ended).getByTestId("conversation-row-ended").textContent).toBe("Ended");
    expect(ended).toHaveAttribute("data-ended", "true");
    expect(within(ended).getByRole("link").className).toContain("text-muted-foreground");
    // It still opens its conversation and still says its unread count.
    expect(within(ended).getByRole("link")).toHaveAttribute(
      "href",
      `/account/messages?c=${CONVERSATION_A}`,
    );
    expect(within(ended).getByTestId("conversation-row-unread")).toBeInTheDocument();
    expect(within(open).queryByTestId("conversation-row-ended")).toBeNull();
    expect(open).toHaveAttribute("data-ended", "false");
    expect(within(open).getByRole("link").className).not.toContain("text-muted-foreground");
  });

  it("MINB-10 the panels' counts are read again once for each answer of the inbox's read; a re-render asks nothing (LX1 part 2) uf:S6b.10", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const asked = vi.spyOn(client, "invalidateQueries");
    const counts = () =>
      asked.mock.calls.filter(([filter]) => filter?.queryKey === UNSEEN_NOTICES_KEY).length;
    const tree = () => (
      <QueryClientProvider client={client}>
        <MessagesPage role="buyer" conversation={null} guide={guide} />
      </QueryClientProvider>
    );
    const { rerender } = render(tree());
    expect(counts()).toBe(0);
    await screen.findByTestId("conversation-list");
    expect(counts()).toBe(1);
    rerender(tree());
    rerender(tree());
    expect(counts()).toBe(1);
    await client.refetchQueries({ queryKey: MESSAGES_KEY });
    await waitFor(() => expect(counts()).toBe(2));
  });

  it("MINB-7 a conversation no loaded row holds is opened with no head uf:S24.8", async () => {
    draw("buyer", "44444444-4444-4444-8444-444444444444");
    await screen.findByTestId("conversation-list");
    expect(screen.getByTestId("conversation-stub")).toHaveAttribute("data-head", "none");
  });

  it("MINB-8 Seller Centre draws the seller's rows on its own page, and its empty inbox offers the one step My listings uf:S25.2", async () => {
    const first = draw("seller", CONVERSATION_A);
    expect(screen.getByTestId("seller-messages-page")).toHaveTextContent(en["nav.messages"]);
    const rows = await screen.findAllByTestId("conversation-row-link");
    expect(service.readConversations).toHaveBeenLastCalledWith("seller", false, null);
    expect(rows[0]).toHaveAttribute("href", `/my-listings/messages?c=${CONVERSATION_A}`);
    expect(screen.getByTestId("conversation-stub")).toHaveAttribute(
      "data-list",
      "/my-listings/messages",
    );
    first.unmount();
    service.readConversations.mockResolvedValue({ items: [], next: null });
    draw("seller");
    const empty = await screen.findByTestId("conversation-list-empty");
    expect(empty).toHaveTextContent(en["messages.empty.selling"]);
    const links = within(empty).getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent(en["nav.myListings"]);
    expect(links[0]).toHaveAttribute("href", "/my-listings");
  });
});
