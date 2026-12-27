import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";
const service = vi.hoisted(() => ({
  readMyShops: vi.fn(),
  readShopMembers: vi.fn(),
  readShopConversations: vi.fn(),
  readConversations: vi.fn(),
  assignConversation: vi.fn(),
}));
const route = vi.hoisted(() => ({
  search: {} as { c?: string; shop?: string; who?: "nobody" | "mine" },
  navigate: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));
vi.mock("@/features/shops/shops-service", async (original) => ({
  ...(await original<typeof import("@/features/shops/shops-service")>()),
  readMyShops: service.readMyShops,
  readShopMembers: service.readShopMembers,
}));
vi.mock("./messages-service", async (original) => ({
  ...(await original<typeof import("./messages-service")>()),
  readShopConversations: service.readShopConversations,
  readConversations: service.readConversations,
  assignConversation: service.assignConversation,
}));
vi.mock("./conversation-view", () => ({
  ConversationView: ({
    shop,
    onShopMissing,
  }: {
    shop?: { id: string };
    onShopMissing?: () => void;
  }) => (
    <button data-testid="conversation-stub" data-shop={shop?.id} onClick={onShopMissing}>
      Check membership
    </button>
  ),
}));
vi.mock("@/components/layout/page-shell", () => ({
  PageShell: ({ children, ...rest }: { children: ReactNode }) => <main {...rest}>{children}</main>,
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useSearch: () => route.search,
  useNavigate: () => route.navigate,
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
    <a href={to + (search ? `?${new URLSearchParams(search)}` : "")} {...rest}>
      {children}
    </a>
  ),
}));
import { SellerMessagesPage } from "./seller-messages-page";
import { ConversationAssign } from "./conversation-assign";
import { MessageBubble } from "./message-bubble";
import { reportable } from "./reportable";
const shop = {
  id: "s",
  name: "Mekdes",
  role: "owner",
  state: "open",
  rights: ["messages"],
  unread: 0,
};
const row = {
  conversation: "c",
  listing: "ab12cd34",
  title: "An ad",
  otherName: null,
  lastMessageAt: null,
  unread: 0,
  archived: false,
};
function draw(node: ReactNode = <SellerMessagesPage />) {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {node}
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  for (const call of Object.values(service)) call.mockReset();
  route.search = {};
  route.navigate.mockReset();
  service.readMyShops.mockResolvedValue({ rows: [], can_open: false });
  service.readShopConversations.mockResolvedValue({ items: [], next: null });
  service.readConversations.mockResolvedValue({ items: [], next: null });
  service.readShopMembers.mockResolvedValue([
    { member: "a", name: "Mekdes", role: "owner", me: true, since: "2026-12-25" },
    { member: "b", name: "Hanna", role: "agent", me: false, since: "2026-12-25" },
  ]);
});
for (const width of [360, 768, 1280])
  it(`SHP-I1 ${width}: no shop, one shop, two choices and address uf:S25.9`, async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    const a = draw();
    await screen.findByTestId("conversation-list-empty");
    expect(screen.queryByTestId("messages-whose")).toBeNull();
    expect(service.readMyShops).toHaveBeenCalledTimes(1);
    a.unmount();
    service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
    const b = draw();
    await screen.findByTestId("shop-message-filters");
    expect(screen.queryByTestId("messages-whose")).toBeNull();
    expect(screen.queryByTestId("messages-archived")).toBeNull();
    b.unmount();
    service.readMyShops.mockResolvedValue({
      rows: [shop, { ...shop, id: "s2", name: "Hanna" }],
      can_open: false,
    });
    draw();
    const select = await screen.findByRole("combobox", { name: "Whose messages" });
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Mekdes", "Hanna"]);
    fireEvent.change(select, { target: { value: "s2" } });
    expect(route.navigate).toHaveBeenCalledWith({ to: ".", search: { shop: "s2" } });
  });
it("SHP-I2 a non-owner's own ads and shop choice survive as address states uf:S25.9", async () => {
  service.readMyShops.mockResolvedValue({ rows: [{ ...shop, role: "agent" }], can_open: false });
  draw();
  const select = await screen.findByRole("combobox", { name: "Whose messages" });
  expect(within(select).getByRole("option", { name: "My own ads" })).toBeVisible();
  expect(screen.getByTestId("messages-archived")).toBeVisible();
  fireEvent.change(select, { target: { value: "s" } });
  expect(route.navigate).toHaveBeenCalledWith({ to: ".", search: { shop: "s" } });
});
for (const who of [undefined, "nobody", "mine"] as const)
  it(`SHP-I3 ${who ?? "all"} filter, empty and rows uf:S25.10 uf:S25.11 uf:S25.16`, async () => {
    service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
    route.search = who === undefined ? {} : { who };
    service.readShopConversations.mockResolvedValue({
      items: [
        { ...row, assignee: null },
        { ...row, conversation: "d", assignee: "Hanna", archived: true },
        { ...row, conversation: "e", assignee: "Mekdes", assignedToMe: true },
      ],
      next: null,
    });
    draw();
    await screen.findByTestId("conversation-list");
    expect(service.readShopConversations).toHaveBeenCalledWith("s", who, null);
    expect(screen.getAllByTestId("conversation-row-assignee").map((el) => el.textContent)).toEqual([
      "Nobody has it",
      "With Hanna",
      "You",
    ]);
    expect(screen.getByTestId("conversation-row-archived")).toHaveTextContent("Archived");
    fireEvent.click(screen.getByRole("button", { name: "Nobody has it" }));
    expect(route.navigate).toHaveBeenCalledWith({ to: ".", search: { who: "nobody" } });
  });
