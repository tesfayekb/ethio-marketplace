import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled, StepUpUnavailable } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { fill } from "@/lib/refusal";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { LANGUAGES_ANSWER, RULES_ANSWER } from "./search-answers.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (state: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { AdminSearchPage } from "./search-page";

const RULES = "admin_search_rules";
const LANGUAGES = "admin_search_languages";
const word = (key: string) => ownValue(en, key) ?? key;
const ok = (data: unknown) => ({ data, error: null });
type Answers = Partial<Record<string, () => unknown>>;

function answer(others: Answers = {}) {
  state.rpc.mockImplementation(async (name: string) => {
    const own = others[name];
    if (own !== undefined) return own();
    if (name === RULES) return ok(RULES_ANSWER);
    if (name === LANGUAGES) return ok(LANGUAGES_ANSWER);
    if (name === "admin_search_prepare") return ok({ ok: true, queued: 9, more: false });
    return ok({ ok: true });
  });
}
const refused = (code: string) => () => ({ data: null, error: { message: code, code: "P0D01" } });
const calls = (name: string) =>
  state.rpc.mock.calls.filter(([called]) => called === name).map(([, args]) => args);

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AdminSearchPage />
    </QueryClientProvider>,
  );
}

const widthBefore = window.innerWidth;
function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

/** A row's action, by its kind; a menu's entry when `entry` names one. */
async function act(actions: string, kind: "edit" | "delete" | "more", entry?: string) {
  const [button] = await screen.findAllByTestId(`${actions}-${kind}`);
  if (button === undefined) throw new Error(`no ${actions}-${kind}`);
  await waitFor(() => expect(button).toBeEnabled());
  if (entry === undefined) {
    fireEvent.click(button);
    return;
  }
  button.focus();
  fireEvent.keyDown(button, { key: "Enter", code: "Enter" });
  fireEvent.click(await screen.findByTestId(`${actions}-${kind}-${entry}`));
}
async function press(testid: string) {
  const button = await screen.findByTestId(testid);
  await waitFor(() => expect(button).toBeEnabled());
  fireEvent.click(button);
}
const type = async (testid: string, value: string) =>
  fireEvent.change(await screen.findByTestId(testid), { target: { value } });
const closed = (testid: string) =>
  waitFor(() => expect(screen.queryByTestId(testid)).not.toBeInTheDocument());

const [PAIR] = RULES_ANSWER.names;
const [LETTER] = RULES_ANSWER.folds;
const [OPEN_LANGUAGE] = LANGUAGES_ANSWER.languages;
if (PAIR === undefined || LETTER === undefined || OPEN_LANGUAGE === undefined)
  throw new Error("fixture rows missing");
const LETTER_ID = (LETTER.from.codePointAt(0) ?? 0).toString(16);

beforeEach(() => {
  state.rpc.mockReset();
  state.guard.mockReset();
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  state.permissions = [doorPermission(RULES), doorPermission("admin_search_name_set")];
  atWidth(1280);
  answer();
});
afterEach(() => {
  cleanup();
  atWidth(widthBefore);
  vi.restoreAllMocks();
});

