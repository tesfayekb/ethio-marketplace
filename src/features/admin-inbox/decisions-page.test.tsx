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

import type { DecisionsSearch } from "@/lib/inbox-search";

import { HELD, IDS, accountDecision, messageDecision, refused, present } from "./inbox-fixture";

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

import { DecisionsPage } from "./decisions-page";

/** The doors' answers by name; a test replaces one. */
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function Host({ first }: { first: DecisionsSearch }) {
  const [search, setSearch] = useState(first);
  return <DecisionsPage search={search} onSearch={setSearch} />;
}
function draw(first: DecisionsSearch = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("inbox-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host first={first} />
      </QueryClientProvider>
    </Shell>,
  );
}
const rowText = async (id: string = IDS.decision) =>
  (await screen.findAllByTestId(`inbox-decision-row-${id}`))
    .map((row) => row.textContent)
    .join(" ");
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
const REASON = "Scratch reason of length";

/** Opens a row's three-dots menu and answers its items by name. */
async function menu(id: string = IDS.decision) {
  await rowText(id);
  const button = screen
    .getAllByTestId(`inbox-decision-actions-${id}-more`)
    .find((element) => element.tagName === "BUTTON");
  if (button === undefined) throw new Error("the row's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  return (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
}
const choose = async (name: string) =>
  fireEvent.click(await screen.findByRole("menuitem", { name }));

const ALL = [HELD.standingView, HELD.standingDecide, HELD.screeningView, HELD.screeningDecide];

beforeEach(() => {
  state.error = null;
  state.permissions = [...ALL, HELD.conversationsRead, HELD.profilesView];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_account_decisions: () => ({ rows: [accountDecision()], more: false }),
    admin_message_decisions: () => ({ rows: [messageDecision()], more: false }),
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

describe("AI decisions: what the AI decided by itself (lovable-lx2 part 2a)", () => {
  it("IAD-1 three views in the address; People asks for those against the person and not checked yet, and the filters from the address change what is asked uf:A45.1", async () => {
    draw();
    await rowText();
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "What the AI decided by itself. Check it, and undo what is wrong.",
    );
    const views = within(screen.getByTestId("inbox-decisions-views"));
    expect(views.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "People",
      "Messages",
      "Ads",
    ]);
    expect(views.getByRole("link", { name: "People" })).toHaveAttribute("aria-current", "page");
    expect(views.getByRole("link", { name: "Messages" })).toHaveAttribute(
      "href",
      "/admin/inbox/decisions?view=messages",
    );
    expect(callsOf("admin_account_decisions")).toEqual([{ p_against: true, p_reviewed: false }]);
    cleanup();
    state.rpc.mockClear();
    draw({ scope: "all", checked: "all" });
    await rowText();
    expect(callsOf("admin_account_decisions")).toEqual([{}]);
    const chips = screen.getByTestId("inbox-decisions-chips");
    expect(chips).toHaveTextContent("All");
    cleanup();
    state.rpc.mockClear();
    draw({ checked: "checked" });
    await rowText();
    expect(callsOf("admin_account_decisions")).toEqual([{ p_against: true, p_reviewed: true }]);
    // INC-1757 — what the list opens on is said above it.
    const scope = within(screen.getByRole("group", { name: "Checked" }));
    expect(scope.getAllByRole("button").map((one) => one.textContent)).toEqual([
      "Not checked yet",
      "Checked",
      "All",
    ]);
    expect(scope.getByRole("button", { name: "Checked" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(scope.getByRole("button", { name: "All" }));
    await waitFor(() =>
      expect(callsOf("admin_account_decisions").at(-1)).toEqual({ p_against: true }),
    );
  });

  it("IAD-2 the Messages view is drawn only for a person its door admits; an address that names it falls to People uf:A45.1", async () => {
    state.permissions = [HELD.standingView, HELD.standingDecide];
    draw({ view: "messages" });
    await rowText();
    expect(
      within(screen.getByTestId("inbox-decisions-views"))
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["People", "Ads"]);
    expect(callsOf("admin_message_decisions")).toEqual([]);
    expect(callsOf("admin_account_decisions")).toHaveLength(1);
  });

  const KINDS: [kind: string, outcome: string, words: string, undo: string | null][] = [
    ["minor", "pause", "Paused as under 18", "The account is open again and the person is told."],
    [
      "minor",
      "clear",
      "Not under 18",
      "A person will look at this account. Nothing changes until they decide.",
    ],
    [
      "minor_appeal",
      "keep",
      "Appeal against the pause: kept",
      "The pause ends and the person is told.",
    ],
    ["minor_appeal", "grant", "Appeal against the pause: granted", "The account is paused again."],
    ["limit", "limited", "Limited", "The limit ends and the person is told."],
    [
      "appeal",
      "upheld",
      "Appeal: the decision stands",
      "The answer is turned round and the person is told.",
    ],
    [
      "appeal",
      "overturned",
      "Appeal: the decision was changed",
      "The answer is turned round and the person is told.",
    ],
    ["freeze", "frozen", "Frozen", null],
  ];
  for (const [kind, outcome, words, undo] of KINDS)
    it(`IAD-3 a People row of ${kind} ${outcome} says "${words}", and Wrong, undo it says what the undo does (a freeze offers none) uf:A45.2 uf:A45.5 uf:A45.6`, async () => {
      doors["admin_account_decisions"] = () => ({
        rows: [accountDecision({ kind, outcome })],
        more: false,
      });
      draw();
      const row = await rowText();
      expect(row).toContain(words);
      expect(row).toContain("Scratch P.");
      expect(row).toContain("Not checked yet");
      // The quoted words are drawn for the two under-18 kinds alone.
      expect(row.includes("Scratch quoted words")).toBe(kind.startsWith("minor"));
      const items = await menu();
      if (undo === null) {
        expect(items).toEqual(["Right decision"]);
        expect(
          screen.getAllByTestId(`inbox-decision-no-undo-${IDS.decision}`)[0],
        ).toHaveTextContent("A severe breach is not undone here. A person's appeal decides it.");
        return;
      }
      expect(items).toEqual(["Right decision", "Wrong, undo it"]);
      await choose("Wrong, undo it");
      const dialog = await screen.findByRole("alertdialog");
      expect(dialog).toHaveTextContent(undo);
      expect(dialog).toHaveTextContent("Kept in the audit trail. 10 to 280 characters.");
      type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
      fireEvent.click(within(dialog).getByRole("button", { name: "Undo decision" }));
      await waitFor(() =>
        expect(callsOf("admin_ai_decision_review")).toEqual([
          { p_kind: kind, p_item: IDS.decision, p_agree: false, p_note: REASON },
        ]),
      );
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(screen.getByTestId("inbox-decisions-notice")).toHaveTextContent(
        "Your check is saved.",
      );
    });

  it("IAD-4 a code the list does not know is drawn as it came; the model and the rules' version are the row's details uf:A45.2", async () => {
    doors["admin_account_decisions"] = () => ({
      rows: [accountDecision({ kind: "later", outcome: "kind" })],
      more: false,
    });
    draw();
    const row = await rowText();
    expect(row).toContain("later.kind");
    expect(row).toContain("scratch-model");
    expect(row).toContain("v1");
  });

  it("IAD-5 Right decision is one tap: no note is sent, the list reads itself again and says the check is saved uf:A45.4", async () => {
    draw();
    await menu();
    await choose("Right decision");
    await waitFor(() =>
      expect(callsOf("admin_ai_decision_review")).toEqual([
        { p_kind: "minor", p_item: IDS.decision, p_agree: true, p_note: null },
      ]),
    );
    await waitFor(() => expect(callsOf("admin_account_decisions")).toHaveLength(2));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(await screen.findByTestId("inbox-decisions-notice")).toHaveTextContent(
      "Your check is saved.",
    );
    expect(state.guard).toHaveBeenCalledTimes(1);
  });

  it("IAD-6 a Messages row says Hidden or Delivered, the rule's word, the language and when, with Read the message; no text of a message is in the list; its undo says what it does uf:A45.3 uf:A45.5", async () => {
    doors["admin_message_decisions"] = () => ({
      rows: [
        messageDecision(),
        messageDecision({ id: IDS.other, state: "delivered", against: false, code: null }),
      ],
      more: false,
    });
    draw({ view: "messages" });
    const hidden = await rowText(IDS.message);
    expect(hidden).toContain("Hidden");
    expect(hidden).toContain("contact_details");
    expect(hidden).toContain("English");
    expect(hidden).toContain("Read the message");
    expect(await rowText(IDS.other)).toContain("Delivered");
    expect(callsOf("admin_message_decisions")).toEqual([{ p_against: true, p_reviewed: false }]);
    expect(callsOf("admin_account_decisions")).toEqual([]);
    expect(screen.getAllByTestId(`inbox-decision-read-${IDS.message}`)[0]).toHaveAttribute(
      "href",
      `/admin/inbox/conversations?c=${IDS.conversation}`,
    );
    // The door answers no words, and none are asked for here.
    expect(callsOf("admin_conversation_open")).toEqual([]);

    expect(await menu(IDS.message)).toEqual(["Right decision", "Wrong, undo it"]);
    await choose("Wrong, undo it");
    let dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("The message is shown and its writer is told.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await menu(IDS.other);
    await choose("Wrong, undo it");
    dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("The message is hidden and counts against its writer.");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "Undo decision" }));
    await waitFor(() =>
      expect(callsOf("admin_ai_decision_review")).toEqual([
        { p_kind: "message", p_item: IDS.other, p_agree: false, p_note: REASON },
      ]),
    );
  });

  it("IAD-7 severeStays and personDecided close the act, say their words and read the list again; nothingChanged reads it again; a decision about oneself is refused in the confirm uf:A45.7", async () => {
    for (const [code, words] of [
      ["severeStays", "A severe breach is not undone here. A person's appeal decides it."],
      ["personDecided", "A person has decided this already."],
      ["nothingChanged", "Someone did this already. What you see is up to date now."],
    ] as const) {
      doors["admin_ai_decision_review"] = () => refused(code);
      draw();
      await menu();
      await choose("Wrong, undo it");
      const dialog = await screen.findByRole("alertdialog");
      type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
      fireEvent.click(within(dialog).getByRole("button", { name: "Undo decision" }));
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(screen.getByTestId("inbox-decisions-notice")).toHaveTextContent(words);
      await waitFor(() => expect(callsOf("admin_account_decisions")).toHaveLength(2));
      cleanup();
      state.rpc.mockClear();
    }
    doors["admin_ai_decision_review"] = () => refused("permissionDenied", "own");
    draw();
    await menu();
    await choose("Wrong, undo it");
    const dialog = await screen.findByRole("alertdialog");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "Undo decision" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-decision-undo-problem")).toHaveTextContent(
        "You can't check a decision about yourself.",
      ),
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(within(dialog).getByRole("textbox", { name: /Reason/ })).toHaveValue(REASON);
  });

  it("IAD-8 a checked row shows Checked: right or Checked: wrong with the note, and offers no act uf:A45.8", async () => {
    doors["admin_account_decisions"] = () => ({
      rows: [
        accountDecision({ reviewed: true, agree: true, review_note: null }),
        accountDecision({
          id: IDS.other,
          reviewed: true,
          agree: false,
          review_note: "Scratch note of the check",
        }),
      ],
      more: false,
    });
    draw({ checked: "checked" });
    expect(await rowText()).toContain("Checked: right");
    const wrong = await rowText(IDS.other);
    expect(wrong).toContain("Checked: wrong");
    expect(wrong).toContain("Scratch note of the check");
    expect(screen.queryByTestId(`inbox-decision-actions-${IDS.decision}-more`)).toBeNull();
    expect(screen.queryByTestId(`inbox-decision-actions-${IDS.other}-more`)).toBeNull();
  });

  it("IAD-9 Ads leads to the two pages that exist, each a link with its one line, and reads no list uf:A45.9", async () => {
    draw({ view: "ads" });
    const ads = await screen.findByTestId("inbox-decisions-ads");
    expect(within(ads).getByRole("link", { name: "Decision log" })).toHaveAttribute(
      "href",
      "/admin/safety/log",
    );
    expect(within(ads).getByRole("link", { name: "Readings" })).toHaveAttribute(
      "href",
      "/admin/safety/readings",
    );
    expect(ads).toHaveTextContent("Decisions read again by a person, each marked right or wrong.");
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("IAD-10 a reader who may not decide sees the rows and no act: standing's decider acts on People alone, screening's on Messages alone; empty and failed lists uf:A45.4 uf:A45.1", async () => {
    state.permissions = [HELD.standingView, HELD.screeningView, HELD.screeningDecide];
    draw();
    await rowText();
    expect(screen.queryByTestId(`inbox-decision-actions-${IDS.decision}-more`)).toBeNull();
    cleanup();
    draw({ view: "messages" });
    await rowText(IDS.message);
    expect(
      screen.getAllByTestId(`inbox-decision-actions-${IDS.message}-more`).length,
    ).toBeGreaterThan(0);
    // No reader of conversations: the message's place, and no link.
    expect(screen.queryByTestId(`inbox-decision-read-${IDS.message}`)).toBeNull();
    cleanup();
    state.permissions = ALL;
    doors["admin_account_decisions"] = () => ({ rows: [], more: false });
    draw();
    expect(await screen.findByTestId("inbox-decisions-empty")).toHaveTextContent(
      "No decision to check.",
    );
    cleanup();
    doors["admin_account_decisions"] = () => new Error("Failed to fetch");
    draw();
    expect(await screen.findByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.getByText("The decisions could not be read.")).toBeInTheDocument();
  });

  it("IAD-11 Next reads the page before the last row with the same filters, and a list with no further page offers none uf:A45.1", async () => {
    doors["admin_account_decisions"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [accountDecision()], more: true }
        : {
            rows: [accountDecision({ id: IDS.other, person_name: "Scratch second" })],
            more: false,
          };
    draw();
    await rowText();
    const [first] = callsOf("admin_account_decisions");
    const pager = () => within(present(screen.getAllByTestId("data-table-keyset")[0]));
    fireEvent.click(pager().getByRole("button", { name: "Next" }));
    expect(await rowText(IDS.other)).toContain("Scratch second");
    expect(callsOf("admin_account_decisions")[1]).toEqual({
      ...first,
      p_before: "2026-12-20T10:00:00+00:00",
      p_before_id: IDS.decision,
    });
    expect(pager().getByRole("button", { name: "Next" })).toBeDisabled();
    expect(pager().getByRole("button", { name: "Previous" })).toBeEnabled();
  });
});
