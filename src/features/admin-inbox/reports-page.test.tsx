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

import type { ReportsSearch } from "@/lib/inbox-search";

import {
  AHEAD,
  HELD,
  IDS,
  PAST,
  aiAnswer,
  opened,
  openedMessage,
  refused,
  reportDetail,
  reportRow,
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

import { ReportsPage } from "./reports-page";

/** A note with markup in it, joined so no scan reads it as a page's own text: it is drawn as plain text. */
const MARKED_NOTE = ["<b>", "Scratch", "</b>", " reporter note"].join("");

/** The doors' answers by name; a test replaces one. */
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function Host({ first }: { first: ReportsSearch }) {
  const [search, setSearch] = useState(first);
  return (
    <ReportsPage
      search={search}
      onSearch={setSearch}
      onOpen={(id) =>
        setSearch((now) => {
          const { case: _closed, ...rest } = now;
          return id === null ? rest : { ...rest, case: id };
        })
      }
    />
  );
}
function draw(first: ReportsSearch = {}) {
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
const rowText = async (id: string = IDS.case) =>
  (await screen.findAllByTestId(`inbox-report-row-${id}`)).map((row) => row.textContent).join(" ");
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
const REASON = "Scratch reason of length";

/** Chooses a decision, confirms it with a reason; answers the confirm's dialog. */
async function decide(choice: RegExp, fill: (dialog: HTMLElement) => void = () => undefined) {
  fireEvent.click(await screen.findByRole("radio", { name: choice }));
  fireEvent.click(screen.getByRole("button", { name: "Confirm decision" }));
  const dialog = await screen.findByRole("alertdialog");
  fill(dialog);
  type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
  fireEvent.click(within(dialog).getByRole("button", { name: "Confirm decision" }));
  return dialog;
}

beforeEach(() => {
  state.error = null;
  state.permissions = [
    HELD.standingView,
    HELD.standingDecide,
    HELD.conversationsRead,
    HELD.profilesView,
  ];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_standing_cases: () => ({ rows: [reportRow()], more: false }),
    admin_standing_case: () => reportDetail(),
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

describe("Reports: the standing desk's cases (lovable-lx2 part 2a)", () => {
  it("REP-1 the list says the person, what it is about, the reason's word, the due time and Appeal; the filters come from the address uf:A44.1", async () => {
    doors["admin_standing_cases"] = () => ({
      rows: [
        reportRow({ appeal: true, due_at: PAST, kind: "minor", reason: "minor" }),
        reportRow({ id: IDS.other, kind: "strikes", reason: null, due_at: AHEAD }),
      ],
      more: false,
    });
    draw({ kind: "minor", state: "review" });
    const first = await rowText();
    expect(first).toContain("Scratch P.");
    expect(first).toContain("Under 18");
    expect(first).toContain("Appeal");
    expect(first).toContain("Late");
    expect(await rowText(IDS.other)).toContain("Repeated breaches");
    expect(callsOf("admin_standing_cases")).toEqual([{ p_state: "review", p_kind: "minor" }]);
    const chips = screen.getByTestId("inbox-reports-chips");
    expect(chips).toHaveTextContent("Under 18");
    expect(chips).toHaveTextContent("Waiting for a person");
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Reports and repeated breaches that need a person's decision.",
    );
  });

  it("REP-2 with no filter the door is asked for everything; Next reads the page before the last row; the empty list and a failed read with Retry uf:A44.1", async () => {
    doors["admin_standing_cases"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [reportRow()], more: true }
        : { rows: [reportRow({ id: IDS.other })], more: false };
    draw();
    await rowText();
    expect(callsOf("admin_standing_cases")).toEqual([{}]);
    fireEvent.click(
      within(present(screen.getAllByTestId("data-table-keyset")[0])).getByRole("button", {
        name: "Next",
      }),
    );
    await rowText(IDS.other);
    expect(callsOf("admin_standing_cases")[1]).toEqual({
      p_before: "2026-12-20T10:00:00+00:00",
      p_before_id: IDS.case,
    });
    expect(screen.queryByTestId(`inbox-report-row-${IDS.case}`)).toBeNull();
    cleanup();
    doors["admin_standing_cases"] = () => ({ rows: [], more: false });
    draw();
    expect(await screen.findByTestId("inbox-reports-empty")).toHaveTextContent("No report waits.");
    cleanup();
    doors["admin_standing_cases"] = () => new Error("Failed to fetch");
    draw();
    expect(await screen.findByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.getByText("The reports could not be read.")).toBeInTheDocument();
  });

  it("REP-3 a reported message: the person and their standing, the reporter's note as plain text, the message's place and Open the conversation with this case named uf:A44.2", async () => {
    doors["admin_standing_case"] = () =>
      reportDetail({
        standing: {
          posting: { strikes: 1, limit_ends: null, closed: true },
          messaging: { strikes: 2, limit_ends: AHEAD, closed: false },
          strikes: 3,
          frozen: true,
          list: [],
        },
        note: MARKED_NOTE,
      });
    draw({ case: IDS.case });
    expect(await screen.findByTestId("inbox-report-kind")).toHaveTextContent("A reported message");
    expect(callsOf("admin_standing_case")).toEqual([{ p_case: IDS.case }]);
    expect(screen.getByTestId("inbox-report-person")).toHaveAttribute(
      "href",
      `/admin/users/${IDS.person}`,
    );
    expect(screen.getByTestId("inbox-report-track-posting")).toHaveTextContent(
      "Posting: 1 breaches · closed for good",
    );
    expect(screen.getByTestId("inbox-report-track-messaging")).toHaveTextContent(
      /^Messages: 2 breaches · limited until /,
    );
    expect(screen.getByTestId("inbox-report-frozen")).toHaveTextContent("Frozen");
    // The note is drawn as text: its markup is words, never elements.
    expect(screen.getByTestId("inbox-report-note")).toHaveTextContent(MARKED_NOTE);
    expect(screen.getByTestId("inbox-report-note").querySelector("b")).toBeNull();
    expect(screen.getByTestId("inbox-report-facts")).toHaveTextContent(
      "Message 4 of its conversation",
    );
    expect(screen.getByTestId("inbox-report-open-conversation")).toHaveAttribute(
      "href",
      `/admin/inbox/conversations?c=${IDS.conversation}&case=${IDS.case}`,
    );
  });

  it("REP-11 the conversation is read inside the report: the reason is filled in and can be changed, the case is named; then the buyer stands on one side and the seller on the other, and the reported message is marked and brought into view uf:A44.7", async () => {
    const seen = vi.fn();
    Object.defineProperty(Element.prototype, "scrollIntoView", { configurable: true, value: seen });
    doors["admin_conversation_open"] = () =>
      opened([1, 2, 3, 4, 5].map((seq) => openedMessage(seq)));
    draw({ case: IDS.case });
    const talk = await screen.findByTestId("inbox-report-talk");
    const why = within(talk).getByRole("textbox", { name: /Why do you need/ });
    expect(why).toHaveValue(en["admin.inbox.reports.readFor"]);
    expect(callsOf("admin_conversation_open")).toEqual([]);
    fireEvent.click(within(talk).getByRole("button", { name: "Open the messages" }));
    const told = await screen.findByTestId("inbox-message-4");
    expect(callsOf("admin_conversation_open")).toEqual([
      {
        p_conversation: IDS.conversation,
        p_reason: en["admin.inbox.reports.readFor"],
        p_case: IDS.case,
        p_after: 0,
      },
    ]);
    expect(told).toHaveAttribute("data-reported", "true");
    expect(told).toHaveTextContent(/^Reported message/);
    expect(screen.getAllByText("Reported message")).toHaveLength(1);
    expect(seen.mock.contexts).toEqual([told]);
    // Message 4 is the seller's: the seller's side is the one reported.
    expect(screen.getByTestId("inbox-talk-seller")).toHaveTextContent("Seller · reported");
    expect(screen.getByTestId("inbox-talk-buyer")).not.toHaveTextContent("reported");
    expect(told).toHaveClass("items-end");
    expect(screen.getByTestId("inbox-message-3")).toHaveClass("items-start");
    // The decision stands under the talk, in the same card.
    expect(
      talk.compareDocumentPosition(screen.getByTestId("inbox-report-decide")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });

  it("REP-12 a message far down a long conversation is read with the thirty before it; Show from the first message reads the conversation from its start by the same act uf:A44.7", async () => {
    doors["admin_standing_case"] = () => reportDetail({ seq: 90 });
    doors["admin_conversation_open"] = () => opened([openedMessage(9, { seq: 90 })], true);
    draw({ case: IDS.case });
    fireEvent.click(await screen.findByRole("button", { name: "Open the messages" }));
    await screen.findByTestId("inbox-message-90");
    expect(callsOf("admin_conversation_open").map((call) => call["p_after"])).toEqual([60]);
    doors["admin_conversation_open"] = () => opened([openedMessage(1)], true);
    fireEvent.click(screen.getByRole("button", { name: "Show from the first message" }));
    await screen.findByTestId("inbox-message-1");
    expect(callsOf("admin_conversation_open").map((call) => call["p_after"])).toEqual([60, 0]);
    expect(screen.queryByTestId("inbox-message-90")).toBeNull();
    expect(screen.queryByTestId("inbox-conversation-start")).toBeNull();
    expect(screen.getByTestId("inbox-conversation-more")).toBeInTheDocument();
  });

  it("REP-4 repeated breaches draw the breach's rule; under 18 draws what the AI answered with the quoted words, a trial answer's line, the pause with who made it, and each appeal with the person's own words uf:A44.2", async () => {
    doors["admin_standing_case"] = () =>
      reportDetail({
        kind: "strikes",
        reason: null,
        conversation: null,
        seq: null,
        note: null,
        strike: {
          id: IDS.other,
          kind: "listing",
          code: "contact_details",
          step: 3,
          severe: false,
          at: PAST,
          listing: IDS.other,
        },
      });
    draw({ case: IDS.case });
    expect(await screen.findByTestId("inbox-report-strike")).toHaveTextContent("contact_details");
    expect(screen.queryByTestId("inbox-report-open-conversation")).toBeNull();
    expect(screen.queryByTestId("inbox-report-talk")).toBeNull();
    cleanup();

    doors["admin_standing_case"] = () =>
      reportDetail({
        kind: "minor",
        reason: "minor",
        check: {
          source: "report",
          state: "person",
          item_kind: "message",
          listing: null,
          ai: aiAnswer({ shadow: true }),
        },
        pause: {
          quote: "Scratch pause words",
          by: "ai",
          reason: "stated_age",
          at: PAST,
          ended_at: null,
        },
        appeals: [
          {
            level: 1,
            statement: "Scratch statement of the person",
            state: "kept",
            at: PAST,
            decided_at: PAST,
            decided_reason: null,
            ai: aiAnswer({ outcome: "keep", quote: null }),
          },
          {
            level: 2,
            statement: "Scratch second statement",
            state: "open",
            at: PAST,
            decided_at: null,
            decided_reason: null,
            ai: null,
          },
        ],
      });
    draw({ case: IDS.case });
    const ai = await screen.findByTestId("inbox-report-ai");
    expect(ai).toHaveTextContent("The AI answered: Paused as under 18");
    expect(within(ai).getByText("Scratch quoted words").tagName).toBe("Q");
    expect(screen.getByTestId("inbox-report-ai-trial")).toHaveTextContent(
      "This was a trial answer. A person decides.",
    );
    expect(screen.getByTestId("inbox-report-pause")).toHaveTextContent(/^Paused by the AI on /);
    const appeals = screen.getByTestId("inbox-report-appeals");
    expect(appeals).toHaveTextContent("Scratch statement of the person");
    expect(appeals).toHaveTextContent("Appeal against the pause: kept");
    expect(appeals).toHaveTextContent("Scratch second statement");
    expect(screen.queryByTestId("inbox-report-appeal-ai-2")).toBeNull();
  });

  it("REP-5 a reported message's two choices, each with a confirm that says what happens; the reason is 10 to 280 characters uf:A44.3", async () => {
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-report-decide");
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual([
      "confirm",
      "clear",
    ]);
    expect(screen.getByRole("button", { name: "Confirm decision" })).toBeDisabled();
    fireEvent.click(
      screen.getByRole("radio", { name: /Hide the message and count it against the writer/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm decision" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("The message is hidden and counts against its writer.");
    expect(dialog).toHaveTextContent("Kept in the audit trail. 10 to 280 characters.");
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), "too short");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm decision" }));
    expect(dialog).toHaveTextContent("Write 10 to 280 characters.");
    expect(callsOf("admin_standing_decide")).toEqual([]);
    type(within(dialog).getByRole("textbox", { name: /Reason/ }), REASON);
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm decision" }));
    await waitFor(() =>
      expect(callsOf("admin_standing_decide")).toEqual([
        { p_case: IDS.case, p_decision: "confirm", p_reason: REASON },
      ]),
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(callsOf("admin_standing_case")).toHaveLength(2));
    expect(state.guard).toHaveBeenCalledTimes(1);
  });

  it("REP-6 repeated breaches offer to close the track for good, suspend or leave it; the track is named uf:A44.3", async () => {
    doors["admin_standing_case"] = () => reportDetail({ kind: "strikes", track: "posting" });
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-report-decide");
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual([
      "ban",
      "suspend",
      "clear",
    ]);
    expect(screen.getByRole("radio", { name: /Suspend the account/ })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Leave it as it is/ })).toBeInTheDocument();
    const dialog = await decide(/Close Posting for good/);
    expect(dialog).toHaveTextContent("This person can never use Posting again, and is told.");
    await waitFor(() =>
      expect(callsOf("admin_standing_decide")).toEqual([
        { p_case: IDS.case, p_decision: "ban", p_reason: REASON },
      ]),
    );
  });

  it("REP-7 under 18 with a standing pause: Keep the pause says it is final, End the pause releases; without one: Pause the account asks for the person's own words, Close, no pause clears uf:A44.3", async () => {
    doors["admin_standing_case"] = () =>
      reportDetail({
        kind: "minor",
        reason: "minor",
        pause: {
          quote: "Scratch pause words",
          by: "person",
          reason: null,
          at: PAST,
          ended_at: null,
        },
      });
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-report-decide");
    expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual([
      "pause",
      "release",
    ]);
    expect(screen.getByTestId("inbox-report-pause")).toHaveTextContent(/^Paused by a person on /);
    const keep = await decide(/Keep the pause/);
    expect(keep).toHaveTextContent("This is final.");
    expect(within(keep).queryByRole("textbox", { name: /own words/ })).toBeNull();
    await waitFor(() =>
      expect(callsOf("admin_standing_decide")).toEqual([
        { p_case: IDS.case, p_decision: "pause", p_reason: REASON },
      ]),
    );
    cleanup();
    state.rpc.mockClear();

    // A pause that has ended is no standing pause.
    doors["admin_standing_case"] = () =>
      reportDetail({
        kind: "minor",
        reason: "minor",
        pause: { quote: null, by: "ai", reason: null, at: PAST, ended_at: PAST },
      });
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-report-decide");
    expect(screen.getByRole("radio", { name: /Close, no pause/ })).toBeInTheDocument();
    await decide(/Pause the account/, (dialog) =>
      type(
        within(dialog).getByRole("textbox", { name: /The person's own words that show it/ }),
        "Scratch words of the person",
      ),
    );
    await waitFor(() =>
      expect(callsOf("admin_standing_decide")).toEqual([
        {
          p_case: IDS.case,
          p_decision: "pause",
          p_reason: REASON,
          p_evidence: "Scratch words of the person",
        },
      ]),
    );
  });

  it("REP-8 evidenceRequired stands under the words box; a blank one is refused before any call; the other refusals stand in the confirm, and a case closed meanwhile reads itself again uf:A44.4", async () => {
    doors["admin_standing_case"] = () => reportDetail({ kind: "minor", reason: "minor" });
    doors["admin_standing_decide"] = () => refused("evidenceRequired");
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-report-decide");
    const dialog = await decide(/Pause the account/);
    await waitFor(() =>
      expect(screen.getByTestId("inbox-report-evidence-refusal")).toHaveTextContent(
        "Copy the words exactly as the person wrote them.",
      ),
    );
    expect(callsOf("admin_standing_decide")).toEqual([]);
    const words = within(dialog).getByRole("textbox", { name: /own words/ });
    expect(words).toBeInvalid();
    type(words, "Scratch words not in the message");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm decision" }));
    await waitFor(() => expect(callsOf("admin_standing_decide")).toHaveLength(1));
    await waitFor(() => expect(words).toBeInvalid());
    expect(words).toHaveValue("Scratch words not in the message");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();

    doors["admin_standing_decide"] = () => refused("permissionDenied", "own");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm decision" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-report-confirm-problem")).toHaveTextContent(
        "You can't decide about yourself.",
      ),
    );
    doors["admin_standing_decide"] = () => refused("caseClosed");
    const reads = callsOf("admin_standing_case").length;
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm decision" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-report-confirm-problem")).toHaveTextContent(
        "This request is closed.",
      ),
    );
    await waitFor(() => expect(callsOf("admin_standing_case").length).toBeGreaterThan(reads));
  });

  it("REP-9 a closed case shows the decision, the note, who and when, and offers no act uf:A44.5", async () => {
    doors["admin_standing_case"] = () =>
      reportDetail({
        state: "closed",
        outcome: "confirmed",
        decision: "confirm",
        closed_at: PAST,
        closed_note: "Scratch deciding note",
        closed_by_name: "Scratch staff",
      });
    draw({ case: IDS.case });
    const closed = await screen.findByTestId("inbox-report-closed");
    expect(closed).toHaveTextContent("Decision: Hide the message and count it against the writer");
    expect(closed).toHaveTextContent("Scratch deciding note");
    expect(closed).toHaveTextContent("Scratch staff");
    expect(screen.queryByTestId("inbox-report-decide")).toBeNull();
  });

  it("REP-10 a reader who may not decide sees the case and no choice; one who may not read conversations sees the place and no link; no reader, no read uf:A44.6", async () => {
    state.permissions = [HELD.standingView];
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-report-facts");
    expect(screen.queryByTestId("inbox-report-decide")).toBeNull();
    expect(screen.queryByTestId("inbox-report-open-conversation")).toBeNull();
    expect(screen.getByTestId("inbox-report-facts")).toHaveTextContent(
      "Message 4 of its conversation",
    );
    expect(screen.getByTestId("inbox-report-person")).not.toHaveAttribute("href");
    cleanup();
    state.rpc.mockClear();
    state.permissions = [HELD.supportView];
    draw();
    expect(screen.queryByTestId("inbox-reports-toolbar")).toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
  });
});
