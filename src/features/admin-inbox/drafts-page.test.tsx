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
import type { DraftsSearch } from "@/lib/inbox-search";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { AT, DRAFT_ID, HELD, IDS, draftRow, refused, writerState } from "./inbox-fixture";
import { fetchWriter } from "./inbox-service";
import { practiceLines } from "./practice-lines";
import { barMissing, progressOf } from "./writer-progress";

/**
 * lovable-lx7 (item 2) — DRAFTED ANSWERS (A51.1 to A51.5): the page itself, with the doors and the
 * second sign-in as its seams.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
  error: null as unknown,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(en, key), "en"),
    publicLanguages: [
      { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 1 },
      { code: "am", name_en: "Amharic", name_native: "Amharic", rtl: false, sort: 2 },
    ],
  }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/components/shell/location-data", () => ({
  useOpenMarkets: () => ({
    markets: [{ code: "ET" }, { code: "KE" }],
    isLoading: false,
    failed: false,
    failure: null,
    retry: () => undefined,
  }),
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
    params: _params,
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
      href={`${to}${search === undefined ? "" : `?${new URLSearchParams(search as Record<string, string>)}`}`}
      {...rest}
    >
      {children}
    </a>
  ),
}));

import { DraftsPage } from "./drafts-page";

const SECOND = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const THIRD = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const NOW = Date.parse("2026-12-27T12:00:00+00:00");
const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY - 3_600_000).toISOString();

let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function Host({ first }: { first: DraftsSearch }) {
  const [search, setSearch] = useState(first);
  return (
    <>
      <output data-testid="scratch-address">{JSON.stringify(search)}</output>
      <DraftsPage search={search} onSearch={setSearch} />
    </>
  );
}
function draw(first: DraftsSearch = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("drafts-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <Host first={first} />
      </QueryClientProvider>
    </Shell>,
  );
}
const address = () => JSON.parse(screen.getByTestId("scratch-address").textContent ?? "{}");
const rowText = async (id: string = DRAFT_ID) =>
  (await screen.findAllByTestId(`inbox-draft-row-${id}`)).map((row) => row.textContent).join(" ");
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
/** The drawn twin's control of this test id (the table and the cards each hold one). */
const press = (testid: string) => fireEvent.click(screen.getAllByTestId(testid)[0] as HTMLElement);
/** The first twin's element of this test id. */
const one = (testid: string) => screen.getAllByTestId(testid)[0] as HTMLElement;
const openedOf = (id: string) => screen.queryAllByTestId(`inbox-draft-row-${id}-expanded`);

