import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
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

import { CONVERSATION_A, conversationMessages, REPLY_A } from "./message-fixture";
import { MessageSheetTalk } from "./message-sheet-talk";
import type { ConversationMessage, ConversationRead } from "./messages-service";
import { ConversationView } from "./conversation-view";

/**
 * INC-1824, INC-1825 — a talk in the sheet of its ad, and a talk opened at its end. The doors'
 * service, the router and the browser's own observer of what is in view are the seams.
 */
const read = (
  messages: readonly ConversationMessage[],
  more: Partial<ConversationRead> = {},
): ConversationRead => ({ messages, open: true, blockedByMe: false, seenSeq: 2, ...more });
const later: ConversationMessage = {
  seq: 7,
  mine: false,
  body: "I am here until six.",
  state: "delivered",
  at: "2026-12-20T09:00:00+00:00",
};
const onClose = vi.fn();
const into = vi.fn();
/** What the browser tells the watcher of the talk's end: in view or not. Told with no watcher, it is a red. */
const unwatched = (): void => {
  throw new Error("nothing watches the end of the talk yet");
};
let tell: (inView: boolean) => void = unwatched;

const inside = (children: ReactNode) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{children}</QueryClientProvider>);
};
/** Drawn, and its two effects run: the watcher of the end stands, and the one first move was made. */
const settled = async () => {
  await screen.findByTestId("conversation-messages");
  await waitFor(() => expect(into).toHaveBeenCalledTimes(1));
};
const page = () =>
  inside(
    <ConversationView
      conversation={CONVERSATION_A}
      head={null}
      listPath="/account/messages"
      role="buyer"
      onChanged={vi.fn()}
    />,
  );
const sheet = () => inside(<MessageSheetTalk conversation={CONVERSATION_A} onClose={onClose} />);

beforeEach(() => {
  phone.value = false;
  tell = unwatched;
  onClose.mockReset();
  into.mockReset();
  service.readMessages.mockReset().mockResolvedValue(
    read(conversationMessages, {
      head: { listing: "ab12cd34", title: "Toyota Vitz 2008", otherName: "Abebe Motors" },
    }),
  );
  service.markConversationSeen.mockReset().mockResolvedValue(undefined);
  service.sendMessage.mockReset().mockResolvedValue(undefined);
  service.newClientId.mockReset().mockReturnValue("client-1");
  service.readSellerTools.mockReset().mockResolvedValue({
    replies: [{ reply: REPLY_A, text: "Yes." }],
    away: { on: false, until: null, text: null, hide: false },
  });
  vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(function (
    this: Element,
    ...how
  ) {
    into(this.getAttribute("data-testid"), ...how);
  });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(told: (entries: { isIntersecting: boolean }[]) => void) {
        tell = (inView) => told([{ isIntersecting: inView }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("a talk in the sheet of its ad (INC-1824)", () => {
  it("TLK-1 the earlier messages and the box stand there, with the other person's name and the actions, and without the ad's own title and link uf:S2.30", async () => {
    sheet();
    expect(await screen.findByTestId("conversation-messages")).toHaveTextContent(
      "Is it still available?",
    );
    expect(screen.getByRole("textbox", { name: en["messages.composer.label"] })).toBeEnabled();
    const head = within(screen.getByTestId("conversation-head"));
    expect(head.getByTestId("conversation-head-name")).toHaveTextContent("Abebe Motors");
    expect(head.queryByRole("link")).toBeNull();
    expect(head.queryByText("Toyota Vitz 2008")).toBeNull();
    expect(head.getByRole("button", { name: "Conversation options" })).toBeInTheDocument();
  });

  it("TLK-2 a message goes into the same talk, by its conversation, never as a first message uf:S2.30", async () => {
    sheet();
    fireEvent.change(await screen.findByRole("textbox"), { target: { value: "Is Monday good?" } });
    fireEvent.click(screen.getByTestId("message-send"));
    await waitFor(() =>
      expect(service.sendMessage).toHaveBeenCalledWith(
        CONVERSATION_A,
        "client-1",
        "Is Monday good?",
      ),
    );
  });

  it("TLK-3 a talk that is closed says so with no link to the ad the person is on uf:S2.30", async () => {
    service.readMessages.mockResolvedValue(
      read(conversationMessages, {
        open: false,
        closed: "conversationEnded",
        head: { listing: "ab12cd34", title: "Toyota Vitz 2008", otherName: "Abebe Motors" },
      }),
    );
    sheet();
    expect(await screen.findByTestId("conversation-closed")).toBeInTheDocument();
    expect(screen.queryByTestId("conversation-closed-ad")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("a talk opens at its end (INC-1825)", () => {
  it("TLK-4 opened, its newest message and box are brought into view once, by the least move uf:S24.8", async () => {
    page();
    await settled();
    expect(into).toHaveBeenCalledWith("conversation-end", { block: "nearest" });
  });

  it.each([
    [true, "stands at the end", 2],
    [false, "has gone up to read", 1],
  ] as const)(
    "TLK-5 a message that arrives brings the end along only for a reader who stands there (in view: %s) uf:S24.8",
    async (inView, _who, moves) => {
      page();
      await settled();
      act(() => tell(inView));
      service.readMessages.mockResolvedValue(read([later]));
      // Coming back to the window asks again at once.
      act(() => void document.dispatchEvent(new Event("visibilitychange")));
      expect(await screen.findByText("I am here until six.")).toBeInTheDocument();
      // What the new message sets off has run before the moves are counted.
      await act(async () => {});
      expect(into).toHaveBeenCalledTimes(moves);
    },
  );

  it("TLK-6 what the person sends brings them to the end, wherever they stood uf:S24.8", async () => {
    page();
    await settled();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "On Monday." } });
    act(() => tell(false));
    fireEvent.click(screen.getByTestId("message-send"));
    await waitFor(() => expect(into).toHaveBeenCalledTimes(2));
  });
});
