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
import { formatDate } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { AnswersSearch } from "@/lib/inbox-search";

import {
  AT,
  HELD,
  PAST,
  deskAnswer,
  noteRow,
  proposalRow,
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
// The site's markets, as the shell's one read hands them (the page asks for their codes alone).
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

import { answerKey } from "./answer-key";
import { AnswersPage } from "./answers-page";

/** The doors' answers by name; a test replaces one. */
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

/** The page with the address in a host's state: `?view=` and `?topic=` move as the page asks. */
function Host({ first }: { first: AnswersSearch }) {
  const [search, setSearch] = useState(first);
  return <AnswersPage search={search} onSearch={setSearch} />;
}
function draw(first: AnswersSearch = {}) {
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
const KEY = "how_do_i_post";
const rowText = async (language = "en") =>
  (await screen.findAllByTestId(`inbox-answer-row-${KEY}-${language}`))
    .map((row) => row.textContent)
    .join(" ");
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
/** Opens a row's three-dots menu. */
async function menu(language = "en") {
  await rowText(language);
  const button = screen
    .getAllByTestId(`inbox-answer-actions-${KEY}-${language}-more`)
    .find((element) => element.tagName === "BUTTON");
  if (button === undefined) throw new Error("the row's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  return (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
}

const SUGGESTED = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const SUGGESTED_KE = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const suggestedText = async (id = SUGGESTED) =>
  (await screen.findAllByTestId(`inbox-suggested-row-${id}`))
    .map((row) => row.textContent)
    .join(" ");
const noteText = async (key = "note_scratch") =>
  (await screen.findAllByTestId(`inbox-note-row-${key}`)).map((row) => row.textContent).join(" ");
/** Opens the three-dots menu of this test id. */
async function menuOf(testid: string) {
  const button = (await screen.findAllByTestId(testid)).find(
    (element) => element.tagName === "BUTTON",
  );
  if (button === undefined) throw new Error("the row's actions are missing");
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  return (await screen.findAllByRole("menuitem")).map((item) => item.textContent);
}
const suggestedMenu = () => menuOf(`inbox-suggested-actions-${SUGGESTED}-more`);
const noteMenu = (key = "note_scratch") => menuOf(`inbox-note-actions-${key}-more`);

beforeEach(() => {
  state.error = null;
  state.permissions = [HELD.answers];
  state.languages = [
    { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 1 },
    { code: "am", name_en: "Amharic", name_native: "Amharic", rtl: false, sort: 2 },
    { code: "om", name_en: "Oromo", name_native: "Oromo", rtl: false, sort: 3 },
  ];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  doors = {
    admin_desk_answers: () => [
      deskAnswer(),
      deskAnswer({ language: "am", question: "Scratch second-language question", on: false }),
    ],
    admin_help_topics: () => [],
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

/** The order and who approved it are left out at first: Columns, Show all brings them. */
async function everyColumn() {
  fireEvent.click(await screen.findByTestId("inbox-answers-columns"));
  fireEvent.click(await screen.findByTestId("inbox-answers-columns-all"));
  fireEvent.click(await screen.findByTestId("inbox-answers-columns-done"));
}

describe("Help answers (lovable-lx2 part 2a; lovable-lx6)", () => {
  it("APA-1 the list has one row for each question in each language, with its state and who approved it; the page says what it is for uf:A47.1", async () => {
    draw();
    expect(await rowText()).not.toContain("Scratch staff");
    await everyColumn();
    const english = await rowText();
    expect(english).toContain("How do I post?");
    expect(english).toContain("English");
    expect(english).toContain("Choose Post listing.");
    expect(english).toContain("On");
    expect(english).toContain("Scratch staff");
    const second = await rowText("am");
    expect(second).toContain("Scratch second-language question");
    expect(second).toContain("Amharic");
    expect(second).toContain("Off");
    expect(screen.getByTestId("inbox-purpose")).toHaveTextContent(
      "Help answers and topics, in every language of the site.",
    );
    expect(callsOf("admin_desk_answers")).toHaveLength(1);
  });

  it("APA-2 the empty list and a failed read with Retry uf:A47.1", async () => {
    doors["admin_desk_answers"] = () => [];
    draw();
    expect(await screen.findByTestId("inbox-answers-empty")).toHaveTextContent(
      "No Help answer yet.",
    );
    cleanup();
    doors["admin_desk_answers"] = () => new Error("Failed to fetch");
    draw();
    expect(await screen.findByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.getByText("The answers could not be read.")).toBeInTheDocument();
  });

  it("APA-3 New answer is written in English and its key is made from the question by code, never typed uf:A47.2", async () => {
    draw();
    await rowText();
    fireEvent.click(screen.getByRole("button", { name: "New answer" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByRole("textbox", { name: /Language/ })).toHaveValue("English");
    expect(within(dialog).getByRole("textbox", { name: /Language/ })).toHaveAttribute("readonly");
    // No box takes a key.
    expect(within(dialog).getAllByRole("textbox")).toHaveLength(3);
    type(within(dialog).getByRole("textbox", { name: /Question/ }), "  Where is my ad?  ");
    type(within(dialog).getByRole("textbox", { name: /Answer/ }), "Open My listings.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_answer_set")).toEqual([
        {
          p_key: "where_is_my_ad",
          p_language: "en",
          p_question: "Where is my ad?",
          p_answer: "Open My listings.",
          p_on: true,
        },
      ]),
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(screen.getByTestId("inbox-answers-notice")).toHaveTextContent("Saved.");
    expect(state.guard).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(callsOf("admin_desk_answers")).toHaveLength(2));
  });

  it("APA-10 a new question whose key is on the list already is refused before any call, so it never writes over the answer that stands uf:A47.4", async () => {
    draw();
    await rowText();
    fireEvent.click(screen.getByRole("button", { name: "New answer" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("Write the question and its answer in English first.");
    type(within(dialog).getByRole("textbox", { name: /Question/ }), "How do I post!");
    type(within(dialog).getByRole("textbox", { name: /Answer/ }), "Another answer.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    expect(screen.getByTestId("inbox-answer-question-refusal")).toHaveTextContent(
      "This question is on the list already. Change its answer there.",
    );
    expect(callsOf("admin_desk_answer_set")).toEqual([]);
  });

  it("APA-4 Change keeps every stored field and sends what was changed; Switch off sends the same answer, off; Add a language offers only the site's languages the question lacks uf:A47.2", async () => {
    draw();
    await rowText();
    fireEvent.click(
      present(
        screen
          .getAllByRole("button", { name: /Change answer/ })
          .find((button) => button.getAttribute("data-testid")?.includes(`${KEY}-en`)),
      ),
    );
    let dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByRole("textbox", { name: /Question/ })).toHaveValue("How do I post?");
    expect(within(dialog).getByRole("switch", { name: /Shown and given/ })).toBeChecked();
    type(
      within(dialog).getByRole("textbox", { name: /Answer/ }),
      "Choose Post listing, then follow the steps.",
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_answer_set")).toEqual([
        {
          p_key: KEY,
          p_language: "en",
          p_question: "How do I post?",
          p_answer: "Choose Post listing, then follow the steps.",
          p_on: true,
        },
      ]),
    );
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

    expect(await menu()).toEqual(["Switch off", "Change placement", "Add a language"]);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Switch off" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_answer_set")[1]).toEqual({
        p_key: KEY,
        p_language: "en",
        p_question: "How do I post?",
        p_answer: "Choose Post listing.",
        p_on: false,
      }),
    );
    expect(await menu("am")).toEqual(["Switch on", "Change placement", "Add a language"]);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Add a language" }));
    dialog = await screen.findByRole("alertdialog");
    const language = within(dialog).getByRole("combobox", { name: /Language/ });
    expect(
      within(language)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["Oromo"]);
    type(within(dialog).getByRole("textbox", { name: /Question/ }), "Scratch third question");
    type(within(dialog).getByRole("textbox", { name: /Answer/ }), "Scratch third answer");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_answer_set")[2]).toEqual({
        p_key: KEY,
        p_language: "om",
        p_question: "Scratch third question",
        p_answer: "Scratch third answer",
        p_on: true,
      }),
    );
  });

  it("APA-5 Delete says it removes every language, and removes the question by its key uf:A47.3", async () => {
    draw();
    await rowText();
    fireEvent.click(
      present(
        screen
          .getAllByRole("button", { name: /Delete answer/ })
          .find((button) => button.getAttribute("data-testid")?.includes(`${KEY}-en`)),
      ),
    );
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("How do I post?");
    expect(dialog).toHaveTextContent("This removes the question and its answer in every language.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_answer_delete")).toEqual([]);
    fireEvent.click(
      present(
        screen
          .getAllByRole("button", { name: /Delete answer/ })
          .find((button) => button.getAttribute("data-testid")?.includes(`${KEY}-en`)),
      ),
    );
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Delete answer" }),
    );
    await waitFor(() => expect(callsOf("admin_desk_answer_delete")).toEqual([{ p_key: KEY }]));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });

  it("APA-6 the limits are said before any call: a blank or over-long question or answer, and a question that leaves no key; unknownKey says the answer is gone and reads the list again uf:A47.4", async () => {
    draw();
    await rowText();
    fireEvent.click(screen.getByRole("button", { name: "New answer" }));
    let dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    expect(screen.getByTestId("inbox-answer-question-refusal")).toHaveTextContent(
      "Write a question of 1 to 280 characters with at least one Latin letter or digit.",
    );
    expect(screen.getByTestId("inbox-answer-answer-refusal")).toHaveTextContent(
      "Write an answer of 1 to 2000 characters.",
    );
    type(within(dialog).getByRole("textbox", { name: /Question/ }), "x".repeat(281));
    type(within(dialog).getByRole("textbox", { name: /Answer/ }), "x".repeat(2001));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    expect(within(dialog).getByRole("textbox", { name: /Question/ })).toBeInvalid();
    expect(within(dialog).getByRole("textbox", { name: /Answer/ })).toBeInvalid();
    type(within(dialog).getByRole("textbox", { name: /Question/ }), "???");
    type(within(dialog).getByRole("textbox", { name: /Answer/ }), "x".repeat(2000));
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    expect(within(dialog).getByRole("textbox", { name: /Question/ })).toBeInvalid();
    expect(within(dialog).getByRole("textbox", { name: /Answer/ })).toBeValid();
    expect(callsOf("admin_desk_answer_set")).toEqual([]);
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

    doors["admin_desk_answer_delete"] = () => refused("unknownKey");
    fireEvent.click(
      present(
        screen
          .getAllByRole("button", { name: /Delete answer/ })
          .find((button) => button.getAttribute("data-testid")?.includes(`${KEY}-en`)),
      ),
    );
    dialog = await screen.findByRole("alertdialog");
    const reads = callsOf("admin_desk_answers").length;
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete answer" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-answer-delete-problem")).toHaveTextContent(
        "This is no longer available.",
      ),
    );
    await waitFor(() => expect(callsOf("admin_desk_answers").length).toBeGreaterThan(reads));
  });

  it("APA-7 the door's refusal of a save stands in the editor and the typed words stay uf:A47.4", async () => {
    doors["admin_desk_answer_set"] = () => refused("nothingChanged");
    draw();
    await rowText();
    fireEvent.click(screen.getByRole("button", { name: "New answer" }));
    const dialog = await screen.findByRole("alertdialog");
    type(within(dialog).getByRole("textbox", { name: /Question/ }), "How do I pay?");
    type(within(dialog).getByRole("textbox", { name: /Answer/ }), "Choose Post listing.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-answer-problem")).toHaveTextContent(
        "Someone did this already. What you see is up to date now.",
      ),
    );
    expect(within(dialog).getByRole("textbox", { name: /Answer/ })).toHaveValue(
      "Choose Post listing.",
    );
  });

  it("APA-8 a key is made by code: lower case, one underscore for every run of other characters, a letter first, at most 64 characters; none where the question leaves nothing uf:A47.2", () => {
    expect(answerKey("How do I post?")).toBe("how_do_i_post");
    expect(answerKey("  Où est   mon annonce ?")).toBe("ou_est_mon_annonce");
    expect(answerKey("24 hours?")).toBe("q_24_hours");
    expect(answerKey("a")).toBeNull();
    expect(answerKey("???")).toBeNull();
    expect(answerKey("")).toBeNull();
    const long = answerKey("word ".repeat(40));
    expect(long).toMatch(/^[a-z][a-z0-9_]{1,63}$/);
    expect(long?.endsWith("_")).toBe(false);
  });

  it("APA-9 a person who may not read the answers gets no list and no read uf:A47.1", () => {
    state.permissions = [HELD.supportView];
    draw();
    expect(screen.queryByTestId("inbox-answers-toolbar")).toBeNull();
    expect(screen.queryByRole("button", { name: "New answer" })).toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("LXQ-1 each answer says its place: its topic by name, or Staff only without one, its order and its markets by name, or Every market uf:A47.1", async () => {
    doors["admin_help_topics"] = () => [topicRow()];
    doors["admin_desk_answers"] = () => [
      deskAnswer({ topic: "scratch_topic", sort: 30, countries: ["ET", "KE"] }),
      deskAnswer({ language: "am", question: "Scratch second-language question" }),
    ];
    draw();
    await waitFor(async () => expect(await rowText()).toContain("Scratch topic"));
    await everyColumn();
    const placed = await rowText();
    expect(placed).toContain("30");
    expect(placed).toContain("Ethiopia, Kenya");
    const bare = await rowText("am");
    expect(bare).toContain("Staff only, not on the Help page");
    expect(bare).toContain("Every market");
  });

  it("LXQ-2 the filter Topic is kept in the address and shows that topic's answers alone; a topic the read lacks is no filter, and a failed topics read is said with Retry, the keys standing meanwhile uf:A47.1", async () => {
    doors["admin_help_topics"] = () => [topicRow()];
    doors["admin_desk_answers"] = () => [
      deskAnswer({ topic: "scratch_topic" }),
      deskAnswer({ language: "am", question: "Scratch second-language question" }),
    ];
    draw({ topic: "scratch_topic" });
    await waitFor(async () => expect(await rowText()).toContain("Scratch topic"));
    await waitFor(() => expect(screen.queryByTestId(`inbox-answer-row-${KEY}-am`)).toBeNull());
    expect(screen.getByTestId("inbox-answers-chips")).toHaveTextContent("Scratch topic");
    cleanup();

    draw({ topic: "scratch_none" });
    await rowText();
    expect(await rowText("am")).toContain("Staff only");
    cleanup();

    doors["admin_help_topics"] = () => new Error("Failed to fetch");
    draw({ topic: "scratch_topic" });
    expect(await rowText()).toContain("scratch_topic");
    expect(await rowText("am")).toContain("Staff only");
    // The toolbar keeps its Filters (TBF-1); with no topic read, the address's topic narrows nothing.
    expect(screen.getByTestId("inbox-answers-filters")).toBeInTheDocument();
    const unread = screen.getByTestId("inbox-topics-unread");
    expect(unread).toHaveTextContent("The Help topics could not be read.");
    doors["admin_help_topics"] = () => [topicRow()];
    fireEvent.click(within(unread).getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-topics-unread")).toBeNull());
    await waitFor(async () => expect(await rowText()).toContain("Scratch topic"));
  });

  it("LXQ-3 Answers and Topics are two views in the address: Answers is current at first with New answer, Topics with Add topic and the topics' list uf:A47.5", async () => {
    doors["admin_help_topics"] = () => [topicRow()];
    draw();
    await rowText();
    const views = screen.getByTestId("inbox-answers-views");
    expect(within(views).getByRole("link", { name: "Answers" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const topics = within(views).getByRole("link", { name: "Topics" });
    expect(topics).toHaveAttribute("href", "/admin/inbox/answers?view=topics");
    expect(topics).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("button", { name: "New answer" })).toBeInTheDocument();
    cleanup();

    draw({ view: "topics" });
    expect(await screen.findAllByTestId("inbox-topic-row-scratch_topic")).not.toHaveLength(0);
    const second = screen.getByTestId("inbox-answers-views");
    expect(within(second).getByRole("link", { name: "Topics" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(second).getByRole("link", { name: "Answers" }).getAttribute("href")).toMatch(
      /^\/admin\/inbox\/answers\??$/,
    );
    expect(screen.getByRole("button", { name: "Add topic" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "New answer" })).toBeNull();
    expect(screen.queryByTestId(`inbox-answer-row-${KEY}-en`)).toBeNull();
  });

  it("LXP-4 Change placement opens the place of every language of the question and sends it once through the second sign-in; the door's refusal stands in the editor with the typed words, and a cancelled second sign-in says nothing uf:A47.7", async () => {
    doors["admin_help_topics"] = () => [topicRow()];
    expect(await (async () => (draw(), menu()))()).toContain("Change placement");
    fireEvent.click(await screen.findByRole("menuitem", { name: "Change placement" }));
    const dialog = await screen.findByTestId("inbox-answer-place");
    expect(dialog).toHaveTextContent("Place this answer");
    // Both languages of the question have their own words.
    expect(within(dialog).getByTestId("inbox-answer-place-button-en")).toBeInTheDocument();
    expect(within(dialog).getByTestId("inbox-answer-place-button-am")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByTestId("inbox-answer-place-topic"), {
      target: { value: "scratch_topic" },
    });
    type(within(dialog).getByTestId("inbox-answer-place-order"), "20");

    doors["admin_desk_answer_place"] = () => refused("badValue", "step");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    expect(await screen.findByTestId("inbox-answer-place-problem")).toHaveTextContent(
      "Use a path of our own site beginning with one /.",
    );
    expect(within(dialog).getByTestId("inbox-answer-place-order")).toHaveValue("20");

    state.guard.mockImplementationOnce(async () => {
      throw new StepUpCancelled();
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(2));
    expect(callsOf("admin_desk_answer_place")).toHaveLength(1);
    expect(screen.getByTestId("inbox-answer-place")).toBeInTheDocument();

    doors["admin_desk_answer_place"] = () => ({ ok: true });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save answer" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-answer-place")).toBeNull());
    expect(callsOf("admin_desk_answer_place").at(-1)).toEqual({
      p_key: KEY,
      p_topic: "scratch_topic",
      p_sort: 20,
      p_step: null,
      p_buttons: {},
      p_countries: [],
    });
    expect(await screen.findByTestId("inbox-answers-notice")).toHaveTextContent(
      en["admin.inbox.answers.done"],
    );
  });
  it("LXS-1 Help answers has four views in the address; Suggested lists each suggested answer with how many people asked, its market and its first and last day, the open ones at first; Open, Used and Dropped are kept in the address; the door's pages one at a time; each state's empty words; a failed read with Retry uf:A47.8", async () => {
    doors["admin_desk_proposals"] = () => ({
      rows: [proposalRow(), proposalRow({ id: SUGGESTED_KE, country: "KE", times: 12 })],
      more: false,
    });
    draw({ view: "suggested" });
    const first = await suggestedText();
    expect(first).toContain("Scratch suggested question");
    expect(first).toContain("Scratch suggested answer");
    expect(first).toContain("3");
    expect(first).toContain("Every market");
    expect(first).toContain(formatDate("day", PAST, "en"));
    expect(first).toContain(formatDate("day", AT, "en"));
    expect(await suggestedText(SUGGESTED_KE)).toContain("Kenya");
    expect(callsOf("admin_desk_proposals")).toEqual([{ p_state: "open" }]);
    const views = screen.getByTestId("inbox-answers-views");
    expect(
      within(views)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")?.replace(/\?$/, "")]),
    ).toEqual([
      ["Answers", "/admin/inbox/answers"],
      ["Topics", "/admin/inbox/answers?view=topics"],
      ["Suggested", "/admin/inbox/answers?view=suggested"],
      ["Notes", "/admin/inbox/answers?view=notes"],
    ]);
    expect(within(views).getByRole("link", { name: "Suggested" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.queryByRole("button", { name: "New answer" })).toBeNull();
    const scope = screen.getByRole("group", { name: "State" });
    expect(within(scope).getByRole("button", { name: "Open" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(within(scope).getByRole("button", { name: "Used" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_proposals").at(-1)).toEqual({ p_state: "taken" }),
    );
    fireEvent.click(within(scope).getByRole("button", { name: "Open" }));
    await waitFor(() =>
      expect(callsOf("admin_desk_proposals").at(-1)).toEqual({ p_state: "open" }),
    );
    cleanup();

    // A used or a dropped one has no act.
    state.rpc.mockClear();
    doors["admin_desk_proposals"] = () => ({
      rows: [proposalRow({ state: "dropped" })],
      more: false,
    });
    draw({ view: "suggested", state: "dropped" });
    await suggestedText();
    expect(callsOf("admin_desk_proposals")).toEqual([{ p_state: "dropped" }]);
    expect(screen.queryAllByTestId(`inbox-suggested-actions-${SUGGESTED}-more`)).toEqual([]);
    cleanup();

    state.rpc.mockClear();
    doors["admin_desk_proposals"] = (args) =>
      args["p_before"] === undefined
        ? { rows: [proposalRow()], more: true }
        : { rows: [proposalRow({ id: SUGGESTED_KE })], more: false };
    draw({ view: "suggested" });
    await suggestedText();
    fireEvent.click(screen.getAllByRole("button", { name: "Next" })[0] as HTMLElement);
    await suggestedText(SUGGESTED_KE);
    expect(callsOf("admin_desk_proposals")).toEqual([
      { p_state: "open" },
      { p_state: "open", p_before: AT, p_before_id: SUGGESTED },
    ]);
    cleanup();

    doors["admin_desk_proposals"] = () => ({ rows: [], more: false });
    for (const [search, words] of [
      [{ view: "suggested" }, "No suggested answer."],
      [{ view: "suggested", state: "taken" }, "No used suggested answer."],
      [{ view: "suggested", state: "dropped" }, "No dropped suggested answer."],
    ] as const) {
      draw(search);
      expect(await screen.findByTestId("inbox-suggested-empty")).toHaveTextContent(words);
      cleanup();
    }

    for (const failure of [
      new Error("Failed to fetch"),
      { rows: [{ id: SUGGESTED }], more: false },
    ]) {
      doors["admin_desk_proposals"] = () => failure;
      draw({ view: "suggested" });
      expect(
        await screen.findByText("The suggested answers could not be read."),
      ).toBeInTheDocument();
      doors["admin_desk_proposals"] = () => ({ rows: [proposalRow()], more: false });
      fireEvent.click(
        (await screen.findAllByRole("button", { name: "Retry" })).at(-1) as HTMLElement,
      );
      expect(await suggestedText()).toContain("Scratch suggested question");
      cleanup();
    }
  });

  it("LXS-2 Add Help answer opens the new-answer editor with both texts and the switch on and locked; saved, the suggestion is closed as used with that key and Change placement opens with its market chosen, which Cancel leaves; Add note does the same with the note's editor; a close that fails says the answer is saved and offers the close alone again; a refused save closes nothing; Drop suggestion asks once; the answers' and the topics' failed reads are said with Retry uf:A47.9", async () => {
    doors["admin_help_topics"] = () => [topicRow()];
    doors["admin_desk_proposals"] = () => ({
      rows: [proposalRow({ country: "KE" })],
      more: false,
    });
    let closes: unknown = { ok: true };
    doors["admin_desk_proposal_close"] = () => closes;
    const made = answerKey("Scratch suggested question");
    draw({ view: "suggested" });
    expect(await suggestedMenu()).toEqual(["Add Help answer", "Add note", "Drop suggestion"]);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Add Help answer" }));
    const editor = await screen.findByTestId("inbox-answer-editor");
    expect(within(editor).getByTestId("inbox-answer-question")).toHaveValue(
      "Scratch suggested question",
    );
    expect(within(editor).getByTestId("inbox-answer-answer")).toHaveValue(
      "Scratch suggested answer",
    );
    const on = within(editor).getByTestId("inbox-answer-on");
    expect(on).toBeChecked();
    expect(on).toBeDisabled();

    // A refused save stands in the editor and closes nothing.
    doors["admin_desk_answer_set"] = () => refused("badValue", "answer");
    fireEvent.click(within(editor).getByRole("button", { name: "Save answer" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-answer-problem")).toHaveTextContent(
        "Write an answer of 1 to 2000 characters.",
      ),
    );
    expect(callsOf("admin_desk_proposal_close")).toEqual([]);

    // Saved; the close fails: the answer is saved, and the close alone is offered again.
    doors["admin_desk_answer_set"] = () => ({ ok: true });
    closes = new Error("Failed to fetch");
    fireEvent.click(within(editor).getByRole("button", { name: "Save answer" }));
    const unclosed = await screen.findByTestId("inbox-suggested-unclosed");
    expect(unclosed).toHaveTextContent(
      "The answer is saved, but the suggested answer is still open.",
    );
    expect(screen.queryByTestId("inbox-answer-editor")).toBeNull();
    expect(screen.queryByTestId("inbox-answer-place")).toBeNull();
    expect(callsOf("admin_desk_answer_set").at(-1)).toEqual({
      p_key: made,
      p_language: "en",
      p_question: "Scratch suggested question",
      p_answer: "Scratch suggested answer",
      p_on: true,
    });
    closes = { ok: true };
    fireEvent.click(within(unclosed).getByRole("button", { name: "Close it again" }));
    const place = await screen.findByTestId("inbox-answer-place");
    expect(callsOf("admin_desk_proposal_close")).toEqual([
      { p_proposal: SUGGESTED, p_outcome: "taken", p_key: made },
      { p_proposal: SUGGESTED, p_outcome: "taken", p_key: made },
    ]);
    // The answer was not saved twice.
    expect(callsOf("admin_desk_answer_set")).toHaveLength(2);
    expect(screen.queryByTestId("inbox-suggested-unclosed")).toBeNull();
    // The suggestion's market is chosen; Cancel leaves the answer saved and places nothing.
    expect(within(place).getByTestId("inbox-answer-place-markets-KE")).toBeChecked();
    expect(within(place).getByTestId("inbox-answer-place-markets-ET")).not.toBeChecked();
    fireEvent.click(within(place).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-answer-place")).toBeNull());
    expect(callsOf("admin_desk_answer_place")).toEqual([]);
    cleanup();

    // Saved and closed at once: the placement opens, and its save is sent.
    state.rpc.mockClear();
    draw({ view: "suggested" });
    await suggestedMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Add Help answer" }));
    fireEvent.click(
      within(await screen.findByTestId("inbox-answer-editor")).getByRole("button", {
        name: "Save answer",
      }),
    );
    const placed = await screen.findByTestId("inbox-answer-place");
    expect(callsOf("admin_desk_proposal_close")).toEqual([
      { p_proposal: SUGGESTED, p_outcome: "taken", p_key: made },
    ]);
    fireEvent.change(within(placed).getByTestId("inbox-answer-place-topic"), {
      target: { value: "scratch_topic" },
    });
    fireEvent.click(within(placed).getByTestId("inbox-answer-place-save"));
    await waitFor(() => expect(screen.queryByTestId("inbox-answer-place")).toBeNull());
    expect(callsOf("admin_desk_answer_place")).toEqual([
      {
        p_key: made,
        p_topic: "scratch_topic",
        p_sort: 0,
        p_step: null,
        p_buttons: {},
        p_countries: ["KE"],
      },
    ]);
    cleanup();

    // Add note: both texts and the market filled, the switch on and locked; then the close.
    state.rpc.mockClear();
    closes = refused("unknownKey");
    draw({ view: "suggested" });
    await suggestedMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Add note" }));
    const note = await screen.findByTestId("inbox-note-editor");
    expect(within(note).getByTestId("inbox-note-text")).toHaveValue(
      "Scratch suggested question\nScratch suggested answer",
    );
    expect(within(note).getByTestId("inbox-note-markets-KE")).toBeChecked();
    expect(within(note).getByTestId("inbox-note-on")).toBeChecked();
    expect(within(note).getByTestId("inbox-note-on")).toBeDisabled();
    fireEvent.click(within(note).getByRole("button", { name: "Save note" }));
    const open = await screen.findByTestId("inbox-suggested-unclosed");
    expect(open).toHaveTextContent("The note is saved, but the suggested answer is still open.");
    expect(screen.getByTestId("inbox-suggested-close-problem")).toHaveTextContent(
      "The suggested answer is gone, or what you made of it is switched off.",
    );
    const [saved] = callsOf("admin_desk_note_set") as { p_key: string }[];
    expect(saved).toEqual({
      p_key: saved?.p_key,
      p_text: "Scratch suggested question\nScratch suggested answer",
      p_countries: ["KE"],
      p_on: true,
    });
    expect(saved?.p_key).toMatch(/^note_[0-9a-f]{12}$/);
    expect(callsOf("admin_desk_proposal_close")).toEqual([
      { p_proposal: SUGGESTED, p_outcome: "taken", p_key: saved?.p_key },
    ]);
    closes = { ok: true };
    fireEvent.click(within(open).getByRole("button", { name: "Close it again" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-suggested-unclosed")).toBeNull());
    // A note has no placement.
    expect(screen.queryByTestId("inbox-answer-place")).toBeNull();
    cleanup();

    // Drop suggestion asks once; Cancel sends nothing; a refusal stands in the confirm.
    state.rpc.mockClear();
    draw({ view: "suggested" });
    await suggestedMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Drop suggestion" }));
    const drop = await screen.findByRole("alertdialog", { name: "Drop this suggested answer?" });
    expect(drop).toHaveTextContent("Scratch suggested question");
    expect(drop).toHaveTextContent("It leaves the open list. Help is not changed.");
    fireEvent.click(within(drop).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_proposal_close")).toEqual([]);
    await suggestedMenu();
    fireEvent.click(await screen.findByRole("menuitem", { name: "Drop suggestion" }));
    closes = refused("nothingChanged");
    const again = await screen.findByRole("alertdialog");
    fireEvent.click(within(again).getByRole("button", { name: "Drop suggestion" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-suggested-drop-problem")).toHaveTextContent(
        "This suggested answer was already used or dropped.",
      ),
    );
    closes = { ok: true };
    fireEvent.click(within(again).getByRole("button", { name: "Drop suggestion" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_proposal_close").at(-1)).toEqual({
      p_proposal: SUGGESTED,
      p_outcome: "dropped",
    });
    cleanup();

    // The two reads the acts need: each failure is said above the list, with Retry.
    doors["admin_desk_answers"] = () => new Error("Failed to fetch");
    doors["admin_help_topics"] = () => new Error("Failed to fetch");
    draw({ view: "suggested" });
    const failed = await screen.findByTestId("inbox-suggested-answers-failed");
    expect(failed).toHaveTextContent("The answers could not be read.");
    expect(await screen.findByTestId("inbox-topics-unread")).toHaveTextContent(
      "The Help topics could not be read.",
    );
    await suggestedMenu();
    expect(await screen.findByRole("menuitem", { name: "Add Help answer" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    doors["admin_desk_answers"] = () => [deskAnswer()];
    doors["admin_help_topics"] = () => [topicRow()];
    fireEvent.click(within(failed).getByRole("button", { name: "Retry" }));
    fireEvent.click(
      within(screen.getByTestId("inbox-topics-unread")).getByRole("button", { name: "Retry" }),
    );
    await waitFor(() => expect(screen.queryByTestId("inbox-suggested-answers-failed")).toBeNull());
    await waitFor(() => expect(screen.queryByTestId("inbox-topics-unread")).toBeNull());
  });

  it("LXS-3 Notes says what a note is and lists each with its markets, On or Off and when it was set; Add note makes its key by code, never from the words; a blank note is refused before any call and a link off the site in the door's words; Change note keeps every stored field; Switch off, and Delete note, which asks once; empty, and a failed read with Retry uf:A47.10", async () => {
    doors["admin_desk_notes"] = () => [
      noteRow(),
      noteRow({ key: "note_second", text: "Scratch second note", countries: ["KE"], on: false }),
    ];
    draw({ view: "notes" });
    const first = await noteText();
    expect(screen.getByTestId("inbox-notes-intro")).toHaveTextContent(
      "Facts only the AI reads when it writes an answer.",
    );
    expect(first).toContain("Scratch note");
    expect(first).toContain("Every market");
    expect(first).toContain("On");
    expect(first).toContain(formatDate("dayTime", AT, "en"));
    // The key is never shown.
    expect(first).not.toContain("note_scratch");
    const second = await noteText("note_second");
    expect(second).toContain("Kenya");
    expect(second).toContain("Off");
    expect(
      within(screen.getByTestId("inbox-answers-views")).getByRole("link", { name: "Notes" }),
    ).toHaveAttribute("aria-current", "page");

    fireEvent.click(screen.getByRole("button", { name: "Add note" }));
    const editor = await screen.findByTestId("inbox-note-editor");
    const box = within(editor).getByTestId("inbox-note-text");
    expect(box).toHaveAccessibleName(/Note/);
    fireEvent.click(within(editor).getByRole("button", { name: "Save note" }));
    expect(
      await within(editor).findByText("Write a note of 1 to 2000 characters."),
    ).toBeInTheDocument();
    type(box, "x".repeat(2001));
    fireEvent.click(within(editor).getByRole("button", { name: "Save note" }));
    expect(callsOf("admin_desk_note_set")).toEqual([]);
    // A note in any script saves: its key is not made from its words.
    type(box, "  ማስታወሻ  ");
    doors["admin_desk_note_set"] = () => refused("linkNotAllowed");
    fireEvent.click(within(editor).getByRole("button", { name: "Save note" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-note-problem")).toHaveTextContent(
        "Links to other sites can't be sent. Take the link out and send again.",
      ),
    );
    expect(box).toHaveValue("  ማስታወሻ  ");
    doors["admin_desk_note_set"] = () => ({ ok: true });
    fireEvent.click(within(editor).getByTestId("inbox-note-markets-ET"));
    fireEvent.click(within(editor).getByRole("button", { name: "Save note" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-note-editor")).toBeNull());
    const sent = callsOf("admin_desk_note_set") as { p_key: string }[];
    expect(sent.at(-1)).toEqual({
      p_key: sent[0]?.p_key,
      p_text: "ማስታወሻ",
      p_countries: ["ET"],
      p_on: true,
    });
    // The retry wrote the same note.
    expect(sent[0]?.p_key).toMatch(/^note_[0-9a-f]{12}$/);
    expect(screen.getByTestId("inbox-notes-notice")).toHaveTextContent("Saved.");

    // Change note keeps the key and every stored field.
    state.rpc.mockClear();
    expect(await noteMenu("note_second")).toEqual(["Switch on"]);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    fireEvent.click(
      screen
        .getAllByRole("button", { name: /^Change note/ })
        .find((button) => button.getAttribute("aria-label")?.includes("Scratch second")) ??
        present(undefined),
    );
    const change = await screen.findByTestId("inbox-note-editor");
    expect(within(change).getByTestId("inbox-note-text")).toHaveValue("Scratch second note");
    expect(within(change).getByTestId("inbox-note-on")).not.toBeChecked();
    expect(within(change).getByTestId("inbox-note-on")).toBeEnabled();
    type(within(change).getByTestId("inbox-note-text"), "Scratch second note, changed");
    fireEvent.click(within(change).getByRole("button", { name: "Save note" }));
    await waitFor(() => expect(screen.queryByTestId("inbox-note-editor")).toBeNull());
    expect(callsOf("admin_desk_note_set")).toEqual([
      {
        p_key: "note_second",
        p_text: "Scratch second note, changed",
        p_countries: ["KE"],
        p_on: false,
      },
    ]);

    // Switch off sends the note whole with the other state; its refusal is said above the list's end.
    state.rpc.mockClear();
    doors["admin_desk_note_set"] = () => refused("nothingChanged");
    expect(await noteMenu()).toEqual(["Switch off"]);
    fireEvent.click(await screen.findByRole("menuitem", { name: "Switch off" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-notes-problem")).toHaveTextContent(
        "Someone did this already. What you see is up to date now.",
      ),
    );
    expect(callsOf("admin_desk_note_set")).toEqual([
      { p_key: "note_scratch", p_text: "Scratch note", p_countries: [], p_on: false },
    ]);

    // Delete note asks once.
    fireEvent.click(
      screen
        .getAllByRole("button", { name: /^Delete note/ })
        .find((button) => button.getAttribute("aria-label")?.endsWith("Scratch note")) ??
        present(undefined),
    );
    const ask = await screen.findByRole("alertdialog", { name: "Delete this note?" });
    expect(ask).toHaveTextContent("Scratch note");
    expect(ask).toHaveTextContent("The AI stops reading it.");
    doors["admin_desk_note_delete"] = () => refused("unknownKey");
    fireEvent.click(within(ask).getByRole("button", { name: "Delete note" }));
    await waitFor(() =>
      expect(screen.getByTestId("inbox-note-delete-problem")).toHaveTextContent(
        "This is no longer available.",
      ),
    );
    doors["admin_desk_note_delete"] = () => ({ ok: true });
    fireEvent.click(within(ask).getByRole("button", { name: "Delete note" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(callsOf("admin_desk_note_delete").at(-1)).toEqual({ p_key: "note_scratch" });
    cleanup();

    doors["admin_desk_notes"] = () => [];
    draw({ view: "notes" });
    expect(await screen.findByTestId("inbox-notes-empty")).toHaveTextContent("No note yet.");
    cleanup();

    for (const failure of [new Error("Failed to fetch"), [{ key: "note_scratch" }]]) {
      doors["admin_desk_notes"] = () => failure;
      draw({ view: "notes" });
      expect(await screen.findByText("The notes could not be read.")).toBeInTheDocument();
      doors["admin_desk_notes"] = () => [noteRow()];
      fireEvent.click(
        (await screen.findAllByRole("button", { name: "Retry" })).at(-1) as HTMLElement,
      );
      expect(await noteText()).toContain("Scratch note");
      cleanup();
    }
  });
});