beforeEach(() => {
  state.error = null;
  state.permissions = [HELD.supportView, HELD.supportWork, HELD.answers, HELD.ai];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_desk_writer: () => writerState(),
    admin_desk_drafts: () => ({ rows: [draftRow()], more: false }),
  };
  state.rpc.mockReset();
  state.rpc.mockImplementation(async (name: string, args: Record<string, unknown> = {}) => {
    const answer = doors[name];
    if (answer === undefined) return { data: { ok: true }, error: null };
    const data = answer(args);
    return data instanceof Error
      ? { data: null, error: { message: data.message } }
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

describe("Drafted answers (lovable-lx7 item 2)", () => {
  it("DRW-0 the progress is the read's own numbers: the share is rounded down, no day is counted, and the missing number is the first that is short", async () => {
    state.rpc.mockResolvedValueOnce({
      data: writerState({
        reviewed: 1000,
        right: 969,
        harmful: 0,
        since: new Date(NOW - 30 * DAY).toISOString(),
      }),
      error: null,
    });
    const read = await fetchWriter();
    // 96.9 in 100 never reads as 97.
    expect(progressOf(read)).toEqual({
      checked: 1000,
      needed: 200,
      share: 96,
      shareNeeded: 97,
      harmful: 0,
      filled: 100,
    });
    expect(barMissing(read)).toEqual({
      key: "admin.inbox.drafts.bar.right",
      values: { needed: 97, right: 96 },
    });
    const of = (over: Partial<typeof read>) => barMissing({ ...read, right: 1000, ...over });
    expect(of({ reviewed: 199, right: 199 })).toEqual({
      key: "admin.inbox.drafts.bar.reviews",
      values: { needed: 200, checked: 199 },
    });
    expect(of({ harmful: 2 })).toEqual({
      key: "admin.inbox.drafts.bar.harmful",
      values: { count: 2 },
    });
    // No day is counted (DEC-749): a first check made a moment ago is short of nothing.
    expect(of({ since: new Date(NOW - 1000).toISOString() })).toEqual({
      key: "admin.inbox.drafts.bar.other",
      values: {},
    });
    // Every number the read names is there: the plain sentence.
    expect(of({})).toEqual({ key: "admin.inbox.drafts.bar.other", values: {} });
    expect(progressOf({ ...read, reviewed: 0, right: 0, since: null })).toMatchObject({
      share: null,
      filled: 0,
    });
  });

  it("DRW-1 May it answer alone? says the three numbers from the read at zero, part way and met, with a bar named in words and no line about days; a failed read is said once with Retry; a reader without the levels' door meets no part and no call uf:A51.1", async () => {
    draw();
    const part = await screen.findByTestId("inbox-writer");
    expect(
      within(part).getByRole("heading", { level: 2, name: "May it answer alone?" }),
    ).toBeInTheDocument();
    expect((await screen.findByTestId("inbox-writer-checked")).textContent).toBe(
      "0 of 200 answers checked",
    );
    expect(screen.getByTestId("inbox-writer-right").textContent).toBe(
      "None checked yet (97 in 100 right needed)",
    );
    expect(screen.getByTestId("inbox-writer-harmful").textContent).toBe("0 harmful");
    expect(screen.queryByTestId("inbox-writer-days")).toBeNull();
    expect(screen.getByTestId("inbox-writer-progress").textContent).not.toMatch(/day/i);
    expect(
      screen.getByRole("progressbar", { name: "0 of 200 answers checked" }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("inbox-writer-met")).toBeNull();
    cleanup();

    doors["admin_desk_writer"] = () =>
      writerState({ reviewed: 120, right: 117, harmful: 1, since: ago(5) });
    draw();
    expect((await screen.findByTestId("inbox-writer-checked")).textContent).toBe(
      "120 of 200 answers checked",
    );
    expect(screen.getByTestId("inbox-writer-right").textContent).toBe(
      "97 in 100 right (97 needed)",
    );
    expect(screen.getByTestId("inbox-writer-harmful").textContent).toBe("1 harmful");
    cleanup();

    doors["admin_desk_writer"] = () =>
      writerState({ reviewed: 260, right: 258, since: ago(40), met: true });
    draw();
    expect(await screen.findByTestId("inbox-writer-met")).toHaveTextContent(
      "Enough answers are checked.",
    );
    expect(screen.queryByTestId("inbox-writer-days")).toBeNull();
    cleanup();

    for (const failure of [new Error("Failed to fetch"), { levels: [] }]) {
      doors["admin_desk_writer"] = () => failure;
      draw();
      const failed = await screen.findByTestId("inbox-writer-failed");
      expect(failed).toHaveTextContent(
        "The progress could not be read. The levels could not be read.",
      );
      expect(screen.queryByTestId("inbox-writer-progress")).toBeNull();
      expect(screen.queryByTestId("inbox-writer-toolbar")).toBeNull();
      // The list under it is its own read and stands.
      await rowText();
      doors["admin_desk_writer"] = () => writerState();
      fireEvent.click(within(failed).getByRole("button", { name: "Retry" }));
      expect(await screen.findByTestId("inbox-writer-checked")).toBeInTheDocument();
      cleanup();
    }

    state.rpc.mockClear();
    state.permissions = [HELD.supportView];
    draw();
    await rowText();
    expect(screen.queryByTestId("inbox-writer")).toBeNull();
    expect(screen.queryByTestId("inbox-practice-open")).toBeNull();
    expect(callsOf("admin_desk_writer")).toEqual([]);
  });

  it("DRW-2 the levels: Every market first, the level set and what holds now; Change level sets a market's level through the second sign-in; the bar's refusal names the missing number; an unchanged level says so; Use every market's takes a market's own away; the AI features line has its link for a reader who may open it; a reader who may not set meets no act uf:A51.2", async () => {
    doors["admin_desk_writer"] = () =>
      writerState({
        reviewed: 150,
        right: 150,
        since: ago(20),
        levels: [
          { country: null, level: "draft", runs: "draft" },
          { country: "KE", level: "alone", runs: "draft" },
          { country: "ET", level: "later_level", runs: "later_level" },
        ],
      });
    draw();
    const every = (await screen.findAllByTestId("inbox-writer-level-every"))
      .map((row) => row.textContent)
      .join(" ");
    expect(every).toContain("Every market");
    expect(every).toContain("Drafts for staff");
    const kenya = screen.getAllByTestId("inbox-writer-level-KE").map((row) => row.textContent);
    expect(kenya.join(" ")).toContain("Answers alone");
    expect(screen.getAllByTestId("inbox-writer-runs-KE")[0]?.textContent).toBe(
      "Drafts until enough answers are checked",
    );
    expect(screen.getAllByTestId("inbox-writer-runs-every")[0]?.textContent).toBe(
      "Drafts for staff",
    );
    // A level the screens do not know is drawn as it came.
    expect(screen.getAllByTestId("inbox-writer-runs-ET")[0]?.textContent).toBe("later_level");
    const feature = screen.getByTestId("inbox-writer-feature");
    expect(feature).toHaveTextContent("The AI feature “Help assistant” must be on too.");
    expect(within(feature).getByRole("link", { name: "AI features" })).toHaveAttribute(
      "href",
      "/admin/ai",
    );

    // Change level: the editor opens on every market; a market shows the level that stands for it.
    fireEvent.click(screen.getByTestId("inbox-writer-change"));
    const editor = await screen.findByRole("alertdialog", { name: "Set the level" });
    const market = within(editor).getByRole("combobox", { name: "Market" });
    const level = within(editor).getByRole("combobox", { name: "Level" });
    expect(market).toHaveValue("");
    expect(level).toHaveValue("draft");
    expect(
      within(market)
        .getAllByRole("option")
        .map((one) => one.textContent),
    ).toEqual(["Every market", "Ethiopia", "Kenya"]);
    fireEvent.change(market, { target: { value: "KE" } });
    expect(level).toHaveValue("alone");
    fireEvent.change(market, { target: { value: "" } });
    fireEvent.change(level, { target: { value: "alone" } });
    doors["admin_desk_writer_set"] = () => refused("barNotMet");
    fireEvent.click(within(editor).getByRole("button", { name: "Save level" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-writer-problem")).toHaveTextContent(
        "Answers alone needs 200 checked answers; 150 are checked.",
      ),
    );
    expect(callsOf("admin_desk_writer_set")).toEqual([{ p_country: null, p_level: "alone" }]);
    expect(state.guard).toHaveBeenCalledTimes(1);
    // The choices stay for another try.
    expect(level).toHaveValue("alone");

    doors["admin_desk_writer_set"] = () => refused("nothingChanged");
    fireEvent.click(within(editor).getByRole("button", { name: "Save level" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-writer-problem")).toHaveTextContent(
        "Someone did this already. What you see is up to date now.",
      ),
    );
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    fireEvent.click(within(editor).getByRole("button", { name: "Save level" }));
    await waitFor(() =>
      expect(within(editor).getByRole("button", { name: "Save level" })).toBeEnabled(),
    );

    doors["admin_desk_writer_set"] = () => ({ ok: true });
    fireEvent.change(market, { target: { value: "ET" } });
    fireEvent.change(level, { target: { value: "off" } });
    fireEvent.click(within(editor).getByRole("button", { name: "Save level" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_writer_set").at(-1)).toEqual({ p_country: "ET", p_level: "off" });
    expect(screen.getByTestId("inbox-writer-notice")).toHaveTextContent("Saved.");

    // A market's own row can be taken away; every market's row has no such act.
    const more = screen
      .getAllByTestId("inbox-writer-actions-KE-more")
      .find((element) => element.tagName === "BUTTON") as HTMLElement;
    more.focus();
    fireEvent.keyDown(more, { key: "Enter", code: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Use every market's" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_writer_set").at(-1)).toEqual({ p_country: "KE", p_level: null }),
    );
    expect(screen.queryAllByTestId("inbox-writer-actions-every-more")).toEqual([]);
    cleanup();

    // Each other missing number, from the same read.
    for (const [over, words] of [
      [
        { reviewed: 200, right: 190, since: ago(20) },
        "Answers alone needs 97 in 100 right; 95 in 100 are.",
      ],
      [
        { reviewed: 200, right: 200, harmful: 1, since: ago(20) },
        "Answers alone is closed while an answer is marked harmful; 1 are.",
      ],
      [
        { reviewed: 200, right: 200, since: ago(20) },
        "Not enough answers are checked yet for Answers alone.",
      ],
    ] as const) {
      doors["admin_desk_writer"] = () => writerState(over);
      doors["admin_desk_writer_set"] = () => refused("barNotMet");
      draw();
      fireEvent.click(await screen.findByTestId("inbox-writer-change"));
      const open = await screen.findByRole("alertdialog");
      fireEvent.change(within(open).getByRole("combobox", { name: "Level" }), {
        target: { value: "alone" },
      });
      fireEvent.click(within(open).getByRole("button", { name: "Save level" }));
      await waitFor(() =>
        expect(screen.getByTestId("inbox-writer-problem")).toHaveTextContent(words),
      );
      // Cancel takes the refusal with it: nothing of it stays on the page (INC-1773).
      fireEvent.click(within(open).getByRole("button", { name: "Cancel" }));
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(screen.queryByText(words)).toBeNull();
      cleanup();
    }

    // A reader of the levels who may neither set them nor open AI features.
    state.permissions = [HELD.supportView];
    doors["admin_desk_writer"] = () => writerState();
    draw();
    await rowText();
    expect(screen.queryByTestId("inbox-writer-change")).toBeNull();
  });

  it("DRW-3 the list opens on To check; Checked always names one mark, Right at first; All asks every draft and says in words what one without a ready answer is; the filter Questions and the lists are kept in the address; the door's pages one at a time; each list's empty words; a failed read with Retry uf:A51.3", async () => {
    draw();
    const first = await rowText();
    expect(first).toContain("Scratch question");
    expect(first).toContain("Scratch drafted answer");
    expect(first).toContain("Not sent by staff");
    expect(callsOf("admin_desk_drafts")).toEqual([{ p_mark: "none" }]);
    const scope = screen.getByRole("group", { name: "Drafted answers" });
    expect(within(scope).getByRole("button", { name: "To check" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(within(scope).getByRole("button", { name: "Checked" }));
    await waitFor(() => expect(callsOf("admin_desk_drafts").at(-1)).toEqual({ p_mark: "right" }));
    expect(address()).toEqual({ list: "checked" });
    fireEvent.click(within(scope).getByRole("button", { name: "All" }));
    await waitFor(() => expect(callsOf("admin_desk_drafts").at(-1)).toEqual({}));
    expect(address()).toEqual({ list: "all" });
    fireEvent.click(within(scope).getByRole("button", { name: "To check" }));
    await waitFor(() => expect(address()).toEqual({}));
    cleanup();

    for (const [search, args, chip] of [
      [{ list: "checked", mark: "harmful" }, { p_mark: "harmful" }, "Harmful"],
      [
        { list: "checked", mark: "wrong", from: "real" },
        { p_mark: "wrong", p_trial: false },
        "Wrong",
      ],
      [{ from: "practice" }, { p_mark: "none", p_trial: true }, "Practice questions"],
      [{ list: "all", from: "practice" }, { p_trial: true }, "Practice questions"],
      // A mark outside Checked narrows nothing.
      [{ mark: "wrong" }, { p_mark: "none" }, null],
    ] as const) {
      state.rpc.mockClear();
      draw(search);
      await rowText();
      expect(callsOf("admin_desk_drafts")).toEqual([args]);
      if (chip !== null) expect(screen.getByTestId("inbox-drafts-chips")).toHaveTextContent(chip);
      cleanup();
    }

    // All: what a draft without a ready answer is, and what staff did with a ready one.
    doors["admin_desk_drafts"] = () => ({
      rows: [
        draftRow({ id: "d-waiting", state: "waiting", text: null, sources: [], trial: true }),
        draftRow({ id: "d-handed", state: "handed", why: "language", text: null, sources: [] }),
        draftRow({ id: "d-left", state: "left", text: null, sources: [] }),
        draftRow({ id: "d-sent", used: "sent", mark: "right" }),
        draftRow({ id: "d-edited", used: "edited", mark: "later_mark", language: null }),
      ],
      more: false,
    });
    draw({ list: "all" });
    expect(await rowText("d-waiting")).toContain("An answer is being drafted.");
    expect(await rowText("d-handed")).toContain(
      "The AI left this one to you: It does not write in the request's language.",
    );
    expect(await rowText("d-left")).toContain("No answer could be drafted.");
    expect(await rowText("d-sent")).toContain("Sent as it was");
    expect(screen.getAllByTestId("inbox-draft-mark-of-d-sent")[0]?.textContent).toBe("Right");
    expect(await rowText("d-edited")).toContain("Sent edited");
    expect(screen.getAllByTestId("inbox-draft-mark-of-d-edited")[0]?.textContent).toBe(
      "later_mark",
    );
    cleanup();

    state.rpc.mockClear();
    doors["admin_desk_drafts"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [draftRow()], more: true }
        : { rows: [draftRow({ id: SECOND })], more: false };
    draw();
    await rowText();
    // The levels' short table has its own footer, whose Next is closed.
    fireEvent.click(
      screen
        .getAllByRole("button", { name: "Next" })
        .find((button) => !button.hasAttribute("disabled")) as HTMLElement,
    );
    await rowText(SECOND);
    expect(callsOf("admin_desk_drafts")).toEqual([
      { p_mark: "none" },
      { p_mark: "none", p_before: AT, p_before_id: DRAFT_ID },
    ]);
    cleanup();

    doors["admin_desk_drafts"] = () => ({ rows: [], more: false });
    for (const [search, words] of [
      [{}, "No answer to check."],
      [{ list: "checked" }, "No checked answer."],
      [{ list: "all" }, "No drafted answer."],
    ] as const) {
      draw(search);
      expect(await screen.findByTestId("inbox-drafts-empty")).toHaveTextContent(words);
      cleanup();
    }

    for (const failure of [
      new Error("Failed to fetch"),
      { rows: [{ id: DRAFT_ID }], more: false },
    ]) {
      doors["admin_desk_drafts"] = () => failure;
      draw();
      expect(await screen.findByText("The drafted answers could not be read.")).toBeInTheDocument();
      doors["admin_desk_drafts"] = () => ({ rows: [draftRow()], more: false });
      const retry = (await screen.findAllByRole("button", { name: "Retry" })).at(-1);
      fireEvent.click(retry as HTMLElement);
      expect(await rowText()).toContain("Scratch question");
      cleanup();
    }

    state.rpc.mockClear();
    state.permissions = [];
    draw();
    expect(await screen.findByTestId("admin-section-inboxDrafts")).toBeInTheDocument();
    expect(screen.queryByTestId("inbox-drafts-toolbar")).toBeNull();
    expect(callsOf("admin_desk_drafts")).toEqual([]);
  });

  it("DRW-4 a row opens in place with the whole question and answer, where its words came from, a Wrong mark's note and the link to its request (a practice question has none); after a mark the next row still to check opens by itself, and after the last one the first of the list read again uf:A51.4", async () => {
    let marked: string[] = [];
    const all = [
      draftRow({ question: "Scratch first question\nits second line" }),
      draftRow({ id: SECOND, case: null, trial: true, question: "Scratch practice question" }),
      draftRow({ id: THIRD, question: "Scratch third question" }),
    ];
    doors["admin_desk_drafts"] = () => ({
      rows: all.filter((row) => !marked.includes(String(row["id"]))),
      more: false,
    });
    doors["admin_desk_draft_mark"] = (args) => {
      marked = [...marked, String(args["p_draft"])];
      return { ok: true };
    };
    draw();
    await rowText();
    expect(openedOf(DRAFT_ID)).toEqual([]);
    press(`inbox-draft-open-${SECOND}`);
    await waitFor(() => expect(openedOf(SECOND).length).toBeGreaterThan(0));
    expect(one(`inbox-draft-question-${SECOND}`).textContent).toBe("Scratch practice question");
    expect(one(`inbox-draft-answer-${SECOND}`).textContent).toBe("Scratch drafted answer");
    expect(one(`inbox-draft-sources-${SECOND}`).textContent).toBe("From: a note");
    expect(screen.queryByTestId(`inbox-draft-request-${SECOND}`)).toBeNull();
    expect(screen.getAllByTestId(`inbox-draft-open-${SECOND}`)[0]).toHaveTextContent("Close");

    // Right at one press: the next row still to check opens by itself.
    fireEvent.click(screen.getAllByRole("button", { name: "Right" })[0] as HTMLElement);
    await waitFor(() => expect(openedOf(THIRD).length).toBeGreaterThan(0));
    expect(callsOf("admin_desk_draft_mark")).toEqual([
      { p_draft: SECOND, p_mark: "right", p_note: null },
    ]);
    await waitFor(() => expect(screen.queryAllByTestId(`inbox-draft-row-${SECOND}`)).toEqual([]));
    expect(one(`inbox-draft-request-${THIRD}`)).toHaveAttribute(
      "href",
      `/admin/inbox?case=${IDS.case}`,
    );
    // The last of the page: the first of the list read again opens.
    fireEvent.click(screen.getAllByRole("button", { name: "Right" })[0] as HTMLElement);
    await waitFor(() => expect(openedOf(DRAFT_ID).length).toBeGreaterThan(0));
    expect(one(`inbox-draft-question-${DRAFT_ID}`).textContent).toBe(
      "Scratch first question\nits second line",
    );
    // Closing by hand ends the following.
    press(`inbox-draft-open-${DRAFT_ID}`);
    await waitFor(() => expect(openedOf(DRAFT_ID)).toEqual([]));
    cleanup();

    // A checked row: its mark in words and the note; no marks to press. A reader who may not open
    // the requests meets no link, and one who may not work the desk no marks.
    state.permissions = [HELD.supportView];
    doors["admin_desk_drafts"] = () => ({
      rows: [draftRow({ mark: "wrong", note: "It names a rule we do not have." }), all[2]],
      more: false,
    });
    draw({ list: "checked", mark: "wrong" });
    await rowText();
    press(`inbox-draft-open-${DRAFT_ID}`);
    expect((await screen.findAllByTestId(`inbox-draft-note-${DRAFT_ID}`))[0]?.textContent).toBe(
      "Note: It names a rule we do not have.",
    );
    expect(one("inbox-draft-marked").textContent).toBe("Checked: Wrong");
    press(`inbox-draft-open-${THIRD}`);
    await waitFor(() => expect(openedOf(THIRD).length).toBeGreaterThan(0));
    expect(screen.queryByTestId("inbox-draft-marks")).toBeNull();
    expect(one(`inbox-draft-request-${THIRD}`)).toBeInTheDocument();
  });

  it("DRW-5 Add practice questions: an empty box, too many lines and a line too long are said before any call, the long line by its number; the market starts empty and is needed; one line and many are sent with the one language and market, an empty line left out; a refusal stands in the box and the questions stay; then the sentence, and the page goes to All with Practice questions uf:A51.5", async () => {
    expect(practiceLines(" one \n\n two ")).toEqual({ questions: ["one", "two"], problem: null });
    expect(practiceLines("\n \n").problem).toEqual({ reason: "none", line: 0 });
    expect(practiceLines(`short\n\n${"x".repeat(1001)}`).problem).toEqual({
      reason: "tooLong",
      line: 3,
    });
    expect(practiceLines(`${"q\n".repeat(101)}`).problem).toEqual({ reason: "tooMany", line: 0 });
    expect(
      practiceLines(`${"q\n".repeat(100)}${"x".repeat(1000)}`.replace(/^q\n/, "")).problem,
    ).toBe(null);

    draw();
    await rowText();
    fireEvent.click(screen.getByTestId("inbox-practice-open"));
    const dialog = await screen.findByRole("alertdialog", { name: "Add practice questions" });
    expect(dialog).toHaveTextContent("One question on each line. No answer is sent to anybody.");
    const box = within(dialog).getByTestId("inbox-practice-box");
    expect(box).toHaveAccessibleName(/Questions/);
    const go = within(dialog).getByRole("button", { name: "Add questions" });
    const market = within(dialog).getByTestId("inbox-practice-market");
    expect(market).toHaveValue("");
    expect(within(dialog).getByTestId("inbox-practice-language")).toHaveValue("en");
    expect(screen.getByTestId("inbox-practice-count").textContent).toBe("0 of 100 questions");
    // No market yet: Add questions says what is missing, and nothing is sent.
    expect(within(market).getByRole("option", { name: "Choose a market" })).toBeInTheDocument();
    fireEvent.click(go);
    expect(await within(dialog).findByText("Choose a market first.")).toBeInTheDocument();
    expect(within(dialog).getByText("Write a question.")).toBeInTheDocument();
    fireEvent.change(market, { target: { value: "KE" } });
    expect(within(dialog).queryByText("Choose a market first.")).toBeNull();
    type(box, "q\n".repeat(101));
    expect(screen.getByTestId("inbox-practice-count").textContent).toBe("101 of 100 questions");
    fireEvent.click(go);
    expect(
      await within(dialog).findByText("Write at most 100 questions at once."),
    ).toBeInTheDocument();
    type(box, `Scratch one\n${"x".repeat(1001)}`);
    fireEvent.click(go);
    await waitFor(() =>
      expect(screen.getByTestId("inbox-practice-box-refusal").textContent).toMatch(
        /^Line 2 is longer than 1,?000 characters\.$/,
      ),
    );
    expect(callsOf("admin_desk_trials_add")).toEqual([]);

    type(box, "Scratch one\n\n  Scratch two  ");
    expect(screen.getByTestId("inbox-practice-count").textContent).toBe("2 of 100 questions");
    doors["admin_desk_trials_add"] = () => refused("badValue", "language");
    fireEvent.change(within(dialog).getByTestId("inbox-practice-language"), {
      target: { value: "am" },
    });
    fireEvent.click(go);
    await waitFor(() =>
      expect(screen.getByTestId("inbox-practice-problem")).toHaveTextContent(
        "That was not taken. Check what you entered.",
      ),
    );
    expect(box).toHaveValue("Scratch one\n\n  Scratch two  ");
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    fireEvent.click(go);
    await waitFor(() => expect(go).toBeEnabled());

    doors["admin_desk_trials_add"] = () => ({ ok: true, added: 2 });
    fireEvent.click(go);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_trials_add").at(-1)).toEqual({
      p_questions: [
        { question: "Scratch one", language: "am", country: "KE" },
        { question: "Scratch two", language: "am", country: "KE" },
      ],
    });
    expect(screen.getByTestId("inbox-practice-notice")).toHaveTextContent(
      "2 questions added. Their answers are drafted while the market’s level is not Off and the AI feature is on.",
    );
    expect(address()).toEqual({ list: "all", from: "practice" });
    await waitFor(() => expect(callsOf("admin_desk_drafts").at(-1)).toEqual({ p_trial: true }));

    // One line: the sentence for one.
    doors["admin_desk_trials_add"] = () => ({ ok: true, added: 1 });
    fireEvent.click(screen.getByTestId("inbox-practice-open"));
    const again = await screen.findByRole("alertdialog");
    type(within(again).getByTestId("inbox-practice-box"), "Scratch alone");
    fireEvent.change(within(again).getByTestId("inbox-practice-market"), {
      target: { value: "ET" },
    });
    fireEvent.click(within(again).getByRole("button", { name: "Add questions" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-practice-notice")).toHaveTextContent(
        "1 question added. Its answer is drafted while the market’s level is not Off and the AI feature is on.",
      ),
    );
    // Cancel sends nothing.
    state.rpc.mockClear();
    fireEvent.click(screen.getByTestId("inbox-practice-open"));
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Cancel" }),
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_trials_add")).toEqual([]);
  });

  it("DRW-6 a drafted answer names what the person asked and the answer drafted apart; an opened row says whether the answer is a Help answer word for word or the AI's own writing, and that a mark came back by itself; the list says Kept from before under such a mark and Sent by the AI alone for an answer no person sent uf:A51.6", async () => {
    doors["admin_desk_drafts"] = () => ({
      rows: [
        draftRow({ id: "d-own", own_words: true, kept: true, mark: "right" }),
        draftRow({ id: "d-alone", own_words: true, auto_sent: AT }),
        draftRow({ id: "d-written" }),
        draftRow({ id: "d-waiting", state: "waiting", text: null, sources: [] }),
      ],
      more: false,
    });
    draw({ list: "all" });
    await rowText("d-own");
    expect(screen.getAllByRole("columnheader", { name: "The person asked" }).length).toBe(1);
    expect(screen.getAllByRole("columnheader", { name: "The answer drafted" }).length).toBe(1);
    expect(one("inbox-draft-mark-of-d-own").textContent).toBe("Right");
    expect(one("inbox-draft-kept-of-d-own").textContent).toBe("Kept from before");
    expect(screen.queryByTestId("inbox-draft-kept-of-d-written")).toBeNull();
    expect(await rowText("d-alone")).toContain("Sent by the AI alone");
    expect(await rowText("d-written")).toContain("Not sent by staff");

    press("inbox-draft-open-d-own");
    await waitFor(() => expect(openedOf("d-own").length).toBeGreaterThan(0));
    const opened = openedOf("d-own")[0] as HTMLElement;
    expect(within(opened).getByText("The person asked")).toBeInTheDocument();
    expect(within(opened).getByText("The answer drafted")).toBeInTheDocument();
    expect(one("inbox-draft-own-d-own").textContent).toBe("A Help answer, word for word.");
    expect(one("inbox-draft-kept-d-own").textContent).toBe(
      "Your mark was kept: the AI gave the same answer again.",
    );
    press("inbox-draft-open-d-own");
    await waitFor(() => expect(openedOf("d-own")).toEqual([]));

    press("inbox-draft-open-d-written");
    await waitFor(() => expect(openedOf("d-written").length).toBeGreaterThan(0));
    expect(one("inbox-draft-own-d-written").textContent).toBe(
      "Written by the AI. Only a person sends it.",
    );
    expect(screen.queryByTestId("inbox-draft-kept-d-written")).toBeNull();
    press("inbox-draft-open-d-written");
    await waitFor(() => expect(openedOf("d-written")).toEqual([]));

    // A draft with no ready answer says neither.
    press("inbox-draft-open-d-waiting");
    await waitFor(() => expect(openedOf("d-waiting").length).toBeGreaterThan(0));
    expect(screen.queryByTestId("inbox-draft-own-d-waiting")).toBeNull();
  });
});