it("SHP-I4 a failed inbox has Retry, Show more keeps rows and exposes failure uf:S25.10", async () => {
  service.readMyShops.mockResolvedValue({ rows: [shop], can_open: false });
  service.readShopConversations
    .mockRejectedValueOnce(readFailed({ message: "Failed to fetch" }))
    .mockResolvedValueOnce({ items: [{ ...row, assignee: null }], next: "next" })
    .mockRejectedValueOnce(readFailed({ message: "Failed to fetch" }))
    .mockResolvedValueOnce({
      items: [{ ...row, conversation: "d", assignee: "Hanna" }],
      next: null,
    });
  draw();
  await screen.findByTestId("conversation-list-failed");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  await screen.findByTestId("conversation-list-more");
  fireEvent.click(screen.getByTestId("conversation-list-more"));
  await screen.findByTestId("conversation-list-more-failed");
  expect(screen.getAllByTestId("conversation-row")).toHaveLength(1);
  fireEvent.click(
    within(screen.getByTestId("conversation-list-more-failed")).getByRole("button", {
      name: "Retry",
    }),
  );
  await waitFor(() => expect(screen.getAllByTestId("conversation-row")).toHaveLength(2));
});
it("SHP-I5 same-side messages name another hand or automatic answer; neither is reportable uf:S25.12", () => {
  const first = {
    seq: 1,
    mine: false,
    ours: true as const,
    member: "Hanna",
    body: "Hello",
    state: "delivered" as const,
    at: "2026-12-25T12:00:00Z",
  };
  draw(
    <ol>
      <MessageBubble message={first} seenSeq={null} />
      <MessageBubble message={{ ...first, seq: 2, member: null }} seenSeq={null} />
    </ol>,
  );
  expect(screen.getAllByTestId("message-member").map((el) => el.textContent)).toEqual([
    "Hanna",
    "Automatic answer",
  ]);
  for (const message of screen.getAllByTestId("message"))
    expect(message).toHaveAttribute("data-mine", "true");
  expect(reportable([first])).toEqual([]);
});
it("SHP-I6 Take it, give to another, nobody, refused hand-over and returned name uf:S25.13", async () => {
  service.assignConversation
    .mockResolvedValueOnce("Mekdes")
    .mockResolvedValueOnce("Hanna")
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(readFailed({ message: "memberNotFound" }));
  const changed = vi.fn();
  draw(<ConversationAssign shop="s" conversation="c" assignee={null} onChanged={changed} />);
  const open = async () => {
    const trigger = await screen.findByTestId("conversation-assign-open");
    await waitFor(() => expect(trigger).not.toBeDisabled());
    fireEvent.keyDown(trigger, { key: "Enter", code: "Enter" });
  };
  await open();
  fireEvent.click(await screen.findByRole("menuitem", { name: "Take it" }));
  await waitFor(() =>
    expect(screen.getByTestId("conversation-assign-open")).toHaveTextContent("With you"),
  );
  await open();
  fireEvent.click(await screen.findByRole("menuitem", { name: "Hanna" }));
  await waitFor(() =>
    expect(screen.getByTestId("conversation-assign-open")).toHaveTextContent("With Hanna"),
  );
  await open();
  fireEvent.click(await screen.findByRole("menuitem", { name: "Nobody" }));
  await waitFor(() =>
    expect(screen.getByTestId("conversation-assign-open")).toHaveTextContent("Give to…"),
  );
  expect(changed).toHaveBeenCalledTimes(3);
  expect(service.assignConversation).toHaveBeenCalledWith("c", null);
  await open();
  fireEvent.click(await screen.findByRole("menuitem", { name: "Hanna" }));
  expect(await screen.findByTestId("conversation-assign-failed")).toHaveTextContent(
    en["shop.refused.memberNotFound"],
  );
  expect(changed).toHaveBeenCalledTimes(3);
});
it("SHP-I7 removal while reading says so and resets to the first available choice uf:S25.14", async () => {
  route.search = { shop: "s", c: "c" };
  service.readMyShops
    .mockResolvedValueOnce({ rows: [shop], can_open: false })
    .mockResolvedValueOnce({ rows: [], can_open: false });
  draw();
  fireEvent.click(await screen.findByTestId("conversation-stub"));
  expect(await screen.findByTestId("shop-membership-lost")).toHaveTextContent(
    "You are no longer in this shop.",
  );
  expect(route.navigate).toHaveBeenCalledWith({ to: ".", search: {}, replace: true });
});