describe("ASW the staff's Search page", () => {
  for (const width of [360, 768, 1280]) {
    it(`ASW-1 at ${width}px the four blocks draw their rows, how many ads a search finds and how many wait; a failed read is its own block's with Retry, and the other stands uf:A48.1 uf:A48.2`, async () => {
      atWidth(width);
      let fail = true;
      answer({
        [RULES]: () => (fail ? refused("rateLimited")() : ok(RULES_ANSWER)),
      });
      draw();
      expect(await screen.findByTestId("search-languages-ads")).toHaveTextContent("40");
      const failure = await screen.findByTestId("search-error");
      expect(screen.queryByTestId("search-names")).toBeNull();
      const [held] = screen.getAllByTestId("search-language-xa-held");
      expect(held).toHaveTextContent("25");
      fail = false;
      fireEvent.click(failure.querySelector("button") ?? failure);
      expect(await screen.findByTestId("search-names")).toBeInTheDocument();
      expect(screen.getByTestId("search-waiting")).toHaveTextContent("12");
      for (const block of ["languages", "names", "letters", "numbers"]) {
        expect(screen.getByTestId(`search-${block}-pagination`)).toBeInTheDocument();
        expect(screen.getByTestId(`search-${block}-columns`)).toBeInTheDocument();
        expect(screen.getByTestId(`admin-search-${block}-guide`)).toBeInTheDocument();
      }
    });
  }

  it("ASW-2 a malformed answer draws the failure and no table; a failed count of the languages leaves the rules standing; empty lists say so uf:A48.1", async () => {
    answer({ [RULES]: () => ok({ ...RULES_ANSWER, folds: [{ from: 7 }] }) });
    draw();
    expect(await screen.findByTestId("search-error")).toBeInTheDocument();
    expect(screen.queryByTestId("search-letters")).toBeNull();
    cleanup();
    answer({
      [LANGUAGES]: refused("rateLimited"),
      [RULES]: () => ok({ ...RULES_ANSWER, waiting: 0, names: [], folds: [], numbers: [] }),
    });
    draw();
    for (const [block, key] of [
      ["names", "admin.search.names.empty"],
      ["letters", "admin.search.letters.empty"],
      ["numbers", "admin.search.numbers.empty"],
    ] as const)
      expect(await screen.findByTestId(`search-${block}-empty`)).toHaveTextContent(word(key));
    expect(screen.queryByTestId("search-waiting")).toBeNull();
    expect(
      await within(screen.getByTestId("search-languages")).findByTestId("data-table-error"),
    ).toBeInTheDocument();
  });

  it("ASW-3 Prepare is offered only where an ad may be translated; its dialog names the ads left, sends the language once and says how many were queued and that more wait uf:A48.3", async () => {
    answer({ admin_search_prepare: () => ok({ ok: true, queued: 9, more: true }) });
    draw();
    await screen.findByTestId("search-names");
    expect(screen.queryByTestId("search-language-actions-xb-more")).toBeNull();
    await act("search-language-actions-xa", "more", "prepare");
    const dialog = await screen.findByTestId("search-language-prepare");
    // 40 ads, 25 of them hold the language's words
    expect(dialog).toHaveTextContent("15");
    await press("search-language-prepare-cancel");
    await closed("search-language-prepare");
    expect(calls("admin_search_prepare")).toEqual([]);
    await act("search-language-actions-xa", "more", "prepare");
    await press("search-language-prepare-submit");
    await closed("search-language-prepare");
    expect(calls("admin_search_prepare")).toEqual([{ p_language: "xa" }]);
    expect(screen.getByTestId("search-notice")).toHaveTextContent(
      fill(word("admin.search.languages.preparedMore"), { language: "Primus", count: "9" }),
    );
  });

  it("ASW-4 the names' box finds a pair by either name and says when none matches uf:A48.5", async () => {
    draw();
    await type("search-names-find", "FLASH");
    await waitFor(() => expect(screen.queryAllByTestId(`search-name-${PAIR.id}`)).toEqual([]));
    expect(
      screen.getAllByTestId("search-name-00000000-0000-4000-8000-0000000000a2").length,
    ).toBeGreaterThan(0);
    await type("search-names-find", "nothing like it");
    expect(await screen.findByTestId("search-names-empty")).toHaveTextContent(
      word("admin.search.noneFound"),
    );
  });

  it("ASW-5 two names are added: a blank is refused before any call, the pair is sent as typed and the list is read again; Remove names both and sends the row's id uf:A48.6 uf:A48.8", async () => {
    draw();
    await press("search-names-add");
    await press("search-name-dialog-submit");
    await waitFor(() =>
      expect(screen.getByTestId("search-name-dialog")).toHaveTextContent(
        word("post.refusal.required"),
      ),
    );
    await type("search-name-dialog-term", "couch");
    await type("search-name-dialog-other", "x".repeat(61));
    await press("search-name-dialog-submit");
    expect(await screen.findByTestId("search-name-dialog-error")).toHaveTextContent(
      fill(word("admin.search.names.error.badValue"), { max: 60 }),
    );
    expect(calls("admin_search_name_set")).toEqual([]);
    await type("search-name-dialog-other", "sofa");
    const before = calls(RULES).length;
    await press("search-name-dialog-submit");
    await closed("search-name-dialog");
    expect(calls("admin_search_name_set")).toEqual([{ p_term: "couch", p_other: "sofa" }]);
    expect(screen.getByTestId("search-notice")).toHaveTextContent(word("admin.search.names.saved"));
    await waitFor(() => expect(calls(RULES).length).toBeGreaterThan(before));

    await act(`search-name-actions-${PAIR.id}`, "delete");
    const dialog = await screen.findByTestId("search-name-remove");
    expect(dialog).toHaveTextContent(PAIR.term);
    expect(dialog).toHaveTextContent(PAIR.other);
    await press("search-name-remove-submit");
    await closed("search-name-remove");
    expect(calls("admin_search_name_clear")).toEqual([{ p_id: PAIR.id }]);
  });

  it("ASW-6 a letter is added with the script read from the letter itself; two letters in a box, or the same letter twice, are refused before any call; Change keeps the letter; the box finds a rule by its letter or script; Remove takes it away uf:A48.9 uf:A48.10 uf:A48.12", async () => {
    draw();
    await press("search-letters-add");
    for (const [from, to] of [
      ["ab", "c"],
      ["É", "é"],
      ["5", "e"],
    ] as const) {
      await type("search-letter-dialog-from", from);
      await type("search-letter-dialog-to", to);
      await press("search-letter-dialog-submit");
      expect(await screen.findByTestId("search-letter-dialog-error")).toHaveTextContent(
        fill(word("admin.search.letters.error.badValue"), { max: 200 }),
      );
    }
    expect(calls("admin_search_fold_set")).toEqual([]);
    await type("search-letter-dialog-from", " É ");
    await type("search-letter-dialog-to", "e");
    await type("search-letter-dialog-note", "an accent");
    await press("search-letter-dialog-submit");
    await closed("search-letter-dialog");
    expect(calls("admin_search_fold_set")).toEqual([
      { p_from: "é", p_to: "e", p_script: "latin", p_note: "an accent" },
    ]);

    await type("search-letters-find", "georg");
    await waitFor(() => expect(screen.queryAllByTestId("search-letter-e4")).toEqual([]));
    await act(`search-letter-actions-${LETTER_ID}`, "edit");
    expect(await screen.findByTestId("search-letter-dialog-from")).toHaveAttribute("readonly");
    await type("search-letter-dialog-to", "გ");
    await press("search-letter-dialog-submit");
    await closed("search-letter-dialog");
    expect(calls("admin_search_fold_set")[1]).toMatchObject({
      p_from: LETTER.from,
      p_to: "გ",
      p_script: "georgian",
      p_note: LETTER.note,
    });
    await act(`search-letter-actions-${LETTER_ID}`, "delete");
    await press("search-letter-remove-submit");
    await closed("search-letter-remove");
    expect(calls("admin_search_fold_clear")).toEqual([{ p_from: LETTER.from }]);
  });

  it("ASW-7 a number shows its words, or its row's note when the build has none, with what is allowed; one outside its bounds, or a part of a whole one, is refused before any call, and a good one is sent as a number uf:A48.13 uf:A48.14", async () => {
    draw();
    const [named] = await screen.findAllByTestId("search-number-fuzzy_min");
    expect(named).toHaveTextContent(word("admin.search.number.fuzzy_min"));
    expect(named).toHaveTextContent(
      fill(word("admin.search.numbers.range"), { least: "0.3", most: "1" }),
    );
    expect(screen.getAllByTestId("search-number-e2e_new_number")[0]).toHaveTextContent(
      "a number this build has no words for",
    );
    await act("search-number-actions-fuzzy_candidates", "edit");
    expect(await screen.findByTestId("search-number-dialog-value")).toHaveValue("3");
    for (const typed of ["0", "11", "2.5", "three"]) {
      await type("search-number-dialog-value", typed);
      await press("search-number-dialog-submit");
      expect(await screen.findByTestId("search-number-dialog-error")).toHaveTextContent(
        fill(word("admin.search.numbers.error.badValue"), { least: "1", most: "10" }),
      );
    }
    expect(calls("admin_search_number_set")).toEqual([]);
    await type("search-number-dialog-value", "4");
    await press("search-number-dialog-submit");
    await closed("search-number-dialog");
    expect(calls("admin_search_number_set")).toEqual([{ p_key: "fuzzy_candidates", p_value: 4 }]);
  });

  for (const [door, code, key] of [
    ["admin_search_name_set", "oneWord", "admin.search.names.error.oneWord"],
    ["admin_search_name_set", "sameWord", "admin.search.names.error.sameWord"],
    ["admin_search_name_set", "pairExists", "admin.search.names.error.pairExists"],
    ["admin_search_name_set", "permissionDenied", "admin.search.error.denied"],
    ["admin_search_name_set", "somethingElse", "admin.search.error.unknown"],
    ["admin_search_fold_set", "foldChain", "admin.search.letters.error.chain"],
    ["admin_search_fold_set", "nothingChanged", "admin.search.letters.error.nothingChanged"],
    ["admin_search_number_set", "numbersCross", "admin.search.numbers.error.cross"],
    ["admin_search_number_set", "nothingChanged", "admin.search.numbers.error.nothingChanged"],
    ["admin_search_prepare", "languageNotReady", "admin.search.languages.error.notReady"],
    ["admin_search_prepare", "nothingChanged", "admin.search.languages.error.nothingLeft"],
  ] as const)
    it(`ASW-8 ${door} answers ${code}: its own words show and the dialog stays; an unknown code draws the generic line and its text goes to the console alone uf:A48.4 uf:A48.7 uf:A48.11 uf:A48.15`, async () => {
      const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
      answer({ [door]: refused(code) });
      draw();
      let dialog = "search-name-dialog";
      if (door === "admin_search_name_set") {
        await press("search-names-add");
        await type(`${dialog}-term`, "couch");
        await type(`${dialog}-other`, "sofa");
      } else if (door === "admin_search_fold_set") {
        dialog = "search-letter-dialog";
        await press("search-letters-add");
        await type(`${dialog}-from`, "é");
        await type(`${dialog}-to`, "e");
      } else if (door === "admin_search_number_set") {
        dialog = "search-number-dialog";
        await act("search-number-actions-fuzzy_min", "edit");
      } else {
        dialog = "search-language-prepare";
        await act("search-language-actions-xa", "more", "prepare");
      }
      await press(`${dialog}-submit`);
      expect(await screen.findByTestId(`${dialog}-error`)).toHaveTextContent(word(key));
      expect(screen.getByTestId(dialog)).toBeInTheDocument();
      expect(screen.getByTestId("search-notice")).toBeEmptyDOMElement();
      const ours = logged.mock.calls.filter(([line]) => String(line).startsWith("[search]"));
      expect(ours).toHaveLength(1);
    });

  it("ASW-9 a second sign-in given up sends nothing and says nothing; with none set up the shared hint shows uf:A48.17", async () => {
    for (const [error, shown] of [
      [new StepUpCancelled(), false],
      [new StepUpUnavailable(), true],
    ] as const) {
      state.guard.mockImplementation(() => Promise.reject(error));
      draw();
      await act("search-number-actions-fuzzy_min", "edit");
      await type("search-number-dialog-value", "0.5");
      await press("search-number-dialog-submit");
      await waitFor(() => expect(screen.getByTestId("search-number-dialog-submit")).toBeEnabled());
      expect(screen.queryByTestId("search-number-dialog-error") !== null).toBe(shown);
      expect(calls("admin_search_number_set")).toEqual([]);
      cleanup();
    }
  });

  it("ASW-10 staff who may only look see the four tables and no verb uf:A48.16", async () => {
    state.permissions = [doorPermission(RULES)];
    draw();
    await screen.findByTestId("search-numbers");
    await waitFor(() =>
      expect(screen.getAllByTestId("search-language-xa").length).toBeGreaterThan(0),
    );
    expect(screen.queryByTestId("search-names-add")).toBeNull();
    expect(screen.queryByTestId("search-letters-add")).toBeNull();
    expect(document.querySelector('[data-testid*="-actions-"]')).toBeNull();
  });
});
