import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { en } from "@/i18n/locales/en";
import type { SupportSearch } from "@/lib/inbox-search";
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import {
  AHEAD,
  HELD,
  IDS,
  PAST,
  caseDetail,
  caseRow,
  counts,
  letter,
  refused,
  present,
  topicRow,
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
import { SupportPage } from "./support-page";

const VIEW = [HELD.supportView, HELD.privacyView, HELD.legalView];
const WORK = [HELD.supportWork];

/** The doors' answers by name; a test replaces one. */
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function Host({ first, other }: { first: SupportSearch; other: string | undefined }) {
  const [search, setSearch] = useState(first);
  return (
    <>
      {other === undefined ? null : (
        // The address moves from one case to another with no list between (Back, a pasted link).
        <button
          type="button"
          data-testid="scratch-other-case"
          onClick={() =>
            setSearch((now) => ({
              ...now,
              case: now.case === other ? (first.case ?? other) : other,
            }))
          }
        />
      )}
      <SupportPage
        search={search}
        onSearch={setSearch}
        onOpen={(id) =>
          setSearch((now) => {
            const { case: _closed, ...rest } = now;
            return id === null ? rest : { ...rest, case: id };
          })
        }
      />
    </>
  );
}
function draw(first: SupportSearch = {}, other?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("inbox-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host first={first} other={other} />
      </QueryClientProvider>
    </Shell>,
  );
}
const rowText = async (id: string = IDS.case) =>
  (await screen.findAllByTestId(`inbox-case-row-${id}`)).map((row) => row.textContent).join(" ");
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });

