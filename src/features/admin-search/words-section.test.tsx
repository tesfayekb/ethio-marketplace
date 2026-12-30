import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { RATE_LIMITED_KEY } from "@/lib/refusal-tail";
import { fill } from "@/lib/refusal";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { readWordsFile, sendWords, type WordsRow } from "./words-service";

/** Stage 5 (L5W) — AWD-1 to AWD-9: the everyday words' file, their table and their two writes. */

const state = vi.hoisted(() => ({ rpc: vi.fn(), guard: vi.fn(), done: vi.fn() }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    entities: { map: {}, lang: "en" },
    publicLanguages: [],
  }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/categories/category-tree", () => ({
  useCategoryTree: () => ({
    tree: { byId: new Map([["c1", { id: "c1", nameEn: "Scratch chairs", nameAm: null }]]) },
  }),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => true }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (state: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({ to, children }: { to: string; children: ReactNode }) => <a href={to}>{children}</a>,
}));

import { WordsSection } from "./words-section";

const word = (key: string) => ownValue(en, key) ?? key;
const LIST = "admin_category_words";
const SET = "admin_category_words_set";
const CLEAR = "admin_category_word_clear";
const row = (id: string, over: object = {}) => ({
  id,
  categoryId: "c1",
  lang: "en",
  word: `word-${id}`,
  fit: "main",
  market: null,
  source: "curator",
  note: null,
  ...over,
});
const page = (rows: object[], over: object = {}) => ({
  data: { total: rows.length, rows, next: null, ...over },
  error: null,
});
const verdict = (over: object = {}) => ({
  data: { ok: true, add: 0, change: 0, same: 0, known: 0, refused: [], applied: false, ...over },
  error: null,
});
const refusal = (code: string) => ({ data: null, error: { message: code, code: "P0D01" } });
const calls = (name: string) =>
  state.rpc.mock.calls.filter(([called]) => called === name).map(([, args]) => args);
const HEADER = "category_slug,language,word,fit,market,note";

function answer(others: Partial<Record<string, (args: never) => unknown>> = {}) {
  state.rpc.mockImplementation(async (name: string, args: never) =>
    (others[name] ?? (() => (name === LIST ? page([row("a")]) : verdict())))(args),
  );
}
function draw(mayWrite = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <WordsSection guard={state.guard} mayWrite={mayWrite} settling={false} onDone={state.done} />
    </QueryClientProvider>,
  );
}
async function upload(text: string) {
  const input = await screen.findByTestId("search-words-file");
  const file = new File([text], "words.csv", { type: "text/csv" });
  // jsdom's File has no text() of its own.
  Object.defineProperty(file, "text", { value: () => Promise.resolve(text) });
  fireEvent.change(input, { target: { files: [file] } });
}
/** A row draws its actions in the table and in its card. */
const pressFirst = async (testid: string) => {
  const [button] = await screen.findAllByTestId(testid);
  if (button === undefined) throw new Error(`no ${testid}`);
  fireEvent.click(button);
};
const press = async (testid: string) => fireEvent.click(await screen.findByTestId(testid));

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  state.guard.mockImplementation((action: () => unknown) => Promise.resolve(action()));
  answer();
});

