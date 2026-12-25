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

import { HELD, deskAnswer, refused, present } from "./inbox-fixture";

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

import { answerKey } from "./answer-key";
import { AnswersPage } from "./answers-page";

/** The doors' answers by name; a test replaces one. */
let doors: Record<string, (args: Record<string, unknown>) => unknown>;
const callsOf = (name: string) =>
  state.rpc.mock.calls.filter(([door]) => door === name).map(([, args]) => args);

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("inbox-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <AnswersPage />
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

describe("Approved answers (lovable-lx2 part 2a)", () => {
  it("APA-1 the list has one row for each question in each language, with its state and who approved it; the page says what it is for uf:A47.1", async () => {
    draw();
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
      "Answers the Contact page shows and the AI assistant may give.",
    );
    expect(callsOf("admin_desk_answers")).toHaveLength(1);
  });

  it("APA-2 the empty list and a failed read with Retry uf:A47.1", async () => {
    doors["admin_desk_answers"] = () => [];
    draw();
    expect(await screen.findByTestId("inbox-answers-empty")).toHaveTextContent(
      "No approved answer yet.",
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

    expect(await menu()).toEqual(["Switch off", "Add a language"]);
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
    expect(await menu("am")).toEqual(["Switch on", "Add a language"]);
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
});