beforeEach(() => {
  state.error = null;
  state.permissions = [...VIEW, ...WORK, HELD.profilesView];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_case_counts: () => counts(["support", 3], ["privacy", 1], ["legal", 0]),
    admin_cases: () => ({ rows: [caseRow()], more: false }),
    admin_case: () => caseDetail(),
    admin_desk_staff: () => [
      { id: IDS.staff, name: "Scratch staff" },
      { id: IDS.staffTwo, name: "Scratch second" },
    ],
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

describe("Help requests: the requests of the three desks (lovable-lx2 part 2a; lovable-lx6)", () => {
  it("SUP-1 the page says what it is for, and the list asks the first desk a reader may see, open requests of everyone uf:A43.3", async () => {
    draw();
    await rowText();
    expect(screen.getByRole("heading", { level: 1, name: "Help requests" })).toBeInTheDocument();
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Help requests from people. Take one, answer it, close it.",
    );
    expect(callsOf("admin_cases")).toEqual([{ p_desk: "support", p_mine: false }]);
  });

  it("SUP-2 the desk, Closed and Only mine come from the address, the desk and the owner said as chips; a desk the reader may not see falls to the first uf:A43.3 uf:A43.4", async () => {
    draw({ desk: "privacy", state: "closed", mine: true });
    await rowText();
    expect(callsOf("admin_cases")).toEqual([
      { p_desk: "privacy", p_state: "closed", p_mine: true },
    ]);
    const chips = screen.getByTestId("inbox-cases-chips");
    expect(chips).toHaveTextContent("Privacy (1)");
    expect(chips).not.toHaveTextContent("Closed");
    expect(chips).toHaveTextContent("Only mine");
    cleanup();
    state.rpc.mockClear();
    doors["admin_case_counts"] = () => counts(["support", 3]);
    draw({ desk: "legal" });
    await rowText();
    expect(callsOf("admin_cases")).toEqual([{ p_desk: "support", p_mine: false }]);
  });

  it("SUP-17 Open and Closed stand above the list, Open with its number and pressed at first; Closed asks the door for closed requests and the desk stays (INC-1757) uf:A43.4", async () => {
    draw();
    await rowText();
    const scope = within(screen.getByRole("group", { name: "State" }));
    const buttons = scope.getAllByRole("button");
    expect(buttons.map((one) => one.textContent)).toEqual(["Open (3)", "Closed"]);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(scope.getByRole("button", { name: "Closed" }));
    await waitFor(() =>
      expect(callsOf("admin_cases").at(-1)).toEqual({
        p_desk: "support",
        p_state: "closed",
        p_mine: false,
      }),
    );
    expect(scope.getByRole("button", { name: "Closed" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(scope.getByRole("button", { name: "Open (3)" }));
    expect(scope.getByRole("button", { name: "Closed" })).toHaveAttribute("aria-pressed", "false");
  });

  it("SUP-3 one desk alone draws no desk choice; no desk at all says so and reads no list uf:A43.3", async () => {
    doors["admin_case_counts"] = () => counts(["legal", 2]);
    draw();
    await rowText();
    expect(callsOf("admin_cases")).toEqual([{ p_desk: "legal", p_mine: false }]);
    fireEvent.click(screen.getByTestId("inbox-cases-filters"));
    expect(screen.queryByText("Desk")).toBeNull();
    cleanup();
    state.rpc.mockClear();
    doors["admin_case_counts"] = () => [];
    draw();
    expect(await screen.findByTestId("inbox-no-desk")).toHaveTextContent("No desk is open to you.");
    expect(callsOf("admin_cases")).toEqual([]);
  });

  it("SUP-4 a row says its subject, kind, language, owner or Nobody yet, the due time, Late in words once passed, Urgent, Address not confirmed and the AI summary uf:A43.4", async () => {
    doors["admin_cases"] = () => ({
      rows: [
        caseRow({
          due_at: PAST,
          urgency: "high",
          unconfirmed: true,
          summary: "Scratch summary",
          kind: "place",
        }),
        caseRow({ id: IDS.other, owner: IDS.staff, owner_name: "Scratch staff", due_at: AHEAD }),
      ],
      more: false,
    });
    draw();
    const late = await rowText();
    expect(late).toContain("Scratch subject");
    expect(late).toContain("A missing place");
    expect(late).toContain("English");
    expect(late).toContain("Nobody yet");
    expect(late).toContain("Late");
    expect(late).toContain("Urgent");
    expect(late).toContain("Address not confirmed");
    expect(late).toContain("AI summary Scratch summary");
    const calm = await rowText(IDS.other);
    expect(calm).toContain("Scratch staff");
    expect(calm).not.toContain("Late");
    expect(calm).not.toContain("Urgent");
  });

  it("SUP-5 Next asks the door for the page before the last row and draws that page alone; Previous returns to the first; the empty desk and a failed read with Retry uf:A43.4", async () => {
    doors["admin_cases"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [caseRow()], more: true }
        : { rows: [caseRow({ id: IDS.other, subject: "Scratch second" })], more: false };
    draw();
    await rowText();
    const pager = () => within(present(screen.getAllByTestId("data-table-keyset")[0]));
    expect(pager().getByRole("button", { name: "Previous" })).toBeDisabled();
    fireEvent.click(pager().getByRole("button", { name: "Next" }));
    expect(await rowText(IDS.other)).toContain("Scratch second");
    expect(callsOf("admin_cases")[1]).toEqual({
      p_desk: "support",
      p_mine: false,
      p_before: "2026-12-20T10:00:00+00:00",
      p_before_id: IDS.case,
    });
    // The door's page as it answered: the first page's row is not drawn beside it.
    expect(screen.queryByTestId(`inbox-case-row-${IDS.case}`)).toBeNull();
    expect(pager().getByRole("button", { name: "Next" })).toBeDisabled();
    fireEvent.click(pager().getByRole("button", { name: "Previous" }));
    await rowText();
    expect(screen.queryByTestId(`inbox-case-row-${IDS.other}`)).toBeNull();
    cleanup();
    doors["admin_cases"] = () => ({ rows: [], more: false });
    draw();
    expect(await screen.findByTestId("inbox-cases-empty")).toHaveTextContent(
      "No open request at this desk.",
    );
    cleanup();
    let fail = true;
    doors["admin_cases"] = () =>
      fail ? new Error("Failed to fetch") : { rows: [caseRow()], more: false };
    draw();
    const retry = await screen.findByRole("button", { name: "Retry" });
    expect(screen.getByText("The requests could not be read.")).toBeInTheDocument();
    fail = false;
    fireEvent.click(retry);
    await rowText();
  });

  it("SUP-6 a case draws every author, a staff-only note set apart, each mail state and a place request's facts; a signed-out person's address is plain text uf:A43.5", async () => {
    doors["admin_case"] = () =>
      caseDetail({
        kind: "place",
        facts: { country: "KE", place: "Scratch town" },
        person: null,
        person_name: null,
        address: { email: "scratch@example.test", confirmed_at: AT_CONFIRMED, vouched: false },
        letters: [
          letter(1),
          letter(2, { author: "assistant" }),
          letter(3, { author: "staff", author_name: "Scratch staff", internal: true }),
          letter(4, { author: "staff", author_name: "Scratch staff", mail: "queued" }),
          letter(5, { author: "staff", author_name: "Scratch staff", mail: "claimed" }),
          letter(6, { author: "staff", author_name: "Scratch staff", mail: "sent" }),
          letter(7, { author: "staff", author_name: "Scratch staff", mail: "failed" }),
          letter(8, { author: "system" }),
          letter(9, { author: "later_kind" }),
        ],
      });
    draw({ case: IDS.case });
    expect(await screen.findByTestId("inbox-case-subject")).toHaveTextContent("Scratch subject");
    expect(callsOf("admin_case")).toEqual([{ p_case: IDS.case }]);
    expect(screen.getByTestId("inbox-case-address")).toHaveTextContent("scratch@example.test");
    expect(screen.getByTestId("inbox-case-address").closest("a")).toBeNull();
    expect(screen.getByTestId("inbox-case-place")).toHaveTextContent("Scratch town, Kenya");
    const said = (seq: number) => screen.getByTestId(`inbox-letter-${seq}`).textContent;
    expect(said(1)).toContain("Person");
    expect(said(2)).toContain("AI assistant");
    expect(said(3)).toContain("Staff · Scratch staff");
    expect(said(3)).toContain("Staff only");
    expect(screen.getByTestId("inbox-letter-3")).toHaveAttribute("data-internal", "true");
    expect(said(4)).not.toContain("Staff only");
    expect(screen.getByTestId("inbox-letter-mail-4")).toHaveTextContent("Sending");
    expect(screen.getByTestId("inbox-letter-mail-5")).toHaveTextContent("Sending");
    expect(screen.getByTestId("inbox-letter-mail-6")).toHaveTextContent("Sent by e-mail");
    expect(screen.getByTestId("inbox-letter-mail-7")).toHaveTextContent(
      "The e-mail could not be sent.",
    );
    expect(said(8)).toContain("System");
    // A code the list does not know is drawn as it came, never nothing.
    expect(said(9)).toContain("later_kind");
  });

  it("SUP-7 a signed-in person's public name links to their page in Users only for a reader who may open it uf:A43.5", async () => {
    draw({ case: IDS.case });
    const link = await screen.findByTestId("inbox-case-person");
    expect(link).toHaveAttribute("href", `/admin/users/${IDS.person}`);
    cleanup();
    state.permissions = [...VIEW, ...WORK];
    draw({ case: IDS.case });
    const plain = await screen.findByTestId("inbox-case-person");
    expect(plain).toHaveTextContent("Scratch P.");
    expect(plain).not.toHaveAttribute("href");
  });

  it("SUP-8 Take it, Give to…, Wait for reply and Close request each call their door through the second sign-in and read the case again uf:A43.6", async () => {
    draw({ case: IDS.case });
    fireEvent.click(await screen.findByTestId("inbox-case-take"));
    await waitFor(() => expect(callsOf("admin_case_take")).toEqual([{ p_case: IDS.case }]));
    await waitFor(() => expect(callsOf("admin_case")).toHaveLength(2));
    expect(callsOf("admin_desk_staff")[0]).toEqual({ p_desk: "support" });

    const give = screen.getByRole("combobox", { name: "Give to…" });
    expect(screen.getByTestId("inbox-case-give-go")).toBeDisabled();
    await within(give).findByRole("option", { name: "Scratch second" });
    fireEvent.change(give, { target: { value: IDS.staffTwo } });
    fireEvent.click(screen.getByTestId("inbox-case-give-go"));
    await waitFor(() =>
      expect(callsOf("admin_case_assign")).toEqual([{ p_case: IDS.case, p_staff: IDS.staffTwo }]),
    );

    fireEvent.click(screen.getByRole("button", { name: "Wait for reply" }));
    await waitFor(() =>
      expect(callsOf("admin_case_state")).toEqual([{ p_case: IDS.case, p_state: "waiting" }]),
    );

    fireEvent.click(screen.getByRole("button", { name: "Close request" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Kept in the audit trail. 1 to 280 characters.");
    // No note: the box says so and nothing is sent.
    fireEvent.click(within(dialog).getByRole("button", { name: "Close request" }));
    expect(within(dialog).getByRole("textbox", { name: /Note/ })).toBeInvalid();
    expect(dialog).toHaveTextContent("Write 1 to 280 characters.");
    type(within(dialog).getByRole("textbox", { name: /Note/ }), "Scratch closing note");
    fireEvent.click(within(dialog).getByRole("button", { name: "Close request" }));
    await waitFor(() =>
      expect(callsOf("admin_case_state")[1]).toEqual({
        p_case: IDS.case,
        p_state: "closed",
        p_note: "Scratch closing note",
      }),
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(state.guard).toHaveBeenCalledTimes(4);
  });

  it("SUP-9 the box writes an answer (chosen at first) or a staff-only note; a double tap writes once, and a failed send keeps the words and the same client id for the retry uf:A43.7", async () => {
    let fail = true;
    doors["admin_case_reply"] = () => (fail ? new Error("Failed to fetch") : { ok: true, seq: 2 });
    draw({ case: IDS.case });
    const box = await screen.findByRole("textbox", { name: "Answer the person" });
    expect(screen.getByRole("radio", { name: /Answer the person/ })).toBeChecked();
    expect(screen.getByTestId("inbox-case-send")).toBeDisabled();
    type(box, "Scratch answer");
    const send = screen.getByRole("button", { name: "Send answer" });
    fireEvent.click(send);
    fireEvent.click(send);
    await waitFor(() =>
      expect(screen.getByTestId("inbox-case-problem")).toHaveTextContent("Something went wrong"),
    );
    expect(callsOf("admin_case_reply")).toHaveLength(1);
    expect(box).toHaveValue("Scratch answer");
    fail = false;
    fireEvent.click(send);
    await waitFor(() => expect(box).toHaveValue(""));
    const [first, second] = callsOf("admin_case_reply") as { p_client: string; p_text: string }[];
    expect(second?.p_text).toBe("Scratch answer");
    expect(second?.p_client).toBe(first?.p_client);
    expect(first?.p_client).toMatch(/^[0-9a-f-]{36}$/);

    fireEvent.click(screen.getByRole("radio", { name: /Staff-only note/ }));
    type(screen.getByRole("textbox", { name: "Staff-only note" }), "Scratch note");
    fireEvent.click(screen.getByRole("button", { name: "Save note" }));
    await waitFor(() => expect(callsOf("admin_case_note")).toHaveLength(1));
    const note = callsOf("admin_case_note")[0] as { p_client: string; p_text: string };
    expect(note.p_text).toBe("Scratch note");
    // A new letter has a new client id.
    expect(note.p_client).not.toBe(first?.p_client);
    expect(callsOf("admin_case_reply")).toHaveLength(2);
  });

  it("SUP-15 words changed after a failed send are another letter with its own client id, and so is a note in place of the answer uf:A43.7", async () => {
    doors["admin_case_reply"] = () => new Error("Failed to fetch");
    draw({ case: IDS.case });
    const box = await screen.findByRole("textbox", { name: "Answer the person" });
    const send = () => fireEvent.click(screen.getByTestId("inbox-case-send"));
    const failed = async (times: number) => {
      await waitFor(() => expect(callsOf("admin_case_reply")).toHaveLength(times));
      await waitFor(() => expect(screen.getByTestId("inbox-case-send")).toBeEnabled());
    };
    type(box, "Scratch answer");
    send();
    await failed(1);
    type(box, "Scratch answer, corrected");
    send();
    await failed(2);
    fireEvent.click(screen.getByRole("radio", { name: /Staff-only note/ }));
    send();
    await waitFor(() => expect(callsOf("admin_case_note")).toHaveLength(1));
    const ids = [...callsOf("admin_case_reply"), ...callsOf("admin_case_note")].map(
      (args) => (args as { p_client: string }).p_client,
    );
    expect(new Set(ids).size).toBe(3);
  });

  it("SUP-16 another case opened in place starts afresh: words typed for one person never stand in another's box uf:A43.7", async () => {
    doors["admin_case"] = (args) => ({ ...caseDetail(), id: args["p_case"] });
    draw({ case: IDS.case }, IDS.other);
    const box = () => screen.findByRole("textbox", { name: "Answer the person" });
    await box();
    const other = screen.getByTestId("scratch-other-case");
    fireEvent.click(other);
    await waitFor(() => expect(callsOf("admin_case")).toHaveLength(2));
    type(await box(), "For the second person");
    // Back to the first, which the cache still holds: it is drawn at once, with an empty box.
    fireEvent.click(other);
    expect(await box()).toHaveValue("");
  });

  it("SUP-10 an address not confirmed: no answer is offered, the line says why, and Confirm it myself asks for a note and says its warning uf:A43.8", async () => {
    doors["admin_case"] = () =>
      caseDetail({
        person: null,
        person_name: null,
        unconfirmed: true,
        address: { email: "scratch@example.test", confirmed_at: null, vouched: false },
      });
    draw({ case: IDS.case });
    const block = await screen.findByTestId("inbox-case-unconfirmed");
    expect(block).toHaveTextContent("This person has not confirmed the address yet.");
    expect(screen.queryByRole("radio", { name: /Answer the person/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Send answer" })).toBeNull();
    // A staff-only note is still written.
    expect(screen.getByRole("textbox", { name: "Staff-only note" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm it myself" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Do this only if you know the address is theirs.");
    type(within(dialog).getByRole("textbox", { name: /Note/ }), "Scratch vouching note");
    fireEvent.click(within(dialog).getByRole("button", { name: "Confirm address" }));
    await waitFor(() =>
      expect(callsOf("admin_case_confirm_address")).toEqual([
        { p_case: IDS.case, p_note: "Scratch vouching note" },
      ]),
    );
  });

  it("SUP-11 a refusal stands beside its act in its own words, and one that means the case changed reads it again; a cancelled second sign-in says nothing uf:A43.9", async () => {
    doors["admin_case_take"] = () => refused("caseTaken");
    doors["admin_case_assign"] = () => refused("permissionDenied", "staff");
    doors["admin_case_state"] = () => refused("caseClosed");
    draw({ case: IDS.case });
    fireEvent.click(await screen.findByTestId("inbox-case-take"));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-case-act-problem")).toHaveTextContent(
        "Someone else has this request. Ask them, or use Give to…",
      ),
    );
    await waitFor(() => expect(callsOf("admin_case")).toHaveLength(2));

    const give = screen.getByRole("combobox", { name: "Give to…" });
    await within(give).findByRole("option", { name: "Scratch second" });
    fireEvent.change(give, { target: { value: IDS.staffTwo } });
    fireEvent.click(screen.getByTestId("inbox-case-give-go"));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-case-act-problem")).toHaveTextContent(
        "This person can't work this desk in this country.",
      ),
    );
    // The choice stays for another try.
    expect(give).toHaveValue(IDS.staffTwo);

    fireEvent.click(screen.getByRole("button", { name: "Wait for reply" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-case-act-problem")).toHaveTextContent(
        "This request is closed.",
      ),
    );
    await waitFor(() => expect(callsOf("admin_case")).toHaveLength(3));

    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    fireEvent.click(screen.getByTestId("inbox-case-take"));
    await waitFor(() => expect(screen.getByTestId("inbox-case-take")).toBeEnabled());
    expect(screen.queryByTestId("inbox-case-act-problem")).toBeNull();
  });

  it("SUP-12 a closed case says who closed it, when and the note, and offers no act; a reader who may not work the desk sees the case and no act uf:A43.10", async () => {
    doors["admin_case"] = () =>
      caseDetail({
        state: "closed",
        closed_at: "2026-12-21T09:00:00+00:00",
        closed_note: "Scratch closing note",
        closed_by_name: "Scratch staff",
      });
    draw({ case: IDS.case });
    const closed = await screen.findByTestId("inbox-case-closed");
    expect(closed).toHaveTextContent("This request is closed.");
    expect(closed).toHaveTextContent("Scratch staff");
    expect(closed).toHaveTextContent("Scratch closing note");
    expect(screen.queryByTestId("inbox-case-acts")).toBeNull();
    cleanup();

    doors["admin_case"] = () => caseDetail();
    // Privacy's worker is no worker of the support desk: the row's desk names the resource.
    state.permissions = [...VIEW, HELD.privacyWork];
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-case-letters");
    expect(screen.queryByTestId("inbox-case-acts")).toBeNull();
    expect(callsOf("admin_desk_staff")).toEqual([]);
  });

  it("SUP-13 Back returns to the list with its filters; a case that is gone says so beside the way back, and a read that failed has Retry uf:A43.5", async () => {
    draw({ desk: "privacy", case: IDS.case });
    fireEvent.click(await screen.findByTestId("inbox-case-back"));
    await rowText();
    expect(callsOf("admin_cases")).toEqual([{ p_desk: "privacy", p_mine: false }]);
    cleanup();
    doors["admin_case"] = () => new Error("caseNotFound");
    draw({ case: IDS.case });
    expect(await screen.findByTestId("inbox-case-failed")).toHaveTextContent(
      "This is no longer available.",
    );
    expect(screen.getByTestId("inbox-case-back")).toBeInTheDocument();
    cleanup();
    doors["admin_case"] = () => new Error("Failed to fetch");
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-case-failed");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("SUP-14 a person with no desk's reader gets no list and no read; a failed permission read is said as a failure uf:A43.10", async () => {
    state.permissions = [HELD.standingView];
    state.error = new Error("failed to fetch");
    draw();
    expect(await screen.findByTestId("inbox-permissions-error")).toBeInTheDocument();
    expect(state.rpc).not.toHaveBeenCalled();
    expect(screen.queryByTestId("inbox-cases-toolbar")).toBeNull();
  });

  it("SUP-18 the Topic column says the topic's name, and the filter Topic is kept in the address and asks the door for that topic, for a reader who may read the Help topics; without that right the topics are never asked: the column says the key's plain form and no filter is drawn uf:A43.4", async () => {
    state.permissions = [...VIEW, ...WORK, HELD.topics];
    doors["admin_help_topics"] = () => [
      topicRow(),
      topicRow({ key: "scratch_other", names: { en: "Scratch other", am: "ሌላ" }, on: false }),
    ];
    doors["admin_cases"] = () => ({
      rows: [
        caseRow({ topic: "scratch_topic" }),
        caseRow({ id: IDS.other, topic: "scratch_later" }),
        caseRow({ id: IDS.staff }),
      ],
      more: false,
    });
    draw({ topic: "scratch_other" });
    await waitFor(async () => expect(await rowText()).toContain("Scratch topic"));
    // A topic the read does not hold is said by its key, and no topic at all as None.
    expect(await rowText(IDS.other)).toContain("scratch_later");
    expect(await rowText(IDS.staff)).toContain("None");
    await waitFor(() =>
      expect(callsOf("admin_cases")).toContainEqual({
        p_desk: "support",
        p_mine: false,
        p_topic: "scratch_other",
      }),
    );
    expect(screen.getByTestId("inbox-cases-chips")).toHaveTextContent("Scratch other");
    cleanup();

    // A topic in the address that is no topic at all is no filter.
    state.rpc.mockClear();
    draw({ topic: "scratch_none" });
    await waitFor(async () => expect(await rowText()).toContain("Scratch topic"));
    expect(callsOf("admin_cases").at(-1)).toEqual({ p_desk: "support", p_mine: false });
    expect(screen.queryByTestId("inbox-cases-chips")?.textContent ?? "").not.toContain("Scratch");
    cleanup();

    state.rpc.mockClear();
    state.permissions = [...VIEW, ...WORK];
    draw({ topic: "scratch_other" });
    expect(await rowText()).toContain("scratch_topic");
    expect(callsOf("admin_help_topics")).toEqual([]);
    expect(callsOf("admin_cases")).toEqual([{ p_desk: "support", p_mine: false }]);
    expect(screen.queryByTestId("inbox-cases-chips")?.textContent ?? "").not.toContain(
      "Scratch other",
    );
  });

  it("SUP-19 a request says the topic the person wrote from under its subject, by name for a reader who may read the topics and by the key's plain form otherwise, and the day it closes by itself while one is set uf:A43.5", async () => {
    const CLOSES = "2027-01-05T08:00:00+00:00";
    state.permissions = [...VIEW, ...WORK, HELD.topics];
    doors["admin_help_topics"] = () => [topicRow()];
    doors["admin_case"] = () => caseDetail({ topic: "scratch_topic", closes_at: CLOSES });
    draw({ case: IDS.case });
    await waitFor(async () =>
      expect(await screen.findByTestId("inbox-case-topic")).toHaveTextContent("Scratch topic"),
    );
    expect(screen.getByTestId("inbox-case-closes").textContent).toBe(
      `This request closes on ${formatDate("day", CLOSES, "en")} if nobody writes.`,
    );
    cleanup();

    state.rpc.mockClear();
    state.permissions = [...VIEW, ...WORK];
    draw({ case: IDS.case });
    expect(await screen.findByTestId("inbox-case-topic")).toHaveTextContent("scratch_topic");
    expect(callsOf("admin_help_topics")).toEqual([]);
    cleanup();

    // No topic and no closing day: neither line is drawn.
    doors["admin_case"] = () => caseDetail();
    draw({ case: IDS.case });
    await screen.findByTestId("inbox-case-subject");
    expect(screen.queryByTestId("inbox-case-topic")).toBeNull();
    expect(screen.queryByTestId("inbox-case-closes")).toBeNull();
  });

  it("SUP-20 a failed read of the Help topics is said above the list and under a request's topic, with Retry; the key stands meanwhile uf:A43.4 uf:A43.5", async () => {
    state.permissions = [...VIEW, ...WORK, HELD.topics];
    doors["admin_cases"] = () => ({ rows: [caseRow({ topic: "scratch_topic" })], more: false });
    doors["admin_case"] = () => caseDetail({ topic: "scratch_topic" });
    for (const search of [{}, { case: IDS.case }]) {
      doors["admin_help_topics"] = () => new Error("Failed to fetch");
      draw(search);
      const unread = await screen.findByTestId("inbox-topics-unread");
      expect(unread).toHaveTextContent("The Help topics could not be read.");
      await waitFor(() => expect(document.body).toHaveTextContent("scratch_topic"));
      doors["admin_help_topics"] = () => [topicRow()];
      fireEvent.click(within(unread).getByRole("button", { name: "Retry" }));
      await waitFor(() => expect(screen.queryByTestId("inbox-topics-unread")).toBeNull());
      await waitFor(() => expect(document.body).toHaveTextContent("Scratch topic"));
      cleanup();
    }
  });
});

const AT_CONFIRMED = "2026-12-19T08:00:00+00:00";
