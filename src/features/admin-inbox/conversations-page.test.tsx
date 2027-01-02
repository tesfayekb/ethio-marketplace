import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import type { ConversationsSearch } from "@/lib/inbox-search";

import {
  HELD,
  IDS,
  conversationRow,
  opened,
  openedMessage,
  refused,
  present,
} from "./inbox-fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  error: null as unknown,
  /** The site's languages, as the provider hands them. */
  languages: [] as {
    code: string;
    name_en: string;
    name_native: string;
    rtl: boolean;
    sort: number;
  }[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(en, key), "en"),
    publicLanguages: state.languages,
  }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: state.error }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => () => undefined,
  useRouterState: ({ select }: { select: (s: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: Record<string, string>;
    search?: Record<string, unknown>;
    children: ReactNode;
  }) => (
    <a
      href={`${Object.entries(params ?? {}).reduce((path, [key, value]) => path.replace(`$${key}`, value), to)}${
        search === undefined ? "" : `?${new URLSearchParams(search as Record<string, string>)}`
      }`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { ConversationsPage } from "./conversations-page";

/** A message with markup in it, joined so no scan reads it as a page's own text: it is drawn as plain text. */
const MARKED_WORDS = ["<i>", "Scratch", "</i>", " first words"].join("");
import { OPENINGS_KEY } from "./inbox-service";

/** The doors' answers by name; a test replaces one. */
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

let client: QueryClient;
function Host({ first }: { first: ConversationsSearch }) {
  const [search, setSearch] = useState(first);
  return (
    <ConversationsPage
      search={search}
      onOpen={(id) =>
        setSearch((now) => {
          const { c: _closed, case: _from, ...rest } = now;
          return id === null ? rest : { ...rest, c: id };
        })
      }
      onEveryone={() => setSearch({})}
    />
  );
}
function draw(first: ConversationsSearch = {}) {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("inbox-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host first={first} />
      </QueryClientProvider>
    </Shell>,
  );
}
const rowText = async (id: string = IDS.conversation) =>
  (await screen.findAllByTestId(`inbox-conversation-row-${id}`))
    .map((row) => row.textContent)
    .join(" ");
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
const REASON = "Scratch reason to read it";
const openFromList = async () =>
  fireEvent.click(
    present((await screen.findAllByTestId(`inbox-conversation-open-${IDS.conversation}`))[0]),
  );
/** Answers the question and opens: the text is drawn. */
async function read(why = REASON) {
  type(await screen.findByRole("textbox", { name: /Why do you need to read this\?/ }), why);
  fireEvent.click(screen.getByRole("button", { name: "Open the messages" }));
}

beforeEach(() => {
  state.error = null;
  state.permissions = [
    HELD.conversationsView,
    HELD.conversationsRead,
    HELD.conversationsAct,
    HELD.auditView,
  ];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_conversations: () => ({ rows: [conversationRow()], more: false }),
    admin_conversation_open: () => opened([openedMessage(1), openedMessage(2)]),
    admin_conversation_openings: () => ({
      rows: [
        {
          id: IDS.other,
          conversation: IDS.conversation,
          staff: IDS.staff,
          staff_name: "Scratch staff",
          reason: "Scratch earlier reason",
          case: null,
          country: "ZZ",
          at: "2026-12-19T10:00:00+00:00",
        },
      ],
      more: false,
    }),
  };
  state.rpc.mockReset();
  state.rpc.mockImplementation(async (name: string, args: Record<string, unknown> = {}) => {
    const answer = doors[name];
    if (answer === undefined) return { data: { ok: true }, error: null };
    const data = answer(args);
    // An Error is the read's failure: a door's code is raised (P0D01), anything else never arrived.
    return data instanceof Error
      ? {
          data: null,
          error: /^\w+(:\w+)?$/.test(data.message)
            ? { message: data.message, code: "P0D01" }
            : { message: data.message },
        }
      : { data, error: null };
  });
  localStorage.clear();
  forgetTableViewsForTests();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
});

describe("Conversations: who writes to whom, read only with a reason (lovable-lx2 part 2a)", () => {
  it("ICV-1 the list holds the buyer, the seller, the ad with its link, the counts, the last time, Ended and Blocked, and no text; it asks the reading door nothing uf:A46.1", async () => {
    doors["admin_conversations"] = () => ({
      rows: [conversationRow({ ended: true, block: IDS.block })],
      more: false,
    });
    draw();
    const row = await rowText();
    expect(row).toContain("Scratch B.");
    expect(row).toContain("Scratch S.");
    expect(row).toContain("Scratch ad");
    expect(row).toContain("Ended");
    expect(row).toContain("Blocked");
    expect(screen.getAllByTestId(`inbox-conversation-ad-${IDS.conversation}`)[0]).toHaveAttribute(
      "href",
      "/l/abcdefghjk",
    );
    expect(callsOf("admin_conversations")).toEqual([{}]);
    expect(callsOf("admin_conversation_open")).toEqual([]);
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Who writes to whom. Reading one asks for a reason and is written down.",
    );
  });

  it("ICV-2 one person's conversations come by the address and Show everyone leaves them; the empty list and a failed read with Retry uf:A46.1", async () => {
    draw({ person: IDS.person });
    await rowText();
    expect(callsOf("admin_conversations")).toEqual([{ p_person: IDS.person }]);
    expect(screen.getByTestId("inbox-conversations-person")).toHaveTextContent(
      "One person's conversations.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Show everyone" }));
    await waitFor(() => expect(callsOf("admin_conversations")[1]).toEqual({}));
    expect(screen.queryByTestId("inbox-conversations-person")).toBeNull();
    cleanup();
    doors["admin_conversations"] = () => ({ rows: [], more: false });
    draw();
    expect(await screen.findByTestId("inbox-conversations-empty")).toHaveTextContent(
      "No conversation found.",
    );
    cleanup();
    doors["admin_conversations"] = () => new Error("Failed to fetch");
    draw();
    expect(await screen.findByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("ICV-3 opening one asks why first, with its line; a reason under 10 characters is refused before any call; then the door is asked through the second sign-in with the reason uf:A46.2", async () => {
    draw();
    await openFromList();
    const ask = await screen.findByTestId("inbox-conversation-ask");
    expect(ask).toHaveTextContent(en["admin.inbox.conversations.whyLine"]);
    expect(ask).toHaveTextContent("10 to 280 characters.");
    expect(screen.queryByTestId("inbox-conversation-text")).toBeNull();
    await read("too short");
    expect(screen.getByTestId("inbox-conversation-why-refusal")).toHaveTextContent(
      "Write a reason of 10 to 280 characters.",
    );
    expect(callsOf("admin_conversation_open")).toEqual([]);
    expect(state.guard).not.toHaveBeenCalled();
    await read();
    await screen.findByTestId("inbox-conversation-text");
    expect(state.guard).toHaveBeenCalledTimes(1);
    expect(callsOf("admin_conversation_open")).toEqual([
      { p_conversation: IDS.conversation, p_reason: REASON, p_after: 0 },
    ]);
  });

  it("ICV-4 a cancelled second sign-in reads nothing and says nothing; a refused opening says its words and keeps the reason; a report's case is named in the opening uf:A46.2 uf:A46.7", async () => {
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    draw({ c: IDS.conversation, case: IDS.case });
    await read();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Open the messages" })).toBeEnabled(),
    );
    expect(screen.queryByTestId("inbox-conversation-problem")).toBeNull();
    expect(screen.queryByTestId("inbox-conversation-text")).toBeNull();
    doors["admin_conversation_open"] = () => refused("conversationNotFound");
    fireEvent.click(screen.getByRole("button", { name: "Open the messages" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-conversation-problem")).toHaveTextContent(
        "This is no longer available.",
      ),
    );
    expect(screen.getByRole("textbox", { name: /Why do you need/ })).toHaveValue(REASON);
    expect(callsOf("admin_conversation_open")).toEqual([
      { p_conversation: IDS.conversation, p_reason: REASON, p_case: IDS.case, p_after: 0 },
    ]);
  });

  it("ICV-5 the text is read-only plain text: each message with its side and name, an automatic one says so, a hidden one says Hidden with the rule's word, a warning's mark; the next page is the same act with the same reason uf:A46.3", async () => {
    let page = 0;
    doors["admin_conversation_open"] = () =>
      page++ === 0
        ? opened(
            [
              openedMessage(1, { text: MARKED_WORDS }),
              openedMessage(2, { kind: "auto" }),
              openedMessage(3, { hidden: true, state: "hidden", code: "contact_details" }),
            ],
            true,
          )
        : opened([openedMessage(4, { warn: true })]);
    draw({ c: IDS.conversation });
    await read();
    const text = await screen.findByTestId("inbox-conversation-text");
    // INC-1823 — one party on each side, each side headed by its name; no report, so none is marked.
    expect(screen.getByTestId("inbox-talk-buyer")).toHaveTextContent("BuyerScratch B.");
    expect(screen.getByTestId("inbox-talk-seller")).toHaveTextContent("SellerScratch S.");
    expect(screen.getByTestId("inbox-message-1")).toHaveClass("items-start");
    expect(screen.getByTestId("inbox-message-2")).toHaveClass("items-end");
    expect(screen.getAllByTestId("inbox-talk-day")).toHaveLength(1);
    expect(screen.queryByText(en["admin.inbox.conversations.reported"])).toBeNull();
    const first = screen.getByTestId("inbox-message-1");
    expect(first).toHaveTextContent("Buyer · Scratch B.");
    expect(first).toHaveTextContent(MARKED_WORDS);
    expect(first.querySelector("i")).toBeNull();
    expect(screen.getByTestId("inbox-message-2")).toHaveTextContent("Seller · Scratch S.");
    expect(screen.getByTestId("inbox-message-2")).toHaveTextContent("Automatic message");
    expect(screen.getByTestId("inbox-message-3")).toHaveTextContent("Hidden");
    expect(screen.getByTestId("inbox-message-3")).toHaveTextContent("contact_details");
    // Read-only: no box to write in, no send.
    expect(within(text).queryByRole("textbox")).toBeNull();
    fireEvent.click(screen.getByTestId("inbox-conversation-more"));
    expect(await screen.findByTestId("inbox-message-4")).toHaveTextContent(
      "A warning was shown with it",
    );
    expect(screen.getByTestId("inbox-message-1")).toBeInTheDocument();
    expect(callsOf("admin_conversation_open")[1]).toEqual({
      p_conversation: IDS.conversation,
      p_reason: REASON,
      p_after: 3,
    });
    expect(state.guard).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("inbox-conversation-more")).toBeNull();
  });

  it("ICV-6 the text lives in the view alone: no query holds a word of it, and after leaving and coming back the question is asked again uf:A46.4", async () => {
    draw();
    await openFromList();
    await read();
    await screen.findByTestId("inbox-message-1");
    const cached = JSON.stringify(
      client
        .getQueryCache()
        .getAll()
        .map((query) => [query.queryKey, query.state.data]),
    );
    expect(cached).not.toContain("Scratch words");
    expect(cached).not.toContain(REASON);
    fireEvent.click(screen.getByTestId("inbox-conversation-back"));
    await rowText();
    expect(document.body.textContent).not.toContain("Scratch words 1");
    await openFromList();
    expect(await screen.findByTestId("inbox-conversation-ask")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Why do you need/ })).toHaveValue("");
    expect(screen.queryByTestId("inbox-message-1")).toBeNull();
    expect(callsOf("admin_conversation_open")).toHaveLength(1);
  });

  it("ICV-7 End this conversation and Lift block each ask a reason and say what happens; done, the act is no longer offered and the list is read again uf:A46.5", async () => {
    doors["admin_conversations"] = () => ({
      rows: [conversationRow({ block: IDS.block })],
      more: false,
    });
    draw();
    await openFromList();
    fireEvent.click(await screen.findByRole("button", { name: "End this conversation" }));
    let dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Neither of them can write in it any more.");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "End conversation" }));
    await waitFor(() =>
      expect(callsOf("admin_conversation_end")).toEqual([
        { p_conversation: IDS.conversation, p_reason: REASON },
      ]),
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.queryByRole("button", { name: "End this conversation" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Lift block" }));
    dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("They can write to each other again.");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "Lift block" }));
    await waitFor(() =>
      expect(callsOf("admin_conversation_unblock")).toEqual([
        { p_block: IDS.block, p_reason: REASON },
      ]),
    );
    await waitFor(() =>
      expect(screen.getByTestId("inbox-conversation-is-ended")).toHaveTextContent("Ended"),
    );
    // Back at the list, its rows are read again: they were marked stale by the two acts.
    fireEvent.click(screen.getByTestId("inbox-conversation-back"));
    await waitFor(() => expect(callsOf("admin_conversations").length).toBeGreaterThan(1));
  });

  it("ICV-8 one's own conversation is refused in words, in the confirm; nothingChanged says so and withdraws the act uf:A46.7", async () => {
    doors["admin_conversations"] = () => ({
      rows: [conversationRow({ block: IDS.block })],
      more: false,
    });
    doors["admin_conversation_unblock"] = () => refused("permissionDenied", "own");
    doors["admin_conversation_end"] = () => refused("nothingChanged");
    draw();
    await openFromList();
    fireEvent.click(await screen.findByRole("button", { name: "Lift block" }));
    let dialog = await screen.findByRole("alertdialog");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "Lift block" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-conversation-act-problem")).toHaveTextContent(
        "You can't decide about your own conversation.",
      ),
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "End this conversation" }));
    dialog = await screen.findByRole("alertdialog");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "End conversation" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-conversation-act-problem")).toHaveTextContent(
        "Someone did this already. What you see is up to date now.",
      ),
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.queryByRole("button", { name: "End this conversation" })).toBeNull();
  });

  it("ICV-9 Who opened it is asked for by a tap, for a reader of the audit log alone: the staff member, the reason, when; a failed read has Retry uf:A46.6", async () => {
    draw({ c: IDS.conversation });
    expect(callsOf("admin_conversation_openings")).toEqual([]);
    fireEvent.click(await screen.findByRole("button", { name: "Who opened it" }));
    const opening = await screen.findByTestId("inbox-opening");
    expect(opening).toHaveTextContent("Scratch staff");
    expect(opening).toHaveTextContent("Scratch earlier reason");
    expect(callsOf("admin_conversation_openings")).toEqual([{ p_conversation: IDS.conversation }]);
    expect(client.getQueryState([...OPENINGS_KEY, IDS.conversation])).toBeDefined();
    cleanup();
    doors["admin_conversation_openings"] = () => new Error("Failed to fetch");
    draw({ c: IDS.conversation });
    fireEvent.click(await screen.findByRole("button", { name: "Who opened it" }));
    expect(await screen.findByTestId("inbox-openings-failed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    cleanup();
    state.permissions = [HELD.conversationsView, HELD.conversationsRead];
    draw({ c: IDS.conversation });
    await screen.findByTestId("inbox-conversation-ask");
    expect(screen.queryByRole("button", { name: "Who opened it" })).toBeNull();
    expect(screen.queryByTestId("inbox-conversation-acts")).toBeNull();
  });

  it("ICV-10 a reader who may see the list and not read says so and asks no reason; no reader, no list and no read uf:A46.7", async () => {
    state.permissions = [HELD.conversationsView];
    draw({ c: IDS.conversation });
    expect(await screen.findByTestId("inbox-conversation-no-read")).toHaveTextContent(
      "You may see who writes to whom, but not read it.",
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    cleanup();
    state.permissions = [HELD.standingView];
    draw();
    expect(screen.queryByTestId("inbox-conversations-toolbar")).toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("ICV-11 Next reads the page before the last row of the list, still without any text uf:A46.1", async () => {
    doors["admin_conversations"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [conversationRow()], more: true }
        : { rows: [conversationRow({ id: IDS.other, title: "Scratch second ad" })], more: false };
    draw();
    await rowText();
    fireEvent.click(
      within(present(screen.getAllByTestId("data-table-keyset")[0])).getByRole("button", {
        name: "Next",
      }),
    );
    expect(await rowText(IDS.other)).toContain("Scratch second ad");
    expect(callsOf("admin_conversations")[1]).toMatchObject({ p_before_id: IDS.conversation });
    expect(callsOf("admin_conversation_open")).toEqual([]);
  });
});