describe("AWD the everyday words (lane L5W)", () => {
  it("AWD-1 a file is read by its first line, its columns in any order, a note left out, empty lines dropped; another file is none", () => {
    expect(readWordsFile(`\uFEFF${HEADER}\r\nchairs,en,"couch, big",main,KE,x\r\n\r\n`)).toEqual([
      {
        category_slug: "chairs",
        language: "en",
        word: "couch, big",
        fit: "main",
        market: "KE",
        note: "x",
      },
    ]);
    expect(
      readWordsFile("Word,fit,language,market,category_slug\n couch ,also,en,,chairs"),
    ).toEqual([
      { category_slug: "chairs", language: "en", word: "couch", fit: "also", market: "", note: "" },
    ]);
    for (const other of ["", HEADER, "a,b\n1,2", "category_slug,language,word,fit\nx,en,y,main"])
      expect(readWordsFile(other), other).toBeNull();
  });

  it("AWD-2 a long file goes in parts of five hundred; a refused row keeps its line in the file, and a refused part ends the writing", async () => {
    const rows = Array.from({ length: 1001 }, () => ({}) as WordsRow);
    let part = 0;
    answer({
      [SET]: () => {
        part += 1;
        return verdict(
          part === 2 ? { refused: [{ row: 3, reason: "twice" }] } : { add: 2, same: 1 },
        );
      },
    });
    expect(await sendWords({ rows, write: false })).toEqual({
      add: 4,
      change: 0,
      same: 2,
      refused: [{ line: 504, reason: "twice" }],
    });
    expect(calls(SET).map((args) => [args.p_rows.length, args.p_apply])).toEqual([
      [500, false],
      [500, false],
      [1, false],
    ]);
    part = 0;
    state.rpc.mockClear();
    await sendWords({ rows, write: true });
    expect(calls(SET)).toHaveLength(2);
  });

  it("AWD-3 a row says its word, category, fit, language and country, and that the AI found it when it did; one whose category is gone says so uf:A48.18", async () => {
    answer({
      [LIST]: () =>
        page([row("a"), row("b", { categoryId: "gone", fit: "also", market: "KE", source: "ai" })]),
    });
    draw();
    const [first, second] = [
      await screen.findByTestId("search-word-a"),
      await screen.findByTestId("search-word-b"),
    ];
    for (const said of ["word-a", "Scratch chairs", word("admin.search.words.fit.main"), "English"])
      expect(first).toHaveTextContent(said);
    expect(first).toHaveTextContent(word("admin.search.words.market.every"));
    expect(second).toHaveTextContent(word("admin.search.words.category.gone"));
    expect(second).toHaveTextContent(word("admin.search.words.fit.also"));
    expect(second).toHaveTextContent("Kenya");
    expect(second).toHaveTextContent(word("admin.search.words.byAi"));
    expect(first).not.toHaveTextContent(word("admin.search.words.byAi"));
  });

  it("AWD-9 a read that fails, or answers a fit the build does not know, is this block's own failure with Retry uf:A48.18", async () => {
    let rows = () => refusal("rateLimited") as unknown;
    answer({ [LIST]: () => rows() });
    draw();
    await screen.findByText(word(RATE_LIMITED_KEY));
    rows = () => page([row("a", { fit: "nearly" })]);
    fireEvent.click(screen.getByRole("button", { name: word("common.retry") }));
    await screen.findByText(word("admin.search.words.error.read"));
    rows = () => page([row("a")]);
    fireEvent.click(await screen.findByRole("button", { name: word("common.retry") }));
    await screen.findByTestId("search-word-a");
  });

  it("AWD-4 the search box asks by the word, Next by the door's own mark, Previous goes back, and typing starts at the first page uf:A48.18", async () => {
    const mark = { w: "word-a", i: "a" };
    answer({
      [LIST]: ({ p_after }: { p_after?: object }) =>
        page([row(p_after === undefined ? "a" : "b")], {
          total: 60,
          next: p_after === undefined ? mark : null,
        }),
    });
    draw();
    await screen.findByTestId("search-word-a");
    await press("search-words-pagination-next");
    await screen.findByTestId("search-word-b");
    expect(calls(LIST).at(-1)).toMatchObject({ p_word: "", p_after: mark });
    await press("search-words-pagination-prev");
    await screen.findByTestId("search-word-a");
    await press("search-words-pagination-next");
    await screen.findByTestId("search-word-b");
    fireEvent.change(screen.getByTestId("search-words-find"), { target: { value: " cou " } });
    await waitFor(() => expect(calls(LIST).at(-1)).toMatchObject({ p_word: "cou" }));
    expect(calls(LIST).at(-1)).not.toHaveProperty("p_after");
  });

  it("AWD-5 a file is judged first and shown, written once on Save, and the page says so uf:A48.19", async () => {
    answer({ [SET]: () => verdict({ add: 1, same: 2 }) });
    draw();
    await upload(`${HEADER}\nchairs,en,couch,main,,`);
    const dialog = await screen.findByTestId("search-words-dialog");
    expect(dialog).toHaveTextContent(
      fill(word("admin.search.words.judged.body"), { add: 1, change: 0, same: 2 }),
    );
    expect(calls(SET).map((args) => args.p_apply)).toEqual([false]);
    await press("search-words-dialog-submit");
    await waitFor(() => expect(state.done).toHaveBeenCalledWith(word("admin.search.words.saved")));
    expect(calls(SET).map((args) => args.p_apply)).toEqual([false, true]);
    await waitFor(() => expect(screen.queryByTestId("search-words-dialog")).toBeNull());
  });

  it("AWD-6 a refused line is named with its reason and nothing is written; a file that changes nothing says so uf:A48.20", async () => {
    answer({
      [SET]: () =>
        verdict({
          add: 5,
          refused: Array.from({ length: 22 }, (_, at) => ({
            row: at + 1,
            reason: at === 0 ? "unknownCategory" : "badFit",
          })),
        }),
    });
    draw();
    await upload(`${HEADER}\nnone,en,couch,main,,`);
    const lines = await screen.findByTestId("search-words-refused");
    expect(lines).toHaveTextContent(
      fill(word("admin.search.words.judged.line"), {
        line: 2,
        reason: word("admin.search.words.row.unknownCategory"),
      }),
    );
    expect(lines.querySelectorAll("li")).toHaveLength(20);
    expect(lines).toHaveTextContent(fill(word("admin.search.words.judged.more"), { count: 2 }));
    await press("search-words-dialog-submit");
    expect(await screen.findByTestId("search-words-dialog-error")).toHaveTextContent(
      word("admin.search.words.error.refused"),
    );
    await press("search-words-dialog-cancel");
    answer({ [SET]: () => verdict({ same: 1 }) });
    await upload(`${HEADER}\nchairs,en,couch,main,,`);
    await press("search-words-dialog-submit");
    expect(await screen.findByTestId("search-words-dialog-error")).toHaveTextContent(
      word("admin.search.words.error.nothing"),
    );
    expect(calls(SET).every((args) => args.p_apply === false)).toBe(true);
  });

  it("AWD-7 another file, a refused call and a second sign-in given up each open no dialog uf:A48.21", async () => {
    draw();
    await upload("a,b\n1,2");
    const problem = () => screen.getByTestId("search-words-problem");
    await waitFor(() =>
      expect(problem()).toHaveTextContent(word("admin.search.words.error.badFile")),
    );
    expect(calls(SET)).toEqual([]);
    answer({ [SET]: () => refusal("rateLimited") });
    await upload(`${HEADER}\nchairs,en,couch,main,,`);
    await waitFor(() =>
      expect(problem()).not.toHaveTextContent(word("admin.search.words.error.badFile")),
    );
    await waitFor(() => expect(problem()).not.toBeEmptyDOMElement());
    state.guard.mockRejectedValueOnce(new StepUpCancelled());
    await upload(`${HEADER}\nchairs,en,couch,main,,`);
    await waitFor(() => expect(screen.queryByTestId("search-words-problem")).toBeNull());
    expect(screen.queryByTestId("search-words-dialog")).toBeNull();
  });

  it("AWD-8 a word is removed by its row after a question that names it; one already gone says so; who may only look has no Upload and no Remove uf:A48.21 uf:A48.22", async () => {
    answer({ [CLEAR]: () => refusal("nothingChanged") });
    const { unmount } = draw();
    await pressFirst("search-word-actions-a-delete");
    expect(await screen.findByTestId("search-word-remove")).toHaveTextContent(
      fill(word("admin.search.words.removeBody"), { word: "word-a", category: "Scratch chairs" }),
    );
    await press("search-word-remove-submit");
    expect(await screen.findByTestId("search-word-remove-error")).toHaveTextContent(
      word("admin.search.words.error.gone"),
    );
    answer({ [CLEAR]: () => ({ data: { ok: true }, error: null }) });
    await press("search-word-remove-submit");
    await waitFor(() =>
      expect(state.done).toHaveBeenCalledWith(word("admin.search.words.removed")),
    );
    expect(calls(CLEAR).at(-1)).toEqual({ p_id: "a" });
    unmount();
    draw(false);
    await screen.findByTestId("search-word-a");
    expect(screen.queryByTestId("search-words-upload")).toBeNull();
    expect(screen.queryAllByTestId("search-word-actions-a-delete")).toEqual([]);
  });
});
